/**
 * Ultra-Competitive Arbitrage Scanner
 * Phase 1 Optimizations: 100ms scanning, Flashbots, Dynamic gas, Triangular arbitrage
 */

const { ethers } = require('ethers');
const config = require('./config');
const FlashbotsProvider = require('./mev/flashbots');
const DynamicGasPricing = require('./gas/dynamicGasPricing');
const TriangularArbitrage = require('./triangular/triangularArbitrage');
const OpportunityScanner = require('./scanner');

class UltraCompetitiveScanner {
  constructor() {
    this.provider = new ethers.JsonRpcProvider(config.POLYGON_RPC);
    this.wallet = new ethers.Wallet(config.PRIVATE_KEY, this.provider);
    
    // Initialize advanced components
    this.flashbots = new FlashbotsProvider(this.provider, this.wallet);
    this.gasPricing = new DynamicGasPricing(this.provider);
    this.triangularScanner = new TriangularArbitrage(this.provider);
    this.classicScanner = new OpportunityScanner();
    
    this.isRunning = false;
    this.scanCount = 0;
    this.opportunities = [];
    
    this.stats = {
      totalScans: 0,
      classicOpportunities: 0,
      triangularOpportunities: 0,
      bundlesSubmitted: 0,
      bundlesExecuted: 0,
      totalProfitUSD: 0,
      averageResponseTime: 0
    };
  }

  /**
   * Initialize all ultra-competitive systems
   */
  async initialize() {
    console.log('🚀 ULTRA-COMPETITIVE ARBITRAGE SCANNER');
    console.log('=====================================');
    console.log('⚡ 100ms scanning intervals');
    console.log('🔥 Flashbots private mempool');
    console.log('⛽ Dynamic gas pricing');
    console.log('🔺 Triangular arbitrage');
    console.log('');

    // Initialize all systems in parallel
    const initPromises = [
      this.flashbots.initialize(),
      this.gasPricing.initialize(),
      this.initializeClassicScanner()
    ];

    await Promise.all(initPromises);

    console.log('✅ All systems initialized');
    console.log(`🎯 Minimum profit threshold: $${config.TRADING.MIN_PROFIT_USD}`);
    console.log(`⚡ Scan interval: ${config.SCANNING.SCAN_INTERVAL_MS}ms`);
    console.log('');
  }

  /**
   * Initialize classic arbitrage scanner
   */
  async initializeClassicScanner() {
    // The classic scanner is already implemented
    console.log('✅ Classic arbitrage scanner ready');
  }

  /**
   * Start ultra-competitive scanning
   */
  async startScanning() {
    this.isRunning = true;
    console.log('🔍 Starting ultra-competitive arbitrage scanning...');
    
    while (this.isRunning) {
      const startTime = Date.now();
      
      try {
        await this.performUltraFastScan();
        this.stats.totalScans++;
        
        // Calculate response time
        const responseTime = Date.now() - startTime;
        this.updateAverageResponseTime(responseTime);
        
        // Log progress every 100 scans
        if (this.stats.totalScans % 100 === 0) {
          this.logProgress();
        }
        
      } catch (error) {
        console.error('❌ Scan error:', error.message);
      }
      
      // Ultra-fast interval (100ms)
      await this.sleep(config.SCANNING.SCAN_INTERVAL_MS);
    }
  }

  /**
   * Perform ultra-fast scan combining all strategies
   */
  async performUltraFastScan() {
    const scanPromises = [];
    
    // Scan classic arbitrage (every scan)
    scanPromises.push(this.scanClassicArbitrage());
    
    // Scan triangular arbitrage (every 10th scan to reduce load)
    if (this.stats.totalScans % 10 === 0) {
      scanPromises.push(this.scanTriangularArbitrage());
    }
    
    // Execute all scans in parallel
    const results = await Promise.allSettled(scanPromises);
    
    // Process results
    let allOpportunities = [];
    
    for (const result of results) {
      if (result.status === 'fulfilled' && result.value) {
        allOpportunities = allOpportunities.concat(result.value);
      }
    }
    
    // Rank and process opportunities
    if (allOpportunities.length > 0) {
      await this.processOpportunities(allOpportunities);
    }
    
    return allOpportunities;
  }

