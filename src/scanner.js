const { ethers } = require('ethers');
const axios = require('axios');
const config = require('./config');

class OpportunityScanner {
  constructor() {
    this.provider = new ethers.JsonRpcProvider(config.POLYGON_RPC);
    this.opportunities = [];
  }

  /**
   * Scan for arbitrage opportunities across DEXes
   */
  async scanOpportunities() {
    console.log('🔍 Scanning for arbitrage opportunities...');
    
    const opportunities = [];
    
    for (const baseToken of config.SCANNING.BASE_TOKENS) {
      for (const targetToken of config.SCANNING.TOKENS_TO_SCAN) {
        if (baseToken === targetToken) continue;
        
        try {
          const opportunity = await this.checkTokenPairArbitrage(
            config.TOKENS[baseToken],
            config.TOKENS[targetToken],
            baseToken,
            targetToken
          );
          
          if (opportunity && opportunity.profitUSD >= config.TRADING.MIN_PROFIT_USD) {
            opportunities.push(opportunity);
            console.log(`💰 Found opportunity: ${opportunity.pair} - $${opportunity.profitUSD.toFixed(2)} profit`);
          }
        } catch (error) {
          console.error(`Error scanning ${baseToken}/${targetToken}:`, error.message);
        }
      }
    }
    
    this.opportunities = opportunities.sort((a, b) => b.profitUSD - a.profitUSD);
    return this.opportunities;
  }

  /**
   * Check arbitrage opportunity between two DEXes for a token pair
   */
  async checkTokenPairArbitrage(baseTokenAddress, targetTokenAddress, baseTokenSymbol, targetTokenSymbol) {
    const dexPrices = [];
    
    // Get prices from all DEXes
    for (const dex of config.DEXES) {
      try {
        const price = await this.getTokenPrice(
          baseTokenAddress,
          targetTokenAddress,
          dex.router,
          ethers.parseUnits('1000', 6) // 1000 USDC/USDT
        );
        
        if (price > 0) {
          dexPrices.push({
            dex: dex.name,
            router: dex.router,
            price: price,
            fee: dex.fee
          });
        }
      } catch (error) {
        console.log(`Price check failed for ${dex.name}: ${error.message}`);
      }
    }
    
    if (dexPrices.length < 2) return null;
    
    // Find best buy (lowest price) and sell (highest price) DEXes
    const sortedByPrice = [...dexPrices].sort((a, b) => a.price - b.price);
    const buyDex = sortedByPrice[0]; // Cheapest
    const sellDex = sortedByPrice[sortedByPrice.length - 1]; // Most expensive
    
    // Calculate potential profit for different flashloan amounts
    let bestOpportunity = null;
    
    for (const amount of config.TRADING.FLASHLOAN_AMOUNTS) {
      const opportunity = await this.calculateArbitrageProfit(
        baseTokenAddress,
        targetTokenAddress,
        buyDex,
        sellDex,
        amount,
        baseTokenSymbol,
        targetTokenSymbol
      );
      
      if (opportunity && (!bestOpportunity || opportunity.profitUSD > bestOpportunity.profitUSD)) {
        bestOpportunity = opportunity;
      }
    }
    
    return bestOpportunity;
  }

  /**
   * Get token price from DEX router
   */
  async getTokenPrice(tokenA, tokenB, routerAddress, amountIn) {
    try {
      const router = new ethers.Contract(
        routerAddress,
        [
          'function getAmountsOut(uint amountIn, address[] calldata path) external view returns (uint[] memory amounts)'
        ],
        this.provider
      );
      
      const path = [tokenA, tokenB];
      const amounts = await router.getAmountsOut(amountIn, path);
      
      return parseFloat(ethers.formatUnits(amounts[1], 18)); // Assuming 18 decimals for target token
    } catch (error) {
      return 0;
    }
  }

