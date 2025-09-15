/**
 * Multi-Chain Performance Analyzer
 * Real-time monitoring and analysis of MEV performance across all deployed chains
 */

const fs = require('fs');
const path = require('path');
const { getActiveDeployments, getDeploymentStats } = require('../chains/multiChainDeployments');

class MultiChainAnalyzer {
  constructor() {
    this.performanceData = {};
    this.alerts = [];
    this.isMonitoring = false;
    this.monitoringInterval = null;
    this.logPath = 'logs/multi-chain-opportunities.json';
    this.reportPath = 'logs/performance-analysis.json';
  }

  startMonitoring() {
    console.log('📊 MULTI-CHAIN PERFORMANCE ANALYZER STARTING');
    console.log('=============================================');
    
    this.isMonitoring = true;
    this.initializePerformanceTracking();
    
    // Monitor every 10 seconds
    this.monitoringInterval = setInterval(() => {
      this.analyzePerformance();
    }, 10000);

    // Generate detailed reports every 5 minutes
    setInterval(() => {
      this.generateDetailedReport();
    }, 300000);

    // Generate hourly summary
    setInterval(() => {
      this.generateHourlySummary();
    }, 3600000);

    console.log('✅ Performance monitoring active');
    console.log('📈 Real-time analysis every 10 seconds');
    console.log('📊 Detailed reports every 5 minutes');
    console.log('📋 Hourly summaries for trend analysis');
  }

  initializePerformanceTracking() {
    const deployments = getActiveDeployments();
    
    for (const [chainKey, deployment] of Object.entries(deployments)) {
      this.performanceData[chainKey] = {
        // Basic metrics
        totalScans: 0,
        totalOpportunities: 0,
        totalExecutions: 0,
        totalProfit: 0,
        totalGasSpent: 0,
        
        // Performance ratios
        opportunityRate: 0, // opportunities per scan
        executionRate: 0,   // executions per opportunity
        profitPerScan: 0,
        profitPerExecution: 0,
        
        // Time-based metrics
        avgScanTime: 0,
        avgExecutionTime: 0,
        lastActivity: Date.now(),
        
        // Profit tracking
        profitHistory: [],
        hourlyProfit: [],
        
        // Chain characteristics
        network: deployment.network,
        opportunity: deployment.opportunity,
        competitionLevel: deployment.competitionLevel,
        opportunityMultiplier: deployment.opportunityMultiplier || 1,
        
        // Performance scores
        performanceScore: 0,
        profitabilityRank: 0,
        reliabilityScore: 0
      };
    }

    console.log(`📋 Initialized tracking for ${Object.keys(this.performanceData).length} chains`);
  }

  analyzePerformance() {
    try {
      // Load recent opportunity data
      const opportunities = this.loadOpportunityLog();
      
      // Update performance metrics for each chain
      for (const [chainKey, data] of Object.entries(this.performanceData)) {
        this.updateChainMetrics(chainKey, opportunities);
        this.calculatePerformanceScores(chainKey);
      }

      // Generate alerts for significant changes
      this.checkForAlerts();
      
      // Print real-time summary
      this.printRealTimeSummary();

    } catch (error) {
      console.error('📊 Analysis error:', error.message);
    }
  }

  updateChainMetrics(chainKey, opportunities) {
    const chainOpportunities = opportunities.filter(op => op.chain === chainKey);
    const recentOpportunities = chainOpportunities.filter(op => 
      Date.now() - new Date(op.timestamp).getTime() < 3600000 // Last hour
    );

    const data = this.performanceData[chainKey];
    
    // Update basic counts
    data.totalOpportunities = chainOpportunities.length;
    data.totalExecutions = chainOpportunities.filter(op => op.type === 'success').length;
    
    // Calculate profit
    const successfulOps = chainOpportunities.filter(op => op.type === 'success' && op.profit);
    data.totalProfit = successfulOps.reduce((sum, op) => sum + (op.profit || 0), 0);
    
    // Update profit history
    if (recentOpportunities.length > 0) {
      const recentProfit = recentOpportunities
        .filter(op => op.type === 'success')
        .reduce((sum, op) => sum + (op.profit || 0), 0);
      
      data.profitHistory.push({
        timestamp: Date.now(),
        profit: recentProfit,
        opportunities: recentOpportunities.length
      });
      
      // Keep only last 24 hours of history
      data.profitHistory = data.profitHistory.filter(entry => 
        Date.now() - entry.timestamp < 86400000
      );
    }

    // Calculate rates
    data.opportunityRate = data.totalScans > 0 ? data.totalOpportunities / data.totalScans : 0;
    data.executionRate = data.totalOpportunities > 0 ? data.totalExecutions / data.totalOpportunities : 0;
    data.profitPerScan = data.totalScans > 0 ? data.totalProfit / data.totalScans : 0;
    data.profitPerExecution = data.totalExecutions > 0 ? data.totalProfit / data.totalExecutions : 0;

    // Update activity timestamp
    if (recentOpportunities.length > 0) {
      data.lastActivity = Date.now();
    }
  }

