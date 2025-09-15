/**
 * Multi-Chain Arbitrage Monitor
 * Coordinates arbitrage across Polygon and Avalanche
 */

const { ethers } = require('ethers');
const UltraMicroScanner = require('../polygon/polygonScanner');
const AvalancheScanner = require('../avalanche/avalancheScanner');
const config = require('../polygon/polygonConfig');
const avalancheConfig = require('../avalanche/avalancheConfig');

class MultiChainMonitor {
  constructor() {
    this.polygonScanner = new UltraMicroScanner();
    this.avalancheScanner = new AvalancheScanner();
    
    // Multi-chain statistics
    this.stats = {
      startTime: Date.now(),
      totalScans: 0,
      totalOpportunities: 0,
      totalExecutions: 0,
      totalProfit: 0,
      
      // Chain-specific stats
      polygon: {
        scans: 0,
        opportunities: 0,
        executions: 0,
        profit: 0,
        status: 'initializing'
      },
      avalanche: {
        scans: 0,
        opportunities: 0,
        executions: 0,
        profit: 0,
        status: 'initializing'
      }
    };
    
    // Capital allocation
    this.capitalAllocation = {
      polygon: 0.6, // 60% Polygon (established)
      avalanche: 0.4 // 40% Avalanche (testing)
    };
    
    console.log('🌐 MULTI-CHAIN ARBITRAGE MONITOR');
    console.log('================================');
    console.log('📊 Chains: Polygon + Avalanche');
    console.log('💰 Capital Split: 60% Polygon, 40% Avalanche');
    console.log('🎯 Strategy: Diversified arbitrage opportunities');
  }

  /**
   * Initialize multi-chain monitoring
   */
  async initialize() {
    console.log('🚀 Initializing multi-chain monitor...');
    
    try {
      // Initialize Polygon scanner
      console.log('\n🟣 Initializing Polygon scanner...');
      await this.polygonScanner.initialize();
      this.stats.polygon.status = 'active';
      console.log('✅ Polygon scanner ready');
      
      // Initialize Avalanche scanner
      console.log('\n🏔️ Initializing Avalanche scanner...');
      const avalancheSuccess = await this.avalancheScanner.initialize();
      
      if (avalancheSuccess) {
        this.stats.avalanche.status = 'active';
        console.log('✅ Avalanche scanner ready');
      } else {
        this.stats.avalanche.status = 'error';
        console.log('⚠️ Avalanche scanner failed - continuing with Polygon only');
      }
      
      // Start monitoring loops
      this.startMultiChainMonitoring();
      this.startPerformanceTracking();
      
      console.log('\n✅ Multi-chain monitor initialized');
      return true;
      
    } catch (error) {
      console.error('❌ Multi-chain initialization failed:', error.message);
      return false;
    }
  }

  /**
   * Start multi-chain monitoring loops
   */
  startMultiChainMonitoring() {
    // Monitor Polygon opportunities
    setInterval(async () => {
      if (this.stats.polygon.status === 'active') {
        try {
          const polygonOpps = await this.polygonScanner.scanMicroOpportunities();
          this.updateChainStats('polygon', polygonOpps);
        } catch (error) {
          console.error('Polygon monitoring error:', error.message);
        }
      }
    }, 1000); // Every second

    // Monitor Avalanche opportunities  
    setInterval(async () => {
      if (this.stats.avalanche.status === 'active') {
        try {
          const avalancheOpps = await this.avalancheScanner.scanAvalancheOpportunities();
          this.updateChainStats('avalanche', avalancheOpps);
        } catch (error) {
          console.error('Avalanche monitoring error:', error.message);
        }
      }
    }, 1500); // Every 1.5 seconds (staggered)

    // Cross-chain opportunity analysis
    setInterval(async () => {
      await this.analyzeCrossChainOpportunities();
    }, 5000); // Every 5 seconds
  }

