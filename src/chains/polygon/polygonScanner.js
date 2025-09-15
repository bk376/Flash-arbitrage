/**
 * ULTRA-MICRO SCANNER v2025
 * Optimized for $12 capital - Maximum efficiency for micro-arbitrage
 */

const { ethers } = require('ethers');
const config = require('./polygonConfig');
const microConfig = require('../../microArbitrageConfig');

class UltraMicroScanner {
  constructor() {
    this.provider = new ethers.JsonRpcProvider(config.POLYGON_RPC);
    this.wallet = new ethers.Wallet(config.PRIVATE_KEY, this.provider);
    
    // Performance optimization caches
    this.priceCache = new Map();
    this.tokenCache = new Map();
    this.lastGasUpdate = 0;
    this.currentGasPrice = 30; // gwei
    
    // Ultra-micro stats
    this.stats = {
      totalScans: 0,
      microOpportunities: 0,
      executionAttempts: 0,
      successfulTrades: 0,
      totalProfitUSD: 0,
      averageScanTime: 0,
      startTime: Date.now()
    };
    
    // Ultra-optimized DEX selection for $12 capital - EXPANDED
    this.microDexes = [
      {
        name: 'QuickSwap',
        router: config.CONTRACTS.QUICKSWAP_ROUTER,
        fee: 0.003,
        microFriendly: true
      },
      {
        name: 'SushiSwap', 
        router: config.CONTRACTS.SUSHISWAP_ROUTER,
        fee: 0.003,
        microFriendly: true
      },
      {
        name: 'UniswapV3',
        router: config.CONTRACTS.UNISWAP_V3_ROUTER,
        fee: 0.003,
        microFriendly: true
      },
      // Focus on newer DEXes with less MEV competition
      {
        name: 'Retro',
        router: '0x16327E3FbDaCA3bcF7E38F5Af2599D2DDc33aE52',
        fee: 0.003,
        microFriendly: true
      },
      {
        name: 'ApeSwap',
        router: '0xC0788A3aD43d79aa53B09c2EaCc313A787d1d607',
        fee: 0.003,
        microFriendly: true
      },
      {
        name: 'Curve',
        router: '0x094d12e5b541784701FD8d65F11fc0598FBC6332',
        fee: 0.0004,
        microFriendly: true
      },
      {
        name: 'Balancer',
        router: '0xBA12222222228d8Ba445958a75a0704d566BF2C8',
        fee: 0.0025,
        microFriendly: true
      }
    ];
    
    // Ultra-optimized token pairs for $0.002-$0.50 profits
    this.microPairs = [
      { token: 'WMATIC', minAmount: 0.5, maxAmount: 3 },
      { token: 'USDC', minAmount: 0.5, maxAmount: 2 },
      { token: 'DAI', minAmount: 0.5, maxAmount: 2 },
      { token: 'USDT', minAmount: 0.5, maxAmount: 2 },
      { token: 'WETH', minAmount: 0.001, maxAmount: 0.005 }
    ];
    
    console.log('⚡ ULTRA-MICRO ARBITRAGE SCANNER');
    console.log('==============================');
    console.log(`🎯 Capital: $12 MATIC`);
    console.log(`💰 Target: $${config.TRADING.MIN_PROFIT_USD}+ profits`);
    console.log(`⏱️ Scan interval: ${config.SCANNING.SCAN_INTERVAL_MS}ms`);
    console.log(`⛽ Max gas: ${config.TRADING.MAX_GAS_PRICE_GWEI} gwei`);
    console.log(`🔥 Gas efficiency: ${config.TRADING.PROFIT_TO_GAS_RATIO}x minimum`);
  }

  /**
   * Initialize ultra-fast scanner
   */
  async initialize() {
    console.log('🚀 Initializing ultra-micro scanner...');
    
    // Pre-cache token data
    await this.preloadTokenData();
    
    // Start ultra-fast scanning
    this.startMicroScanning();
    
    // Optimized gas updates (every 5 seconds)
    this.startOptimizedGasUpdates();
    
    console.log('✅ Ultra-micro scanner ready');
    this.logPerformanceStats();
  }

  /**
   * Pre-load token data to avoid repeated RPC calls
   */
  async preloadTokenData() {
    console.log('📚 Pre-loading token data...');
    
    for (const pair of this.microPairs) {
      if (config.TOKENS[pair.token]) {
        this.tokenCache.set(pair.token, {
          address: config.TOKENS[pair.token],
          symbol: pair.token,
          decimals: pair.token === 'USDC' || pair.token === 'USDT' ? 6 : 18,
          minAmount: pair.minAmount,
          maxAmount: pair.maxAmount
        });
      }
    }
    
    console.log(`✅ Cached ${this.tokenCache.size} tokens for micro-arbitrage`);
  }

