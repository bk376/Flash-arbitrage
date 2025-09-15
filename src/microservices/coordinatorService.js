/**
 * Unified Microservices Coordinator
 * Orchestrates all DeFi strategy microservices
 * Updated for July 2025 multi-strategy approach
 */

const YieldFarmingOptimizer = require('./yieldFarmingService');
const LiquidationMonitor = require('./liquidationService');
const NewChainMEVExtractor = require('./newChainMevService');

class DeFiStrategyCoordinator {
  constructor() {
    this.services = new Map();
    this.globalStats = {
      totalServices: 0,
      totalOpportunities: 0,
      totalProfit: 0,
      bestStrategy: null,
      serviceBreakdown: {},
      startTime: Date.now(),
      capitalAllocated: 20, // $20 total budget
      capitalDistribution: {}
    };
    
    // Capital allocation strategy
    this.capitalAllocation = {
      yieldFarming: 8,    // $8 (40%) - steady yield
      liquidation: 7,     // $7 (35%) - medium-high returns
      newChainMEV: 5      // $5 (25%) - high-risk/high-reward
    };
    
    console.log('🎯 DEFI STRATEGY COORDINATOR v2025');
    console.log('==================================');
    console.log('💰 Total Capital: $20');
    console.log('📊 Strategies: Yield Farming, Liquidation, New Chain MEV');
  }

  /**
   * Initialize all microservices
   */
  async initialize() {
    console.log('🚀 Initializing DeFi strategy coordinator...');
    
    try {
      // Initialize Yield Farming service
      console.log('🌾 Starting Yield Farming Optimizer...');
      const yieldService = new YieldFarmingOptimizer();
      await yieldService.initialize();
      this.services.set('yieldFarming', yieldService);
      this.globalStats.serviceBreakdown.yieldFarming = { profit: 0, opportunities: 0 };
      
      // Initialize Liquidation service
      console.log('🔫 Starting Liquidation Monitor...');
      const liquidationService = new LiquidationMonitor();
      await liquidationService.initialize();
      this.services.set('liquidation', liquidationService);
      this.globalStats.serviceBreakdown.liquidation = { profit: 0, opportunities: 0 };
      
      // Initialize New Chain MEV service
      console.log('⚡ Starting New Chain MEV Extractor...');
      const mevService = new NewChainMEVExtractor();
      await mevService.initialize();
      this.services.set('newChainMEV', mevService);
      this.globalStats.serviceBreakdown.newChainMEV = { profit: 0, opportunities: 0 };
      
      this.globalStats.totalServices = this.services.size;
      
      // Start coordination systems
      this.startGlobalMonitoring();
      this.startCapitalRebalancing();
      this.startPerformanceReporting();
      
      console.log('✅ All microservices initialized');
      console.log('🎯 Multi-strategy DeFi system active');
      this.reportCapitalAllocation();
      
    } catch (error) {
      console.error('❌ Coordinator initialization failed:', error);
      throw error;
    }
  }

  /**
   * Monitor all services and aggregate data
   */
  startGlobalMonitoring() {
    setInterval(async () => {
      await this.aggregateServiceData();
    }, 30000); // Every 30 seconds
  }

  /**
   * Aggregate data from all services
   */
  async aggregateServiceData() {
    try {
      this.globalStats.totalOpportunities = 0;
      this.globalStats.totalProfit = 0;
      let bestServiceProfit = 0;
      let bestService = null;
      
      for (const [serviceName, service] of this.services) {
        const stats = service.getStats();
        
        // Update service breakdown
        let serviceProfit = 0;
        let serviceOpportunities = 0;
        
        switch (serviceName) {
          case 'yieldFarming':
            serviceProfit = stats.totalYieldEarned || 0;
            serviceOpportunities = stats.totalOptimizations || 0;
            break;
          case 'liquidation':
            serviceProfit = stats.netProfitUSD || 0;
            serviceOpportunities = stats.totalOpportunities || 0;
            break;
          case 'newChainMEV':
            serviceProfit = stats.totalProfitUSD || 0;
            serviceOpportunities = stats.totalOpportunities || 0;
            break;
        }
        
        this.globalStats.serviceBreakdown[serviceName] = {
          profit: serviceProfit,
          opportunities: serviceOpportunities,
          status: stats.status || 'active'
        };
        
        this.globalStats.totalOpportunities += serviceOpportunities;
        this.globalStats.totalProfit += serviceProfit;
        
        // Track best performing service
        if (serviceProfit > bestServiceProfit) {
          bestServiceProfit = serviceProfit;
          bestService = serviceName;
        }
      }
      
      this.globalStats.bestStrategy = bestService;
      
    } catch (error) {
      console.error('❌ Service aggregation failed:', error.message);
    }
  }

