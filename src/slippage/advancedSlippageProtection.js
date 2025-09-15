/**
 * Advanced Slippage Protection System
 * Real-time slippage calculation and protection for competitive arbitrage
 */

const { ethers } = require('ethers');

class AdvancedSlippageProtection {
  constructor(provider) {
    this.provider = provider;
    this.slippageHistory = new Map();
    this.poolSlippageData = new Map();
    this.protectionSettings = {
      maxSlippage: 0.01, // 1% max slippage
      emergencyStopSlippage: 0.05, // 5% emergency stop
      adaptiveSlippage: true,
      dynamicMinimumOut: true
    };
    
    this.stats = {
      totalTrades: 0,
      slippageProtectionTriggered: 0,
      averageSlippage: 0,
      maxSlippageEncountered: 0,
      tradedVolumeUSD: 0
    };
  }

  /**
   * Initialize slippage protection system
   */
  async initialize() {
    console.log('🛡️ Initializing advanced slippage protection...');
    
    await this.loadHistoricalSlippageData();
    this.startSlippageMonitoring();
    
    console.log('✅ Advanced slippage protection active');
  }

  /**
   * Calculate real-time slippage for a trade
   */
  async calculateRealTimeSlippage(tokenIn, tokenOut, amountIn, dexAddress) {
    try {
      const slippageData = await this.getComprehensiveSlippageData(
        tokenIn, tokenOut, amountIn, dexAddress
      );
      
      return {
        expectedSlippage: slippageData.expected,
        maxSlippage: slippageData.maximum,
        minimumAmountOut: slippageData.minimumOut,
        priceImpact: slippageData.priceImpact,
        liquidity: slippageData.liquidity,
        confidence: slippageData.confidence,
        recommendation: this.getSlippageRecommendation(slippageData)
      };
    } catch (error) {
      console.error('❌ Slippage calculation failed:', error.message);
      return this.getFallbackSlippageData(amountIn);
    }
  }

  /**
   * Get comprehensive slippage data
   */
  async getComprehensiveSlippageData(tokenIn, tokenOut, amountIn, dexAddress) {
    // Get current pool state
    const poolState = await this.getPoolState(tokenIn, tokenOut, dexAddress);
    
    // Calculate base slippage from liquidity
    const baseSlippage = this.calculateBaseSlippage(amountIn, poolState.liquidity);
    
    // Add market volatility factor
    const volatilityFactor = await this.getVolatilityFactor(tokenIn, tokenOut);
    
    // Add MEV/competition factor
    const competitionFactor = this.getCompetitionFactor(tokenIn, tokenOut, amountIn);
    
    // Historical slippage factor
    const historicalFactor = this.getHistoricalSlippageFactor(tokenIn, tokenOut, dexAddress);
    
    // Combine all factors
    const expectedSlippage = baseSlippage * (1 + volatilityFactor + competitionFactor + historicalFactor);
    const maxSlippage = expectedSlippage * 1.5; // 50% buffer for max slippage
    
    // Calculate minimum amount out
    const expectedAmountOut = this.calculateExpectedAmountOut(
      tokenIn, tokenOut, amountIn, poolState
    );
    const minimumAmountOut = expectedAmountOut * (1 - maxSlippage);
    
    return {
      expected: Math.min(expectedSlippage, this.protectionSettings.maxSlippage),
      maximum: Math.min(maxSlippage, this.protectionSettings.emergencyStopSlippage),
      minimumOut: minimumAmountOut,
      priceImpact: baseSlippage,
      liquidity: poolState.liquidity,
      confidence: this.calculateConfidence(poolState, volatilityFactor),
      factors: {
        base: baseSlippage,
        volatility: volatilityFactor,
        competition: competitionFactor,
        historical: historicalFactor
      }
    };
  }

  /**
   * Get current pool state
   */
  async getPoolState(tokenIn, tokenOut, dexAddress) {
    try {
      // Mock pool state - in production, query actual pool contracts
      const mockLiquidity = this.getMockLiquidity(tokenIn, tokenOut);
      const mockReserves = this.getMockReserves(tokenIn, tokenOut);
      
      return {
        liquidity: mockLiquidity,
        reserves: mockReserves,
        fee: 0.003, // 0.3% fee
        lastUpdate: Date.now()
      };
    } catch (error) {
      // Fallback pool state
      return {
        liquidity: 1000000, // $1M default
        reserves: { [tokenIn]: 500000, [tokenOut]: 500000 },
        fee: 0.003,
        lastUpdate: Date.now()
      };
    }
  }

