/**
 * Dynamic Gas Pricing System
 * Real-time gas optimization for competitive arbitrage
 */

const { ethers } = require('ethers');
const axios = require('axios');

class DynamicGasPricing {
  constructor(provider) {
    this.provider = provider;
    this.gasTracker = {
      fast: 0,
      standard: 0,
      slow: 0,
      instant: 0
    };
    this.mempoolPressure = 0;
    this.competitionMultiplier = 1.0;
    this.lastUpdate = 0;
  }

  /**
   * Initialize gas tracking services
   */
  async initialize() {
    console.log('⛽ Initializing dynamic gas pricing...');
    
    await this.updateGasPrices();
    
    // Update gas prices every 30 seconds
    setInterval(() => {
      this.updateGasPrices();
    }, 30000);
    
    console.log('✅ Dynamic gas pricing active');
  }

  /**
   * Get real-time gas prices from multiple sources
   */
  async updateGasPrices() {
    try {
      // Polygon gas tracker
      const polygonGas = await this.getPolygonGasPrice();
      
      // Mempool analysis
      const mempoolData = await this.analyzeMempoolPressure();
      
      // Update gas tracker
      this.gasTracker = {
        slow: polygonGas.slow,
        standard: polygonGas.standard,
        fast: polygonGas.fast,
        instant: polygonGas.instant || polygonGas.fast * 1.5
      };
      
      this.mempoolPressure = mempoolData.pressure;
      this.lastUpdate = Date.now();
      
      console.log(`⛽ Gas updated: Fast ${this.gasTracker.fast} gwei, Pressure: ${this.mempoolPressure}%`);
      
    } catch (error) {
      console.error('❌ Gas price update failed:', error.message);
      // Use fallback gas prices
      await this.useFallbackGasPrices();
    }
  }

  /**
   * Get Polygon-specific gas prices
   */
  async getPolygonGasPrice() {
    try {
      // Multiple gas price sources for Polygon
      const sources = [
        'https://gasstation-mainnet.matic.network/v2',
        'https://api.polygonscan.com/api?module=gastracker&action=gasoracle'
      ];

      for (const source of sources) {
        try {
          const response = await axios.get(source, { timeout: 5000 });
          
          if (source.includes('matic.network')) {
            // Polygon gas station format
            return {
              slow: Math.ceil(response.data.safeLow),
              standard: Math.ceil(response.data.standard),
              fast: Math.ceil(response.data.fast)
            };
          } else if (source.includes('polygonscan')) {
            // PolygonScan format
            return {
              slow: parseInt(response.data.result.SafeGasPrice),
              standard: parseInt(response.data.result.ProposeGasPrice),
              fast: parseInt(response.data.result.FastGasPrice)
            };
          }
        } catch (err) {
          continue; // Try next source
        }
      }
      
      throw new Error('All gas price sources failed');
      
    } catch (error) {
      // Fallback to provider gas price
      const gasPrice = await this.provider.getFeeData();
      const baseGas = Number(gasPrice.gasPrice) / 1e9; // Convert to gwei
      
      return {
        slow: Math.ceil(baseGas * 0.8),
        standard: Math.ceil(baseGas),
        fast: Math.ceil(baseGas * 1.2)
      };
    }
  }

  /**
   * Analyze mempool pressure to adjust gas pricing
   */
  async analyzeMempoolPressure() {
    try {
      const blockNumber = await this.provider.getBlockNumber();
      const block = await this.provider.getBlock(blockNumber);
      const pendingTxCount = await this.provider.send('eth_getBlockTransactionCountByNumber', ['pending']);
      
      // Calculate mempool pressure (0-100%)
      const maxTxPerBlock = 30000000 / 21000; // ~1428 simple transfers per block
      const pressure = Math.min(100, (parseInt(pendingTxCount) / maxTxPerBlock) * 100);
      
      return {
        pressure: Math.round(pressure),
        blockUtilization: block ? (block.gasUsed * 100n) / block.gasLimit : 0n,
        pendingCount: parseInt(pendingTxCount)
      };
      
    } catch (error) {
      console.error('❌ Mempool analysis failed:', error.message);
      return { pressure: 50, blockUtilization: 50n, pendingCount: 0 };
    }
  }

