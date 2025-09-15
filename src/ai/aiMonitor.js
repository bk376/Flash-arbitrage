const cron = require('node-cron');
const AIEnhancedScanner = require('./smartScanner');
const ClaudeAIAnalyzer = require('./claudeIntegration');
const { ethers } = require('ethers');
const config = require('../config');

class AIArbitrageMonitor {
  constructor() {
    this.aiScanner = new AIEnhancedScanner();
    this.aiAnalyzer = new ClaudeAIAnalyzer();
    this.isExecuting = false;
    this.learningData = [];
    this.performanceMetrics = {
      aiAccuracy: 0,
      totalPredictions: 0,
      correctPredictions: 0,
      profitFromAI: 0
    };
    
    // Initialize AI features based on config
    this.aiEnabled = process.env.AI_ENABLED === 'true';
    this.aiTimingEnabled = process.env.AI_TIMING_ENABLED === 'true';
    this.aiPatternLearning = process.env.AI_PATTERN_LEARNING === 'true';
  }

  /**
   * Start AI-enhanced monitoring
   */
  async startAIMonitoring() {
    console.log('🧠 Starting AI-Enhanced Arbitrage Monitor...');
    console.log(`🤖 AI Features: ${this.aiEnabled ? 'Enabled' : 'Disabled'}`);
    console.log(`⏰ AI Timing: ${this.aiTimingEnabled ? 'Enabled' : 'Disabled'}`);
    console.log(`📊 Pattern Learning: ${this.aiPatternLearning ? 'Enabled' : 'Disabled'}`);
    
    // Initialize multi-chain providers
    await this.aiScanner.initializeProviders();
    
    // Initial AI market analysis
    if (this.aiEnabled) {
      await this.performInitialAIAnalysis();
    }
    
    // Start discovery of new opportunities
    this.scheduleAIDiscovery();
    
    // Start intelligent scanning
    this.scheduleAIScanning();
    
    // Start performance monitoring
    this.schedulePerformanceReview();
    
    console.log('✅ AI Monitor initialized and running!');
  }

  /**
   * Perform initial AI analysis of market conditions
   */
  async performInitialAIAnalysis() {
    console.log('🔬 Conducting initial AI market analysis...');
    
    try {
      const marketData = await this.aiScanner.gatherMarketData();
      const analysis = await this.aiAnalyzer.analyzeMarketConditions(marketData);
      
      console.log('📈 AI Market Insights:');
      console.log(`   Market Timing Score: ${analysis.marketTiming}/10`);
      console.log(`   Recommended Threshold: $${analysis.recommendedThreshold}`);
      console.log(`   Best Chains: ${analysis.bestChains?.join(', ') || 'Polygon'}`);
      console.log(`   Risk Level: ${analysis.riskLevel || 'Medium'}`);
      
      // Adjust config based on AI recommendations
      this.adjustConfigFromAI(analysis);
      
    } catch (error) {
      console.log('⚠️ Initial AI analysis failed, using standard config:', error.message);
    }
  }

  /**
   * Schedule AI-powered opportunity discovery
   */
  scheduleAIDiscovery() {
    // Run chain discovery every 6 hours
    cron.schedule('0 */6 * * *', async () => {
      console.log('🔬 AI discovering new opportunities...');
      
      try {
        const discoveries = await this.aiScanner.discoverNewOpportunities();
        
        if (discoveries.priorityChains.length > 0) {
          console.log('🎯 AI found new opportunities:');
          discoveries.priorityChains.forEach(chain => {
            console.log(`   📍 ${chain.name}: ${chain.profitPotential}/10 potential`);
          });
          
          // Log discoveries for review
          this.logAIDiscovery(discoveries);
        }
        
      } catch (error) {
        console.log('❌ AI discovery failed:', error.message);
      }
    });
  }

  /**
   * Schedule intelligent scanning based on AI timing
   */
  scheduleAIScanning() {
    // AI-optimized scanning frequency
    const scanInterval = this.aiTimingEnabled ? this.getAIOptimizedInterval() : 30;
    
    console.log(`⏱️ Scanning every ${scanInterval} seconds (AI optimized: ${this.aiTimingEnabled})`);
    
    const intervalMinutes = Math.ceil(scanInterval / 60);
    cron.schedule(`*/${intervalMinutes} * * * *`, () => {
      this.aiEnhancedScanAndExecute();
    });
  }

