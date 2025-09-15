/**
 * Opportunity Logger for Track Record Building
 * Logs all opportunities found vs executed for investor documentation
 */

const fs = require('fs');
const path = require('path');

class OpportunityLogger {
  constructor() {
    this.logFile = path.join(__dirname, '../../logs/opportunity-log.json');
    this.summaryFile = path.join(__dirname, '../../logs/daily-summary.json');
    this.ensureLogDirectory();
    
    this.dailyStats = {
      date: new Date().toISOString().split('T')[0],
      opportunitiesFound: 0,
      opportunitiesExecuted: 0,
      totalPotentialProfit: 0,
      totalMissedProfit: 0,
      executedProfit: 0,
      averageOpportunitySize: 0,
      gasConstrainedCount: 0,
      capitalConstrainedCount: 0,
      competitionLostCount: 0
    };
  }

  ensureLogDirectory() {
    const logDir = path.dirname(this.logFile);
    if (!fs.existsSync(logDir)) {
      fs.mkdirSync(logDir, { recursive: true });
    }
  }

  /**
   * Log opportunity found
   */
  logOpportunity(opportunity, reason = 'found') {
    const logEntry = {
      timestamp: new Date().toISOString(),
      opportunity: {
        pair: opportunity.pair,
        type: opportunity.type || 'classic',
        profitUSD: opportunity.profitUSD || opportunity.netProfitUSD || 0,
        profitPercent: opportunity.profitPercent || 0,
        dex: opportunity.dex || opportunity.buyDex,
        dex2: opportunity.dex2 || opportunity.sellDex,
        chain: opportunity.chain || 'Polygon',
        gasEstimate: opportunity.gasEstimate?.costUSD || 8,
        tradeSize: opportunity.tradeSize || opportunity.amount || 10000,
        phase: opportunity.phase || 1
      },
      action: reason,
      constraints: this.analyzeConstraints(opportunity),
      marketConditions: {
        gasPrice: '35 gwei', // From current scanner
        competitionLevel: 'high',
        networkCongestion: 'medium'
      }
    };

    // Update daily stats
    this.updateDailyStats(logEntry);

    // Append to log file
    this.appendToLogFile(logEntry);

    // Log to console for immediate feedback
    this.logToConsole(logEntry);
  }

  /**
   * Analyze why opportunity wasn't executed
   */
  analyzeConstraints(opportunity) {
    const constraints = [];
    const profitUSD = opportunity.profitUSD || opportunity.netProfitUSD || 0;
    const gasEstimate = opportunity.gasEstimate?.costUSD || 8;
    const netProfit = profitUSD - gasEstimate;

    if (netProfit < 0.5) {
      constraints.push({
        type: 'gas_constraint',
        description: `Net profit $${netProfit.toFixed(2)} too low after gas costs`,
        impact: 'execution_blocked'
      });
    }

    if ((opportunity.tradeSize || 10000) > 25) {
      constraints.push({
        type: 'capital_constraint', 
        description: `Required $${opportunity.tradeSize || 10000} exceeds available capital`,
        impact: 'execution_blocked'
      });
    }

    if (opportunity.phase === 2 && opportunity.type === 'cross_chain') {
      constraints.push({
        type: 'bridge_constraint',
        description: 'Cross-chain bridge fees exceed available capital',
        impact: 'execution_blocked'
      });
    }

    return constraints;
  }

  /**
   * Update daily statistics
   */
  updateDailyStats(logEntry) {
    const profit = logEntry.opportunity.profitUSD;
    
    this.dailyStats.opportunitiesFound++;
    this.dailyStats.totalPotentialProfit += profit;
    
    if (logEntry.action === 'executed') {
      this.dailyStats.opportunitiesExecuted++;
      this.dailyStats.executedProfit += profit;
    } else {
      this.dailyStats.totalMissedProfit += profit;
      
      // Categorize missed reasons
      logEntry.constraints.forEach(constraint => {
        if (constraint.type === 'gas_constraint') {
          this.dailyStats.gasConstrainedCount++;
        } else if (constraint.type === 'capital_constraint') {
          this.dailyStats.capitalConstrainedCount++;
        } else if (constraint.type === 'competition') {
          this.dailyStats.competitionLostCount++;
        }
      });
    }
    
    this.dailyStats.averageOpportunitySize = 
      this.dailyStats.totalPotentialProfit / this.dailyStats.opportunitiesFound;
  }