  /**
   * Calculate base slippage from liquidity
   */
  calculateBaseSlippage(amountIn, liquidity) {
    // Simple price impact formula: impact = (amountIn / liquidity) ^ 0.5
    const impact = Math.pow(amountIn / liquidity, 0.5);
    return Math.min(impact, 0.1); // Cap at 10%
  }

  /**
   * Get market volatility factor
   */
  async getVolatilityFactor(tokenIn, tokenOut) {
    try {
      // Check recent price movements
      const priceHistory = await this.getRecentPriceHistory(tokenIn, tokenOut);
      const volatility = this.calculateVolatility(priceHistory);
      
      // Higher volatility = higher slippage risk
      return volatility * 0.5; // Max 50% additional slippage from volatility
    } catch (error) {
      return 0.1; // 10% default volatility factor
    }
  }

  /**
   * Get competition factor (MEV/frontrunning risk)
   */
  getCompetitionFactor(tokenIn, tokenOut, amountIn) {
    // Higher trade value = more MEV competition = higher slippage
    const tradeValueFactor = Math.min(amountIn / 100000, 1.0); // Scale by $100k
    
    // Popular pairs have more competition
    const popularPairs = ['USDC/WETH', 'WMATIC/USDC', 'WETH/WBTC'];
    const pairKey = `${tokenIn}/${tokenOut}`;
    const popularityFactor = popularPairs.includes(pairKey) ? 0.2 : 0.1;
    
    return tradeValueFactor * popularityFactor;
  }

  /**
   * Get historical slippage factor
   */
  getHistoricalSlippageFactor(tokenIn, tokenOut, dexAddress) {
    const pairKey = `${tokenIn}/${tokenOut}/${dexAddress}`;
    const historicalData = this.slippageHistory.get(pairKey);
    
    if (!historicalData || historicalData.trades < 10) {
      return 0.05; // 5% default for insufficient data
    }
    
    // Use recent average slippage as predictor
    const recentAvg = historicalData.recentAverage || 0.01;
    return Math.min(recentAvg * 0.5, 0.2); // Max 20% factor
  }

  /**
   * Calculate expected amount out
   */
  calculateExpectedAmountOut(tokenIn, tokenOut, amountIn, poolState) {
    const { reserves, fee } = poolState;
    const reserveIn = reserves[tokenIn] || 1000000;
    const reserveOut = reserves[tokenOut] || 1000000;
    
    // AMM formula: amountOut = (amountIn * reserveOut) / (reserveIn + amountIn)
    const amountInWithFee = amountIn * (1 - fee);
    const amountOut = (amountInWithFee * reserveOut) / (reserveIn + amountInWithFee);
    
    return amountOut;
  }

  /**
   * Calculate confidence score for slippage prediction
   */
  calculateConfidence(poolState, volatilityFactor) {
    let confidence = 0.8; // Base 80% confidence
    
    // Higher liquidity = higher confidence
    if (poolState.liquidity > 5000000) confidence += 0.1;
    else if (poolState.liquidity < 1000000) confidence -= 0.2;
    
    // Lower volatility = higher confidence
    if (volatilityFactor < 0.05) confidence += 0.1;
    else if (volatilityFactor > 0.2) confidence -= 0.2;
    
    // Recent data = higher confidence
    const age = Date.now() - poolState.lastUpdate;
    if (age < 30000) confidence += 0.1; // Less than 30 seconds
    else if (age > 300000) confidence -= 0.1; // More than 5 minutes
    
    return Math.max(0.3, Math.min(0.95, confidence));
  }