  calculatePerformanceScores(chainKey) {
    const data = this.performanceData[chainKey];
    
    // Performance score (0-100)
    const profitWeight = 40;
    const reliabilityWeight = 30;
    const opportunityWeight = 20;
    const competitionWeight = 10;

    const profitScore = Math.min(100, (data.totalProfit / 10) * 100); // $10 = 100%
    const reliabilityScore = data.executionRate * 100;
    const opportunityScore = Math.min(100, data.opportunityRate * 1000); // 0.1 = 100%
    const competitionScore = (10 - data.competitionLevel) * 10; // Lower competition = higher score

    data.performanceScore = (
      profitScore * profitWeight / 100 +
      reliabilityScore * reliabilityWeight / 100 +
      opportunityScore * opportunityWeight / 100 +
      competitionScore * competitionWeight / 100
    );

    data.reliabilityScore = reliabilityScore;
  }

  checkForAlerts() {
    const currentTime = Date.now();
    
    for (const [chainKey, data] of Object.entries(this.performanceData)) {
      // Alert if chain hasn't had activity in 30 minutes
      if (currentTime - data.lastActivity > 1800000) {
        this.addAlert('INACTIVITY', `${data.network} has been inactive for 30+ minutes`, chainKey);
      }

      // Alert for exceptional profit
      if (data.totalProfit > 5) {
        this.addAlert('HIGH_PROFIT', `${data.network} has generated $${data.totalProfit.toFixed(3)}!`, chainKey);
      }

      // Alert for low execution rate
      if (data.totalOpportunities > 10 && data.executionRate < 0.3) {
        this.addAlert('LOW_EXECUTION', `${data.network} execution rate dropped to ${(data.executionRate * 100).toFixed(1)}%`, chainKey);
      }
    }

    // Remove old alerts (older than 1 hour)
    this.alerts = this.alerts.filter(alert => currentTime - alert.timestamp < 3600000);
  }

  addAlert(type, message, chainKey) {
    const existingAlert = this.alerts.find(alert => 
      alert.type === type && alert.chainKey === chainKey
    );

    if (!existingAlert) {
      this.alerts.push({
        type,
        message,
        chainKey,
        timestamp: Date.now()
      });
      console.log(`🚨 ALERT [${type}]: ${message}`);
    }
  }

  printRealTimeSummary() {
    const chains = Object.entries(this.performanceData)
      .sort((a, b) => b[1].performanceScore - a[1].performanceScore);

    console.log('\n📊 REAL-TIME MULTI-CHAIN PERFORMANCE');
    console.log('====================================');

    for (const [chainKey, data] of chains) {
      const activeStatus = Date.now() - data.lastActivity < 300000 ? '🟢 ACTIVE' : '🔴 INACTIVE';
      const profitTrend = this.calculateProfitTrend(chainKey);
      
      console.log(`\n🔗 ${data.network} ${activeStatus}`);
      console.log(`   💰 Profit: $${data.totalProfit.toFixed(3)} ${profitTrend}`);
      console.log(`   🎯 Opportunities: ${data.totalOpportunities} (${(data.opportunityRate * 100).toFixed(2)}% rate)`);
      console.log(`   ⚡ Executions: ${data.totalExecutions} (${(data.executionRate * 100).toFixed(1)}% success)`);
      console.log(`   📊 Performance Score: ${data.performanceScore.toFixed(1)}/100`);
      console.log(`   🏆 Opportunity Level: ${data.opportunity} (${data.opportunityMultiplier}x)`);
    }

    // Show active alerts
    if (this.alerts.length > 0) {
      console.log('\n🚨 ACTIVE ALERTS:');
      this.alerts.slice(-3).forEach(alert => {
        const age = Math.floor((Date.now() - alert.timestamp) / 60000);
        console.log(`   ${alert.message} (${age}m ago)`);
      });
    }
  }

  calculateProfitTrend(chainKey) {
    const data = this.performanceData[chainKey];
    if (data.profitHistory.length < 2) return '';

    const recent = data.profitHistory.slice(-2);
    const change = recent[1].profit - recent[0].profit;
    
    if (change > 0.1) return '📈 +trending';
    if (change < -0.1) return '📉 -trending';
    return '➡️ stable';
  }

