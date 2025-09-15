/**
 * Local AI-like intelligence without API costs
 * Uses pattern recognition, statistical analysis, and rule-based decisions
 */

class LocalAIAnalyzer {
  constructor() {
    this.historicalData = {
      opportunities: [],
      successes: [],
      failures: [],
      marketConditions: []
    };
    
    // Learning patterns (updated based on experience)
    this.patterns = {
      optimalHours: [14, 15, 16, 20, 21], // UTC hours with historically more opportunities
      avoidHours: [0, 1, 2, 3, 4, 5],    // Low liquidity hours
      volatilityThresholds: {
        low: 2,     // Below 2% volatility = fewer opportunities
        medium: 5,  // 2-5% = normal opportunities  
        high: 8     // Above 8% = many opportunities
      },
      gasThresholds: {
        polygon: 100,    // Above 100 gwei = avoid
        base: 0.05,      // Above 0.05 gwei = expensive
        arbitrumNova: 0.1
      }
    };
  }

  /**
   * Analyze market conditions using local intelligence
   */
  analyzeMarketConditions(marketData) {
    const currentHour = new Date().getUTCHours();
    const isOptimalTime = this.patterns.optimalHours.includes(currentHour);
    const shouldAvoid = this.patterns.avoidHours.includes(currentHour);
    
    // Calculate market timing score (1-10)
    let marketTiming = 5; // Base score
    
    if (isOptimalTime) marketTiming += 3;
    if (shouldAvoid) marketTiming -= 3; 
    if (marketData.gasPrice < 50) marketTiming += 1;
    if (marketData.gasPrice > 100) marketTiming -= 2;
    
    // Dynamic profit threshold based on conditions
    let recommendedThreshold = 10; // Base threshold
    
    if (marketData.gasPrice > 80) recommendedThreshold += 5; // Higher gas = need more profit
    if (isOptimalTime) recommendedThreshold -= 2; // Optimal time = can accept lower profit
    if (marketData.recentFailures > 3) recommendedThreshold += 3; // Many failures = be more selective
    
    // Best chains based on competition and gas costs
    const bestChains = this.selectBestChains(marketData);
    
    return {
      marketTiming: Math.max(1, Math.min(10, marketTiming)),
      recommendedThreshold: Math.max(5, recommendedThreshold),
      bestChains: bestChains,
      opportunityWindow: isOptimalTime ? 2 : 6,
      riskLevel: marketData.gasPrice > 100 ? 'high' : 'medium',
      reasoning: this.generateReasoning(marketTiming, isOptimalTime, shouldAvoid, marketData)
    };
  }

  /**
   * Score opportunities using statistical analysis
   */
  scoreOpportunity(opportunity, marketContext) {
    let score = 50; // Base score
    
    // Profit-based scoring
    const profitRatio = opportunity.profitUSD / opportunity.flashloanAmount;
    score += profitRatio * 1000; // 1% profit = +10 points
    
    // Gas efficiency scoring
    const gasCostRatio = opportunity.gasEstimate / opportunity.profitUSD;
    if (gasCostRatio < 0.1) score += 10; // Gas < 10% of profit = good
    if (gasCostRatio > 0.3) score -= 15; // Gas > 30% of profit = bad
    
    // Chain-based scoring (new chains have advantages)
    const chainMultiplier = this.getChainMultiplier(opportunity.chain);
    score *= chainMultiplier;
    
    // Time-based scoring
    const currentHour = new Date().getUTCHours();
    if (this.patterns.optimalHours.includes(currentHour)) score += 15;
    if (this.patterns.avoidHours.includes(currentHour)) score -= 20;
    
    // Market condition adjustments
    if (marketContext.successRate < 50) score -= 10; // Recent failures
    if (marketContext.gasPrice > 100) score -= 10;   // High gas
    
    // Historical pattern matching
    const patternBonus = this.matchHistoricalPatterns(opportunity);
    score += patternBonus;
    
    // Normalize score to 1-100
    score = Math.max(1, Math.min(100, score));
    
    // Determine action based on score
    let action = 'wait';
    if (score > 75) action = 'execute';
    else if (score > 60) action = 'monitor';
    else if (score < 30) action = 'skip';
    
    return {
      score: Math.round(score),
      action: action,
      confidence: this.calculateConfidence(score, opportunity),
      reasoning: this.generateOpportunityReasoning(score, opportunity, marketContext),
      riskFactors: this.identifyRiskFactors(opportunity, marketContext)
    };
  }