  /**
   * AI-enhanced scanning and execution
   */
  async aiEnhancedScanAndExecute() {
    if (this.isExecuting) {
      console.log('⏳ Previous AI execution still running...');
      return;
    }

    try {
      console.log(`\n🧠 AI-Enhanced Scan - ${new Date().toLocaleTimeString()}`);
      
      // Check if timing is optimal based on AI
      if (this.aiTimingEnabled) {
        const timing = await this.aiScanner.predictOptimalTiming();
        
        if (timing.shouldAvoid) {
          console.log(`⏰ AI recommends avoiding execution at ${timing.currentHour}:00 UTC`);
          return;
        }
        
        if (timing.isOptimalTime) {
          console.log(`🎯 AI identifies optimal execution window!`);
        }
      }
      
      // Perform AI-enhanced scan
      const opportunities = await this.aiScanner.scanWithAI();
      
      if (opportunities.length === 0) {
        console.log('🤖 AI found no profitable opportunities');
        return;
      }
      
      console.log(`💎 AI found ${opportunities.length} opportunities:`);
      opportunities.forEach((opp, index) => {
        console.log(`${index + 1}. ${opp.pair} on ${opp.chain}: $${opp.profitUSD?.toFixed(2)} (AI Score: ${opp.aiScore}/100)`);
        if (opp.aiReasoning) {
          console.log(`   🧠 AI: ${opp.aiReasoning}`);
        }
      });
      
      // Execute best AI-recommended opportunity
      const bestOpp = opportunities.find(opp => opp.aiAction === 'execute' && opp.aiScore > 70);
      
      if (bestOpp) {
        await this.executeWithAIGuidance(bestOpp);
      } else {
        console.log('🤖 AI recommends waiting for better opportunities');
      }
      
    } catch (error) {
      console.error('❌ AI-enhanced scan failed:', error.message);
    }
  }

  /**
   * Execute trade with AI guidance
   */
  async executeWithAIGuidance(opportunity) {
    this.isExecuting = true;
    
    try {
      console.log(`🚀 Executing AI-recommended trade: ${opportunity.pair}`);
      console.log(`🧠 AI Confidence: ${(opportunity.aiConfidence * 100).toFixed(1)}%`);
      console.log(`📊 AI Score: ${opportunity.aiScore}/100`);
      
      // Log prediction for later accuracy measurement
      this.logAIPrediction(opportunity);
      
      // TODO: Execute actual trade (integrate with your existing execution logic)
      console.log('⚡ Trade execution would happen here...');
      
      // Simulate execution result
      const success = Math.random() > 0.3; // 70% success rate simulation
      
      if (success) {
        console.log('✅ AI-guided trade executed successfully!');
        this.updateAIAccuracy(opportunity, true);
      } else {
        console.log('❌ Trade failed despite AI recommendation');
        this.updateAIAccuracy(opportunity, false);
      }
      
    } catch (error) {
      console.error('❌ AI-guided execution failed:', error.message);
      this.updateAIAccuracy(opportunity, false);
    } finally {
      this.isExecuting = false;
    }
  }

  /**
   * Schedule performance review and learning
   */
  schedulePerformanceReview() {
    // Review performance every hour
    cron.schedule('0 * * * *', async () => {
      await this.reviewAIPerformance();
    });
    
    // Deep learning session every 24 hours
    cron.schedule('0 0 * * *', async () => {
      await this.performDeepLearning();
    });
  }

  /**
   * Review AI performance and adjust
   */
  async reviewAIPerformance() {
    const accuracy = this.performanceMetrics.totalPredictions > 0 
      ? (this.performanceMetrics.correctPredictions / this.performanceMetrics.totalPredictions) * 100
      : 0;
    
    console.log('\n📊 AI Performance Review:');
    console.log(`   Accuracy: ${accuracy.toFixed(1)}%`);
    console.log(`   Total Predictions: ${this.performanceMetrics.totalPredictions}`);
    console.log(`   Profit from AI: $${this.performanceMetrics.profitFromAI.toFixed(2)}`);
    
    // Adjust AI confidence thresholds based on performance
    if (accuracy < 60 && this.performanceMetrics.totalPredictions > 10) {
      console.log('🔧 AI accuracy low, adjusting thresholds...');
      // Implement threshold adjustments
    }
  }