  /**
   * Update chain-specific statistics
   */
  updateChainStats(chain, opportunities) {
    if (!opportunities) return;
    
    this.stats[chain].scans++;
    this.stats.totalScans++;
    
    if (Array.isArray(opportunities) && opportunities.length > 0) {
      this.stats[chain].opportunities += opportunities.length;
      this.stats.totalOpportunities += opportunities.length;
      
      // Process profitable opportunities
      for (const opp of opportunities) {
        if (opp.profitUSD >= (chain === 'polygon' ? config.TRADING.MIN_PROFIT_USD : avalancheConfig.TRADING.MIN_PROFIT_USD)) {
          console.log(`\n🎯 ${chain.toUpperCase()} OPPORTUNITY:`);
          console.log(`💰 Profit: $${opp.profitUSD.toFixed(3)}`);
          console.log(`📊 Pair: ${opp.tokenA || opp.pair || 'Unknown'}`);
          console.log(`⛽ Gas: ${chain === 'polygon' ? '27-30' : '25'} gwei`);
        }
      }
    }
  }

  /**
   * Analyze cross-chain arbitrage opportunities
   */
  async analyzeCrossChainOpportunities() {
    try {
      // Get current prices on both chains for common tokens
      const commonTokens = ['USDC', 'USDT', 'WETH'];
      
      for (const token of commonTokens) {
        const polygonPrice = await this.getPolygonPrice(token);
        const avalanchePrice = await this.getAvalanchePrice(token);
        
        if (polygonPrice && avalanchePrice) {
          const priceDiff = Math.abs(polygonPrice - avalanchePrice);
          const priceDiffPercent = (priceDiff / Math.min(polygonPrice, avalanchePrice)) * 100;
          
          // Alert on significant price differences (potential cross-chain arb)
          if (priceDiffPercent > 2.0) {
            console.log(`\n🌉 CROSS-CHAIN OPPORTUNITY: ${token}`);
            console.log(`🟣 Polygon: $${polygonPrice.toFixed(4)}`);
            console.log(`🏔️ Avalanche: $${avalanchePrice.toFixed(4)}`);
            console.log(`📈 Difference: ${priceDiffPercent.toFixed(2)}%`);
            console.log(`💡 Consider bridge arbitrage (Phase 2 feature)`);
          }
        }
      }
    } catch (error) {
      // Ignore cross-chain analysis errors
    }
  }

  /**
   * Get token price on Polygon
   */
  async getPolygonPrice(token) {
    try {
      // Simplified price fetch - integrate with actual Polygon price feeds
      return null; // Placeholder
    } catch (error) {
      return null;
    }
  }

  /**
   * Get token price on Avalanche  
   */
  async getAvalanchePrice(token) {
    try {
      // Simplified price fetch - integrate with actual Avalanche price feeds
      return null; // Placeholder
    } catch (error) {
      return null;
    }
  }

  /**
   * Start performance tracking and reporting
   */
  startPerformanceTracking() {
    setInterval(() => {
      this.logMultiChainPerformance();
    }, 60000); // Every minute
  }

