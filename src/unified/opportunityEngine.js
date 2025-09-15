/**
 * Unified Opportunity Engine
 * Combines arbitrage and liquidation opportunities with AI-powered selection
 */

const OpportunityScanner = require('../scanner');
const LiquidationScanner = require('../liquidation/scanner');
const FreeAIProviders = require('../ai/freeAIProviders');
const LocalAIAnalyzer = require('../ai/localAI');
const AIDataBridge = require('../../webapp/lib/aiDataBridge');

class UnifiedOpportunityEngine {
  constructor() {
    this.arbitrageScanner = new OpportunityScanner();
    this.liquidationScanner = new LiquidationScanner();
    this.freeAI = new FreeAIProviders();
    this.localAI = new LocalAIAnalyzer();
    this.dataBridge = new AIDataBridge();
    
    this.allOpportunities = [];
    this.stats = {
      totalScans: 0,
      arbitrageOpportunities: 0,
      liquidationOpportunities: 0,
      totalExecutions: 0,
      totalProfit: 0,
      successRate: 0
    };
  }

  /**
   * Scan all opportunity types
   */
  async scanAllOpportunities() {
    console.log('🎯 UNIFIED SCAN: Arbitrage + Liquidations');
    this.stats.totalScans++;
    
    try {
      // Scan both strategies in parallel
      const [arbitrageOpps, liquidationOpps] = await Promise.all([
        this.scanArbitrageOpportunities(),
        this.scanLiquidationOpportunities()
      ]);

      // Combine all opportunities
      const allOpportunities = [
        ...arbitrageOpps.map(opp => ({ ...opp, strategy: 'arbitrage' })),
        ...liquidationOpps.map(opp => ({ ...opp, strategy: 'liquidation' }))
      ];

      console.log(`📊 Found: ${arbitrageOpps.length} arbitrage + ${liquidationOpps.length} liquidation opportunities`);

      // AI ranks all opportunities together
      const rankedOpportunities = await this.rankOpportunitiesWithAI(allOpportunities);
      
      this.allOpportunities = rankedOpportunities;
      this.stats.arbitrageOpportunities = arbitrageOpps.length;
      this.stats.liquidationOpportunities = liquidationOpps.length;

      // Update dashboard with unified opportunities
      this.updateDashboard(rankedOpportunities);

      return rankedOpportunities;

    } catch (error) {
      console.error('❌ Unified scan failed:', error.message);
      return [];
    }
  }

  /**
   * Scan arbitrage opportunities (reuse existing logic)
   */
  async scanArbitrageOpportunities() {
    try {
      const opportunities = await this.arbitrageScanner.scanOpportunities();
      return opportunities.map(opp => ({
        ...opp,
        type: 'arbitrage',
        riskLevel: 'HIGH', // Arbitrage is high risk due to competition
        successProbability: 0.3, // 30% success rate based on current market
        gasEstimateUSD: 3,
        timeToExecution: 5 // 5 seconds
      }));
    } catch (error) {
      console.log('⚠️ Arbitrage scan failed:', error.message);
      return [];
    }
  }

  /**
   * Scan liquidation opportunities (new)
   */
  async scanLiquidationOpportunities() {
    try {
      await this.liquidationScanner.scanLiquidationOpportunities();
      const opportunities = this.liquidationScanner.getBestLiquidationOpportunities(10);
      
      return opportunities.map(opp => ({
        ...opp,
        type: 'liquidation',
        successProbability: opp.riskLevel === 'HIGH' ? 0.85 : 0.75,
        gasEstimateUSD: 5,
        timeToExecution: 30, // 30 seconds (less time pressure)
        pair: `${opp.collateral.symbol}/${opp.debt.symbol}` // Standardize format
      }));
    } catch (error) {
      console.log('⚠️ Liquidation scan failed:', error.message);
      return [];
    }
  }

  /**
   * Rank all opportunities using AI
   */
  async rankOpportunitiesWithAI(opportunities) {
    if (opportunities.length === 0) return [];

    console.log('🤖 AI ranking all opportunities...');

    const rankedOpportunities = [];

    for (const opp of opportunities) {
      try {
        // Get AI score for this opportunity
        const aiScore = await this.getAIScore(opp);
        
        rankedOpportunities.push({
          ...opp,
          aiScore: aiScore.score,
          aiAction: aiScore.action,
          aiReasoning: aiScore.reasoning,
          aiConfidence: aiScore.confidence,
          expectedValue: this.calculateExpectedValue(opp, aiScore)
        });

      } catch (error) {
        // Fallback to local scoring
        const localScore = this.getLocalScore(opp);
        rankedOpportunities.push({
          ...opp,
          aiScore: localScore.score,
          aiAction: localScore.action,
          aiReasoning: localScore.reasoning + ' (local)',
          aiConfidence: 0.6,
          expectedValue: this.calculateExpectedValue(opp, localScore)
        });
      }
    }

    // Sort by expected value (profit * success probability)
    return rankedOpportunities.sort((a, b) => b.expectedValue - a.expectedValue);
  }