  /**
   * Dynamic capital rebalancing based on performance
   */
  startCapitalRebalancing() {
    setInterval(async () => {
      await this.rebalanceCapital();
    }, 300000); // Every 5 minutes
  }

  /**
   * Rebalance capital allocation based on performance
   */
  async rebalanceCapital() {
    try {
      console.log('⚖️ REBALANCING CAPITAL ALLOCATION...');
      
      const totalProfit = this.globalStats.totalProfit;
      if (totalProfit === 0) {
        console.log('   No rebalancing needed - no profits yet');
        return;
      }
      
      // Calculate performance ratios
      const performanceRatios = {};
      let totalPerformance = 0;
      
      for (const [serviceName, breakdown] of Object.entries(this.globalStats.serviceBreakdown)) {
        const currentAllocation = this.capitalAllocation[serviceName] || 0;
        const profitRatio = currentAllocation > 0 ? breakdown.profit / currentAllocation : 0;
        performanceRatios[serviceName] = profitRatio;
        totalPerformance += profitRatio;
      }
      
      // Reallocate based on performance (with minimum allocations)
      const minAllocations = { yieldFarming: 3, liquidation: 3, newChainMEV: 2 }; // Minimum $2-3 each
      let remainingCapital = 20 - Object.values(minAllocations).reduce((a, b) => a + b, 0);
      
      for (const [serviceName, minAllocation] of Object.entries(minAllocations)) {
        this.capitalAllocation[serviceName] = minAllocation;
      }
      
      // Distribute remaining capital based on performance
      for (const [serviceName, ratio] of Object.entries(performanceRatios)) {
        if (totalPerformance > 0) {
          const additionalAllocation = (ratio / totalPerformance) * remainingCapital;
          this.capitalAllocation[serviceName] += Math.floor(additionalAllocation);
        }
      }
      
      console.log('✅ Capital rebalanced based on performance');
      this.reportCapitalAllocation();
      
    } catch (error) {
      console.error('❌ Capital rebalancing failed:', error.message);
    }
  }

  /**
   * Performance reporting across all services
   */
  startPerformanceReporting() {
    setInterval(() => {
      this.reportGlobalPerformance();
    }, 120000); // Every 2 minutes
  }

  /**
   * Report global performance across all strategies
   */
  reportGlobalPerformance() {
    const uptime = (Date.now() - this.globalStats.startTime) / 1000;
    const uptimeHours = (uptime / 3600).toFixed(1);
    
    console.log('\\n🎯 GLOBAL DEFI PERFORMANCE');
    console.log('===========================');
    console.log(`⏱️ Uptime: ${uptimeHours} hours`);
    console.log(`💰 Total Profit: $${this.globalStats.totalProfit.toFixed(4)}`);
    console.log(`🎯 Total Opportunities: ${this.globalStats.totalOpportunities}`);
    console.log(`🏆 Best Strategy: ${this.globalStats.bestStrategy || 'None yet'}`);
    console.log(`📊 Active Services: ${this.globalStats.totalServices}`);
    
    console.log('\\n📈 STRATEGY BREAKDOWN:');
    for (const [serviceName, breakdown] of Object.entries(this.globalStats.serviceBreakdown)) {
      const allocation = this.capitalAllocation[serviceName] || 0;
      const roi = allocation > 0 ? ((breakdown.profit / allocation) * 100).toFixed(2) : '0.00';
      const status = breakdown.status === 'active' ? '🟢' : '🔴';
      
      console.log(`   ${status} ${serviceName}:`);
      console.log(`      Capital: $${allocation} | Profit: $${breakdown.profit.toFixed(4)} | ROI: ${roi}%`);
      console.log(`      Opportunities: ${breakdown.opportunities}`);
    }
    
    console.log('\\n💡 RECOMMENDATIONS:');
    this.generateRecommendations();
    console.log('');
  }