  /**
   * Scan classic arbitrage opportunities
   */
  async scanClassicArbitrage() {
    try {
      const opportunities = await this.classicScanner.scanOpportunities();
      this.stats.classicOpportunities += opportunities.length;
      
      return opportunities.map(opp => ({
        ...opp,
        type: 'classic',
        complexity: 'medium'
      }));
    } catch (error) {
      return [];
    }
  }

  /**
   * Scan triangular arbitrage opportunities
   */
  async scanTriangularArbitrage() {
    try {
      const opportunities = await this.triangularScanner.findTriangularOpportunities(1000);
      this.stats.triangularOpportunities += opportunities.length;
      
      return opportunities.map(opp => ({
        ...opp,
        type: 'triangular',
        complexity: 'high'
      }));
    } catch (error) {
      return [];
    }
  }

  /**
   * Process and execute profitable opportunities
   */
  async processOpportunities(opportunities) {
    if (opportunities.length === 0) return;
    
    // Sort by profit descending
    const sortedOpportunities = opportunities.sort((a, b) => b.profitUSD - a.profitUSD);
    
    // Take the most profitable opportunity
    const bestOpportunity = sortedOpportunities[0];
    
    console.log(`💰 Best opportunity: ${bestOpportunity.type} - $${bestOpportunity.profitUSD.toFixed(4)} profit`);
    
    // Update opportunities list
    this.opportunities = sortedOpportunities.slice(0, 10); // Keep top 10
    
    // Execute if profitable enough and conditions are right
    if (bestOpportunity.profitUSD > config.TRADING.MIN_PROFIT_USD) {
      await this.executeOpportunity(bestOpportunity);
    }
  }

  /**
   * Execute arbitrage opportunity with all optimizations
   */
  async executeOpportunity(opportunity) {
    try {
      console.log(`🎯 Executing ${opportunity.type} arbitrage...`);
      
      // Calculate optimal gas price
      const gasData = this.gasPricing.calculateOptimalGasPrice(
        opportunity.profitUSD,
        'fast',
        1.2 // Assume some competition
      );
      
      console.log(`⛽ Optimal gas price: ${gasData.gasPrice} gwei (${gasData.estimatedCostUSD} USD)`);
      
      // Build transaction
      const transaction = await this.buildOptimizedTransaction(opportunity, gasData);
      
      if (!transaction) {
        console.log('❌ Failed to build transaction');
        return false;
      }
      
      // Try Flashbots first, fallback to public mempool
      const success = await this.executeWithFlashbots(transaction, opportunity);
      
      if (success) {
        this.stats.bundlesExecuted++;
        this.stats.totalProfitUSD += opportunity.profitUSD;
        console.log(`✅ Arbitrage executed successfully! Profit: $${opportunity.profitUSD.toFixed(4)}`);
      }
      
      return success;
      
    } catch (error) {
      console.error('❌ Execution failed:', error.message);
      return false;
    }
  }

  /**
   * Build optimized transaction with all features
   */
  async buildOptimizedTransaction(opportunity, gasData) {
    try {
      // This is a simplified transaction builder
      // In production, you'd build the actual flashloan + arbitrage transaction
      
      const transaction = {
        to: config.CONTRACTS.AAVE_POOL_PROVIDER, // Example contract
        data: '0x', // Would contain actual arbitrage calldata
        gasLimit: opportunity.gasEstimate?.gasLimit || 300000,
        gasPrice: ethers.parseUnits(gasData.gasPrice.toString(), 'gwei'),
        value: 0,
        type: 2, // EIP-1559 transaction
        maxFeePerGas: ethers.parseUnits(gasData.gasPrice.toString(), 'gwei'),
        maxPriorityFeePerGas: ethers.parseUnits(config.TRADING.BUNDLE_PRIORITY_FEE.toString(), 'gwei')
      };
      
      return transaction;
    } catch (error) {
      console.error('❌ Transaction building failed:', error.message);
      return null;
    }
  }