  generateDetailedReport() {
    const report = {
      timestamp: new Date().toISOString(),
      summary: this.generateSummary(),
      chainAnalysis: this.generateChainAnalysis(),
      recommendations: this.generateRecommendations(),
      alerts: this.alerts
    };

    // Save report
    fs.writeFileSync(this.reportPath, JSON.stringify(report, null, 2));
    
    console.log('\n📋 DETAILED REPORT GENERATED');
    console.log(`📄 Saved to: ${this.reportPath}`);
    
    // Print key insights
    this.printKeyInsights(report);
  }

  generateSummary() {
    const allChains = Object.values(this.performanceData);
    
    return {
      totalChains: allChains.length,
      activeChains: allChains.filter(chain => Date.now() - chain.lastActivity < 300000).length,
      totalProfit: allChains.reduce((sum, chain) => sum + chain.totalProfit, 0),
      totalOpportunities: allChains.reduce((sum, chain) => sum + chain.totalOpportunities, 0),
      totalExecutions: allChains.reduce((sum, chain) => sum + chain.totalExecutions, 0),
      averagePerformanceScore: allChains.reduce((sum, chain) => sum + chain.performanceScore, 0) / allChains.length,
      bestPerformingChain: allChains.sort((a, b) => b.performanceScore - a.performanceScore)[0]?.network,
      mostProfitableChain: allChains.sort((a, b) => b.totalProfit - a.totalProfit)[0]?.network
    };
  }

  generateChainAnalysis() {
    const analysis = {};
    
    for (const [chainKey, data] of Object.entries(this.performanceData)) {
      analysis[chainKey] = {
        network: data.network,
        profitRank: this.calculateProfitRank(chainKey),
        performanceRank: this.calculatePerformanceRank(chainKey),
        strengths: this.identifyStrengths(chainKey),
        weaknesses: this.identifyWeaknesses(chainKey),
        recommendation: this.generateChainRecommendation(chainKey)
      };
    }
    
    return analysis;
  }

  generateRecommendations() {
    const recommendations = [];
    const summary = this.generateSummary();
    
    // Capital allocation recommendations
    const topPerformer = Object.entries(this.performanceData)
      .sort((a, b) => b[1].performanceScore - a[1].performanceScore)[0];
    
    if (topPerformer) {
      recommendations.push({
        type: 'CAPITAL_ALLOCATION',
        priority: 'HIGH',
        message: `Increase capital allocation to ${topPerformer[1].network} (Performance Score: ${topPerformer[1].performanceScore.toFixed(1)})`
      });
    }

    // Scaling recommendations
    if (summary.totalProfit > 5) {
      recommendations.push({
        type: 'SCALING',
        priority: 'HIGH',
        message: 'Consider deploying to mainnet - testnet profits demonstrate viability'
      });
    }

    // Performance optimization
    const lowPerformers = Object.entries(this.performanceData)
      .filter(([_, data]) => data.performanceScore < 30);
    
    if (lowPerformers.length > 0) {
      recommendations.push({
        type: 'OPTIMIZATION',
        priority: 'MEDIUM',
        message: `Review and optimize strategies for: ${lowPerformers.map(([_, data]) => data.network).join(', ')}`
      });
    }

    return recommendations;
  }

  printKeyInsights(report) {
    console.log('\n💡 KEY INSIGHTS:');
    console.log(`🏆 Best Performer: ${report.summary.bestPerformingChain}`);
    console.log(`💰 Most Profitable: ${report.summary.mostProfitableChain}`);
    console.log(`📊 Total Profit: $${report.summary.totalProfit.toFixed(3)}`);
    console.log(`⚡ Active Chains: ${report.summary.activeChains}/${report.summary.totalChains}`);
    
    if (report.recommendations.length > 0) {
      console.log('\n🎯 TOP RECOMMENDATIONS:');
      report.recommendations.slice(0, 2).forEach(rec => {
        console.log(`   [${rec.priority}] ${rec.message}`);
      });
    }
  }

  loadOpportunityLog() {
    try {
      if (fs.existsSync(this.logPath)) {
        return JSON.parse(fs.readFileSync(this.logPath, 'utf8'));
      }
    } catch (error) {
      console.warn('📊 Could not load opportunity log:', error.message);
    }
    return [];
  }

  stop() {
    console.log('\n📊 Stopping Performance Analyzer...');
    this.isMonitoring = false;
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
    }
    this.generateDetailedReport();
  }
}

// Main execution
async function main() {
  const analyzer = new MultiChainAnalyzer();
  analyzer.startMonitoring();

  // Graceful shutdown
  process.on('SIGINT', () => {
    analyzer.stop();
    process.exit(0);
  });
}

// Run if called directly
if (require.main === module) {
  main();
}

module.exports = { MultiChainAnalyzer };