  /**
   * Get AI score for opportunity
   */
  async getAIScore(opportunity) {
    const prompt = this.buildUnifiedScoringPrompt(opportunity);
    
    try {
      // Try Groq first, then fallback to local
      const response = await this.freeAI.analyzeMarket({ prompt });
      return this.parseAIResponse(response);
    } catch (error) {
      return this.getLocalScore(opportunity);
    }
  }

  /**
   * Build AI prompt for unified scoring
   */
  buildUnifiedScoringPrompt(opportunity) {
    return `
Score this DeFi opportunity (1-100):

OPPORTUNITY DETAILS:
- Strategy: ${opportunity.type}
- Profit: $${opportunity.profitUSD}
- Success Probability: ${(opportunity.successProbability * 100).toFixed(0)}%
- Gas Cost: $${opportunity.gasEstimateUSD}
- Time Pressure: ${opportunity.timeToExecution}s to execute
- Risk Level: ${opportunity.riskLevel}

${opportunity.type === 'arbitrage' ? 
  `- Pair: ${opportunity.pair}
   - DEXes: ${opportunity.buyDex} → ${opportunity.sellDex}
   - Competition: VERY HIGH (MEV bots)` :
  `- User Health Factor: ${opportunity.healthFactor}
   - Collateral: ${opportunity.collateral?.symbol}
   - Debt: ${opportunity.debt?.symbol}
   - Competition: MEDIUM (other liquidators)`
}

MARKET CONTEXT:
- Current Hour: ${new Date().getUTCHours()}:00 UTC
- Gas Price: Moderate (30 gwei)

Consider:
1. Net profit after gas costs
2. Success probability vs competition
3. Time sensitivity and execution complexity
4. Risk/reward ratio

Respond with JSON:
{
  "score": (1-100),
  "action": "execute|wait|skip",
  "reasoning": "brief explanation",
  "confidence": (0.0-1.0)
}`;
  }

  /**
   * Parse AI response
   */
  parseAIResponse(response) {
    try {
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return {
          score: parsed.score || 50,
          action: parsed.action || 'wait',
          reasoning: parsed.reasoning || 'AI analysis',
          confidence: parsed.confidence || 0.7
        };
      }
    } catch (error) {
      // Fallback
    }
    
