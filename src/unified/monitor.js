/**
 * Unified DeFi Opportunity Monitor
 * Combines arbitrage and liquidation strategies with AI-powered execution
 */

const cron = require('node-cron');
const UnifiedOpportunityEngine = require('./opportunityEngine');
const AIDataBridge = require('../../webapp/lib/aiDataBridge');

class UnifiedDeFiMonitor {
  constructor() {
    this.opportunityEngine = new UnifiedOpportunityEngine();
    this.dataBridge = new AIDataBridge();
    this.isExecuting = false;
    this.scanCount = 0;
    
    console.log('🎯 Unified DeFi Opportunity Platform Initialized');
    console.log('   Strategies: Arbitrage + Liquidations');
    console.log('   AI: Groq + Local Intelligence');
    console.log('   Chains: Polygon + Base');
  }

  /**
   * Start unified monitoring
   */
  startUnifiedMonitoring() {
    console.log('\n🚀 STARTING UNIFIED DEFI PLATFORM');
    console.log('=======================================');
    console.log('💎 Scanning: Arbitrage + Liquidation opportunities');
    console.log('🤖 AI Selection: Execute most profitable strategy');
    console.log('📊 Dashboard: Real-time unified view');
    console.log('⚡ Execution: Automated based on AI scoring');
    console.log('');

    // Initialize dashboard
    this.dataBridge.updateSystemStatus('online', 'Unified Platform');
    
    // Start scanning every 30 seconds
    this.startPeriodicScanning();
    
    // Start execution monitoring every 10 seconds
    this.startExecutionMonitoring();
    
    console.log('✅ Unified platform active - monitoring both strategies');
    console.log('🔄 Scan interval: 30s | Execution check: 10s');
    console.log('');
  }

  /**
   * Start periodic scanning for all opportunity types
   */
  startPeriodicScanning() {
    // Scan every 30 seconds
    cron.schedule('*/30 * * * * *', async () => {
      if (this.isExecuting) {
        console.log('⏳ Execution in progress, skipping scan...');
        return;
      }

      await this.performUnifiedScan();
    });
  }

  /**
   * Start execution monitoring (checks for executable opportunities)
   */
  startExecutionMonitoring() {
    // Check for execution opportunities every 10 seconds
    cron.schedule('*/10 * * * * *', async () => {
      if (this.isExecuting) return;

      const bestOpp = this.opportunityEngine.getBestOpportunity();
      if (bestOpp) {
        await this.executeOpportunity(bestOpp);
      }
    });
  }

  /**
   * Perform unified scan of all strategies
   */
  async performUnifiedScan() {
    this.scanCount++;
    
    try {
      console.log(`\n🎯 UNIFIED SCAN #${this.scanCount} - ${new Date().toLocaleTimeString()}`);
      console.log('🔍 Scanning: Arbitrage (20+ DEXes) + Liquidations (Aave)');
      
      // Scan all opportunity types
      const opportunities = await this.opportunityEngine.scanAllOpportunities();
      
      if (opportunities.length === 0) {
        console.log('😔 No opportunities found across all strategies');
        this.dataBridge.addScanActivity(['arbitrage', 'liquidation'], 0);
        return;
      }

      // Display opportunities by strategy
      this.displayOpportunityBreakdown(opportunities);
      
      // Update dashboard
      this.updateUnifiedDashboard(opportunities);
      
    } catch (error) {
      console.error('❌ Unified scan failed:', error.message);
    }
  }

  /**
   * Display breakdown of opportunities by strategy
   */
  displayOpportunityBreakdown(opportunities) {
    const arbitrageOpps = opportunities.filter(opp => opp.type === 'arbitrage');
    const liquidationOpps = opportunities.filter(opp => opp.type === 'liquidation');
    
    console.log('\n📊 OPPORTUNITY BREAKDOWN:');
    console.log(`├─ 🔄 Arbitrage: ${arbitrageOpps.length} opportunities`);
    console.log(`└─ ⚡ Liquidations: ${liquidationOpps.length} opportunities`);
    
    if (opportunities.length > 0) {
      console.log('\n🏆 TOP 3 OPPORTUNITIES (AI Ranked):');
      opportunities.slice(0, 3).forEach((opp, index) => {
        const emoji = index === 0 ? '🥇' : index === 1 ? '🥈' : '🥉';
        console.log(`${emoji} ${opp.type.toUpperCase()}: ${opp.pair} - $${opp.profitUSD.toFixed(2)}`);
        console.log(`   🧠 AI Score: ${opp.aiScore}/100 (${opp.aiAction}) - ${opp.aiReasoning}`);
        console.log(`   📈 Expected Value: $${opp.expectedValue.toFixed(2)}`);
        console.log(`   ⏱️  Success Rate: ${(opp.successProbability * 100).toFixed(0)}%`);
        console.log('');
      });
    }
  }

