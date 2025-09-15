#!/usr/bin/env node

/**
 * Debug Scanner - Diagnose why no opportunities are found
 */

const { ethers } = require('ethers');

class ScannerDebugger {
  constructor() {
    this.provider = new ethers.JsonRpcProvider('https://polygon-mainnet.g.alchemy.com/v2/pGaOrG3j0JBy2bz-IMia6aWtTO2MSarM');
    
    this.tokens = {
      USDC: '0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174',
      USDT: '0xc2132D05D31c914a87C6611C10748AEb04B58e8F',
      WMATIC: '0x0d500B1d8E8eF31E21C99d1Db9A6444d3ADf1270',
      WETH: '0x7ceB23fD6bC0adD59E62ac25578270cFf1b9f619',
      DAI: '0x8f3Cf7ad23Cd3CaDbD9735AFf958023239c6A063'
    };
    
    this.dexes = [
      { name: 'QuickSwap', router: '0xa5E0829CaCEd8fFDD4De3c43696c57F7D7A678ff', fee: 0.003 },
      { name: 'SushiSwap', router: '0x1b02dA8Cb0d097eB8D57A175b88c7D8b47997506', fee: 0.003 },
      { name: 'UniswapV3', router: '0xE592427A0AEce92De3Edee1F18E0157C05861564', fee: 0.003 }
    ];
  }

  async debug() {
    console.log('🔍 SCANNER DEBUG ANALYSIS');
    console.log('=========================');
    console.log('');
    
    // Test 1: RPC Connection
    await this.testRPCConnection();
    
    // Test 2: Token Addresses
    await this.testTokenAddresses();
    
    // Test 3: DEX Router Connections
    await this.testDEXConnections();
    
    // Test 4: Price Data
    await this.testPriceData();
    
    // Test 5: Arbitrage Calculation
    await this.testArbitrageCalculation();
    
    // Test 6: Profit Threshold Analysis
    await this.testProfitThresholds();
    
    console.log('\n🎯 DIAGNOSIS COMPLETE');
    console.log('=====================');
  }

  async testRPCConnection() {
    console.log('📡 Test 1: RPC Connection');
    try {
      const blockNumber = await this.provider.getBlockNumber();
      console.log(`✅ RPC Connected - Block: ${blockNumber}`);
    } catch (error) {
      console.log(`❌ RPC Failed: ${error.message}`);
    }
    console.log('');
  }

  async testTokenAddresses() {
    console.log('🪙 Test 2: Token Addresses');
    for (const [symbol, address] of Object.entries(this.tokens)) {
      try {
        const code = await this.provider.getCode(address);
        if (code === '0x') {
          console.log(`❌ ${symbol}: No contract at ${address}`);
        } else {
          console.log(`✅ ${symbol}: Contract exists at ${address}`);
        }
      } catch (error) {
        console.log(`❌ ${symbol}: Error checking ${address} - ${error.message}`);
      }
    }
    console.log('');
  }

  async testDEXConnections() {
    console.log('🏪 Test 3: DEX Router Connections');
    for (const dex of this.dexes) {
      try {
        const code = await this.provider.getCode(dex.router);
        if (code === '0x') {
          console.log(`❌ ${dex.name}: No contract at ${dex.router}`);
        } else {
          console.log(`✅ ${dex.name}: Contract exists at ${dex.router}`);
        }
      } catch (error) {
        console.log(`❌ ${dex.name}: Error checking ${dex.router} - ${error.message}`);
      }
    }
    console.log('');
  }

  async testPriceData() {
    console.log('💰 Test 4: Price Data');
    
    const testPair = { base: 'USDC', target: 'WMATIC' };
    const baseAddress = this.tokens[testPair.base];
    const targetAddress = this.tokens[testPair.target];
    
    console.log(`Testing ${testPair.base}/${testPair.target}...`);
    
    for (const dex of this.dexes) {
      try {
        const router = new ethers.Contract(
          dex.router,
          ['function getAmountsOut(uint amountIn, address[] calldata path) external view returns (uint[] memory amounts)'],
          this.provider
        );
        
        const amountIn = ethers.parseUnits('1000', 6); // 1000 USDC
        const path = [baseAddress, targetAddress];
        const amounts = await router.getAmountsOut(amountIn, path);
        
        const price = parseFloat(ethers.formatUnits(amounts[1], 18));
        console.log(`✅ ${dex.name}: 1000 USDC → ${price.toFixed(6)} WMATIC`);
        
      } catch (error) {
        console.log(`❌ ${dex.name}: ${error.message}`);
      }
    }
    console.log('');
  }