  /**
   * Calculate optimal gas price for arbitrage opportunity
   */
  calculateOptimalGasPrice(profitUSD, urgency = 'high', competition = 1.0) {
    const baseGas = this.getBaseGasPrice(urgency);
    
    // Adjust for mempool pressure
    const pressureMultiplier = 1 + (this.mempoolPressure / 200); // 0-50% increase
    
    // Adjust for competition
    const competitionMultiplier = Math.min(2.0, competition);
    
    // Profit-based ceiling (don't spend more than 20% of profit on gas)
    const gasLimitWei = (profitUSD * 0.2) * 1e9; // 20% of profit in gwei
    
    let optimalGas = Math.ceil(baseGas * pressureMultiplier * competitionMultiplier);
    
    // Apply profit-based ceiling
    if (gasLimitWei > 0) {
      optimalGas = Math.min(optimalGas, gasLimitWei);
    }
    
    // Ensure minimum viable gas price
    optimalGas = Math.max(optimalGas, this.gasTracker.standard);
    
    return {
      gasPrice: optimalGas,
      baseFee: baseGas,
      pressureMultiplier: pressureMultiplier.toFixed(2),
      competitionMultiplier: competitionMultiplier.toFixed(2),
      estimatedCostUSD: this.estimateGasCostUSD(optimalGas, 200000) // Assume 200k gas limit
    };
  }

  /**
   * Get base gas price for urgency level
   */
  getBaseGasPrice(urgency) {
    switch (urgency) {
      case 'instant':
        return this.gasTracker.instant;
      case 'fast':
        return this.gasTracker.fast;
      case 'standard':
        return this.gasTracker.standard;
      case 'slow':
        return this.gasTracker.slow;
      default:
        return this.gasTracker.fast;
    }
  }

  /**
   * Estimate gas cost in USD
   */
  estimateGasCostUSD(gasPriceGwei, gasLimit, maticPriceUSD = 0.9) {
    const gasCostMatic = (gasPriceGwei * gasLimit) / 1e9;
    return (gasCostMatic * maticPriceUSD).toFixed(4);
  }

  /**
   * Use fallback gas prices when APIs fail
   */
  async useFallbackGasPrices() {
    try {
      const feeData = await this.provider.getFeeData();
      const currentGas = Number(feeData.gasPrice) / 1e9;
      
      this.gasTracker = {
        slow: Math.ceil(currentGas * 0.8),
        standard: Math.ceil(currentGas),
        fast: Math.ceil(currentGas * 1.2),
        instant: Math.ceil(currentGas * 1.5)
      };
      
      console.log('⚠️ Using fallback gas prices:', this.gasTracker);
    } catch (error) {
      // Hardcoded fallback for Polygon
      this.gasTracker = {
        slow: 25,
        standard: 30,
        fast: 35,
        instant: 45
      };
      console.log('⚠️ Using hardcoded fallback gas prices');
    }
  }

  /**
   * Detect gas price competition for specific token pairs
   */
  async detectCompetition(tokenA, tokenB) {
    try {
      // Analyze recent transactions for this pair
      const blockNumber = await this.provider.getBlockNumber();
      const recentBlocks = 3;
      let totalArbitrageTxs = 0;
      let avgGasPrice = 0;
      
      for (let i = 0; i < recentBlocks; i++) {
        const block = await this.provider.getBlock(blockNumber - i, true);
        if (!block) continue;
        
        // Count arbitrage-like transactions (multiple DEX interactions)
        const arbitrageTxs = block.transactions.filter(tx => 
          tx.data && tx.data.length > 200 && // Complex transaction
          tx.gasPrice && Number(tx.gasPrice) > this.gasTracker.standard * 1e9
        );
        
        totalArbitrageTxs += arbitrageTxs.length;
        
        if (arbitrageTxs.length > 0) {
          const avgBlockGas = arbitrageTxs.reduce((sum, tx) => 
            sum + Number(tx.gasPrice), 0) / arbitrageTxs.length;
          avgGasPrice += avgBlockGas / 1e9; // Convert to gwei
        }
      }
      
      const competitionLevel = Math.min(2.0, 1 + (totalArbitrageTxs / 10));
      
      return {
        level: competitionLevel,
        recentArbitrageTxs: totalArbitrageTxs,
        avgCompetitorGas: Math.round(avgGasPrice / recentBlocks),
        recommendation: competitionLevel > 1.5 ? 'high_gas' : 'normal_gas'
      };
      
    } catch (error) {
      console.error('❌ Competition detection failed:', error.message);
      return { level: 1.2, recommendation: 'normal_gas' };
    }
  }

  /**
   * Get current gas pricing summary
   */
  getGasSummary() {
    const age = Date.now() - this.lastUpdate;
    const isStale = age > 60000; // 1 minute
    
    return {
      gasTracker: this.gasTracker,
      mempoolPressure: `${this.mempoolPressure}%`,
      lastUpdate: new Date(this.lastUpdate).toLocaleTimeString(),
      isStale,
      competitionMultiplier: this.competitionMultiplier
    };
  }
}

module.exports = DynamicGasPricing;