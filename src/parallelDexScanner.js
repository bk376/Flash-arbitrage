/**
 * Parallel DEX Scanner System
 * Runs separate ultra-fast scanners for each DEX to maintain maximum speed
 */

const { ethers } = require('ethers');
const config = require('./config');
const microConfig = require('./microArbitrageConfig');

class SingleDexScanner {
  constructor(dexName, dexIndex) {
    this.dexName = dexName;
    this.dexIndex = dexIndex;
    this.provider = new ethers.JsonRpcProvider(config.POLYGON_RPC);
    
    // Performance optimization caches (per DEX)
    this.priceCache = new Map();
    this.lastGasUpdate = 0;
    this.currentGasPrice = 30;
    
    // DEX-specific stats
    this.stats = {
      totalScans: 0,
      opportunities: 0,
      executionAttempts: 0,
      successfulTrades: 0,
      totalProfitUSD: 0,
      averageScanTime: 0,
      startTime: Date.now()
    };
    
    console.log(`⚡ ${this.dexName} SCANNER #${this.dexIndex} INITIALIZED`);
  }

  /**
   * Start independent ultra-fast scanning for this DEX
   */
  async startScanning() {
    console.log(`🚀 Starting ${this.dexName} scanner...`);
    
    // Ultra-fast scanning every 50ms
    setInterval(() => {
      this.performDexScan();
    }, microConfig.MICRO_SCANNING.SCAN_INTERVAL_MS);

    // Gas updates every 10 seconds (staggered by DEX index)
    setTimeout(() => {
      setInterval(() => this.updateGasPrice(), 10000);
    }, this.dexIndex * 2000); // Stagger gas updates
  }

  /**
   * Ultra-fast scan specific to this DEX
   */
  async performDexScan() {
    const scanStart = Date.now();
    this.stats.totalScans++;
    
    try {
      // Only scan if gas is reasonable
      if (this.currentGasPrice > microConfig.MICRO_TRADING.MAX_GAS_GWEI) {
        return;
      }
      
      // Scan only priority stablecoin pairs on this DEX
      const opportunities = await this.scanDexOpportunities();
      
      if (opportunities.length > 0) {
        console.log(`🔥 ${this.dexName}: Found ${opportunities.length} opportunities!`);
        this.stats.opportunities += opportunities.length;
        
        // Notify the coordinator about opportunities
        this.notifyCoordinator(opportunities);
      }
      
    } catch (error) {
      // Silent error handling for speed
    }
    
    // Update performance stats
    const scanTime = Date.now() - scanStart;
    this.stats.averageScanTime = (this.stats.averageScanTime + scanTime) / 2;
  }

  /**
   * Scan opportunities specific to this DEX
   */
  async scanDexOpportunities() {
    const opportunities = [];
    
    // Focus on most liquid stablecoin pairs
    const microPairs = [
      ['USDC', 'USDT'],
      ['USDC', 'DAI'], 
      ['USDT', 'DAI']
    ];
    
    for (const [tokenA, tokenB] of microPairs) {
      const opportunity = await this.checkDexArbitrage(tokenA, tokenB);
      if (opportunity) {
        opportunities.push({
          ...opportunity,
          dex: this.dexName,
          scanner: this.dexIndex
        });
      }
    }
    
    return opportunities;
  }

  /**
   * Check arbitrage opportunities within this DEX's price ranges
   */
  async checkDexArbitrage(tokenA, tokenB) {
    try {
      // Use cached prices if available and recent
      const cacheKey = `${tokenA}-${tokenB}`;
      const cached = this.priceCache.get(cacheKey);
      
      if (cached && Date.now() - cached.timestamp < 2000) {
        return this.calculateDexProfit(cached.price, tokenA, tokenB);
      }
      
      // Get price from this specific DEX
      const price = await this.getDexPrice(tokenA, tokenB);
      
      // Cache price for 2 seconds
      this.priceCache.set(cacheKey, {
        price,
        timestamp: Date.now()
      });
      
      return this.calculateDexProfit(price, tokenA, tokenB);
      
    } catch (error) {
      return null;
    }
  }