  async testArbitrageCalculation() {
    console.log('🔄 Test 5: Arbitrage Calculation');
    
    const testPair = { base: 'USDC', target: 'WMATIC' };
    const baseAddress = this.tokens[testPair.base];
    const targetAddress = this.tokens[testPair.target];
    
    console.log(`Calculating arbitrage for ${testPair.base}/${testPair.target}...`);
    
    const dexPrices = [];
    
    // Get prices from all DEXes
    for (const dex of this.dexes) {
      try {
        const router = new ethers.Contract(
          dex.router,
          ['function getAmountsOut(uint amountIn, address[] calldata path) external view returns (uint[] memory amounts)'],
          this.provider
        );
        
        const amountIn = ethers.parseUnits('1000', 6); // 1000 USDC
        const path = [baseAddress, targetAddress];
        const amounts = await router.getAmountsOut(amountIn, path);
        
        const price = parseFloat(ethers.formatUnits(amounts[1], 18));
        if (price > 0) {
          dexPrices.push({
            dex: dex.name,
            router: dex.router,
            price: price,
            fee: dex.fee
          });
          console.log(`✅ ${dex.name}: ${price.toFixed(6)} WMATIC per 1000 USDC`);
        }
      } catch (error) {
        console.log(`❌ ${dex.name}: ${error.message}`);
      }
    }
    
    if (dexPrices.length >= 2) {
      // Find best buy and sell prices
      const sortedPrices = [...dexPrices].sort((a, b) => a.price - b.price);
      const buyDex = sortedPrices[0];  // Cheapest
      const sellDex = sortedPrices[sortedPrices.length - 1]; // Most expensive
      
      console.log(`📊 Price Spread Analysis:`);
      console.log(`   Buy from ${buyDex.dex}: ${buyDex.price.toFixed(6)} WMATIC`);
      console.log(`   Sell to ${sellDex.dex}: ${sellDex.price.toFixed(6)} WMATIC`);
      console.log(`   Spread: ${((sellDex.price - buyDex.price) / buyDex.price * 100).toFixed(4)}%`);
      
      // Calculate profit for different amounts
      await this.calculateProfitForAmount(baseAddress, targetAddress, buyDex, sellDex, 100);
      await this.calculateProfitForAmount(baseAddress, targetAddress, buyDex, sellDex, 500);
      await this.calculateProfitForAmount(baseAddress, targetAddress, buyDex, sellDex, 1000);
      
    } else {
      console.log(`❌ Not enough DEX prices (need 2+, got ${dexPrices.length})`);
    }
    console.log('');
  }

  async calculateProfitForAmount(baseAddress, targetAddress, buyDex, sellDex, flashloanAmount) {
    try {
      const amountIn = ethers.parseUnits(flashloanAmount.toString(), 6);
      
      // Get buy amounts
      const buyRouter = new ethers.Contract(
        buyDex.router,
        ['function getAmountsOut(uint amountIn, address[] calldata path) external view returns (uint[] memory amounts)'],
        this.provider
      );
      
      const buyPath = [baseAddress, targetAddress];
      const buyAmounts = await buyRouter.getAmountsOut(amountIn, buyPath);
      const targetTokensReceived = buyAmounts[1];
      
      // Get sell amounts
      const sellRouter = new ethers.Contract(
        sellDex.router,
        ['function getAmountsOut(uint amountIn, address[] calldata path) external view returns (uint[] memory amounts)'],
        this.provider
      );
      
      const sellPath = [targetAddress, baseAddress];
      const sellAmounts = await sellRouter.getAmountsOut(targetTokensReceived, sellPath);
      const baseTokensReceived = sellAmounts[1];
      
      // Calculate costs
      const flashloanFee = flashloanAmount * 0.0009; // 0.09% Aave fee
      const gasCostUSD = 0.15; // Estimated gas cost
      const totalCost = flashloanAmount + flashloanFee + gasCostUSD;
      
      const received = parseFloat(ethers.formatUnits(baseTokensReceived, 6));
      const profitUSD = received - totalCost;
      
      console.log(`   💰 $${flashloanAmount} flashloan:`);
      console.log(`      Received: $${received.toFixed(2)}`);
      console.log(`      Total cost: $${totalCost.toFixed(2)}`);
      console.log(`      Profit: $${profitUSD.toFixed(3)} (${(profitUSD/flashloanAmount*100).toFixed(3)}%)`);
      
    } catch (error) {
      console.log(`   ❌ Error calculating profit for $${flashloanAmount}: ${error.message}`);
    }
  }

  async testProfitThresholds() {
    console.log('🎯 Test 6: Profit Threshold Analysis');
    
    console.log('Current thresholds:');
    console.log(`   Min profit: $0.50`);
    console.log(`   Max gas cost: $0.20`);
    console.log(`   Profit-to-gas ratio: 2.5x`);
    console.log('');
    
    console.log('Market reality check:');
    console.log('   Most arbitrage opportunities are $0.01-$0.50');
    console.log('   Gas costs on Polygon: $0.05-$0.30');
    console.log('   Professional MEV bots capture opportunities in microseconds');
    console.log('   Retail arbitrage is extremely competitive');
    console.log('');
    
    console.log('Recommendations:');
    console.log('   1. Lower min profit to $0.10');
    console.log('   2. Increase max gas cost to $0.50');
    console.log('   3. Focus on less competitive token pairs');
    console.log('   4. Consider liquidation opportunities instead');
    console.log('');
  }
}

// Run debug
if (require.main === module) {
  const scannerDebugger = new ScannerDebugger();
  scannerDebugger.debug().catch(console.error);
}

module.exports = ScannerDebugger;