  /**
   * Discover profitable new chains based on data analysis
   */
  discoverNewOpportunities() {
    const chainAnalysis = [
      {
        name: 'Base',
        tvl: '$2.5B',
        flashloanProviders: ['Aave V3'],
        dexes: ['Uniswap V3', 'Aerodrome', 'SushiSwap'],
        competition: 3,      // Low competition (new chain)
        difficulty: 6,       // Medium difficulty
        profitPotential: 8,  // High potential
        gasEfficiency: 9,    // Very efficient
        reasoning: 'Coinbase L2 with growing ecosystem, minimal MEV competition'
      },
      {
        name: 'Arbitrum Nova',
        tvl: '$500M', 
        flashloanProviders: ['Aave V3'],
        dexes: ['SushiSwap', 'GMX', 'Camelot'],
        competition: 2,      // Very low competition
        difficulty: 5,       // Easy to integrate
        profitPotential: 9,  // Very high potential
        gasEfficiency: 10,   // Ultra efficient
        reasoning: 'Gaming-focused chain with different user patterns, ultra-low fees'
      },
      {
        name: 'zkSync Era',
        tvl: '$800M',
        flashloanProviders: ['Limited'],
        dexes: ['SyncSwap', 'Mute', 'Velocore'],
        competition: 3,      // Low competition
        difficulty: 7,       // Higher difficulty (zk technology)
        profitPotential: 7,  // Good potential
        gasEfficiency: 8,    // Good efficiency
        reasoning: 'Zero-knowledge L2 with unique opportunities, growing rapidly'
      },
      {
        name: 'Linea',
        tvl: '$200M',
        flashloanProviders: ['Limited'],
        dexes: ['LineaSwap', 'Horizon'],
        competition: 1,      // Minimal competition
        difficulty: 8,       // High difficulty (very new)
        profitPotential: 10, // Maximum potential
        gasEfficiency: 9,    // Very efficient
        reasoning: 'Newest chain with maximum inefficiencies, first-mover advantage'
      }
    ];
    
    // Sort by opportunity score (potential / competition * gasEfficiency)
    const scoredChains = chainAnalysis.map(chain => ({
      ...chain,
      opportunityScore: (chain.profitPotential / chain.competition) * (chain.gasEfficiency / 10)
    })).sort((a, b) => b.opportunityScore - a.opportunityScore);
    
    return {
      recommendations: scoredChains,
      priorityChains: scoredChains.filter(c => c.opportunityScore > 2),
      nextSteps: [
        'Start with Base chain (best balance of opportunity and difficulty)',
        'Add Arbitrum Nova once Base is profitable',
        'Consider zkSync for advanced opportunities',
        'Experiment with Linea for maximum potential'
      ]
    };
  }

  /**
   * Predict optimal timing based on patterns
   */
  predictOptimalTiming() {
    const currentHour = new Date().getUTCHours();
    const currentDay = new Date().getDay(); // 0 = Sunday
    
    // Analyze recent success patterns
    const recentSuccesses = this.historicalData.successes.slice(-20);
    const successHours = recentSuccesses.map(s => new Date(s.timestamp).getUTCHours());
    
    // Update optimal hours based on experience
    if (successHours.length > 10) {
      const hourCounts = {};
      successHours.forEach(hour => {
        hourCounts[hour] = (hourCounts[hour] || 0) + 1;
      });
      
      // Update patterns if we have enough data
      const topHours = Object.entries(hourCounts)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 5)
        .map(([hour]) => parseInt(hour));
      
      if (topHours.length >= 3) {
        this.patterns.optimalHours = topHours;
      }
    }
    
    // Weekend vs weekday patterns
    const isWeekend = currentDay === 0 || currentDay === 6;
    let expectedOpportunities = isWeekend ? 1 : 3; // Fewer opportunities on weekends
    
    // Time-based expectations
    if (this.patterns.optimalHours.includes(currentHour)) {
      expectedOpportunities *= 2;
    }
    if (this.patterns.avoidHours.includes(currentHour)) {
      expectedOpportunities *= 0.3;
    }
    
