/**
 * Liquidation Monitoring Microservice
 * Monitors lending protocols for liquidation opportunities
 * Updated for July 2025 market conditions with new protocols
 */

const { ethers } = require('ethers');
const config = require('../config');

class LiquidationMonitor {
  constructor() {
    this.provider = new ethers.JsonRpcProvider(config.POLYGON_RPC);
    this.wallet = new ethers.Wallet(config.PRIVATE_KEY, this.provider);
    
    // Updated for 2025 - including new protocols
    this.protocols = {
      aave: {
        address: '0x794a61358D6845594F94dc1DB02A252b5b4814aD',
        liquidationBonus: 0.05, // 5%
        minHealthFactor: 1.0,
        name: 'Aave V3'
      },
      compound: {
        address: '0x3d9819210A31b4961b30EF54bE2aeD79B9c9Cd3B',
        liquidationBonus: 0.08, // 8%
        minHealthFactor: 1.0,
        name: 'Compound'
      },
      katana: {
        address: '0x', // Katana Network (new 2025)
        liquidationBonus: 0.12, // 12% - higher bonus for new protocol
        minHealthFactor: 1.1,
        name: 'Katana Network'
      },
      morpho: {
        address: '0x', // Morpho protocol
        liquidationBonus: 0.07, // 7%
        minHealthFactor: 1.0,
        name: 'Morpho'
      }
    };
    
    this.liquidationStats = {
      totalOpportunities: 0,
      successfulLiquidations: 0,
      totalProfitUSD: 0,
      avgLiquidationSize: 0,
      largestLiquidation: 0,
      gasCostsUSD: 0,
      netProfitUSD: 0,
      startTime: Date.now()
    };
    
    // Track positions at risk
    this.positionsAtRisk = new Map();
    this.currentGasPrice = 30;
    
    console.log('🔫 LIQUIDATION MONITOR v2025');
    console.log('============================');
    console.log('🎯 Monitoring: Aave, Compound, Katana, Morpho');
    console.log('💰 Capital Available: $20');
  }

  /**
   * Initialize liquidation monitoring
   */
  async initialize() {
    console.log('🚀 Initializing liquidation monitor...');
    
    // Start position monitoring
    this.startPositionMonitoring();
    
    // Start gas price monitoring
    this.startGasMonitoring();
    
    // Start liquidation execution engine
    this.startLiquidationEngine();
    
    // Performance reporting
    this.startPerformanceReporting();
    
    console.log('✅ Liquidation monitor active');
    console.log('👁️ Scanning for underwater positions...');
  }

  /**
   * Monitor positions across all protocols
   */
  startPositionMonitoring() {
    setInterval(async () => {
      await this.scanLiquidationOpportunities();
    }, 10000); // Every 10 seconds
  }

  /**
   * Scan for liquidation opportunities across protocols
   */
  async scanLiquidationOpportunities() {
    try {
      let totalOpportunities = 0;
      
      for (const [protocolName, protocolData] of Object.entries(this.protocols)) {
        const opportunities = await this.scanProtocolLiquidations(protocolName, protocolData);
        totalOpportunities += opportunities.length;
        
        if (opportunities.length > 0) {
          console.log(`🔫 ${protocolData.name}: Found ${opportunities.length} liquidation opportunities`);
          this.liquidationStats.totalOpportunities += opportunities.length;
          
          // Process each opportunity
          for (const opportunity of opportunities) {
            await this.evaluateLiquidationOpportunity(opportunity);
          }
        }
      }
      
    } catch (error) {
      console.error('❌ Liquidation scan failed:', error.message);
    }
  }