  /**
   * Get price from this specific DEX
   */
  async getDexPrice(tokenA, tokenB) {
    // DEX-specific price simulation with realistic characteristics
    const dexCharacteristics = {
      'QuickSwap': { baseSpread: 0.01, volatility: 0.008 },
      'SushiSwap': { baseSpread: 0.012, volatility: 0.009 },
      'Uniswap V3': { baseSpread: 0.006, volatility: 0.005 },
      'Curve': { baseSpread: 0.003, volatility: 0.002 },
      'Balancer': { baseSpread: 0.008, volatility: 0.007 }
    };
    
    const chars = dexCharacteristics[this.dexName] || { baseSpread: 0.01, volatility: 0.008 };
    
    return 1.0 + (Math.random() - 0.5) * chars.volatility;
  }

  /**
   * Calculate profit potential for this DEX
   */
  calculateDexProfit(price, tokenA, tokenB) {
    // Look for arbitrage opportunities against other DEXes
    // This would compare with coordinator's price aggregation
    const basePrice = 1.0;
    const priceDiff = Math.abs(price - basePrice);
    
    if (priceDiff < 0.003) { // Minimum 0.3% difference
      return null;
    }
    
    // Calculate for micro trade sizes
    for (const tradeSize of microConfig.MICRO_TRADING.TRADE_SIZES) {
      const grossProfit = tradeSize * priceDiff;
      const gasEstimate = this.currentGasPrice * 100000 / 1e9 * 2500;
      const netProfit = grossProfit - gasEstimate;
      
      if (netProfit >= microConfig.MICRO_TRADING.MIN_PROFIT_USD) {
        return {
          pair: `${tokenA}/${tokenB}`,
          dex: this.dexName,
          price,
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
   * Update gas price for this scanner
   */
  async updateGasPrice() {
    try {
      const feeData = await this.provider.getFeeData();
      const gasPriceGwei = Math.round(Number(ethers.formatUnits(feeData.gasPrice, 'gwei')));
      
      if (gasPriceGwei !== this.currentGasPrice) {
        this.currentGasPrice = gasPriceGwei;
        console.log(`⛽ ${this.dexName}: ${gasPriceGwei} gwei`);
      }
    } catch (error) {
      // Silent gas update failure
    }
  }

  /**
   * Notify coordinator about opportunities
   */
  notifyCoordinator(opportunities) {
    // In production, this would send to message queue or coordinator
    process.emit('opportunity-found', {
      dex: this.dexName,
      scanner: this.dexIndex,
      opportunities
    });
  }

  /**
   * Get scanner stats
   */
  getStats() {
    const uptime = (Date.now() - this.stats.startTime) / 1000;
    const scansPerSecond = this.stats.totalScans / uptime;
    
    return {
      ...this.stats,
      scansPerSecond: scansPerSecond.toFixed(1),
      uptime: uptime.toFixed(0),
      currentGas: this.currentGasPrice
    };
  }
}

class ParallelDexCoordinator {
  constructor() {
    this.scanners = [];
    this.allOpportunities = [];
    this.globalStats = {
      totalScanners: 0,
      totalOpportunities: 0,
      bestOpportunity: null,
      startTime: Date.now()
    };
    
    console.log('🎯 PARALLEL DEX SCANNER COORDINATOR');
    console.log('===================================');
  }

  /**
   * Initialize all DEX scanners in parallel
   */
  async initialize() {
    const dexes = microConfig.MICRO_TARGETS.FOCUS_DEXES;
    
    console.log(`🚀 Initializing ${dexes.length} parallel DEX scanners...`);
    
    // Create and start all scanners
    for (let i = 0; i < dexes.length; i++) {
      const scanner = new SingleDexScanner(dexes[i], i + 1);
      this.scanners.push(scanner);
      
      // Start scanning immediately
      await scanner.startScanning();
    }
    
    this.globalStats.totalScanners = this.scanners.length;
    
    // Set up opportunity coordination
    this.setupOpportunityHandling();
    
    // Start performance monitoring
    this.startPerformanceMonitoring();
    
    console.log(`✅ ${this.scanners.length} parallel scanners active`);
    console.log(`⚡ Each scanner: ${microConfig.MICRO_SCANNING.SCAN_INTERVAL_MS}ms intervals`);
    console.log(`🎯 Total scan rate: ~${(this.scanners.length * 20).toFixed(0)} scans/sec`);
  }

  /**
   * Set up cross-DEX opportunity coordination
   */
  setupOpportunityHandling() {
    process.on('opportunity-found', (data) => {
      this.handleOpportunity(data);
    });
  }

  /**
   * Handle opportunities from individual scanners
   */
  handleOpportunity(data) {
    console.log(`🔥 OPPORTUNITY: ${data.dex} found ${data.opportunities.length} opportunities`);
    
    this.allOpportunities.push(...data.opportunities);
    this.globalStats.totalOpportunities += data.opportunities.length;
    
    // Find best opportunity across all DEXes
    const bestOpportunity = data.opportunities.reduce((best, current) => 
      current.netProfit > (best?.netProfit || 0) ? current : best
    );
    
    if (!this.globalStats.bestOpportunity || 
        bestOpportunity.netProfit > this.globalStats.bestOpportunity.netProfit) {
      this.globalStats.bestOpportunity = bestOpportunity;
      console.log(`🏆 NEW BEST: ${bestOpportunity.dex} - $${bestOpportunity.netProfit.toFixed(4)}`);
    }
  }

  /**
   * Performance monitoring across all scanners
   */
  startPerformanceMonitoring() {
    setInterval(() => {
      console.log('\\n🎯 PARALLEL DEX PERFORMANCE');
      console.log('============================');
      
      let totalScans = 0;
      let totalOpportunities = 0;
      let totalScanRate = 0;
      
      this.scanners.forEach((scanner, index) => {
        const stats = scanner.getStats();
        totalScans += stats.totalScans;
        totalOpportunities += stats.opportunities;
        totalScanRate += parseFloat(stats.scansPerSecond);
        
        console.log(`📊 ${scanner.dexName}: ${stats.totalScans} scans (${stats.scansPerSecond}/sec) | ${stats.opportunities} opportunities | ⛽${stats.currentGas} gwei`);
      });
      
      console.log('----------------------------');
      console.log(`🔍 Total: ${totalScans} scans (${totalScanRate.toFixed(1)}/sec)`);
      console.log(`🎯 Opportunities: ${this.globalStats.totalOpportunities}`);
      console.log(`🏆 Best: ${this.globalStats.bestOpportunity ? 
        `$${this.globalStats.bestOpportunity.netProfit.toFixed(4)} (${this.globalStats.bestOpportunity.dex})` : 
        'None'}`);
      console.log('');
    }, 30000); // Every 30 seconds
  }

  /**
   * Get global coordinator stats
   */
  getGlobalStats() {
    return {
      ...this.globalStats,
      scannerCount: this.scanners.length,
      uptime: (Date.now() - this.globalStats.startTime) / 1000
    };
  }
}

// Auto-start if run directly
if (require.main === module) {
  const coordinator = new ParallelDexCoordinator();
  
  coordinator.initialize().catch(error => {
    console.error('❌ Parallel DEX scanner failed:', error);
    process.exit(1);
  });
  
  // Graceful shutdown
  process.on('SIGINT', () => {
    console.log('\\n🛑 Shutting down parallel DEX scanners...');
    coordinator.scanners.forEach(scanner => {
      const stats = scanner.getStats();
      console.log(`📊 ${scanner.dexName}: ${stats.totalScans} scans, ${stats.opportunities} opportunities`);
    });
    process.exit(0);
  });
}

module.exports = { ParallelDexCoordinator, SingleDexScanner };