const { ethers } = require('ethers');
const ClaudeAIAnalyzer = require('./claudeIntegration');
const { getBestChainsForConditions, getChainConfig, validateChainForArbitrage } = require('../chains/multiChainConfig');

class AIEnhancedScanner {
  constructor() {
    this.aiAnalyzer = new ClaudeAIAnalyzer();
    this.providers = new Map();
    this.historicalData = {
      opportunitiesFound: [],
      executionResults: [],
      marketConditions: []
    };
    this.learningData = {
      successPatterns: [],
      failurePatterns: [],
      timingData: []
    };
  }

  /**
   * Initialize providers for multiple chains
   */
  async initializeProviders() {
    const chains = getBestChainsForConditions();
    
    for (const { name, config } of chains.slice(0, 3)) { // Start with top 3 chains
      if (config.rpc && validateChainForArbitrage(name).valid) {
        try {
          const provider = new ethers.JsonRpcProvider(config.rpc);
          await provider.getBlockNumber(); // Test connection
          this.providers.set(name, provider);
          console.log(`✅ Connected to ${config.name}`);
        } catch (error) {
          console.log(`❌ Failed to connect to ${config.name}:`, error.message);
        }
      }
    }
  }

  /**
   * AI-enhanced opportunity scanning across multiple chains
   */
  async scanWithAI() {
    console.log('🧠 Starting AI-enhanced multi-chain scan...');
    
    // Get AI market analysis first
    const marketData = await this.gatherMarketData();
    const aiAnalysis = await this.aiAnalyzer.analyzeMarketConditions(marketData);
    
    console.log(`📊 AI Market Assessment: ${aiAnalysis.marketTiming}/10`);
    console.log(`💰 Recommended threshold: $${aiAnalysis.recommendedThreshold}`);
    
    // Adjust scanning based on AI recommendations
    const opportunities = [];
    const chainsToScan = this.selectChainsBasedOnAI(aiAnalysis);
    
    for (const chainName of chainsToScan) {
      try {
        const chainOpportunities = await this.scanChain(chainName, aiAnalysis);
        opportunities.push(...chainOpportunities);
      } catch (error) {
        console.log(`❌ Error scanning ${chainName}:`, error.message);
      }
    }
    
    // AI-powered opportunity scoring
    const scoredOpportunities = await this.scoreOpportunitiesWithAI(opportunities, marketData);
    
    // Learn from results
    this.updateLearningData(opportunities, aiAnalysis);
    
    return scoredOpportunities.sort((a, b) => b.aiScore - a.aiScore);
  }

