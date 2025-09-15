const axios = require('axios');
const config = require('../config');

class ClaudeAIAnalyzer {
  constructor() {
    this.apiKey = process.env.CLAUDE_API_KEY;
    this.baseURL = 'https://api.anthropic.com/v1/messages';
    this.model = 'claude-3-5-sonnet-20241022';
  }

  /**
   * Analyze market conditions and suggest optimal strategies
   */
  async analyzeMarketConditions(marketData) {
    const prompt = `
    You are an expert DeFi arbitrage analyst. Analyze the following market data and provide insights:

    Market Data:
    - Current Gas Price: ${marketData.gasPrice} gwei
    - Market Volatility: ${marketData.volatility}%
    - Recent Failed Opportunities: ${marketData.recentFailures}
    - Time of Day: ${new Date().getHours()}:00 UTC
    - Day of Week: ${new Date().toLocaleDateString('en-US', { weekday: 'long' })}
    - Total DEXes Scanned: ${marketData.dexCount}
    - Average Daily Volume: $${marketData.avgVolume}

    Please provide:
    1. Market timing assessment (1-10 scale)
    2. Recommended minimum profit threshold
    3. Best chains/DEXes to focus on
    4. Predicted opportunity window (next 1-6 hours)
    5. Risk assessment for current conditions

    Respond in JSON format with actionable recommendations.
    `;

    try {
      const response = await this.callClaude(prompt);
      return this.parseAIResponse(response);
    } catch (error) {
      console.log('AI analysis failed, using fallback logic:', error.message);
      return this.fallbackAnalysis(marketData);
    }
  }

  /**
   * Discover new profitable chains and DEXes
   */
  async discoverNewOpportunities() {
    const prompt = `
    You are a DeFi researcher specializing in finding new arbitrage opportunities. 

    Current Setup: Polygon (QuickSwap, SushiSwap)
    Goal: Find new chains/DEXes with:
    - Flashloan support (Aave, Balancer, or native)
    - Lower competition
    - Good liquidity for WETH/USDC/WMATIC pairs
    - Reasonable gas costs

    Research emerging chains launched in 2024-2025:
    1. Base (Coinbase L2)
    2. Arbitrum Nova
    3. zkSync Era
    4. Linea
    5. Scroll
    6. Blast
    7. Mode Network
    8. Other promising new chains

    For each viable option, provide:
    - Chain name and TVL
    - Available flashloan providers
    - Major DEXes with good liquidity
    - Estimated competition level (1-10)
    - Integration difficulty (1-10)
    - Profit potential (1-10)

    Prioritize chains where we could be early movers with less MEV competition.
    Respond in JSON format with detailed recommendations.
    `;

    try {
      const response = await this.callClaude(prompt);
      return this.parseNewChainRecommendations(response);
    } catch (error) {
      console.log('Chain discovery failed:', error.message);
      return this.getDefaultNewChains();
    }
  }

  /**
   * Analyze specific arbitrage opportunity for viability
   */
  async scoreOpportunity(opportunity, marketContext) {
    const prompt = `
    Analyze this arbitrage opportunity:

    Opportunity:
    - Pair: ${opportunity.pair}
    - Profit: $${opportunity.profitUSD}
    - Route: ${opportunity.buyDex} → ${opportunity.sellDex}
    - Flashloan Amount: $${opportunity.flashloanAmount}
    - Gas Estimate: $${opportunity.gasEstimate}

    Market Context:
    - Current Gas Price: ${marketContext.gasPrice} gwei
    - MEV Activity Level: ${marketContext.mevActivity}/10
    - Liquidity Depth: ${marketContext.liquidity}
    - Recent Success Rate: ${marketContext.successRate}%
    - Time Since Last Opportunity: ${marketContext.timeSinceLastOpp} minutes

    Score this opportunity (1-100) considering:
    1. Profit margin after all costs
    2. Execution probability (MEV competition)
    3. Market timing
    4. Risk factors

    Also provide:
    - Recommended action (execute/wait/skip)
    - Optimal timing if not immediate
    - Risk mitigation strategies

    Respond in JSON format.
    `;

    try {
      const response = await this.callClaude(prompt);
      return this.parseOpportunityScore(response);
    } catch (error) {
      console.log('Opportunity scoring failed:', error.message);
      return this.fallbackScoring(opportunity);
    }
  }