  /**
   * Get slippage recommendation
   */
  getSlippageRecommendation(slippageData) {
    if (slippageData.expected > this.protectionSettings.emergencyStopSlippage) {
      return {
        action: 'ABORT',
        reason: 'Slippage too high - emergency stop triggered',
        suggestedAction: 'Wait for better market conditions or reduce trade size'
      };
    }
    
    if (slippageData.expected > this.protectionSettings.maxSlippage) {
      return {
        action: 'REDUCE_SIZE',
        reason: 'Slippage exceeds maximum threshold',
        suggestedSize: this.calculateOptimalTradeSize(slippageData),
        suggestedAction: 'Reduce trade size or increase slippage tolerance'
      };
    }
    
    if (slippageData.confidence < 0.5) {
      return {
        action: 'PROCEED_CAUTIOUS',
        reason: 'Low confidence in slippage prediction',
        suggestedAction: 'Monitor closely and be prepared to abort'
      };
    }
    
    return {
      action: 'PROCEED',
      reason: 'Slippage within acceptable limits',
      suggestedAction: 'Execute trade with calculated protection'
    };
  }

  /**
   * Calculate optimal trade size to minimize slippage
   */
  calculateOptimalTradeSize(slippageData) {
    const targetSlippage = this.protectionSettings.maxSlippage;
    const currentSlippage = slippageData.expected;
    
    if (currentSlippage <= targetSlippage) return null;
    
    // Reduce size proportionally to bring slippage within limits
    const reductionFactor = Math.sqrt(targetSlippage / currentSlippage);
    return { factor: reductionFactor, percentage: (1 - reductionFactor) * 100 };
  }

  /**
   * Adaptive slippage adjustment based on market conditions
   */
  getAdaptiveSlippageSettings(tokenIn, tokenOut, amountIn) {
    if (!this.protectionSettings.adaptiveSlippage) {
      return {
        maxSlippage: this.protectionSettings.maxSlippage,
        slippageTolerance: this.protectionSettings.maxSlippage
      };
    }
    
    // Adjust based on market conditions
    let adaptiveMax = this.protectionSettings.maxSlippage;
    
    // Increase tolerance for volatile pairs
    const volatilePairs = ['WETH/WBTC', 'WMATIC/WETH'];
    const pairKey = `${tokenIn}/${tokenOut}`;
    if (volatilePairs.includes(pairKey)) {
      adaptiveMax *= 1.5;
    }
    
    // Increase tolerance for larger trades
    if (amountIn > 50000) {
      adaptiveMax *= 1.2;
    }
    
    // Decrease tolerance during high competition periods
    const competitionLevel = this.getCurrentCompetitionLevel();
    if (competitionLevel > 0.7) {
      adaptiveMax *= 0.8;
    }
    
    return {
      maxSlippage: Math.min(adaptiveMax, this.protectionSettings.emergencyStopSlippage),
      slippageTolerance: adaptiveMax * 0.8 // Conservative execution tolerance
    };
  }

  /**
   * Dynamic minimum amount out calculation
   */
  calculateDynamicMinimumOut(expectedAmountOut, slippageData, marketConditions) {
    if (!this.protectionSettings.dynamicMinimumOut) {
      return expectedAmountOut * (1 - this.protectionSettings.maxSlippage);
    }
    
    // Base minimum with calculated slippage
    let minimumOut = expectedAmountOut * (1 - slippageData.expected);
    
    // Add buffer based on confidence
    const confidenceBuffer = (1 - slippageData.confidence) * 0.01; // Up to 1% additional buffer
    minimumOut *= (1 - confidenceBuffer);
    
    // Add buffer for market volatility
    if (marketConditions.volatility > 0.02) {
      minimumOut *= 0.995; // Additional 0.5% buffer for high volatility
    }
    
    // Ensure we don't go below emergency stop threshold
    const emergencyMinimum = expectedAmountOut * (1 - this.protectionSettings.emergencyStopSlippage);
    return Math.max(minimumOut, emergencyMinimum);
  }