    return {
      bestHours: this.patterns.optimalHours,
      avoidHours: this.patterns.avoidHours,
      expectedOpportunities: Math.round(expectedOpportunities),
      currentHour: currentHour,
      isOptimalTime: this.patterns.optimalHours.includes(currentHour),
      shouldAvoid: this.patterns.avoidHours.includes(currentHour),
      recommendation: this.getTimingRecommendation(currentHour),
      optimalThresholds: this.getOptimalThresholds(currentHour)
    };
  }

  /**
   * Learn from execution results to improve future decisions
   */
  learnFromResult(opportunity, success, actualProfit = 0) {
    const result = {
      timestamp: Date.now(),
      opportunity: opportunity,
      success: success,
      actualProfit: actualProfit,
      predictedScore: opportunity.aiScore || 50,
      hour: new Date().getUTCHours(),
      gasPrice: opportunity.gasEstimate || 2
    };
    
    if (success) {
      this.historicalData.successes.push(result);
      console.log(`📈 Learning: Success at ${result.hour}:00 UTC, profit $${actualProfit}`);
    } else {
      this.historicalData.failures.push(result);
      console.log(`📉 Learning: Failure at ${result.hour}:00 UTC`);
    }
    
    // Adjust patterns based on results
    this.updatePatternsFromResults();
    
    // Keep only recent data (last 100 results)
    if (this.historicalData.successes.length > 100) {
      this.historicalData.successes = this.historicalData.successes.slice(-50);
    }
    if (this.historicalData.failures.length > 100) {
      this.historicalData.failures = this.historicalData.failures.slice(-50);
    }
  }

  /**
   * Update patterns based on historical results
   */
  updatePatternsFromResults() {
    const allResults = [...this.historicalData.successes, ...this.historicalData.failures];
    
    if (allResults.length < 10) return; // Need minimum data
    
    // Analyze successful hours
    const successfulHours = this.historicalData.successes.map(s => s.hour);
    const failedHours = this.historicalData.failures.map(f => f.hour);
    
    // Update optimal hours based on success rate
    const hourStats = {};
    for (let hour = 0; hour < 24; hour++) {
      const successes = successfulHours.filter(h => h === hour).length;
      const failures = failedHours.filter(h => h === hour).length;
      const total = successes + failures;
      
      if (total > 0) {
        hourStats[hour] = successes / total;
      }
    }
    
    // Update optimal hours (success rate > 70%)
    this.patterns.optimalHours = Object.entries(hourStats)
      .filter(([hour, rate]) => rate > 0.7)
      .map(([hour]) => parseInt(hour));
    
    // Update avoid hours (success rate < 30%)
    this.patterns.avoidHours = Object.entries(hourStats)
      .filter(([hour, rate]) => rate < 0.3)
      .map(([hour]) => parseInt(hour));
    
    console.log(`🧠 Updated patterns: Optimal hours [${this.patterns.optimalHours.join(',')}]`);
  }

  // Helper methods
  selectBestChains(marketData) {
    const chains = ['polygon', 'base', 'arbitrumNova'];
    
    // Prioritize based on gas costs and competition
    if (marketData.gasPrice > 100) {
      return ['base', 'arbitrumNova']; // Avoid high-gas Polygon
    }
    
    return chains;
  }

  getChainMultiplier(chain) {
    const multipliers = {
      polygon: 1.0,
      base: 1.5,         // 50% bonus for lower competition
      arbitrumNova: 1.8, // 80% bonus for ultra-low competition
      zkSync: 1.3,
      linea: 2.0         // 100% bonus for newest chain
    };
    
    return multipliers[chain] || 1.0;
  }

  matchHistoricalPatterns(opportunity) {
    // Simple pattern matching - in practice this would be more sophisticated
    let bonus = 0;
    
    // Check if similar opportunities were successful
    const similarSuccesses = this.historicalData.successes.filter(s => 
      s.opportunity.pair === opportunity.pair && 
      Math.abs(s.opportunity.profitUSD - opportunity.profitUSD) < opportunity.profitUSD * 0.2
    );
    
    if (similarSuccesses.length > 2) bonus += 10;
    
    return bonus;
  }

  calculateConfidence(score, opportunity) {
    let confidence = score / 100;
    
    // Adjust based on data quality
    if (this.historicalData.successes.length > 20) confidence += 0.1;
    if (opportunity.chain === 'polygon') confidence += 0.1; // More familiar
    
    return Math.min(1.0, Math.max(0.1, confidence));
  }

  generateReasoning(marketTiming, isOptimalTime, shouldAvoid, marketData) {
    const reasons = [];
    
    if (isOptimalTime) reasons.push('Optimal trading hours');
    if (shouldAvoid) reasons.push('Low liquidity period');
    if (marketData.gasPrice > 100) reasons.push('High gas costs');
    if (marketData.gasPrice < 50) reasons.push('Favorable gas environment');
    if (marketData.recentFailures > 3) reasons.push('Recent execution challenges');
    
    return reasons.join(', ') || 'Standard market conditions';
  }

  generateOpportunityReasoning(score, opportunity, marketContext) {
    const reasons = [];
    
    if (score > 80) reasons.push('High confidence opportunity');
    if (opportunity.profitPercent > 2) reasons.push('Strong profit margin');
    if (opportunity.gasEstimate < opportunity.profitUSD * 0.1) reasons.push('Gas efficient');
    if (opportunity.chain !== 'polygon') reasons.push('Lower competition chain');
    
    return reasons.join(', ') || 'Standard opportunity assessment';
  }

  identifyRiskFactors(opportunity, marketContext) {
    const risks = [];
    
    if (marketContext.gasPrice > 100) risks.push('High gas environment');
    if (opportunity.gasEstimate > opportunity.profitUSD * 0.3) risks.push('Poor gas efficiency');
    if (marketContext.successRate < 50) risks.push('Recent execution difficulties');
    if (opportunity.profitPercent < 1) risks.push('Thin profit margins');
    
    return risks;
  }

  getTimingRecommendation(currentHour) {
    if (this.patterns.optimalHours.includes(currentHour)) return 'execute';
    if (this.patterns.avoidHours.includes(currentHour)) return 'wait';
    return 'monitor';
  }

  getOptimalThresholds(currentHour) {
    if (this.patterns.optimalHours.includes(currentHour)) {
      return { low: 5, medium: 8, high: 15 };
    } else if (this.patterns.avoidHours.includes(currentHour)) {
      return { low: 15, medium: 25, high: 40 };
    } else {
      return { low: 8, medium: 12, high: 20 };
    }
  }
}

module.exports = LocalAIAnalyzer;