  /**
   * Log multi-chain performance statistics
   */
  logMultiChainPerformance() {
    const runtime = Date.now() - this.stats.startTime;
    const runtimeMinutes = Math.floor(runtime / 60000);
    
    console.log(`\n🌐 MULTI-CHAIN PERFORMANCE (${runtimeMinutes}m)`);
    console.log(`=====================================`);
    
    // Overall stats
    console.log(`📊 Total Scans: ${this.stats.totalScans}`);
    console.log(`🎯 Total Opportunities: ${this.stats.totalOpportunities}`);
    console.log(`💰 Total Profit: $${this.stats.totalProfit.toFixed(4)}`);
    
    // Chain breakdown
    console.log(`\n🟣 POLYGON:`);
    console.log(`   Status: ${this.stats.polygon.status}`);
    console.log(`   Scans: ${this.stats.polygon.scans}`);
    console.log(`   Opportunities: ${this.stats.polygon.opportunities}`);
    console.log(`   Profit: $${this.stats.polygon.profit.toFixed(4)}`);
    
    console.log(`\n🏔️ AVALANCHE:`);
    console.log(`   Status: ${this.stats.avalanche.status}`);
    console.log(`   Scans: ${this.stats.avalanche.scans}`);
    console.log(`   Opportunities: ${this.stats.avalanche.opportunities}`);
    console.log(`   Profit: $${this.stats.avalanche.profit.toFixed(4)}`);
    
    // Performance analysis
    const polygonOppRate = this.stats.polygon.scans > 0 ? (this.stats.polygon.opportunities / this.stats.polygon.scans * 100) : 0;
    const avalancheOppRate = this.stats.avalanche.scans > 0 ? (this.stats.avalanche.opportunities / this.stats.avalanche.scans * 100) : 0;
    
    console.log(`\n📈 EFFICIENCY:`);
    console.log(`   Polygon Opp Rate: ${polygonOppRate.toFixed(2)}%`);
    console.log(`   Avalanche Opp Rate: ${avalancheOppRate.toFixed(2)}%`);
    
    if (this.stats.avalanche.status === 'active' && avalancheOppRate > polygonOppRate * 1.5) {
      console.log(`💡 Avalanche showing ${(avalancheOppRate / polygonOppRate).toFixed(1)}x better opportunity rate`);
    }
  }

  /**
   * Get comprehensive statistics
   */
  getMultiChainStats() {
    return {
      ...this.stats,
      runtime: Date.now() - this.stats.startTime,
      polygonScanner: this.polygonScanner.stats || {},
      avalancheScanner: this.avalancheScanner.getAvalancheStats ? this.avalancheScanner.getAvalancheStats() : {}
    };
  }

  /**
   * Rebalance capital allocation based on performance
   */
  rebalanceCapitalAllocation() {
    const polygonEfficiency = this.stats.polygon.scans > 0 ? this.stats.polygon.opportunities / this.stats.polygon.scans : 0;
    const avalancheEfficiency = this.stats.avalanche.scans > 0 ? this.stats.avalanche.opportunities / this.stats.avalanche.scans : 0;
    
    if (avalancheEfficiency > polygonEfficiency * 1.5 && this.stats.avalanche.status === 'active') {
      // Shift more capital to Avalanche
      this.capitalAllocation.avalanche = Math.min(0.7, this.capitalAllocation.avalanche + 0.1);
      this.capitalAllocation.polygon = 1 - this.capitalAllocation.avalanche;
      
      console.log(`💡 Rebalanced capital: ${(this.capitalAllocation.polygon * 100).toFixed(0)}% Polygon, ${(this.capitalAllocation.avalanche * 100).toFixed(0)}% Avalanche`);
    }
  }

  /**
   * Emergency shutdown
   */
  async shutdown() {
    console.log('🛑 Shutting down multi-chain monitor...');
    
    // Stop scanners if they have shutdown methods
    if (this.polygonScanner.shutdown) {
      await this.polygonScanner.shutdown();
    }
    
    if (this.avalancheScanner.shutdown) {
      await this.avalancheScanner.shutdown();
    }
    
    console.log('✅ Multi-chain monitor shutdown complete');
  }
}

// Auto-run if script is executed directly
if (require.main === module) {
  const monitor = new MultiChainMonitor();
  
  // Handle graceful shutdown
  process.on('SIGINT', async () => {
    console.log('\n🛑 Received shutdown signal...');
    await monitor.shutdown();
    process.exit(0);
  });
  
  monitor.initialize().then((success) => {
    if (!success) {
      console.error('Failed to initialize multi-chain monitor');
      process.exit(1);
    }
    console.log('🌐 Multi-chain monitor running...');
  });
}

module.exports = MultiChainMonitor;