  /**
   * Calculate detailed arbitrage profit
   */
  async calculateArbitrageProfit(baseTokenAddress, targetTokenAddress, buyDex, sellDex, flashloanAmount, baseSymbol, targetSymbol) {
    try {
      const amountIn = ethers.parseUnits(flashloanAmount.toString(), 6); // USDC has 6 decimals
      
      // Get amounts from buy DEX (base -> target)
      const buyRouter = new ethers.Contract(
        buyDex.router,
        [
          'function getAmountsOut(uint amountIn, address[] calldata path) external view returns (uint[] memory amounts)'
        ],
        this.provider
      );
      
      const buyPath = [baseTokenAddress, targetTokenAddress];
      const buyAmounts = await buyRouter.getAmountsOut(amountIn, buyPath);
      const targetTokensReceived = buyAmounts[1];
      
      // Get amounts from sell DEX (target -> base)
      const sellRouter = new ethers.Contract(
        sellDex.router,
        [
          'function getAmountsOut(uint amountIn, address[] calldata path) external view returns (uint[] memory amounts)'
        ],
        this.provider
      );
      
      const sellPath = [targetTokenAddress, baseTokenAddress];
      const sellAmounts = await sellRouter.getAmountsOut(targetTokensReceived, sellPath);
      const baseTokensReceived = sellAmounts[1];
      
      // Calculate costs and profit
      const flashloanFee = (flashloanAmount * 0.0009); // 0.09% Aave fee
      const gasCostUSD = await this.estimateGasCost();
      
      const totalCost = flashloanAmount + flashloanFee + gasCostUSD;
      const received = parseFloat(ethers.formatUnits(baseTokensReceived, 6));
      
      const profitUSD = received - totalCost;
      
      if (profitUSD <= 0) return null;
      
      return {
        pair: `${baseSymbol}/${targetSymbol}`,
        flashloanAmount: flashloanAmount,
        buyDex: buyDex.dex,
        sellDex: sellDex.dex,
        buyRouter: buyDex.router,
        sellRouter: sellDex.router,
        profitUSD: profitUSD,
        profitPercent: (profitUSD / flashloanAmount) * 100,
        gasEstimateUSD: gasCostUSD,
        baseTokenAddress: baseTokenAddress,
        targetTokenAddress: targetTokenAddress,
        timestamp: Date.now()
      };
    } catch (error) {
      return null;
    }
  }

  /**
   * Estimate gas cost in USD
   */
  async estimateGasCost() {
    try {
      const gasPrice = await this.provider.getFeeData();
      const gasPriceGwei = parseFloat(ethers.formatUnits(gasPrice.gasPrice, 'gwei'));
      
      // Estimated gas for flashloan arbitrage: ~300,000 gas
      const estimatedGas = 300000;
      const gasCostETH = (gasPriceGwei * estimatedGas) / 1e9;
      
      // Get MATIC/USD price (simplified - in production use price oracle)
      const maticPriceUSD = await this.getMaticPrice();
      
      return gasCostETH * maticPriceUSD;
    } catch (error) {
      return 2; // Default to $2 gas cost
    }
  }

  /**
   * Get MATIC price from CoinGecko
   */
  async getMaticPrice() {
    try {
      const response = await axios.get('https://api.coingecko.com/api/v3/simple/price?ids=matic-network&vs_currencies=usd');
      return response.data['matic-network'].usd;
    } catch (error) {
      return 0.8; // Default MATIC price
    }
  }

  /**
   * Get best opportunities
   */
  getBestOpportunities(limit = 5) {
    return this.opportunities.slice(0, limit);
  }

  /**
   * Check if opportunity is still valid
   */
  async validateOpportunity(opportunity) {
    const age = Date.now() - opportunity.timestamp;
    if (age > 60000) { // 1 minute old
      return false;
    }
    
    // Re-check the opportunity
    const updated = await this.checkTokenPairArbitrage(
      opportunity.baseTokenAddress,
      opportunity.targetTokenAddress,
      opportunity.pair.split('/')[0],
      opportunity.pair.split('/')[1]
    );
    
    return updated && updated.profitUSD >= config.TRADING.MIN_PROFIT_USD;
  }
}

module.exports = OpportunityScanner;

// CLI usage
if (require.main === module) {
  const scanner = new OpportunityScanner();
  
  async function runScan() {
    try {
      await scanner.scanOpportunities();
      const opportunities = scanner.getBestOpportunities();
      
      console.log('\n📊 Best Opportunities:');
      opportunities.forEach((opp, index) => {
        console.log(`${index + 1}. ${opp.pair}: $${opp.profitUSD.toFixed(2)} (${opp.profitPercent.toFixed(2)}%) - ${opp.buyDex} → ${opp.sellDex}`);
      });
      
      if (opportunities.length === 0) {
        console.log('No profitable opportunities found.');
      }
    } catch (error) {
      console.error('Scan failed:', error);
    }
  }
  
  runScan();
}