  /**
   * Scan specific chain for opportunities
   */
  async scanChain(chainName, aiGuidance) {
    const config = getChainConfig(chainName);
    const provider = this.providers.get(chainName);
    
    if (!provider) {
      console.log(`⚠️ No provider for ${chainName}`);
      return [];
    }
    
    console.log(`🔍 Scanning ${config.name} with AI guidance...`);
    
    const opportunities = [];
    const dexes = Object.entries(config.dexes);
    
    // AI suggests best token pairs based on current conditions
    const tokenPairs = this.getAIRecommendedPairs(config, aiGuidance);
    
    for (const baseToken of ['USDC', 'WETH']) {
      for (const targetToken of tokenPairs) {
        if (baseToken === targetToken) continue;
        
        try {
          const opportunity = await this.checkCrossChainArbitrage(
            config, 
            baseToken, 
            targetToken, 
            dexes,
            provider
          );
          
          if (opportunity) {
            opportunity.chain = chainName;
            opportunity.aiRecommended = true;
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
   * Score opportunities using AI
   */
  async scoreOpportunitiesWithAI(opportunities, marketContext) {
    const scoredOpportunities = [];
    
    for (const opp of opportunities) {
      try {
        const aiScore = await this.aiAnalyzer.scoreOpportunity(opp, marketContext);
        scoredOpportunities.push({
          ...opp,
          aiScore: aiScore.score,
          aiAction: aiScore.action,
          aiConfidence: aiScore.confidence,
          aiReasoning: aiScore.reasoning
        });
      } catch (error) {
        // Fallback to basic scoring
        scoredOpportunities.push({
          ...opp,
          aiScore: this.calculateBasicScore(opp),
          aiAction: 'evaluate',
          aiConfidence: 0.5,
          aiReasoning: 'AI scoring unavailable'
        });
      }
    }
    
    return scoredOpportunities;
  }

  /**
   * Use AI to discover new profitable DEXes and tokens
   */
  async discoverNewOpportunities() {
    console.log('🔬 AI discovering new arbitrage opportunities...');
    
    try {
      const discovery = await this.aiAnalyzer.discoverNewOpportunities();
      
      console.log('🎯 AI Recommendations:');
      for (const chain of discovery.priorityChains) {
        console.log(`  📍 ${chain.name}: ${chain.profitPotential}/10 potential`);
        console.log(`     Competition: ${chain.competition}/10`);
        console.log(`     DEXes: ${chain.dexes.join(', ')}`);
      }
      
      return discovery;
    } catch (error) {
      console.log('AI discovery failed:', error.message);
      return this.getStaticDiscoveries();
    }
  }

  /**
   * AI-powered timing predictions
   */
  async predictOptimalTiming() {
    const predictions = await this.aiAnalyzer.predictOptimalTiming(this.historicalData);
    
    const currentHour = new Date().getUTCHours();
    const isOptimalTime = predictions.bestHours.includes(currentHour);
    const shouldAvoid = predictions.avoidHours.includes(currentHour);
    
    return {
      ...predictions,
      currentHour,
      isOptimalTime,
      shouldAvoid,
      recommendation: isOptimalTime ? 'execute' : shouldAvoid ? 'wait' : 'monitor'
    };
  }

  /**
   * Gather comprehensive market data for AI analysis
   */
  async gatherMarketData() {
    const data = {
      gasPrice: 30, // Default
      volatility: 5,
      recentFailures: this.historicalData.executionResults.filter(r => !r.success).length,
      dexCount: 0,
      avgVolume: 1000000,
      mevActivity: 5,
      liquidity: 'medium',
      successRate: 70,
      timeSinceLastOpp: 30
    };
    
    // Gather real data from connected chains
    for (const [chainName, provider] of this.providers) {
      try {
        const gasPrice = await provider.getFeeData();
        const gasPriceGwei = parseFloat(ethers.formatUnits(gasPrice.gasPrice, 'gwei'));
        data.gasPrice = Math.max(data.gasPrice, gasPriceGwei);
        
        const config = getChainConfig(chainName);
        data.dexCount += Object.keys(config.dexes).length;
      } catch (error) {
        // Use defaults
      }
    }
    
    return data;
  }

  /**
   * Select chains based on AI analysis
   */
  selectChainsBasedOnAI(aiAnalysis) {
    const allChains = ['polygon', 'base', 'arbitrumNova', 'zkSync'];
    
    // AI recommends focusing on specific chains
    if (aiAnalysis.bestChains && aiAnalysis.bestChains.length > 0) {
      return aiAnalysis.bestChains.filter(chain => this.providers.has(chain));
    }
    
    // Fallback: use chains with providers
    return allChains.filter(chain => this.providers.has(chain));
  }

  /**
   * Get AI-recommended token pairs for current conditions
   */
  getAIRecommendedPairs(config, aiGuidance) {
    const allTokens = Object.keys(config.tokens);
    
    // AI can suggest focusing on specific tokens based on volatility/opportunity
    if (aiGuidance.recommendedTokens) {
      return aiGuidance.recommendedTokens.filter(token => allTokens.includes(token));
    }
    
    // Default to major pairs
    return allTokens.filter(token => !['USDC', 'USDT'].includes(token));
  }

  /**
   * Cross-chain arbitrage checking (simplified)
   */
  async checkCrossChainArbitrage(config, baseToken, targetToken, dexes, provider) {
    if (dexes.length < 2) return null;
    
    const dexPrices = [];
    
    for (const [dexName, dexConfig] of dexes) {
      try {
        const price = await this.getTokenPrice(
          config.tokens[baseToken],
          config.tokens[targetToken],
          dexConfig.router,
          ethers.parseUnits('1000', 6), // 1000 USDC
          provider
        );
        
        if (price > 0) {
          dexPrices.push({
            dex: dexName,
            router: dexConfig.router,
            price: price,
            fee: dexConfig.fee
          });
        }
      } catch (error) {
        // Skip this DEX
      }
    }
    
    if (dexPrices.length < 2) return null;
    
    // Find arbitrage opportunity
    const sortedByPrice = [...dexPrices].sort((a, b) => a.price - b.price);
    const buyDex = sortedByPrice[0];
    const sellDex = sortedByPrice[sortedByPrice.length - 1];
    
    const priceDiff = sellDex.price - buyDex.price;
    const profitPercent = (priceDiff / buyDex.price) * 100;
    
    if (profitPercent > 0.5) { // At least 0.5% profit
      return {
        pair: `${baseToken}/${targetToken}`,
        buyDex: buyDex.dex,
        sellDex: sellDex.dex,
        buyRouter: buyDex.router,
        sellRouter: sellDex.router,
        profitPercent: profitPercent,
        profitUSD: priceDiff * 1000 / buyDex.price, // Estimated for 1000 USDC
        flashloanAmount: 1000,
        gasEstimate: 2,
        timestamp: Date.now()
      };
    }
    
    return null;
  }

  /**
   * Get token price from DEX router
   */
  async getTokenPrice(tokenA, tokenB, routerAddress, amountIn, provider) {
    try {
      const router = new ethers.Contract(
        routerAddress,
        [
          'function getAmountsOut(uint amountIn, address[] calldata path) external view returns (uint[] memory amounts)'
        ],
        provider
      );
      
      const path = [tokenA, tokenB];
      const amounts = await router.getAmountsOut(amountIn, path);
      
      return parseFloat(ethers.formatUnits(amounts[1], 18));
    } catch (error) {
      return 0;
    }
  }

  /**
   * Calculate basic score without AI
   */
  calculateBasicScore(opportunity) {
    return Math.min(100, Math.max(0, opportunity.profitPercent * 20 + 30));
  }

  /**
   * Update learning data for AI improvement
   */
  updateLearningData(opportunities, aiAnalysis) {
    this.historicalData.opportunitiesFound.push({
      count: opportunities.length,
      timestamp: Date.now(),
      marketConditions: aiAnalysis
    });
    
    // Keep only recent data
    if (this.historicalData.opportunitiesFound.length > 100) {
      this.historicalData.opportunitiesFound = this.historicalData.opportunitiesFound.slice(-50);
    }
  }

  /**
   * Static discoveries when AI is unavailable
   */
  getStaticDiscoveries() {
    return {
      priorityChains: [
        {
          name: 'Base',
          profitPotential: 8,
          competition: 3,
          dexes: ['Uniswap V3', 'Aerodrome']
        },
        {
          name: 'Arbitrum Nova',
          profitPotential: 9,
          competition: 2,
          dexes: ['SushiSwap', 'ArbDEX']
        }
      ]
    };
  }
}

module.exports = AIEnhancedScanner;