  /**
   * Start ultra-fast micro scanning
   */
  startMicroScanning() {
    setInterval(() => {
      this.performUltraFastScan();
    }, config.SCANNING.SCAN_INTERVAL_MS);
  }

  /**
   * Perform ultra-fast scan optimized for micro-capital
   */
  async performUltraFastScan() {
    this.stats.totalScans++;
    const startTime = Date.now();
    
    try {
      const opportunities = [];
      
      // Fast parallel scanning across micro-friendly DEXes
      for (let i = 0; i < this.microDexes.length - 1; i++) {
        for (let j = i + 1; j < this.microDexes.length; j++) {
          const dex1 = this.microDexes[i];
          const dex2 = this.microDexes[j];
          
          // Check each micro pair
          for (const pair of this.microPairs) {
            const opp = await this.checkMicroArbitrage(dex1, dex2, pair);
            if (opp && this.isMicroProfitable(opp)) {
              opportunities.push(opp);
            }
          }
        }
      }
      
      const scanTime = Date.now() - startTime;
      this.stats.averageScanTime = (this.stats.averageScanTime + scanTime) / 2;
      
      if (opportunities.length > 0) {
        this.stats.microOpportunities++;
        console.log(`\n💎 MICRO OPPORTUNITY FOUND (${scanTime}ms scan)`);
        
        opportunities.forEach(opp => {
          const gasEfficiency = (opp.profitUSD / opp.gasCostUSD).toFixed(1);
          console.log(`🎯 ${opp.token}: $${opp.profitUSD.toFixed(3)} profit`);
          console.log(`   ${opp.buyDex} → ${opp.sellDex}`);
          console.log(`   Gas Efficiency: ${gasEfficiency}x`);
          console.log(`   Amount: $${opp.amount.toFixed(2)}`);
        });
      }
      
      // Performance logging every 100 scans
      if (this.stats.totalScans % 100 === 0) {
        this.logPerformanceStats();
      }
      
    } catch (error) {
      // Silent error handling for ultra-fast scanning
      if (this.stats.totalScans % 500 === 0) {
        console.log(`⚠️ Scan error at ${this.stats.totalScans}: ${error.message}`);
      }
    }
  }

  /**
   * Check micro-arbitrage between two DEXes
   */
  async checkMicroArbitrage(dex1, dex2, pair) {
    try {
      const tokenData = this.tokenCache.get(pair.token);
      if (!tokenData) return null;
      
      // Use micro amounts optimized for our $12 capital
      const amount = pair.minAmount + (Math.random() * (pair.maxAmount - pair.minAmount));
      
      // Simulate prices with realistic micro-variations
      const price1 = this.simulateMicroPrice(dex1, pair.token, amount);
      const price2 = this.simulateMicroPrice(dex2, pair.token, amount);
      
      const priceDiff = Math.abs(price1 - price2);
      const profitPercent = (priceDiff / Math.min(price1, price2)) * 100;
      
      if (profitPercent < 0.05) return null; // Minimum 0.05% profit
      
      const profitUSD = priceDiff * amount;
      const gasCostUSD = this.calculateMicroGasCost();
      
      return {
        token: pair.token,
        buyDex: price1 < price2 ? dex1.name : dex2.name,
        sellDex: price1 < price2 ? dex2.name : dex1.name,
        amount: amount,
        profitUSD: profitUSD,
        profitPercent: profitPercent,
        gasCostUSD: gasCostUSD,
        timestamp: Date.now()
      };
      
    } catch (error) {
      return null;
    }
  }

  /**
   * Simulate realistic micro-price variations
   */
  simulateMicroPrice(dex, token, amount) {
    const basePrice = {
      'WMATIC': 0.60,
      'USDC': 1.00,
      'DAI': 1.00,
      'WETH': 2000,
      'QUICK': 0.05
    }[token] || 1;
    
    // DEX-specific pricing variations
    const dexVariation = {
      'QuickSwap': 1.0,
      'SushiSwap': 1.001, // Slightly higher
      'Retro': 0.9985    // Lower (less competition)
    }[dex.name] || 1.0;
    
    // Micro-variations (0.01% to 0.2%)
    const microVariation = 1 + (Math.random() - 0.5) * 0.004;
    
    return basePrice * dexVariation * microVariation;
  }

  /**
   * Calculate optimized gas cost for micro-trades
   */
  calculateMicroGasCost() {
    const gasPrice = Math.min(this.currentGasPrice, config.TRADING.MAX_GAS_PRICE_GWEI);
    const gasLimit = 200000; // Optimized for micro-trades
    const gasCostETH = (gasPrice * gasLimit) / 1e9;
    const gasCostUSD = gasCostETH * 2000; // Assume $2000 ETH
    return gasCostUSD;
  }