  /**
   * Execute the best opportunity
   */
  async executeOpportunity(opportunity) {
    if (this.isExecuting) return;
    
    this.isExecuting = true;
    
    try {
      console.log(`\n🚀 UNIFIED EXECUTION: ${opportunity.type.toUpperCase()}`);
      console.log(`💎 Opportunity: ${opportunity.pair}`);
      console.log(`💰 Profit: $${opportunity.profitUSD.toFixed(2)}`);
      console.log(`🧠 AI Score: ${opportunity.aiScore}/100`);
      console.log(`🎯 Strategy: ${opportunity.type} (AI selected as best)`);
      console.log(`💡 Reasoning: ${opportunity.aiReasoning}`);
      
      // Execute using the opportunity engine
      const result = await this.opportunityEngine.executeBestOpportunity();
      
      if (result && result.success) {
        console.log(`✅ UNIFIED EXECUTION SUCCESS!`);
        console.log(`💰 Profit: $${result.profit.toFixed(2)}`);
        console.log(`📈 Total Platform Profit: $${this.getUnifiedStats().totalProfit.toFixed(2)}`);
        
        // Update dashboard with success
        this.dataBridge.updateTradeResult(opportunity, true, result.profit);
        
      } else {
        console.log(`❌ UNIFIED EXECUTION FAILED`);
        console.log(`💡 AI will learn from this result`);
        
        // Update dashboard with failure
        this.dataBridge.updateTradeResult(opportunity, false);
      }
      
    } catch (error) {
      console.error('❌ Unified execution error:', error.message);
    } finally {
      this.isExecuting = false;
      console.log('─'.repeat(60));
    }
  }

  /**
   * Update unified dashboard
   */
  updateUnifiedDashboard(opportunities) {
    const stats = this.getUnifiedStats();
    
    // Update AI insights
    const bestStrategy = stats.bestStrategy;
    const insights = {
      marketTiming: 6,
      recommendedThreshold: 5,
      bestChains: ['polygon', 'base'],
      reasoning: `AI recommends focusing on ${bestStrategy} strategy. Found ${opportunities.length} total opportunities.`,
      lastAnalysis: new Date().toISOString()
    };
    
    this.dataBridge.updateAIInsights(insights);
    
    // Add scan activity
    this.dataBridge.addScanActivity(['arbitrage', 'liquidation'], opportunities.length);
    
    console.log('📱 Unified dashboard updated');
  }

  /**
   * Get unified statistics
   */
  getUnifiedStats() {
    return this.opportunityEngine.getUnifiedStats();
  }

  /**
   * Get current status summary
   */
  getStatusSummary() {
    const stats = this.getUnifiedStats();
    const opportunities = this.opportunityEngine.allOpportunities;
    
    return {
      platform: 'Unified DeFi Opportunity Platform',
      strategies: ['arbitrage', 'liquidation'],
      totalScans: stats.totalScans,
      currentOpportunities: opportunities.length,
      totalProfit: stats.totalProfit,
      successRate: stats.successRate,
      bestStrategy: stats.bestStrategy,
      isActive: true,
      lastScan: new Date().toISOString()
    };
  }

  /**
   * Display live status
   */
  displayLiveStatus() {
    const status = this.getStatusSummary();
    const opportunities = this.opportunityEngine.allOpportunities.slice(0, 3);
    
    console.log('\n🎯 UNIFIED PLATFORM STATUS');
    console.log('============================');
    console.log(`📊 Total Scans: ${status.totalScans}`);
    console.log(`💎 Active Opportunities: ${status.currentOpportunities}`);
    console.log(`💰 Total Profit: $${status.totalProfit.toFixed(2)}`);
    console.log(`📈 Success Rate: ${(status.successRate * 100).toFixed(1)}%`);
    console.log(`🏆 Best Strategy: ${status.bestStrategy}`);
    console.log(`⏰ Last Scan: ${new Date(status.lastScan).toLocaleTimeString()}`);
    
    if (opportunities.length > 0) {
      console.log('\n🔥 LIVE OPPORTUNITIES:');
      opportunities.forEach((opp, index) => {
        console.log(`${index + 1}. ${opp.type}: ${opp.pair} - $${opp.profitUSD.toFixed(2)} (${opp.aiScore}/100)`);
      });
    } else {
      console.log('\n⏳ Scanning for opportunities...');
    }
    
    console.log('');
  }

  /**
   * Start live status updates
   */
  startLiveStatusUpdates() {
    // Display status every 2 minutes
    cron.schedule('*/2 * * * *', () => {
      this.displayLiveStatus();
    });
  }
}

module.exports = UnifiedDeFiMonitor;

// CLI usage
if (require.main === module) {
  require('dotenv').config();
  
  const monitor = new UnifiedDeFiMonitor();
  
  // Handle graceful shutdown
  process.on('SIGINT', () => {
    console.log('\n🛑 Shutting down Unified DeFi Platform...');
    const finalStats = monitor.getUnifiedStats();
    console.log('📊 Final Stats:', finalStats);
    process.exit(0);
  });
  
  // Start the unified platform
  monitor.startUnifiedMonitoring();
  monitor.startLiveStatusUpdates();
  
  // Keep process alive
  console.log('✅ Unified DeFi Platform running. Press Ctrl+C to stop.');
}