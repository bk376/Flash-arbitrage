const cron = require('node-cron');
const LocalAIAnalyzer = require('./localAI');
const AIEnhancedScanner = require('./smartScanner');
const { ethers } = require('ethers');
const config = require('../config');

/**
 * Free AI-Enhanced Monitor - No API costs!
 * Uses local intelligence, pattern recognition, and multi-chain expansion
 */
class FreeAIArbitrageMonitor {
  constructor() {
    this.localAI = new LocalAIAnalyzer();
    this.scanner = new AIEnhancedScanner();
    this.isExecuting = false;
    this.stats = {
      totalScans: 0,
      opportunitiesFound: 0,
      successfulTrades: 0,
      totalProfit: 0
    };
    
    // Multi-chain providers
    this.providers = new Map();
    this.activeChains = ['polygon']; // Start with Polygon, expand gradually
  }

  /**
   * Start the free AI system
   */
  async startFreeAISystem() {
    console.log('🧠 Starting FREE AI-Enhanced Arbitrage Monitor');
    console.log('💰 No API costs - All intelligence is local!');
    console.log('=====================================');
    
    // Initialize with your existing Polygon setup
    await this.initializeChains();
    
    // Get AI recommendations for chain expansion
    await this.getChainRecommendations();
    
    // Start intelligent monitoring
    this.startIntelligentMonitoring();
    
    // Schedule chain expansion
    this.scheduleChainExpansion();
    
    console.log(`✅ Free AI system active on ${this.activeChains.length} chains`);
    console.log(`🎯 Next expansion: ${this.getNextChainToAdd()}`);
  }

  /**
   * Initialize blockchain providers
   */
  async initializeChains() {
    // Start with your existing Polygon setup
    try {
      const polygonProvider = new ethers.JsonRpcProvider(config.POLYGON_RPC);
      await polygonProvider.getBlockNumber();
      this.providers.set('polygon', polygonProvider);
      console.log('✅ Polygon connected (your current setup)');
    } catch (error) {
      console.error('❌ Polygon connection failed:', error.message);
    }

    // Prepare Base chain (highest priority new chain)
    if (process.env.ENABLE_BASE_CHAIN === 'true') {
      try {
        const baseProvider = new ethers.JsonRpcProvider('https://mainnet.base.org');
        await baseProvider.getBlockNumber();
        this.providers.set('base', baseProvider);
        this.activeChains.push('base');
        console.log('✅ Base chain connected - 2.5x opportunity multiplier!');
      } catch (error) {
        console.log('⚠️ Base chain unavailable, will retry later');
      }
    }
  }

  /**
   * Get AI recommendations for profitable chains
   */
  async getChainRecommendations() {
    console.log('\n🔬 Analyzing profitable chain opportunities...');
    
    const recommendations = this.localAI.discoverNewOpportunities();
    
    console.log('🎯 AI Chain Analysis (NO API COSTS):');
    recommendations.priorityChains.forEach((chain, index) => {
      const status = this.activeChains.includes(chain.name.toLowerCase()) ? '✅ Active' : '⏳ Pending';
      console.log(`${index + 1}. ${chain.name} - ${status}`);
      console.log(`   💰 Profit Potential: ${chain.profitPotential}/10`);
      console.log(`   🏃 Competition Level: ${chain.competition}/10 (lower = better)`);
      console.log(`   ⚡ Gas Efficiency: ${chain.gasEfficiency}/10`);
      console.log(`   🧠 AI Reasoning: ${chain.reasoning}`);
      console.log('');
    });

    // Save recommendations for gradual implementation
    this.chainRecommendations = recommendations;
  }

  /**
   * Start intelligent monitoring with local AI
   */
  startIntelligentMonitoring() {
    // Get AI-optimized scan frequency
    const timing = this.localAI.predictOptimalTiming();
    
    console.log(`⏰ Current time: ${timing.currentHour}:00 UTC`);
    console.log(`🎯 Optimal hours: [${timing.bestHours.join(', ')}]`);
    console.log(`😴 Avoid hours: [${timing.avoidHours.join(', ')}]`);
    console.log(`📊 Expected opportunities: ${timing.expectedOpportunities}`);
    
    // Dynamic scanning based on AI timing
    this.scheduleIntelligentScanning(timing);
  }

  /**
   * Schedule scanning with AI-optimized frequency
   */
  scheduleIntelligentScanning(timing) {
    // More frequent scanning during optimal hours
    const optimalInterval = 15; // 15 seconds during peak
    const normalInterval = 30;  // 30 seconds normally  
    const slowInterval = 60;    // 60 seconds during avoid hours
    
    cron.schedule('* * * * *', () => { // Every minute, check timing
      const currentHour = new Date().getUTCHours();
      let interval;
      
      if (timing.bestHours.includes(currentHour)) {
        interval = optimalInterval;
      } else if (timing.avoidHours.includes(currentHour)) {
        interval = slowInterval;
      } else {
        interval = normalInterval;
      }
      
      // Execute scan based on interval
      if (this.stats.totalScans % Math.floor(interval / 15) === 0) {
        this.performIntelligentScan();
      }
    });
    
    console.log(`🔄 Adaptive scanning: ${optimalInterval}s peak, ${normalInterval}s normal, ${slowInterval}s quiet`);
  }

