/**
 * Triangular Arbitrage Detection System
 * Finds A→B→C→A arbitrage opportunities
 */

const { ethers } = require('ethers');
const config = require('../config');

class TriangularArbitrage {
  constructor(provider) {
    this.provider = provider;
    this.dexes = config.DEXES;
    this.tokens = config.TOKENS;
    this.opportunities = [];
    this.stats = {
      totalScans: 0,
      opportunitiesFound: 0,
      triangularPaths: 0
    };
  }

  /**
   * Generate all possible triangular paths
   */
  generateTriangularPaths() {
    const paths = [];
    const tokenList = Object.keys(this.tokens);
    
    // Generate A→B→C→A paths
    for (let i = 0; i < tokenList.length; i++) {
      for (let j = 0; j < tokenList.length; j++) {
        for (let k = 0; k < tokenList.length; k++) {
          if (i !== j && j !== k && k !== i) {
            const path = {
              tokenA: tokenList[i],
              tokenB: tokenList[j], 
              tokenC: tokenList[k],
              route: `${tokenList[i]}→${tokenList[j]}→${tokenList[k]}→${tokenList[i]}`
            };
            paths.push(path);
          }
        }
      }
    }
    
    this.stats.triangularPaths = paths.length;
    console.log(`🔺 Generated ${paths.length} triangular arbitrage paths`);
    return paths;
  }

  /**
   * Find profitable triangular arbitrage opportunities
   */
  async findTriangularOpportunities(baseAmount = 1000) {
    const paths = this.generateTriangularPaths();
    const opportunities = [];
    this.stats.totalScans++;
    
    console.log(`🔍 Scanning ${paths.length} triangular paths...`);
    
    // Scan high-priority paths first (involving major tokens)
    const priorityPaths = this.prioritizePaths(paths);
    
    for (const path of priorityPaths.slice(0, 50)) { // Limit to top 50 paths
      try {
        const opportunity = await this.calculateTriangularProfit(path, baseAmount);
        
        if (opportunity && opportunity.profitUSD > config.TRADING.MIN_PROFIT_USD) {
          opportunities.push(opportunity);
          this.stats.opportunitiesFound++;
        }
      } catch (error) {
        // Skip failed calculations
        continue;
      }
    }
    
    // Sort by profit descending
    this.opportunities = opportunities.sort((a, b) => b.profitUSD - a.profitUSD);
    
    console.log(`🔺 Found ${opportunities.length} triangular opportunities`);
    return this.opportunities;
  }

  /**
   * Calculate profit for a triangular path
   */
  async calculateTriangularProfit(path, baseAmount) {
    try {
      // Step 1: A → B
      const stepOne = await this.getBestPrice(path.tokenA, path.tokenB, baseAmount);
      if (!stepOne) return null;
      
      // Step 2: B → C
      const stepTwo = await this.getBestPrice(path.tokenB, path.tokenC, stepOne.amountOut);
      if (!stepTwo) return null;
      
      // Step 3: C → A (back to original token)
      const stepThree = await this.getBestPrice(path.tokenC, path.tokenA, stepTwo.amountOut);
      if (!stepThree) return null;
      
      const finalAmount = stepThree.amountOut;
      const profit = finalAmount - baseAmount;
      const profitPercent = (profit / baseAmount) * 100;
      
      // Only consider profitable opportunities
      if (profit <= 0) return null;
      
      // Calculate USD value (assuming base token is USDC/USDT)
      const profitUSD = this.calculateUSDValue(path.tokenA, profit);
      
      // Estimate gas costs for 3 swaps
      const gasEstimate = await this.estimateTriangularGas();
      const gasCostUSD = gasEstimate.costUSD;
      
      const netProfitUSD = profitUSD - gasCostUSD;
      
      if (netProfitUSD <= 0) return null;
      
      return {
        type: 'triangular',
        path: path.route,
        tokenA: path.tokenA,
        tokenB: path.tokenB,
        tokenC: path.tokenC,
        baseAmount,
        finalAmount,
        profit,
        profitPercent: profitPercent.toFixed(4),
        profitUSD: netProfitUSD,
        gasEstimate: gasEstimate,
        steps: [
          { from: path.tokenA, to: path.tokenB, dex: stepOne.dex, amountOut: stepOne.amountOut },
          { from: path.tokenB, to: path.tokenC, dex: stepTwo.dex, amountOut: stepTwo.amountOut },
          { from: path.tokenC, to: path.tokenA, dex: stepThree.dex, amountOut: stepThree.amountOut }
        ],
        timestamp: Date.now(),
        complexity: 'high', // Triangular arbitrage is more complex
        executionTime: 45 // Estimated seconds for 3-step execution
      };
      
    } catch (error) {
      return null;
    }
  }

  /**
   * Get best price across all DEXes for a token pair
   */
  async getBestPrice(tokenIn, tokenOut, amountIn) {
    let bestPrice = null;
    let bestDex = null;
    
    for (const dex of this.dexes) {
      try {
        const price = await this.getTokenPrice(tokenIn, tokenOut, amountIn, dex);
        
        if (price && (!bestPrice || price.amountOut > bestPrice.amountOut)) {
          bestPrice = price;
          bestDex = dex.name;
        }
      } catch (error) {
        continue; // Skip this DEX
      }
    }
    
    if (bestPrice) {
      return {
        ...bestPrice,
        dex: bestDex
      };
    }
    
    return null;
  }