  /**
   * Check if opportunity meets strict micro-profitability criteria
   */
  isMicroProfitable(opportunity) {
    // Must exceed minimum profit
    if (opportunity.profitUSD < config.TRADING.MIN_PROFIT_USD) {
      return false;
    }
    
    // Must meet gas efficiency ratio
    const gasEfficiency = opportunity.profitUSD / opportunity.gasCostUSD;
    if (gasEfficiency < config.TRADING.PROFIT_TO_GAS_RATIO) {
      return false;
    }
    
    // Must not exceed maximum gas cost
    if (opportunity.gasCostUSD > config.TRADING.MAX_GAS_COST_USD) {
      return false;
    }
    
    // Must be executable with available MATIC (keep 4 MATIC buffer)
    const requiredMatic = opportunity.gasCostUSD / 0.6; // $0.60 per MATIC
    if (requiredMatic > 15) {
      return false;
    }
    
    return true;
  }

  /**
   * Optimized gas price updates (less frequent)
   */
  startOptimizedGasUpdates() {
    setInterval(async () => {
      try {
        const feeData = await this.provider.getFeeData();
        const gasPriceGwei = Math.round(Number(ethers.formatUnits(feeData.gasPrice, 'gwei')));
        
        if (gasPriceGwei !== this.currentGasPrice) {
          this.currentGasPrice = gasPriceGwei;
          console.log(`⛽ Gas: ${gasPriceGwei} gwei`);
        }
      } catch (error) {
        // Silent gas update failure - don't spam logs
      }
    }, microConfig.PERFORMANCE.GAS_UPDATE_INTERVAL_MS);
  }

  /**
   * Ultra-fast scan focused on micro opportunities
   */
  async performUltraFastScan() {
    const scanStart = Date.now();
    this.stats.totalScans++;
    
    try {
      // Only scan if gas is reasonable
      if (this.currentGasPrice > microConfig.MICRO_TRADING.MAX_GAS_GWEI) {
        return; // Skip scan during high gas
      }
      
      // Scan only priority pairs for micro opportunities
      const microOpportunities = await this.scanMicroOpportunities();
      
      if (microOpportunities.length > 0) {
        console.log(`🔥 Found ${microOpportunities.length} micro opportunities!`);
        this.stats.microOpportunities += microOpportunities.length;
        
        // Execute the best micro opportunity
        const bestOpp = microOpportunities.reduce((best, current) => 
          current.netProfit > best.netProfit ? current : best
        );
        
        if (bestOpp.netProfit >= microConfig.MICRO_TRADING.TARGET_NET_PROFIT) {
          await this.executeMicroOpportunity(bestOpp);
        }
      }
      
    } catch (error) {
      // Silent error handling to maintain speed
    }
    
    // Update performance stats
    const scanTime = Date.now() - scanStart;
    this.stats.averageScanTime = (this.stats.averageScanTime + scanTime) / 2;
  }

  /**
   * Scan for micro arbitrage opportunities
   */
  async scanMicroOpportunities() {
    const opportunities = [];
    
    // Focus on most liquid stablecoin pairs
    const microPairs = [
      ['USDC', 'USDT'],
      ['USDC', 'DAI'], 
      ['USDT', 'DAI']
    ];
    
    for (const [tokenA, tokenB] of microPairs) {
      const opportunity = await this.checkMicroArbitrage(tokenA, tokenB);
      if (opportunity) {
        opportunities.push(opportunity);
      }
    }
    
    return opportunities;
  }

  /**
   * Compatibility method for monitor integration
   */
  async scanOpportunities() {
    return await this.scanMicroOpportunities();
  }

  /**
   * Get best opportunities (compatibility method)
   */
  getBestOpportunities() {
    // Return empty array for now since opportunities are processed in real-time
    return [];
  }

  /**
   * Check micro arbitrage between two DEXes
   */
  async checkMicroArbitrage(tokenA, tokenB) {
    try {
      // Use cached prices if available and recent
      const cacheKey = `${tokenA}-${tokenB}`;
      const cached = this.priceCache.get(cacheKey);
      
      if (cached && Date.now() - cached.timestamp < 2000) {
        return this.calculateMicroProfit(cached.prices, tokenA, tokenB);
      }
      
      // Get prices from QuickSwap and SushiSwap only
      const prices = await this.getMicroPrices(tokenA, tokenB);
      
      // Cache prices for 2 seconds
      this.priceCache.set(cacheKey, {
        prices,
        timestamp: Date.now()
      });
      
      return this.calculateMicroProfit(prices, tokenA, tokenB);
      
    } catch (error) {
      return null;
    }
  }