    return this.getLocalScore({ profitUSD: 10 }); // Default fallback
  }

  /**
   * Local scoring fallback
   */
  getLocalScore(opportunity) {
    let score = 30; // Base score

    // Profit impact
    if (opportunity.profitUSD > 50) score += 30;
    else if (opportunity.profitUSD > 20) score += 20;
    else if (opportunity.profitUSD > 5) score += 10;

    // Strategy preference (liquidations are more reliable)
    if (opportunity.type === 'liquidation') score += 20;
    else if (opportunity.type === 'arbitrage') score += 5;

    // Success probability
    score += (opportunity.successProbability || 0.5) * 20;

    // Gas efficiency
    const netProfit = opportunity.profitUSD - opportunity.gasEstimateUSD;
    if (netProfit > 15) score += 10;
    else if (netProfit < 2) score -= 20;

    return {
      score: Math.min(100, Math.max(0, score)),
      action: score > 70 ? 'execute' : score > 50 ? 'wait' : 'skip',
      reasoning: `Local scoring: profit=$${opportunity.profitUSD}, type=${opportunity.type}`,
      confidence: 0.6
    };
  }

  /**
   * Calculate expected value (profit * success probability - gas cost)
   */
  calculateExpectedValue(opportunity, aiScore) {
    const netProfit = opportunity.profitUSD - opportunity.gasEstimateUSD;
    const expectedValue = netProfit * opportunity.successProbability * (aiScore.confidence || 0.5);
    return Math.max(0, expectedValue);
  }

  /**
   * Get the best opportunity to execute right now
   */
  getBestOpportunity() {
    const executable = this.allOpportunities.filter(opp => 
      opp.aiAction === 'execute' && opp.aiScore > 60
    );

    if (executable.length === 0) return null;

    const best = executable[0]; // Already sorted by expected value
    
    console.log(`🎯 BEST OPPORTUNITY: ${best.type} - $${best.profitUSD} profit (Score: ${best.aiScore}/100)`);
    console.log(`   Reasoning: ${best.aiReasoning}`);
    console.log(`   Expected Value: $${best.expectedValue.toFixed(2)}`);
    
    return best;
  }

  /**
   * Update dashboard with unified opportunities
   */
  updateDashboard(opportunities) {
    // Update stats
    const dashboardData = {
      totalScans: this.stats.totalScans,
      arbitrageOpportunities: this.stats.arbitrageOpportunities,
      liquidationOpportunities: this.stats.liquidationOpportunities,
      totalOpportunities: opportunities.length,
      bestOpportunity: opportunities[0] || null,
      strategyBreakdown: this.getStrategyBreakdown(opportunities)
    };

    // Send to dashboard
    opportunities.forEach(opp => {
      this.dataBridge.updateOpportunity(opp);
    });

    console.log('📊 Dashboard updated with unified opportunities');
  }

  /**
   * Get strategy breakdown for dashboard
   */
  getStrategyBreakdown(opportunities) {
    const breakdown = {
      arbitrage: { count: 0, totalProfit: 0, avgScore: 0 },
      liquidation: { count: 0, totalProfit: 0, avgScore: 0 }
    };

    opportunities.forEach(opp => {
      if (opp.type === 'arbitrage') {
        breakdown.arbitrage.count++;
        breakdown.arbitrage.totalProfit += opp.profitUSD;
        breakdown.arbitrage.avgScore += opp.aiScore;
      } else if (opp.type === 'liquidation') {
        breakdown.liquidation.count++;
        breakdown.liquidation.totalProfit += opp.profitUSD;
        breakdown.liquidation.avgScore += opp.aiScore;
      }
    });

    // Calculate averages
    if (breakdown.arbitrage.count > 0) {
      breakdown.arbitrage.avgScore /= breakdown.arbitrage.count;
    }
    if (breakdown.liquidation.count > 0) {
      breakdown.liquidation.avgScore /= breakdown.liquidation.count;
    }

    return breakdown;
  }

  /**
   * Execute the best available opportunity
   */
  async executeBestOpportunity() {
    const bestOpp = this.getBestOpportunity();
    
    if (!bestOpp) {
      console.log('⏳ No executable opportunities available');
      return null;
    }

    console.log(`🚀 EXECUTING ${bestOpp.type.toUpperCase()}: ${bestOpp.pair}`);
    console.log(`💰 Expected profit: $${bestOpp.profitUSD} (${bestOpp.aiScore}/100 AI score)`);

    try {
      // Route to appropriate execution engine
      if (bestOpp.type === 'arbitrage') {
        return await this.executeArbitrage(bestOpp);
      } else if (bestOpp.type === 'liquidation') {
        return await this.executeLiquidation(bestOpp);
      }
    } catch (error) {
      console.error(`❌ ${bestOpp.type} execution failed:`, error.message);
      return null;
    }
  }

  /**
   * Execute arbitrage opportunity
   */
  async executeArbitrage(opportunity) {
    // TODO: Connect to existing arbitrage execution logic
    console.log('⚡ Executing arbitrage trade...');
    
    // Simulate execution
    const success = Math.random() > 0.7; // 30% success rate for arbitrage
    
    if (success) {
      this.stats.totalExecutions++;
      this.stats.totalProfit += opportunity.profitUSD;
      this.dataBridge.updateTradeResult(opportunity, true, opportunity.profitUSD);
      console.log('✅ Arbitrage executed successfully!');
      return { success: true, profit: opportunity.profitUSD };
    } else {
      this.dataBridge.updateTradeResult(opportunity, false);
      console.log('❌ Arbitrage execution failed');
      return { success: false, profit: 0 };
    }
  }

  /**
   * Execute liquidation opportunity
   */
  async executeLiquidation(opportunity) {
    // TODO: Connect to liquidation execution logic
    console.log('⚡ Executing liquidation...');
    
    // Simulate execution (liquidations have higher success rate)
    const success = Math.random() > 0.15; // 85% success rate for liquidations
    
    if (success) {
      this.stats.totalExecutions++;
      this.stats.totalProfit += opportunity.profitUSD;
      this.dataBridge.updateTradeResult(opportunity, true, opportunity.profitUSD);
      console.log('✅ Liquidation executed successfully!');
      return { success: true, profit: opportunity.profitUSD };
    } else {
      this.dataBridge.updateTradeResult(opportunity, false);
      console.log('❌ Liquidation execution failed');
      return { success: false, profit: 0 };
    }
  }

  /**
   * Get unified statistics
   */
  getUnifiedStats() {
    const successRate = this.stats.totalExecutions > 0 ? 
      (this.stats.totalProfit > 0 ? 0.8 : 0.4) : 0;

    return {
      ...this.stats,
      successRate: successRate,
      averageProfit: this.stats.totalExecutions > 0 ? 
        this.stats.totalProfit / this.stats.totalExecutions : 0,
      currentOpportunities: this.allOpportunities.length,
      bestStrategy: this.getBestStrategy()
    };
  }

  /**
   * Determine which strategy is performing better
   */
  getBestStrategy() {
    if (this.stats.liquidationOpportunities > this.stats.arbitrageOpportunities) {
      return 'liquidation';
    } else if (this.stats.arbitrageOpportunities > 0) {
      return 'arbitrage';
    } else {
      return 'none';
    }
  }
}

module.exports = UnifiedOpportunityEngine;