  /**
   * Get token price from specific DEX
   */
  async getTokenPrice(tokenIn, tokenOut, amountIn, dex) {
    try {
      // This is a simplified price calculation
      // In production, you'd query the actual DEX contracts
      
      const tokenInAddress = this.tokens[tokenIn];
      const tokenOutAddress = this.tokens[tokenOut];
      
      if (!tokenInAddress || !tokenOutAddress) {
        return null;
      }
      
      // Simulate DEX price calculation
      // In reality, you'd call the DEX router's getAmountsOut function
      const mockPrice = await this.simulateSwapPrice(tokenIn, tokenOut, amountIn, dex);
      
      return {
        amountIn,
        amountOut: mockPrice,
        tokenIn,
        tokenOut,
        exchange: dex.name,
        fee: dex.fee
      };
      
    } catch (error) {
      return null;
    }
  }

  /**
   * Simulate swap price (replace with actual DEX calls)
   */
  async simulateSwapPrice(tokenIn, tokenOut, amountIn, dex) {
    // Mock price calculation based on token pair and DEX
    // This should be replaced with actual DEX contract calls
    
    const baseRates = {
      'USDC': 1.0,
      'USDT': 1.0,
      'WETH': 2400,
      'WMATIC': 0.9,
      'WBTC': 42000,
      'DAI': 1.0,
      'LINK': 15,
      'UNI': 8,
      'AAVE': 95,
      'CRV': 0.4
    };
    
    const inRate = baseRates[tokenIn] || 1;
    const outRate = baseRates[tokenOut] || 1;
    
    // Apply DEX fee and slippage
    const feeMultiplier = 1 - dex.fee;
    const slippageMultiplier = 0.99; // 1% slippage simulation
    
    const amountOut = (amountIn * inRate / outRate) * feeMultiplier * slippageMultiplier;
    
    return Math.floor(amountOut);
  }

  /**
   * Prioritize triangular paths based on token liquidity and volatility
   */
  prioritizePaths(paths) {
    const tokenPriority = {
      'USDC': 10, 'USDT': 10, 'WETH': 9, 'WMATIC': 8, 'WBTC': 9,
      'DAI': 7, 'LINK': 6, 'UNI': 5, 'AAVE': 5, 'CRV': 4
    };
    
    return paths.sort((a, b) => {
      const scoreA = (tokenPriority[a.tokenA] || 1) + 
                    (tokenPriority[a.tokenB] || 1) + 
                    (tokenPriority[a.tokenC] || 1);
      const scoreB = (tokenPriority[b.tokenA] || 1) + 
                    (tokenPriority[b.tokenB] || 1) + 
                    (tokenPriority[b.tokenC] || 1);
      return scoreB - scoreA;
    });
  }

  /**
   * Calculate USD value for profit calculation
   */
  calculateUSDValue(token, amount) {
    const usdRates = {
      'USDC': 1.0,
      'USDT': 1.0,
      'DAI': 1.0,
      'WETH': 2400,
      'WMATIC': 0.9,
      'WBTC': 42000,
      'LINK': 15,
      'UNI': 8,
      'AAVE': 95,
      'CRV': 0.4
    };
    
    const rate = usdRates[token] || 1;
    return amount * rate;
  }

  /**
   * Estimate gas costs for triangular arbitrage
   */
  async estimateTriangularGas() {
    try {
      const gasPrice = await this.provider.getFeeData();
      const gasPriceGwei = Number(gasPrice.gasPrice) / 1e9;
      
      // Triangular arbitrage typically uses ~400k gas (3 swaps + overhead)
      const gasLimit = 400000;
      const gasCostMatic = (gasPriceGwei * gasLimit) / 1e9;
      const gasCostUSD = gasCostMatic * 0.9; // MATIC price ~$0.90
      
      return {
        gasLimit,
        gasPriceGwei: Math.round(gasPriceGwei),
        costMatic: gasCostMatic.toFixed(6),
        costUSD: gasCostUSD.toFixed(4)
      };
    } catch (error) {
      // Fallback gas estimate
      return {
        gasLimit: 400000,
        gasPriceGwei: 35,
        costMatic: 0.014,
        costUSD: 0.0126
      };
    }
  }

  /**
   * Get top triangular opportunities
   */
  getTopOpportunities(limit = 10) {
    return this.opportunities.slice(0, limit);
  }

  /**
   * Generate execution plan for triangular arbitrage
   */
  generateExecutionPlan(opportunity) {
    return {
      strategy: 'triangular_arbitrage',
      flashloan: {
        asset: opportunity.tokenA,
        amount: opportunity.baseAmount
      },
      swaps: opportunity.steps.map((step, index) => ({
        step: index + 1,
        tokenIn: step.from,
        tokenOut: step.to,
        dex: step.dex,
        expectedOut: step.amountOut
      })),
      expectedProfit: opportunity.profitUSD,
      gasEstimate: opportunity.gasEstimate,
      riskLevel: 'HIGH', // Triangular arbitrage has multiple failure points
      executionOrder: 'sequential' // Must execute steps in order
    };
  }

  /**
   * Get triangular arbitrage statistics
   */
  getStats() {
    return {
      ...this.stats,
      activeOpportunities: this.opportunities.length,
      topProfit: this.opportunities.length > 0 ? this.opportunities[0].profitUSD : 0,
      averageProfit: this.opportunities.length > 0 
        ? (this.opportunities.reduce((sum, opp) => sum + opp.profitUSD, 0) / this.opportunities.length).toFixed(4)
        : 0
    };
  }
}

module.exports = TriangularArbitrage;