  /**
   * Real-time slippage monitoring during execution
   */
  async monitorExecutionSlippage(transactionHash, expectedSlippage) {
    try {
      // Validate transaction hash format
      if (!transactionHash || !transactionHash.startsWith('0x') || transactionHash.length !== 66) {
        console.log(`⚠️ Invalid transaction hash format: ${transactionHash}`);
        throw new Error('Invalid transaction hash for slippage monitoring');
      }
      
      console.log(`👁️ Monitoring execution slippage for tx: ${transactionHash.slice(0, 10)}...`);
      
      const receipt = await this.provider.waitForTransaction(transactionHash);
      
      if (receipt.status === 1) {
        const actualSlippage = await this.calculateActualSlippage(receipt, expectedSlippage);
        this.updateSlippageHistory(receipt, expectedSlippage, actualSlippage);
        
        console.log(`📊 Execution complete - Expected: ${(expectedSlippage * 100).toFixed(2)}%, Actual: ${(actualSlippage * 100).toFixed(2)}%`);
        
        return {
          success: true,
          expectedSlippage,
          actualSlippage,
          difference: actualSlippage - expectedSlippage
        };
      } else {
        console.log('❌ Transaction failed');
        return { success: false, reason: 'Transaction failed' };
      }
    } catch (error) {
      console.error('❌ Slippage monitoring failed:', error.message);
      return { success: false, reason: error.message };
    }
  }

  /**
   * Update slippage history for machine learning
   */
  updateSlippageHistory(receipt, expectedSlippage, actualSlippage) {
    // Extract trade details from receipt
    const tradeDetails = this.extractTradeDetails(receipt);
    const pairKey = `${tradeDetails.tokenIn}/${tradeDetails.tokenOut}/${tradeDetails.dex}`;
    
    let history = this.slippageHistory.get(pairKey) || {
      trades: 0,
      totalExpected: 0,
      totalActual: 0,
      recentTrades: [],
      accuracy: 0
    };
    
    // Update history
    history.trades++;
    history.totalExpected += expectedSlippage;
    history.totalActual += actualSlippage;
    history.recentTrades.push({
      expected: expectedSlippage,
      actual: actualSlippage,
      timestamp: Date.now(),
      tradeSize: tradeDetails.amountIn
    });
    
    // Keep only recent trades (last 100)
    if (history.recentTrades.length > 100) {
      history.recentTrades = history.recentTrades.slice(-100);
    }
    
    // Calculate recent average and accuracy
    const recentTrades = history.recentTrades.slice(-20); // Last 20 trades
    history.recentAverage = recentTrades.reduce((sum, trade) => sum + trade.actual, 0) / recentTrades.length;
    history.accuracy = this.calculatePredictionAccuracy(recentTrades);
    
    this.slippageHistory.set(pairKey, history);
    
    // Update global stats
    this.updateGlobalStats(expectedSlippage, actualSlippage, tradeDetails.amountIn);
  }

  /**
   * Get fallback slippage data
   */
  getFallbackSlippageData(amountIn) {
    const baseSlippage = Math.min(0.01, amountIn / 1000000); // 1% or based on size
    
    return {
      expected: baseSlippage,
      maximum: baseSlippage * 2,
      minimumOut: 0, // Will be calculated elsewhere
      priceImpact: baseSlippage,
      liquidity: 1000000, // Assume $1M liquidity
      confidence: 0.5, // Low confidence for fallback
      recommendation: {
        action: 'PROCEED_CAUTIOUS',
        reason: 'Using fallback slippage calculation',
        suggestedAction: 'Monitor closely due to limited data'
      }
    };
  }

  /**
   * Load historical slippage data
   */
  async loadHistoricalSlippageData() {
    // In production, load from database or cache
    console.log('📚 Loading historical slippage data...');
    // Mock some historical data for popular pairs
    this.initializeMockHistoricalData();
  }

  /**
   * Initialize mock historical data
   */
  initializeMockHistoricalData() {
    const mockData = [
      { pair: 'USDC/WETH/quickswap', avgSlippage: 0.008, trades: 150 },
      { pair: 'WMATIC/USDC/sushiswap', avgSlippage: 0.012, trades: 89 },
      { pair: 'WETH/WBTC/uniswap', avgSlippage: 0.015, trades: 67 }
    ];
    
    mockData.forEach(data => {
      this.slippageHistory.set(data.pair, {
        trades: data.trades,
        recentAverage: data.avgSlippage,
        accuracy: 0.75,
        recentTrades: []
      });
    });
  }

  /**
   * Start real-time slippage monitoring
   */
  startSlippageMonitoring() {
    setInterval(() => {
      this.updateMarketConditions();
    }, 30000); // Update every 30 seconds
  }