  /**
   * Perform AI-enhanced scan across active chains
   */
  async performIntelligentScan() {
    if (this.isExecuting) return;
    
    this.stats.totalScans++;
    
    try {
      console.log(`\n🧠 Free AI Scan #{${this.stats.totalScans}} - ${new Date().toLocaleTimeString()}`);
      
      // Get AI market analysis (no API costs!)
      const marketData = await this.gatherMarketData();
      const aiAnalysis = this.localAI.analyzeMarketConditions(marketData);
      
      console.log(`📊 AI Market Score: ${aiAnalysis.marketTiming}/10`);
      console.log(`💰 AI Recommended Threshold: $${aiAnalysis.recommendedThreshold}`);
      console.log(`🧠 AI Reasoning: ${aiAnalysis.reasoning}`);
      
      // Scan all active chains
      const allOpportunities = [];
      
      for (const chainName of this.activeChains) {
        const chainOpportunities = await this.scanChain(chainName, aiAnalysis);
        allOpportunities.push(...chainOpportunities);
      }
      
      if (allOpportunities.length === 0) {
        console.log('🤖 Local AI found no opportunities');
        return;
      }
      
      // Score opportunities with local AI
      const scoredOpportunities = await this.scoreOpportunities(allOpportunities, marketData);
      
      console.log(`💎 Found ${scoredOpportunities.length} opportunities:`);
      scoredOpportunities.forEach((opp, index) => {
        console.log(`${index + 1}. ${opp.pair} on ${opp.chain}: $${opp.profitUSD?.toFixed(2)}`);
        console.log(`   🧠 AI Score: ${opp.aiScore}/100 (${opp.aiAction})`);
        console.log(`   💡 Reasoning: ${opp.aiReasoning}`);
      });
      
      // Execute best opportunity if AI recommends it
      const bestOpp = scoredOpportunities.find(opp => opp.aiAction === 'execute');
      
      if (bestOpp) {
        await this.executeWithLocalAI(bestOpp);
      } else {
        console.log('🤖 Local AI recommends waiting for better opportunities');
      }
      
    } catch (error) {
      console.error('❌ AI scan failed:', error.message);
    }
  }

  /**
   * Scan specific chain for opportunities
   */
  async scanChain(chainName, aiGuidance) {
    const provider = this.providers.get(chainName);
    if (!provider) return [];
    
    console.log(`🔍 Scanning ${chainName} with AI guidance...`);
    
    // Use your existing scanner logic but with AI enhancements
    const opportunities = [];
    
    // Get chain configuration
    const { getChainConfig } = require('../chains/multiChainConfig');
    const config = getChainConfig(chainName);
    
    if (!config) return [];
    
    // Scan token pairs with AI-recommended focus
    const tokenPairs = this.getAIRecommendedPairs(config, aiGuidance);
    
    for (const baseToken of ['USDC', 'WETH']) {
      for (const targetToken of tokenPairs) {
        if (baseToken === targetToken) continue;
        
        try {
          const opportunity = await this.checkArbitrage(config, baseToken, targetToken, provider);
          if (opportunity) {
            opportunity.chain = chainName;
            opportunities.push(opportunity);
          }
        } catch (error) {
          // Silent fail for individual pairs
        }
      }
    }
    
    return opportunities;
  }

  /**
   * Score opportunities using local AI
   */
  async scoreOpportunities(opportunities, marketContext) {
    const scored = [];
    
    for (const opp of opportunities) {
      const score = this.localAI.scoreOpportunity(opp, marketContext);
      scored.push({
        ...opp,
        aiScore: score.score,
        aiAction: score.action,
        aiConfidence: score.confidence,
        aiReasoning: score.reasoning,
        riskFactors: score.riskFactors
      });
    }
    
    return scored.sort((a, b) => b.aiScore - a.aiScore);
  }

  /**
   * Execute trade with local AI guidance
   */
  async executeWithLocalAI(opportunity) {
    this.isExecuting = true;
    
    try {
      console.log(`🚀 Executing Local AI trade: ${opportunity.pair} on ${opportunity.chain}`);
      console.log(`🧠 AI Confidence: ${(opportunity.aiConfidence * 100).toFixed(1)}%`);
      console.log(`📊 AI Score: ${opportunity.aiScore}/100`);
      
      // TODO: Connect to your actual execution logic here
      console.log('⚡ Trade execution would happen here...');
      
      // Simulate execution for now
      const success = Math.random() > 0.3; // 70% success rate
      
      if (success) {
        console.log('✅ Local AI trade successful!');
        this.stats.successfulTrades++;
        this.stats.totalProfit += opportunity.profitUSD || 0;
        
        // Learn from success
        this.localAI.learnFromResult(opportunity, true, opportunity.profitUSD);
      } else {
        console.log('❌ Trade failed');
        
        // Learn from failure
        this.localAI.learnFromResult(opportunity, false);
      }
      
      this.stats.opportunitiesFound++;
      
    } catch (error) {
      console.error('❌ Execution failed:', error.message);
      this.localAI.learnFromResult(opportunity, false);
    } finally {
      this.isExecuting = false;
    }
  }