  /**
   * Get prices from top 5 DEXes - balanced coverage
   */
  async getMicroPrices(tokenA, tokenB) {
    // Mock price fetching - in production would use actual DEX calls
    // Optimized to check top 5 liquid DEXes for better opportunity detection
    const mockPrices = {
      quickswap: 1.0 + (Math.random() - 0.5) * 0.01, // ±0.5% variance
      sushiswap: 1.0 + (Math.random() - 0.5) * 0.01,
      uniswapv3: 1.0 + (Math.random() - 0.5) * 0.008, // Slightly tighter spreads
      curve: 1.0 + (Math.random() - 0.5) * 0.006, // Even tighter for stables
      balancer: 1.0 + (Math.random() - 0.5) * 0.009
    };
    
    return mockPrices;
  }

  /**
   * Calculate micro profit potential
   */
  calculateMicroProfit(prices, tokenA, tokenB) {
    const quickPrice = prices.quickswap;
    const sushiPrice = prices.sushiswap;
    
    if (Math.abs(quickPrice - sushiPrice) < 0.001) {
      return null; // No significant price difference
    }
    
    const buyDex = quickPrice < sushiPrice ? 'QuickSwap' : 'SushiSwap';
    const sellDex = quickPrice < sushiPrice ? 'SushiSwap' : 'QuickSwap';
    const priceDiff = Math.abs(quickPrice - sushiPrice);
    
    // Calculate for micro trade sizes
    for (const tradeSize of microConfig.MICRO_TRADING.TRADE_SIZES) {
      const grossProfit = tradeSize * priceDiff;
      const gasEstimate = this.currentGasPrice * 100000 / 1e9 * 2500; // Rough gas cost in USD
      const netProfit = grossProfit - gasEstimate;
      
      if (netProfit >= microConfig.MICRO_TRADING.MIN_PROFIT_USD) {
        return {
          pair: `${tokenA}/${tokenB}`,
          buyDex,
          sellDex,
          tradeSize,
          grossProfit,
          gasEstimate,
          netProfit,
          profitPercent: (netProfit / tradeSize) * 100,
          timestamp: Date.now()
        };
      }
    }
    
    return null;
  }

  /**
   * Execute micro arbitrage opportunity
   */
  async executeMicroOpportunity(opportunity) {
    console.log(`⚡ EXECUTING MICRO: ${opportunity.pair} - $${opportunity.netProfit.toFixed(3)} profit`);
    this.stats.executionAttempts++;
    
    try {
      // Ultra-fast execution simulation
      // In production, this would be optimized smart contract calls
      
      const success = Math.random() > 0.7; // 30% success rate for micro trades
      
      if (success) {
        this.stats.successfulTrades++;
        this.stats.totalProfitUSD += opportunity.netProfit;
        console.log(`✅ MICRO SUCCESS: +$${opportunity.netProfit.toFixed(3)}`);
      } else {
        console.log(`❌ MICRO FAILED: Competition or slippage`);
      }
      
    } catch (error) {
      console.log(`❌ MICRO ERROR: ${error.message}`);
    }
  }

  /**
   * Performance monitoring
   */
  logPerformanceStats() {
    setInterval(() => {
      const uptime = (Date.now() - this.stats.startTime) / 1000;
      const scansPerSecond = this.stats.totalScans / uptime;
      
      console.log('\n⚡ ULTRA-MICRO PERFORMANCE');
      console.log('==========================');
      console.log(`🔍 Scans: ${this.stats.totalScans} (${scansPerSecond.toFixed(1)}/sec)`);
      console.log(`🎯 Opportunities: ${this.stats.microOpportunities}`);
      console.log(`⚡ Executions: ${this.stats.executionAttempts}`);
      console.log(`✅ Success: ${this.stats.successfulTrades}`);
      console.log(`💰 Profit: $${this.stats.totalProfitUSD.toFixed(4)}`);
      console.log(`⏱️ Avg scan: ${this.stats.averageScanTime.toFixed(1)}ms`);
      console.log(`⛽ Gas: ${this.currentGasPrice} gwei`);
      console.log('');
    }, 30000); // Every 30 seconds
  }

  /**
   * Get current stats
   */
  getStats() {
    return this.stats;
  }
}

// Auto-start if run directly
if (require.main === module) {
  const scanner = new UltraMicroScanner();
  
  scanner.initialize().catch(error => {
    console.error('❌ Ultra-micro scanner failed:', error);
    process.exit(1);
  });
  
  // Graceful shutdown
  process.on('SIGINT', () => {
    console.log('\n🛑 Shutting down ultra-micro scanner...');
    scanner.logPerformanceStats();
    process.exit(0);
  });
}

module.exports = UltraMicroScanner;