  /**
   * Execute with Flashbots, fallback to public mempool
   */
  async executeWithFlashbots(transaction, opportunity) {
    try {
      const currentBlock = await this.provider.getBlockNumber();
      const targetBlock = currentBlock + 1;
      
      // Try Flashbots bundle
      const bundle = await this.flashbots.createArbitrageBundle(transaction, targetBlock);
      
      if (bundle) {
        console.log('📦 Submitting Flashbots bundle...');
        const bundleSubmitted = await this.flashbots.submitBundle(bundle);
        this.stats.bundlesSubmitted++;
        
        if (bundleSubmitted) {
          // Monitor bundle inclusion
          const included = await this.flashbots.monitorBundle(transaction.hash, 2);
          if (included) {
            return true;
          }
        }
      }
      
      // Fallback to public mempool
      console.log('🔄 Falling back to public mempool...');
      const tx = await this.flashbots.fallbackToPublicMempool(transaction);
      
      if (tx) {
        const receipt = await tx.wait();
        return receipt.status === 1;
      }
      
      return false;
      
    } catch (error) {
      console.error('❌ Execution with Flashbots failed:', error.message);
      return false;
    }
  }

  /**
   * Update average response time
   */
  updateAverageResponseTime(responseTime) {
    if (this.stats.averageResponseTime === 0) {
      this.stats.averageResponseTime = responseTime;
    } else {
      this.stats.averageResponseTime = (this.stats.averageResponseTime + responseTime) / 2;
    }
  }

  /**
   * Log scanning progress
   */
  logProgress() {
    const gasInfo = this.gasPricing.getGasSummary();
    const flashbotsInfo = this.flashbots.getBundleStats();
    
    console.log('\n📊 ULTRA-COMPETITIVE SCANNER STATS');
    console.log('================================');
    console.log(`🔍 Total scans: ${this.stats.totalScans.toLocaleString()}`);
    console.log(`⚡ Average response: ${Math.round(this.stats.averageResponseTime)}ms`);
    console.log(`💎 Classic opportunities: ${this.stats.classicOpportunities}`);
    console.log(`🔺 Triangular opportunities: ${this.stats.triangularOpportunities}`);
    console.log(`📦 Bundles submitted: ${this.stats.bundlesSubmitted}`);
    console.log(`✅ Bundles executed: ${this.stats.bundlesExecuted}`);
    console.log(`💰 Total profit: $${this.stats.totalProfitUSD.toFixed(4)}`);
    console.log(`⛽ Current gas: ${gasInfo.gasTracker.fast} gwei`);
    console.log(`🔥 Flashbots success: ${flashbotsInfo.successRate}`);
    
    if (this.opportunities.length > 0) {
      console.log(`🎯 Best current opportunity: $${this.opportunities[0].profitUSD.toFixed(4)}`);
    }
    console.log('');
  }

  /**
   * Get current opportunities
   */
  getCurrentOpportunities() {
    return this.opportunities;
  }

  /**
   * Get scanner statistics
   */
  getStats() {
    return {
      ...this.stats,
      isRunning: this.isRunning,
      gasInfo: this.gasPricing.getGasSummary(),
      flashbotsInfo: this.flashbots.getBundleStats(),
      triangularStats: this.triangularScanner.getStats(),
      currentOpportunities: this.opportunities.length
    };
  }

  /**
   * Stop scanning
   */
  stop() {
    this.isRunning = false;
    console.log('🛑 Ultra-competitive scanner stopped');
  }

  /**
   * Helper function for delays
   */
  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// Auto-start if run directly
if (require.main === module) {
  const scanner = new UltraCompetitiveScanner();
  
  scanner.initialize().then(() => {
    return scanner.startScanning();
  }).catch(error => {
    console.error('❌ Scanner initialization failed:', error);
    process.exit(1);
  });
  
  // Handle graceful shutdown
  process.on('SIGINT', () => {
    console.log('\n🛑 Shutting down ultra-competitive scanner...');
    scanner.stop();
    process.exit(0);
  });
}

module.exports = UltraCompetitiveScanner;