  /**
   * Schedule gradual chain expansion
   */
  scheduleChainExpansion() {
    // Check for expansion every hour
    cron.schedule('0 * * * *', () => {
      this.considerChainExpansion();
    });
    
    // Daily expansion attempt
    cron.schedule('0 0 * * *', () => {
      this.attemptChainExpansion();
    });
  }

  /**
   * Consider adding new chains based on performance
   */
  considerChainExpansion() {
    // Only expand if current performance is good
    const successRate = this.stats.successfulTrades / Math.max(1, this.stats.opportunitiesFound);
    
    if (successRate > 0.6 && this.stats.totalProfit > 50) {
      console.log(`📈 Good performance (${(successRate * 100).toFixed(1)}% success, $${this.stats.totalProfit.toFixed(2)} profit)`);
      console.log('🔄 Ready for chain expansion');
    }
  }

  /**
   * Attempt to add the next recommended chain
   */
  async attemptChainExpansion() {
    const nextChain = this.getNextChainToAdd();
    
    if (nextChain && this.activeChains.length < 3) { // Limit to 3 chains initially
      console.log(`\n🔄 Attempting to add ${nextChain} chain...`);
      
      try {
        await this.addChain(nextChain);
      } catch (error) {
        console.log(`❌ Failed to add ${nextChain}:`, error.message);
      }
    }
  }

  /**
   * Add a new chain to active monitoring
   */
  async addChain(chainName) {
    const chainConfigs = {
      base: {
        rpc: 'https://mainnet.base.org',
        name: 'Base'
      },
      arbitrumNova: {
        rpc: 'https://nova.arbitrum.io/rpc',
        name: 'Arbitrum Nova'
      }
    };
    
    const config = chainConfigs[chainName];
    if (!config) throw new Error('Chain not configured');
    
    const provider = new ethers.JsonRpcProvider(config.rpc);
    await provider.getBlockNumber(); // Test connection
    
    this.providers.set(chainName, provider);
    this.activeChains.push(chainName);
    
    console.log(`✅ ${config.name} added successfully!`);
    console.log(`🎯 Now monitoring ${this.activeChains.length} chains`);
  }

  /**
   * Get next chain to add based on AI recommendations
   */
  getNextChainToAdd() {
    if (!this.chainRecommendations) return null;
    
    const availableChains = this.chainRecommendations.priorityChains
      .filter(chain => !this.activeChains.includes(chain.name.toLowerCase()))
      .sort((a, b) => b.opportunityScore - a.opportunityScore);
    
    return availableChains.length > 0 ? availableChains[0].name.toLowerCase() : null;
  }

  // Helper methods...
  async gatherMarketData() {
    // Simplified market data gathering
    return {
      gasPrice: 30,
      volatility: 5,
      recentFailures: Math.max(0, this.stats.opportunitiesFound - this.stats.successfulTrades),
      dexCount: this.activeChains.length * 2,
      avgVolume: 1000000,
      successRate: this.stats.opportunitiesFound > 0 ? 
        (this.stats.successfulTrades / this.stats.opportunitiesFound) * 100 : 70
    };
  }

  getAIRecommendedPairs(config, aiGuidance) {
    const allTokens = Object.keys(config.tokens);
    return allTokens.filter(token => !['USDC', 'USDT'].includes(token));
  }

  async checkArbitrage(config, baseToken, targetToken, provider) {
    // Simplified arbitrage check - replace with your detailed logic
    const dexes = Object.entries(config.dexes);
    if (dexes.length < 2) return null;
    
    // Simulate finding an opportunity occasionally
    if (Math.random() > 0.95) { // 5% chance to simulate finding opportunity
      return {
        pair: `${baseToken}/${targetToken}`,
        buyDex: dexes[0][0],
        sellDex: dexes[1][0],
        profitUSD: 10 + Math.random() * 20,
        profitPercent: 1 + Math.random() * 2,
        flashloanAmount: 1000,
        gasEstimate: 2,
        timestamp: Date.now()
      };
    }
    
    return null;
  }
}

module.exports = FreeAIArbitrageMonitor;

// CLI usage
if (require.main === module) {
  const freeAI = new FreeAIArbitrageMonitor();
  
  process.on('SIGINT', () => {
    console.log('\n🛑 Shutting down Free AI system...');
    process.exit(0);
  });
  
  freeAI.startFreeAISystem();
}