  /**
   * Generate strategic recommendations based on performance
   */
  generateRecommendations() {
    const totalProfit = this.globalStats.totalProfit;
    const bestStrategy = this.globalStats.bestStrategy;
    
    if (totalProfit === 0) {
      console.log('   📍 Early stage - monitor all strategies for initial signals');
      console.log('   🔍 New Chain MEV likely to show first results (lower competition)');
      console.log('   💧 Liquidation opportunities may emerge during market volatility');
    } else if (totalProfit < 1) {
      console.log('   📈 Small profits detected - continue monitoring');
      console.log(`   🎯 Focus on optimizing ${bestStrategy} strategy`);
      console.log('   ⚖️ Consider rebalancing capital to best performer');
    } else {
      console.log(`   🚀 Profitable operation - scale ${bestStrategy} strategy`);
      console.log('   💰 Consider adding more capital to successful strategies');
      console.log('   📊 Expand monitoring to additional chains/protocols');
    }
  }

  /**
   * Report capital allocation
   */
  reportCapitalAllocation() {
    console.log('\\n💰 CAPITAL ALLOCATION:');
    console.log('======================');
    let totalAllocated = 0;
    
    for (const [strategy, amount] of Object.entries(this.capitalAllocation)) {
      const percentage = (amount / 20 * 100).toFixed(0);
      console.log(`   ${strategy}: $${amount} (${percentage}%)`);
      totalAllocated += amount;
    }
    
    console.log(`   Total: $${totalAllocated}/20`);
    console.log('');
  }

  /**
   * Manual service control
   */
  async forceServiceScan(serviceName) {
    const service = this.services.get(serviceName);
    if (service && service.forceScan) {
      console.log(`🚀 Manual scan triggered for ${serviceName}...`);
      await service.forceScan();
    } else {
      console.log(`❌ Service ${serviceName} not found or doesn't support manual scan`);
    }
  }

  /**
   * Get comprehensive system status
   */
  getSystemStatus() {
    return {
      coordinator: {
        uptime: (Date.now() - this.globalStats.startTime) / 1000,
        totalServices: this.globalStats.totalServices,
        globalStats: this.globalStats
      },
      services: Object.fromEntries(
        Array.from(this.services.entries()).map(([name, service]) => [
          name, 
          service.getStats()
        ])
      ),
      capitalAllocation: this.capitalAllocation
    };
  }

  /**
   * Emergency shutdown
   */
  async shutdown() {
    console.log('🛑 EMERGENCY SHUTDOWN - Stopping all services...');
    
    // Final performance report
    await this.aggregateServiceData();
    this.reportGlobalPerformance();
    
    console.log('💰 FINAL CAPITAL STATUS:');
    console.log(`   Starting Capital: $20.00`);
    console.log(`   Total Profit: $${this.globalStats.totalProfit.toFixed(4)}`);
    console.log(`   Final Capital: $${(20 + this.globalStats.totalProfit).toFixed(4)}`);
    console.log(`   ROI: ${((this.globalStats.totalProfit / 20) * 100).toFixed(2)}%`);
    
    process.exit(0);
  }
}

// Auto-start if run directly
if (require.main === module) {
  const coordinator = new DeFiStrategyCoordinator();
  
  coordinator.initialize().catch(error => {
    console.error('❌ DeFi strategy coordinator failed:', error);
    process.exit(1);
  });
  
  // Graceful shutdown
  process.on('SIGINT', () => {
    coordinator.shutdown();
  });
}

module.exports = DeFiStrategyCoordinator;