  /**
   * Update current market conditions
   */
  async updateMarketConditions() {
    // Monitor overall market volatility and competition
    // This affects slippage calculations globally
  }

  // Helper methods for mock data
  getMockLiquidity(tokenIn, tokenOut) {
    const baseLiquidity = 2000000; // $2M base
    const pairMultipliers = {
      'USDC/WETH': 3.0,
      'WMATIC/USDC': 2.5,
      'WETH/WBTC': 4.0,
      'USDC/USDT': 8.0
    };
    
    const pairKey = `${tokenIn}/${tokenOut}`;
    const multiplier = pairMultipliers[pairKey] || 1.0;
    return baseLiquidity * multiplier;
  }

  getMockReserves(tokenIn, tokenOut) {
    const liquidity = this.getMockLiquidity(tokenIn, tokenOut);
    return {
      [tokenIn]: liquidity * 0.5,
      [tokenOut]: liquidity * 0.5
    };
  }

  async getRecentPriceHistory(tokenIn, tokenOut) {
    // Mock price history - 10 data points
    const history = [];
    let basePrice = 1.0;
    
    for (let i = 0; i < 10; i++) {
      basePrice *= (0.98 + Math.random() * 0.04); // ±2% change
      history.push(basePrice);
    }
    
    return history;
  }

  calculateVolatility(priceHistory) {
    if (priceHistory.length < 2) return 0.1;
    
    const returns = [];
    for (let i = 1; i < priceHistory.length; i++) {
      returns.push((priceHistory[i] - priceHistory[i-1]) / priceHistory[i-1]);
    }
    
    const mean = returns.reduce((sum, r) => sum + r, 0) / returns.length;
    const variance = returns.reduce((sum, r) => sum + Math.pow(r - mean, 2), 0) / returns.length;
    
    return Math.sqrt(variance);
  }

  getCurrentCompetitionLevel() {
    // Mock competition level based on time of day, etc.
    return 0.3 + Math.random() * 0.4; // 30-70% competition
  }

  calculateActualSlippage(receipt, expectedSlippage) {
    // Mock actual slippage calculation from transaction receipt
    return expectedSlippage * (0.8 + Math.random() * 0.4); // ±20% from expected
  }

  extractTradeDetails(receipt) {
    // Mock trade detail extraction from receipt
    return {
      tokenIn: 'USDC',
      tokenOut: 'WETH',
      dex: 'quickswap',
      amountIn: 10000
    };
  }

  calculatePredictionAccuracy(recentTrades) {
    if (recentTrades.length === 0) return 0.5;
    
    const accuracies = recentTrades.map(trade => {
      const error = Math.abs(trade.actual - trade.expected) / trade.expected;
      return Math.max(0, 1 - error); // Higher is better
    });
    
    return accuracies.reduce((sum, acc) => sum + acc, 0) / accuracies.length;
  }

  updateGlobalStats(expectedSlippage, actualSlippage, tradeSize) {
    this.stats.totalTrades++;
    this.stats.tradedVolumeUSD += tradeSize;
    
    // Update average slippage
    this.stats.averageSlippage = (
      (this.stats.averageSlippage * (this.stats.totalTrades - 1) + actualSlippage) /
      this.stats.totalTrades
    );
    
    // Update max slippage
    if (actualSlippage > this.stats.maxSlippageEncountered) {
      this.stats.maxSlippageEncountered = actualSlippage;
    }
    
    // Check if protection was triggered
    if (actualSlippage > this.protectionSettings.maxSlippage) {
      this.stats.slippageProtectionTriggered++;
    }
  }

  /**
   * Get slippage protection statistics
   */
  getStats() {
    const protectionRate = this.stats.totalTrades > 0 
      ? (this.stats.slippageProtectionTriggered / this.stats.totalTrades * 100).toFixed(1)
      : 0;
    
    return {
      ...this.stats,
      protectionTriggerRate: `${protectionRate}%`,
      averageSlippagePct: (this.stats.averageSlippage * 100).toFixed(3),
      maxSlippagePct: (this.stats.maxSlippageEncountered * 100).toFixed(3),
      trackedPairs: this.slippageHistory.size
    };
  }
}

module.exports = AdvancedSlippageProtection;