  /**
   * Predict optimal execution timing
   */
  async predictOptimalTiming(historicalData) {
    const prompt = `
    Based on historical arbitrage data, predict the best execution times:

    Historical Performance:
    - Success rates by hour: ${JSON.stringify(historicalData.hourlySuccess)}
    - Average profits by day: ${JSON.stringify(historicalData.dailyProfits)}
    - Gas price patterns: ${JSON.stringify(historicalData.gasPrices)}
    - Opportunity frequency: ${JSON.stringify(historicalData.opportunityFreq)}

    Current time: ${new Date().toISOString()}

    Predict:
    1. Best hours for execution (next 24h)
    2. Expected opportunity frequency
    3. Optimal profit thresholds by time period
    4. Risk windows to avoid

    Provide actionable timing recommendations in JSON.
    `;

    try {
      const response = await this.callClaude(prompt);
      return this.parseTimingPredictions(response);
    } catch (error) {
      console.log('Timing prediction failed:', error.message);
      return this.getDefaultTiming();
    }
  }

  /**
   * Call Claude API
   */
  async callClaude(prompt) {
    if (!this.apiKey) {
      throw new Error('Claude API key not configured');
    }

    const response = await axios.post(this.baseURL, {
      model: this.model,
      max_tokens: 1000,
      messages: [{
        role: 'user',
        content: prompt
      }]
    }, {
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': this.apiKey,
        'anthropic-version': '2023-06-01'
      }
    });

    return response.data.content[0].text;
  }

  /**
   * Parse AI response safely
   */
  parseAIResponse(response) {
    try {
      return JSON.parse(response);
    } catch (error) {
      // Extract JSON from markdown if needed
      const jsonMatch = response.match(/```json\n([\s\S]*?)\n```/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[1]);
      }
      throw new Error('Invalid JSON response');
    }
  }

  parseNewChainRecommendations(response) {
    const data = this.parseAIResponse(response);
    return {
      recommendations: data.chains || [],
      priorityChains: data.chains?.filter(c => c.profitPotential >= 7) || [],
      nextSteps: data.nextSteps || []
    };
  }

  parseOpportunityScore(response) {
    const data = this.parseAIResponse(response);
    return {
      score: data.score || 50,
      action: data.action || 'wait',
      confidence: data.confidence || 0.5,
      reasoning: data.reasoning || 'Default scoring',
      riskFactors: data.riskFactors || []
    };
  }

  parseTimingPredictions(response) {
    const data = this.parseAIResponse(response);
    return {
      bestHours: data.bestHours || [14, 15, 16, 20, 21], // UTC
      avoidHours: data.avoidHours || [0, 1, 2, 3, 4, 5],
      expectedOpportunities: data.expectedOpportunities || 2,
      optimalThresholds: data.optimalThresholds || { low: 5, medium: 10, high: 20 }
    };
  }

  /**
   * Fallback methods when AI is unavailable
   */
  fallbackAnalysis(marketData) {
    const hour = new Date().getHours();
    const isBusinessHours = hour >= 9 && hour <= 16; // UTC business hours
    
    return {
      marketTiming: isBusinessHours ? 7 : 4,
      recommendedThreshold: marketData.gasPrice > 50 ? 15 : 8,
      bestChains: ['polygon', 'arbitrum'],
      opportunityWindow: isBusinessHours ? 2 : 6,
      riskLevel: marketData.gasPrice > 100 ? 'high' : 'medium'
    };
  }

  fallbackScoring(opportunity) {
    const profitRatio = opportunity.profitUSD / opportunity.flashloanAmount;
    const score = Math.min(100, Math.max(0, profitRatio * 100 + 30));
    
    return {
      score: score,
      action: score > 60 ? 'execute' : 'wait',
      confidence: 0.6,
      reasoning: 'Fallback profit-based scoring'
    };
  }

  getDefaultNewChains() {
    return {
      recommendations: [
        {
          name: 'Base',
          tvl: '$2.5B',
          flashloanProviders: ['Aave V3'],
          dexes: ['Uniswap V3', 'Aerodrome'],
          competition: 3,
          difficulty: 6,
          profitPotential: 8
        },
        {
          name: 'Arbitrum Nova',
          tvl: '$500M',
          flashloanProviders: ['Aave V3'],
          dexes: ['SushiSwap', 'GMX'],
          competition: 2,
          difficulty: 5,
          profitPotential: 9
        }
      ],
      priorityChains: ['Base', 'Arbitrum Nova']
    };
  }

  getDefaultTiming() {
    return {
      bestHours: [14, 15, 16, 20, 21],
      avoidHours: [0, 1, 2, 3, 4, 5],
      expectedOpportunities: 2,
      optimalThresholds: { low: 5, medium: 10, high: 20 }
    };
  }
}

module.exports = ClaudeAIAnalyzer;