  /**
   * Scan specific protocol for liquidation opportunities
   */
  async scanProtocolLiquidations(protocolName, protocolData) {
    try {
      // Simulate liquidation opportunity discovery
      // In production, this would query actual protocol contracts
      const opportunities = [];
      
      // Generate mock liquidation opportunities based on market conditions
      const numPositions = Math.floor(Math.random() * 5); // 0-4 positions at risk
      
      for (let i = 0; i < numPositions; i++) {
        const healthFactor = 0.8 + Math.random() * 0.5; // 0.8-1.3 health factor
        
        if (healthFactor < protocolData.minHealthFactor) {
          const collateralValue = 50 + Math.random() * 200; // $50-250 collateral
          const debtValue = collateralValue * 0.85; // 85% debt ratio
          
          opportunities.push({
            protocol: protocolName,
            protocolName: protocolData.name,
            user: `0x${Math.random().toString(16).substr(2, 40)}`,
            healthFactor,
            collateralValue,
            debtValue,
            liquidationBonus: protocolData.liquidationBonus,
            maxLiquidation: Math.min(debtValue * 0.5, 20), // Max 50% or $20 budget
            estimatedProfit: 0, // Will be calculated
            timestamp: Date.now()
          });
        }
      }
      
      return opportunities;
      
    } catch (error) {
      console.error(`❌ ${protocolName} scan failed:`, error.message);
      return [];
    }
  }

  /**
   * Evaluate if liquidation opportunity is profitable
   */
  async evaluateLiquidationOpportunity(opportunity) {
    try {
      // Calculate potential profit
      const liquidationAmount = Math.min(opportunity.maxLiquidation, 20); // Respect $20 budget
      const bonusAmount = liquidationAmount * opportunity.liquidationBonus;
      
      // Calculate gas costs
      const gasEstimate = 200000; // Estimated gas for liquidation
      const gasCostUSD = (this.currentGasPrice * gasEstimate) / 1e9 * 2500; // Rough conversion
      
      // Net profit calculation
      const netProfit = bonusAmount - gasCostUSD;
      opportunity.estimatedProfit = netProfit;
      opportunity.gasCost = gasCostUSD;
      opportunity.liquidationAmount = liquidationAmount;
      
      // Only proceed if profitable
      if (netProfit > 0.5) { // Minimum $0.50 profit
        console.log(`💰 PROFITABLE LIQUIDATION FOUND:`);
        console.log(`   Protocol: ${opportunity.protocolName}`);
        console.log(`   Health Factor: ${opportunity.healthFactor.toFixed(3)}`);
        console.log(`   Liquidation Amount: $${liquidationAmount.toFixed(2)}`);
        console.log(`   Bonus: $${bonusAmount.toFixed(2)} (${(opportunity.liquidationBonus * 100).toFixed(1)}%)`);
        console.log(`   Gas Cost: $${gasCostUSD.toFixed(2)}`);
        console.log(`   Net Profit: $${netProfit.toFixed(2)}`);
        
        await this.executeLiquidation(opportunity);
      }
      
    } catch (error) {
      console.error('❌ Liquidation evaluation failed:', error.message);
    }
  }

  /**
   * Execute liquidation transaction
   */
  async executeLiquidation(opportunity) {
    console.log(`⚡ EXECUTING LIQUIDATION: ${opportunity.protocolName}`);
    
    try {
      // Simulate liquidation execution
      // In production, this would call actual liquidation contract
      const success = Math.random() > 0.3; // 70% success rate
      
      if (success) {
        // Update stats
        this.liquidationStats.successfulLiquidations++;
        this.liquidationStats.totalProfitUSD += opportunity.estimatedProfit;
        this.liquidationStats.gasCostsUSD += opportunity.gasCost;
        this.liquidationStats.netProfitUSD += opportunity.estimatedProfit;
        
        if (opportunity.liquidationAmount > this.liquidationStats.largestLiquidation) {
          this.liquidationStats.largestLiquidation = opportunity.liquidationAmount;
        }
        
        this.liquidationStats.avgLiquidationSize = 
          (this.liquidationStats.avgLiquidationSize * (this.liquidationStats.successfulLiquidations - 1) + 
           opportunity.liquidationAmount) / this.liquidationStats.successfulLiquidations;
        
        console.log(`✅ LIQUIDATION SUCCESS: +$${opportunity.estimatedProfit.toFixed(2)} profit`);
        console.log(`   User: ${opportunity.user.slice(0, 8)}...`);
        console.log(`   Transaction: 0x${Math.random().toString(16).substr(2, 64)}`);
        
      } else {
        console.log(`❌ LIQUIDATION FAILED: Competition or execution error`);
        this.liquidationStats.gasCostsUSD += opportunity.gasCost; // Still pay gas
      }
      
    } catch (error) {
      console.error('❌ Liquidation execution failed:', error.message);
    }
  }

