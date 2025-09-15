/**
 * AI Data Bridge - Connects Enhanced AI System to Web Dashboard
 * Reads real-time data from Enhanced AI system and provides API for web app
 */

const fs = require('fs');
const path = require('path');

class AIDataBridge {
  constructor() {
    this.dataFile = path.join(__dirname, '../../ai-dashboard-data.json');
    this.logFile = path.join(__dirname, '../../arbitrage.log');
    
    // Initialize with default data
    this.initializeData();
  }

  initializeData() {
    const defaultData = {
      stats: {
        totalProfit: 0,
        totalTrades: 0,
        successfulTrades: 0,
        successRate: 0,
        walletBalance: { matic: 19.6, weth: 0.004021, usdc: 0 },
        currentOpportunities: 0,
        systemStatus: 'scanning',
        aiProvider: 'localLLM',
        aiSuccesses: 0,
        chainStats: {},
        lastUpdate: new Date().toISOString()
      },
      opportunities: [],
      recentActivity: [],
      aiInsights: {
        marketTiming: 5,
        recommendedThreshold: 8,
        bestChains: ['polygon', 'base'],
        reasoning: 'Initializing AI analysis...'
      }
    };

    if (!fs.existsSync(this.dataFile)) {
      this.writeData(defaultData);
    }
  }

  writeData(data) {
    try {
      fs.writeFileSync(this.dataFile, JSON.stringify(data, null, 2));
    } catch (error) {
      console.error('Failed to write AI dashboard data:', error);
    }
  }

  readData() {
    try {
      if (fs.existsSync(this.dataFile)) {
        return JSON.parse(fs.readFileSync(this.dataFile, 'utf8'));
      }
    } catch (error) {
      console.error('Failed to read AI dashboard data:', error);
    }
    return this.initializeData();
  }

  /**
   * Update dashboard with enhanced AI opportunity
   */
  updateOpportunity(opportunity) {
    const data = this.readData();
    
    // Add opportunity with AI enhancement
    const enhancedOpp = {
      ...opportunity,
      id: Date.now(),
      timestamp: new Date().toISOString(),
      aiEnhanced: true
    };

    data.opportunities = [enhancedOpp, ...data.opportunities.slice(0, 9)]; // Keep last 10
    data.stats.currentOpportunities = data.opportunities.length;
    data.stats.lastUpdate = new Date().toISOString();

    // Add to recent activity
    data.recentActivity.unshift({
      timestamp: new Date().toISOString(),
      type: 'opportunity',
      message: `💎 AI found ${opportunity.pair} on ${opportunity.chain}: $${opportunity.profitUSD?.toFixed(2)} (Score: ${opportunity.aiScore}/100)`
    });

    data.recentActivity = data.recentActivity.slice(0, 20); // Keep last 20

    this.writeData(data);
  }

  /**
   * Update dashboard with successful trade
   */
  updateTradeResult(opportunity, success, profit = 0) {
    const data = this.readData();
    
    data.stats.totalTrades++;
    if (success) {
      data.stats.successfulTrades++;
      data.stats.totalProfit += profit;
      data.stats.aiSuccesses++;
    }
    data.stats.successRate = Math.round((data.stats.successfulTrades / data.stats.totalTrades) * 100);

    // Update chain stats
    const chainName = opportunity.chain || 'polygon';
    if (!data.stats.chainStats[chainName]) {
      data.stats.chainStats[chainName] = { trades: 0, successes: 0, profit: 0 };
    }
    data.stats.chainStats[chainName].trades++;
    if (success) {
      data.stats.chainStats[chainName].successes++;
      data.stats.chainStats[chainName].profit += profit;
    }

    // Remove opportunity from current list
    data.opportunities = data.opportunities.filter(opp => opp.id !== opportunity.id);
    data.stats.currentOpportunities = data.opportunities.length;

    // Add to recent activity
    const resultEmoji = success ? '✅' : '❌';
    const resultText = success ? `successful! Profit: $${profit.toFixed(2)}` : 'failed';
    data.recentActivity.unshift({
      timestamp: new Date().toISOString(),
      type: success ? 'success' : 'failure',
      message: `${resultEmoji} Enhanced AI trade ${resultText} - ${opportunity.pair} on ${opportunity.chain}`
    });

    data.stats.lastUpdate = new Date().toISOString();
    this.writeData(data);
  }

  /**
   * Update AI insights and analysis
   */
  updateAIInsights(insights) {
    const data = this.readData();
    
    data.aiInsights = {
      ...data.aiInsights,
      ...insights,
      lastAnalysis: new Date().toISOString()
    };

    data.stats.lastUpdate = new Date().toISOString();
    this.writeData(data);
  }

  /**
   * Update system status and provider info
   */
  updateSystemStatus(status, aiProvider = 'localLLM') {
    const data = this.readData();
    
    data.stats.systemStatus = status;
    data.stats.aiProvider = aiProvider;
    data.stats.lastUpdate = new Date().toISOString();

    if (status === 'online') {
      data.recentActivity.unshift({
        timestamp: new Date().toISOString(),
        type: 'system',
        message: `🤖 Enhanced AI system online with ${aiProvider}`
      });
    }

    this.writeData(data);
  }

  /**
   * Add scanning activity
   */
  addScanActivity(chainsScanned, opportunitiesFound = 0) {
    const data = this.readData();
    
    data.recentActivity.unshift({
      timestamp: new Date().toISOString(),
      type: 'scan',
      message: `🔍 AI scan completed: ${chainsScanned.length} chains, ${opportunitiesFound} opportunities`
    });

    data.recentActivity = data.recentActivity.slice(0, 20);
    data.stats.lastUpdate = new Date().toISOString();
    
    this.writeData(data);
  }

  /**
   * Get current dashboard data
   */
  getDashboardData() {
    return this.readData();
  }

  /**
   * Get data for API endpoint
   */
  getAPIData() {
    const data = this.readData();
    return {
      ...data,
      timestamp: new Date().toISOString()
    };
  }
}

module.exports = AIDataBridge;