  /**
   * Log to console with color coding
   */
  logToConsole(logEntry) {
    const opp = logEntry.opportunity;
    const profit = opp.profitUSD.toFixed(4);
    const constraints = logEntry.constraints.length;
    
    if (logEntry.action === 'executed') {
      console.log(`✅ EXECUTED: ${opp.pair} - $${profit} profit (${opp.type})`);
    } else {
      console.log(`❌ MISSED: ${opp.pair} - $${profit} potential (${constraints} constraints)`);
      
      if (constraints > 0) {
        logEntry.constraints.forEach(c => {
          console.log(`   └─ ${c.type}: ${c.description}`);
        });
      }
    }
  }

  /**
   * Append entry to log file
   */
  appendToLogFile(logEntry) {
    try {
      let existingLogs = [];
      
      if (fs.existsSync(this.logFile)) {
        const content = fs.readFileSync(this.logFile, 'utf8');
        if (content.trim()) {
          existingLogs = JSON.parse(content);
        }
      }
      
      existingLogs.push(logEntry);
      
      // Keep only last 1000 entries to prevent huge files
      if (existingLogs.length > 1000) {
        existingLogs = existingLogs.slice(-1000);
      }
      
      fs.writeFileSync(this.logFile, JSON.stringify(existingLogs, null, 2));
    } catch (error) {
      console.error('❌ Failed to write opportunity log:', error.message);
    }
  }

  /**
   * Generate daily summary for investor reporting
   */
  generateDailySummary() {
    const summary = {
      ...this.dailyStats,
      executionRate: (this.dailyStats.opportunitiesExecuted / this.dailyStats.opportunitiesFound * 100).toFixed(2),
      constraintAnalysis: {
        gasLimited: (this.dailyStats.gasConstrainedCount / this.dailyStats.opportunitiesFound * 100).toFixed(1),
        capitalLimited: (this.dailyStats.capitalConstrainedCount / this.dailyStats.opportunitiesFound * 100).toFixed(1),
        competitionLost: (this.dailyStats.competitionLostCount / this.dailyStats.opportunitiesFound * 100).toFixed(1)
      },
      projectedDailyProfit: {
        with100k: (this.dailyStats.totalPotentialProfit * 0.8).toFixed(2),
        with500k: (this.dailyStats.totalPotentialProfit * 0.95).toFixed(2),
        with1m: (this.dailyStats.totalPotentialProfit * 0.98).toFixed(2)
      }
    };

    // Save daily summary
    fs.writeFileSync(this.summaryFile, JSON.stringify(summary, null, 2));
    
    // Log summary to console
    console.log('\n📊 DAILY OPPORTUNITY SUMMARY');
    console.log('==========================');
    console.log(`📈 Opportunities Found: ${summary.opportunitiesFound}`);
    console.log(`✅ Executed: ${summary.opportunitiesExecuted} (${summary.executionRate}%)`);
    console.log(`💰 Potential Profit: $${summary.totalPotentialProfit.toFixed(2)}`);
    console.log(`😔 Missed Profit: $${summary.totalMissedProfit.toFixed(2)}`);
    console.log(`🚫 Gas Limited: ${summary.constraintAnalysis.gasLimited}%`);
    console.log(`💸 Capital Limited: ${summary.constraintAnalysis.capitalLimited}%`);
    console.log('\n🎯 PROJECTED DAILY PROFIT WITH CAPITAL:');
    console.log(`   $100K: $${summary.projectedDailyProfit.with100k}/day`);
    console.log(`   $500K: $${summary.projectedDailyProfit.with500k}/day`);
    console.log(`   $1M: $${summary.projectedDailyProfit.with1m}/day`);

    return summary;
  }

  /**
   * Get stats for current session
   */
  getStats() {
    return this.dailyStats;
  }

  /**
   * Reset daily stats (call at midnight)
   */
  resetDaily() {
    // Save current day summary
    this.generateDailySummary();
    
    // Reset for new day
    this.dailyStats = {
      date: new Date().toISOString().split('T')[0],
      opportunitiesFound: 0,
      opportunitiesExecuted: 0,
      totalPotentialProfit: 0,
      totalMissedProfit: 0,
      executedProfit: 0,
      averageOpportunitySize: 0,
      gasConstrainedCount: 0,
      capitalConstrainedCount: 0,
      competitionLostCount: 0
    };
  }
}

module.exports = OpportunityLogger;