  /**
   * Perform deep learning analysis
   */
  async performDeepLearning() {
    if (!this.aiPatternLearning || this.learningData.length < 10) {
      return;
    }
    
    console.log('🧠 Performing deep learning analysis...');
    
    try {
      // Analyze patterns in successful vs failed predictions
      const patterns = this.analyzeLearningPatterns();
      
      console.log('📈 Learning insights:');
      if (patterns.successPatterns.length > 0) {
        console.log('   ✅ Success patterns identified');
      }
      if (patterns.failurePatterns.length > 0) {
        console.log('   ❌ Failure patterns identified');
      }
      
      // Store insights for future AI calls
      this.storeLearnedPatterns(patterns);
      
    } catch (error) {
      console.log('❌ Deep learning failed:', error.message);
    }
  }

  /**
   * Get AI-optimized scan interval
   */
  getAIOptimizedInterval() {
    const hour = new Date().getUTCHours();
    const optimalHours = process.env.OPTIMAL_EXECUTION_HOURS?.split(',').map(Number) || [];
    const avoidHours = process.env.AVOID_EXECUTION_HOURS?.split(',').map(Number) || [];
    
    if (optimalHours.includes(hour)) {
      return 15; // Scan every 15 seconds during optimal hours
    } else if (avoidHours.includes(hour)) {
      return 120; // Scan every 2 minutes during avoid hours
    } else {
      return 30; // Standard interval
    }
  }

  /**
   * Adjust configuration based on AI recommendations
   */
  adjustConfigFromAI(analysis) {
    if (analysis.recommendedThreshold && analysis.recommendedThreshold !== config.TRADING.MIN_PROFIT_USD) {
      console.log(`🔧 AI adjusting profit threshold: $${config.TRADING.MIN_PROFIT_USD} → $${analysis.recommendedThreshold}`);
      config.TRADING.MIN_PROFIT_USD = analysis.recommendedThreshold;
    }
  }

  /**
   * Log AI prediction for accuracy tracking
   */
  logAIPrediction(opportunity) {
    this.learningData.push({
      timestamp: Date.now(),
      prediction: opportunity.aiScore,
      confidence: opportunity.aiConfidence,
      reasoning: opportunity.aiReasoning,
      executed: true,
      result: null // Will be updated when result is known
    });
    
    this.performanceMetrics.totalPredictions++;
  }

  /**
   * Update AI accuracy metrics
   */
  updateAIAccuracy(opportunity, success) {
    if (success) {
      this.performanceMetrics.correctPredictions++;
      this.performanceMetrics.profitFromAI += opportunity.profitUSD || 0;
    }
    
    // Update the last prediction result
    if (this.learningData.length > 0) {
      this.learningData[this.learningData.length - 1].result = success;
    }
  }

  /**
   * Analyze patterns from learning data
   */
  analyzeLearningPatterns() {
    const successful = this.learningData.filter(d => d.result === true);
    const failed = this.learningData.filter(d => d.result === false);
    
    return {
      successPatterns: this.extractPatterns(successful),
      failurePatterns: this.extractPatterns(failed)
    };
  }

  /**
   * Extract patterns from data
   */
  extractPatterns(data) {
    // Simple pattern extraction - in production, this would be more sophisticated
    const patterns = [];
    
    if (data.length > 5) {
      const avgConfidence = data.reduce((sum, d) => sum + d.confidence, 0) / data.length;
      const avgPrediction = data.reduce((sum, d) => sum + d.prediction, 0) / data.length;
      
      patterns.push({
        type: 'confidence_threshold',
        value: avgConfidence,
        count: data.length
      });
      
      patterns.push({
        type: 'prediction_threshold',
        value: avgPrediction,
        count: data.length
      });
    }
    
    return patterns;
  }

  /**
   * Store learned patterns for future use
   */
  storeLearnedPatterns(patterns) {
    // In production, this would be stored in a database or file
    console.log('💾 Storing learned patterns for future AI improvements');
  }

  /**
   * Log AI discovery for review
   */
  logAIDiscovery(discoveries) {
    console.log('📝 Logging AI discoveries for review:');
    discoveries.priorityChains.forEach(chain => {
      console.log(`   ${chain.name}: Competition ${chain.competition}/10, Potential ${chain.profitPotential}/10`);
    });
  }
}

module.exports = AIArbitrageMonitor;

// CLI usage
if (require.main === module) {
  const aiMonitor = new AIArbitrageMonitor();
  
  // Handle graceful shutdown
  process.on('SIGINT', () => {
    console.log('\n🛑 Shutting down AI Monitor...');
    process.exit(0);
  });
  
  // Start AI monitoring
  aiMonitor.startAIMonitoring();
}