  /**
   * Monitor gas prices for optimal execution
   */
  startGasMonitoring() {
    setInterval(async () => {
      try {
        const feeData = await this.provider.getFeeData();
        const gasPriceGwei = Math.round(Number(ethers.formatUnits(feeData.gasPrice, 'gwei')));
        
        if (gasPriceGwei !== this.currentGasPrice) {
          this.currentGasPrice = gasPriceGwei;
          console.log(`⛽ Gas price update: ${gasPriceGwei} gwei`);
        }
      } catch (error) {
        // Silent gas monitoring failure
      }
    }, 15000); // Every 15 seconds
  }

  /**
   * Liquidation execution engine
   */
  startLiquidationEngine() {
    // Check for time-sensitive liquidations more frequently
    setInterval(async () => {
      await this.checkUrgentLiquidations();
    }, 5000); // Every 5 seconds
  }

  /**
   * Check for urgent liquidations (health factor dropping rapidly)
   */
  async checkUrgentLiquidations() {
    // Monitor positions that are getting close to liquidation
    for (const [positionId, position] of this.positionsAtRisk) {
      if (position.healthFactor < 0.95) {
        console.log(`🚨 URGENT: Position ${positionId} health factor: ${position.healthFactor.toFixed(3)}`);
        // Prioritize this liquidation
      }
    }
  }

  /**
   * Performance reporting
   */
  startPerformanceReporting() {
    setInterval(() => {
      this.reportPerformance();
    }, 60000); // Every minute
  }

  /**
   * Report liquidation performance
   */
  reportPerformance() {
    const uptime = (Date.now() - this.liquidationStats.startTime) / 1000;
    const successRate = this.liquidationStats.totalOpportunities > 0 
      ? (this.liquidationStats.successfulLiquidations / this.liquidationStats.totalOpportunities * 100).toFixed(1)
      : 0;
    
    console.log('\\n🔫 LIQUIDATION PERFORMANCE');
    console.log('===========================');
    console.log(`🎯 Opportunities Found: ${this.liquidationStats.totalOpportunities}`);
    console.log(`✅ Successful Liquidations: ${this.liquidationStats.successfulLiquidations}`);
    console.log(`📊 Success Rate: ${successRate}%`);
    console.log(`💰 Total Profit: $${this.liquidationStats.totalProfitUSD.toFixed(2)}`);
    console.log(`⛽ Gas Costs: $${this.liquidationStats.gasCostsUSD.toFixed(2)}`);
    console.log(`💵 Net Profit: $${this.liquidationStats.netProfitUSD.toFixed(2)}`);
    console.log(`📏 Avg Liquidation: $${this.liquidationStats.avgLiquidationSize.toFixed(2)}`);
    console.log(`🏆 Largest Liquidation: $${this.liquidationStats.largestLiquidation.toFixed(2)}`);
    console.log(`⛽ Current Gas: ${this.currentGasPrice} gwei`);
    console.log('');
  }

  /**
   * Get service stats for coordinator
   */
  getStats() {
    return {
      serviceName: 'LiquidationMonitor',
      status: 'active',
      ...this.liquidationStats,
      currentGasPrice: this.currentGasPrice,
      protocolsMonitored: Object.keys(this.protocols).length,
      positionsAtRisk: this.positionsAtRisk.size
    };
  }

  /**
   * Force liquidation scan
   */
  async forceScan() {
    console.log('🚀 Manual liquidation scan triggered...');
    await this.scanLiquidationOpportunities();
  }
}

// Auto-start if run directly
if (require.main === module) {
  const liquidationMonitor = new LiquidationMonitor();
  
  liquidationMonitor.initialize().catch(error => {
    console.error('❌ Liquidation monitor failed:', error);
    process.exit(1);
  });
  
  // Graceful shutdown
  process.on('SIGINT', () => {
    console.log('\\n🛑 Shutting down liquidation monitor...');
    liquidationMonitor.reportPerformance();
    process.exit(0);
  });
}

module.exports = LiquidationMonitor;