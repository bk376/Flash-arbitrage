/**
 * FIXED Cloud-Optimized Arbitrage Scanner
 * Corrected profit calculation and realistic thresholds
 */

const { ethers } = require('ethers');
const axios = require('axios');

class FixedCloudArbitrageScanner {
  constructor() {
    this.provider = new ethers.JsonRpcProvider(process.env.POLYGON_RPC || 'https://polygon-mainnet.g.alchemy.com/v2/pGaOrG3j0JBy2bz-IMia6aWtTO2MSarM');
    this.wallet = new ethers.Wallet(process.env.PRIVATE_KEY || 'f5819fdef7eb3dd44998234fc7ca53840c8ad190f59fc1d9a704dd267d4ddfc8', this.provider);
    
    // REALISTIC CONFIGURATION - Based on debug analysis
    this.config = {
      MIN_PROFIT_USD: parseFloat(process.env.MIN_PROFIT_USD) || 0.10,  // $0.10 minimum (was $0.50)
      MAX_GAS_COST_USD: parseFloat(process.env.MAX_GAS_COST_USD) || 0.50,  // $0.50 max (was $0.20)
      PROFIT_TO_GAS_RATIO: 1.5,  // 1.5x gas cost (was 2.5x)
      FLASHLOAN_AMOUNTS: [100, 500, 1000, 2000], // Larger amounts for better spreads
      SCAN_INTERVAL_MS: parseInt(process.env.SCAN_INTERVAL_MS) || 3000, // 3 seconds
      
      // Cloud-specific settings
      HEALTH_CHECK_INTERVAL: 300000, // 5 minutes
      LOG_INTERVAL: 60000, // 1 minute
      MAX_RETRIES: 5,
      RETRY_DELAY: 10000, // 10 seconds
      
      // Priority pairs - FOCUS ON WORKING DEXES
      PRIORITY_PAIRS: [
        { base: 'USDC', target: 'WMATIC', minLiquidity: 100000 },
        { base: 'USDC', target: 'WETH', minLiquidity: 50000 },
        { base: 'USDC', target: 'DAI', minLiquidity: 50000 },
        { base: 'WMATIC', target: 'WETH', minLiquidity: 30000 },
        { base: 'USDT', target: 'USDC', minLiquidity: 200000 }
      ]
    };
    
    // Token addresses (Polygon Mainnet)
    this.tokens = {
      USDC: '0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174',
      USDT: '0xc2132D05D31c914a87C6611C10748AEb04B58e8F',
      WMATIC: '0x0d500B1d8E8eF31E21C99d1Db9A6444d3ADf1270',
      WETH: '0x7ceB23fD6bC0adD59E62ac25578270cFf1b9f619',
      DAI: '0x8f3Cf7ad23Cd3CaDbD9735AFf958023239c6A063'
    };
    
    // WORKING DEXES ONLY (removed Uniswap V3)
    this.dexes = [
      { name: 'QuickSwap', router: '0xa5E0829CaCEd8fFDD4De3c43696c57F7D7A678ff', fee: 0.003 },
      { name: 'SushiSwap', router: '0x1b02dA8Cb0d097eB8D57A175b88c7D8b47997506', fee: 0.003 }
    ];
    
    this.isRunning = false;
    this.opportunities = [];
    this.retryCount = 0;
    this.lastHealthCheck = Date.now();
    this.contract = null;
    
    this.stats = {
      totalScans: 0,
      opportunitiesFound: 0,
      executionsAttempted: 0,
      successfulExecutions: 0,
      totalProfitUSD: 0,
      averageGasCost: 0,
      uptime: Date.now(),
      lastOpportunity: null,
      errors: 0
    };
    
    // Price cache with cloud optimization
    this.priceCache = new Map();
    this.lastPriceUpdate = 0;
    
    // Cloud monitoring
    this.startTime = Date.now();
    this.deploymentId = process.env.RAILWAY_DEPLOYMENT_ID || process.env.RENDER_SERVICE_ID || 'local';
  }

  /**
   * Load deployed contract
   */
  async loadContract() {
    try {
      const fs = require('fs');
      if (fs.existsSync('../deployment.json')) {
        const deployment = JSON.parse(fs.readFileSync('../deployment.json', 'utf8'));
        
        // Load contract ABI
        const contractArtifact = require('../artifacts/contracts/FlashloanArbitrage.sol/FlashloanArbitrage.json');
        
        this.contract = new ethers.Contract(
          deployment.contractAddress,
          contractArtifact.abi,
          this.wallet
        );
        
        console.log(`✅ Contract loaded: ${deployment.contractAddress}`);
      } else {
        console.log('⚠️ No deployment.json found. Deploy contract first.');
      }
    } catch (error) {
      console.error('Failed to load contract:', error.message);
    }
  }

  /**
   * Initialize fixed cloud scanner
   */
  async initialize() {
    console.log('🔧 FIXED CLOUD ARBITRAGE SCANNER v2.1');
    console.log('=====================================');
    console.log(`🚀 Deployment ID: ${this.deploymentId}`);
    console.log(`💰 Min profit: $${this.config.MIN_PROFIT_USD} (FIXED)`);
    console.log(`⛽ Max gas cost: $${this.config.MAX_GAS_COST_USD} (REALISTIC)`);
    console.log(`⚡ Scan interval: ${this.config.SCAN_INTERVAL_MS}ms`);
    console.log(`🌐 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`🏪 Working DEXes: ${this.dexes.length} (QuickSwap, SushiSwap)`);
    console.log('');
    
    try {
      // Test RPC connection
      await this.provider.getBlockNumber();
      console.log('✅ RPC connection established');
      
      // Load contract
      await this.loadContract();
      
      // Initialize price cache
      await this.updatePriceCache();
      
      // Set up cloud monitoring
      this.setupCloudMonitoring();
      
      // Set up health checks
      this.setupHealthChecks();
      
      console.log('✅ Fixed cloud scanner initialized successfully');
      console.log(`🎯 Monitoring ${this.config.PRIORITY_PAIRS.length} priority pairs`);
      console.log('');
      
    } catch (error) {
      console.error('❌ Fixed cloud scanner initialization failed:', error.message);
      throw error;
    }
  }

  /**
   * Set up cloud monitoring
   */
  setupCloudMonitoring() {
    // Log stats every minute
    setInterval(() => {
      this.logCloudStats();
    }, this.config.LOG_INTERVAL);
    
    // Update prices every 30 seconds
    setInterval(() => {
      this.updatePriceCache();
    }, 30000);
    
    console.log('📊 Cloud monitoring systems activated');
  }

  /**
   * Set up health checks
   */
  setupHealthChecks() {
    setInterval(() => {
      this.performHealthCheck();
    }, this.config.HEALTH_CHECK_INTERVAL);
    
    console.log('💓 Health check system activated');
  }

  /**
   * Log cloud-specific statistics
   */
  logCloudStats() {
    const uptime = Math.floor((Date.now() - this.startTime) / 1000);
    const uptimeHours = Math.floor(uptime / 3600);
    const uptimeMinutes = Math.floor((uptime % 3600) / 60);
    
    console.log('\n🔧 FIXED SCANNER STATS');
    console.log('=====================');
    console.log(`🚀 Deployment: ${this.deploymentId}`);
    console.log(`⏱️ Uptime: ${uptimeHours}h ${uptimeMinutes}m`);
    console.log(`🔍 Total scans: ${this.stats.totalScans.toLocaleString()}`);
    console.log(`💎 Opportunities found: ${this.stats.opportunitiesFound}`);
    console.log(`🚀 Executions attempted: ${this.stats.executionsAttempted}`);
    console.log(`✅ Successful executions: ${this.stats.successfulExecutions}`);
    console.log(`💰 Total profit: $${this.stats.totalProfitUSD.toFixed(3)}`);
    console.log(`❌ Errors: ${this.stats.errors}`);
    
    if (this.stats.lastOpportunity) {
      const age = Math.floor((Date.now() - this.stats.lastOpportunity.timestamp) / 1000);
      console.log(`🎯 Last opportunity: ${this.stats.lastOpportunity.pair} (${age}s ago)`);
    }
    
    // Cloud health indicators
    const memoryUsage = process.memoryUsage();
    console.log(`💾 Memory: ${Math.round(memoryUsage.heapUsed / 1024 / 1024)}MB`);
    console.log(`📊 Price cache: ${this.priceCache.size} pairs`);
    console.log('');
  }

  /**
   * Perform health check
   */
  async performHealthCheck() {
    try {
      const currentTime = Date.now();
      const timeSinceLastCheck = currentTime - this.lastHealthCheck;
      
      // Check RPC connection
      await this.provider.getBlockNumber();
      
      // Check price cache freshness
      const cacheAge = currentTime - this.lastPriceUpdate;
      if (cacheAge > 120000) { // 2 minutes
        console.log('⚠️ Health check: Price cache stale, updating...');
        await this.updatePriceCache();
      }
      
      // Check for errors
      if (this.stats.errors > 10) {
        console.log('⚠️ Health check: High error count detected');
      }
      
      this.lastHealthCheck = currentTime;
      console.log('✅ Health check passed');
      
    } catch (error) {
      console.error('❌ Health check failed:', error.message);
      this.stats.errors++;
      
      // Attempt recovery
      if (this.retryCount < this.config.MAX_RETRIES) {
        this.retryCount++;
        console.log(`🔄 Attempting recovery (${this.retryCount}/${this.config.MAX_RETRIES})`);
        await this.sleep(this.config.RETRY_DELAY);
        await this.updatePriceCache();
      }
    }
  }

  /**
   * Update price cache with cloud optimization
   */
  async updatePriceCache() {
    try {
      console.log('📊 Updating price cache...');
      
      for (const pair of this.config.PRIORITY_PAIRS) {
        try {
          const price = await this.getRealTimePrice(pair.base, pair.target);
          if (price > 0) {
            this.priceCache.set(`${pair.base}/${pair.target}`, {
              price: price,
              timestamp: Date.now(),
              liquidity: await this.getLiquidityEstimate(pair.base, pair.target)
            });
          }
        } catch (error) {
          // Skip failed pairs
          continue;
        }
      }
      
      this.lastPriceUpdate = Date.now();
      console.log(`✅ Updated ${this.priceCache.size} price pairs`);
      
    } catch (error) {
      console.error('❌ Price cache update failed:', error.message);
      this.stats.errors++;
    }
  }

  /**
   * Get real-time price from working DEXes only
   */
  async getRealTimePrice(baseToken, targetToken) {
    const baseAddress = this.tokens[baseToken];
    const targetAddress = this.tokens[targetToken];
    
    if (!baseAddress || !targetAddress) return 0;
    
    const prices = [];
    
    for (const dex of this.dexes) {
      try {
        const router = new ethers.Contract(
          dex.router,
          ['function getAmountsOut(uint amountIn, address[] calldata path) external view returns (uint[] memory amounts)'],
          this.provider
        );
        
        const amountIn = ethers.parseUnits('1000', 6); // 1000 USDC
        const path = [baseAddress, targetAddress];
        const amounts = await router.getAmountsOut(amountIn, path);
        
        const price = parseFloat(ethers.formatUnits(amounts[1], 18));
        if (price > 0) {
          prices.push({ dex: dex.name, price: price, fee: dex.fee });
        }
      } catch (error) {
        // Skip failed DEX
        continue;
      }
    }
    
    if (prices.length === 0) return 0;
    
    // Return average price
    const avgPrice = prices.reduce((sum, p) => sum + p.price, 0) / prices.length;
    return avgPrice;
  }

  /**
   * Get liquidity estimate
   */
  async getLiquidityEstimate(baseToken, targetToken) {
    try {
      const baseAddress = this.tokens[baseToken];
      const targetAddress = this.tokens[targetToken];
      
      const testAmount = ethers.parseUnits('10000', 6); // 10k USDC
      
      for (const dex of this.dexes) {
        try {
          const router = new ethers.Contract(
            dex.router,
            ['function getAmountsOut(uint amountIn, address[] calldata path) external view returns (uint[] memory amounts)'],
            this.provider
          );
          
          const path = [baseAddress, targetAddress];
          const amounts = await router.getAmountsOut(testAmount, path);
          
          const outputAmount = parseFloat(ethers.formatUnits(amounts[1], 18));
          if (outputAmount > 0) {
            return outputAmount;
          }
        } catch (error) {
          continue;
        }
      }
      
      return 0;
    } catch (error) {
      return 0;
    }
  }

  /**
   * Start fixed cloud scanning
   */
  async startScanning() {
    this.isRunning = true;
    console.log('🔍 Starting FIXED cloud arbitrage scanning...');
    
    while (this.isRunning) {
      const startTime = Date.now();
      
      try {
        await this.performFixedCloudScan();
        this.stats.totalScans++;
        this.retryCount = 0; // Reset retry count on success
        
      } catch (error) {
        console.error('❌ Scan error:', error.message);
        this.stats.errors++;
        
        // Handle retries
        if (this.retryCount < this.config.MAX_RETRIES) {
          this.retryCount++;
          console.log(`🔄 Retrying in ${this.config.RETRY_DELAY/1000}s...`);
          await this.sleep(this.config.RETRY_DELAY);
        } else {
          console.log('❌ Max retries reached, waiting before next scan...');
          await this.sleep(this.config.SCAN_INTERVAL_MS * 2);
          this.retryCount = 0;
        }
      }
      
      // Cloud-optimized interval
      await this.sleep(this.config.SCAN_INTERVAL_MS);
    }
  }

  /**
   * Perform FIXED cloud-optimized scan
   */
  async performFixedCloudScan() {
    const opportunities = [];
    
    // Scan each priority pair
    for (const pair of this.config.PRIORITY_PAIRS) {
      try {
        const opportunity = await this.findFixedArbitrageOpportunity(pair);
        if (opportunity && this.isProfitableAfterGas(opportunity)) {
          opportunities.push(opportunity);
        }
      } catch (error) {
        // Skip failed pairs
        continue;
      }
    }
    
    // Process opportunities
    if (opportunities.length > 0) {
      this.stats.opportunitiesFound += opportunities.length;
      this.stats.lastOpportunity = opportunities[0];
      await this.processOpportunities(opportunities);
    }
    
    return opportunities;
  }

  /**
   * Find FIXED arbitrage opportunity for a specific pair
   */
  async findFixedArbitrageOpportunity(pair) {
    const baseAddress = this.tokens[pair.base];
    const targetAddress = this.tokens[pair.target];
    
    if (!baseAddress || !targetAddress) return null;
    
    const dexPrices = [];
    
    // Get prices from working DEXes only
    for (const dex of this.dexes) {
      try {
        const price = await this.getDexPrice(baseAddress, targetAddress, dex.router);
        if (price > 0) {
          dexPrices.push({
            dex: dex.name,
            router: dex.router,
            price: price,
            fee: dex.fee
          });
        }
      } catch (error) {
        continue;
      }
    }
    
    if (dexPrices.length < 2) return null;
    
    // Find best buy and sell prices
    const sortedPrices = [...dexPrices].sort((a, b) => a.price - b.price);
    const buyDex = sortedPrices[0];  // Cheapest
    const sellDex = sortedPrices[sortedPrices.length - 1]; // Most expensive
    
    // Calculate profit for different amounts
    let bestOpportunity = null;
    
    for (const amount of this.config.FLASHLOAN_AMOUNTS) {
      const opportunity = await this.calculateFixedProfit(
        baseAddress, targetAddress, buyDex, sellDex, amount, pair.base, pair.target
      );
      
      if (opportunity && (!bestOpportunity || opportunity.profitUSD > bestOpportunity.profitUSD)) {
        bestOpportunity = opportunity;
      }
    }
    
    return bestOpportunity;
  }

  /**
   * Get price from specific DEX
   */
  async getDexPrice(tokenA, tokenB, routerAddress) {
    try {
      const router = new ethers.Contract(
        routerAddress,
        ['function getAmountsOut(uint amountIn, address[] calldata path) external view returns (uint[] memory amounts)'],
        this.provider
      );
      
      const amountIn = ethers.parseUnits('1000', 6); // 1000 USDC
      const path = [tokenA, tokenB];
      const amounts = await router.getAmountsOut(amountIn, path);
      
      return parseFloat(ethers.formatUnits(amounts[1], 18));
    } catch (error) {
      return 0;
    }
  }

  /**
   * Calculate FIXED realistic profit
   */
  async calculateFixedProfit(baseAddress, targetAddress, buyDex, sellDex, flashloanAmount, baseSymbol, targetSymbol) {
    try {
      const amountIn = ethers.parseUnits(flashloanAmount.toString(), 6);
      
      // Get buy amounts
      const buyRouter = new ethers.Contract(
        buyDex.router,
        ['function getAmountsOut(uint amountIn, address[] calldata path) external view returns (uint[] memory amounts)'],
        this.provider
      );
      
      const buyPath = [baseAddress, targetAddress];
      const buyAmounts = await buyRouter.getAmountsOut(amountIn, buyPath);
      const targetTokensReceived = buyAmounts[1];
      
      // Get sell amounts
      const sellRouter = new ethers.Contract(
        sellDex.router,
        ['function getAmountsOut(uint amountIn, address[] calldata path) external view returns (uint[] memory amounts)'],
        this.provider
      );
      
      const sellPath = [targetAddress, baseAddress];
      const sellAmounts = await sellRouter.getAmountsOut(targetTokensReceived, sellPath);
      const baseTokensReceived = sellAmounts[1];
      
      // FIXED: Calculate costs correctly
      const flashloanFee = flashloanAmount * 0.0009; // 0.09% Aave fee
      const gasCostUSD = await this.estimateGasCost();
      
      // FIXED: Calculate profit correctly
      const received = parseFloat(ethers.formatUnits(baseTokensReceived, 6));
      const profitUSD = received - flashloanAmount - flashloanFee - gasCostUSD;
      
      if (profitUSD <= 0) return null;
      
      return {
        pair: `${baseSymbol}/${targetSymbol}`,
        flashloanAmount: flashloanAmount,
        buyDex: buyDex.dex,
        sellDex: sellDex.dex,
        buyRouter: buyDex.router,
        sellRouter: sellDex.router,
        profitUSD: profitUSD,
        profitPercent: (profitUSD / flashloanAmount) * 100,
        gasEstimateUSD: gasCostUSD,
        baseTokenAddress: baseAddress,
        targetTokenAddress: targetAddress,
        timestamp: Date.now(),
        // Debug info
        received: received,
        flashloanFee: flashloanFee,
        totalCost: flashloanAmount + flashloanFee + gasCostUSD
      };
      
    } catch (error) {
      return null;
    }
  }

  /**
   * Estimate realistic gas cost
   */
  async estimateGasCost() {
    try {
      const gasPrice = await this.provider.getFeeData();
      const gasPriceGwei = parseFloat(ethers.formatUnits(gasPrice.gasPrice, 'gwei'));
      
      // Realistic gas estimate for arbitrage: 200,000 gas
      const estimatedGas = 200000;
      const gasCostETH = (gasPriceGwei * estimatedGas) / 1e9;
      
      // Get MATIC price
      const maticPriceUSD = await this.getMaticPrice();
      
      return gasCostETH * maticPriceUSD;
    } catch (error) {
      return 0.20; // Default $0.20 gas cost
    }
  }

  /**
   * Get MATIC price
   */
  async getMaticPrice() {
    try {
      const response = await axios.get('https://api.coingecko.com/api/v3/simple/price?ids=matic-network&vs_currencies=usd');
      return response.data['matic-network'].usd;
    } catch (error) {
      return 0.6; // Default MATIC price
    }
  }

  /**
   * Check if opportunity is profitable after gas - FIXED THRESHOLDS
   */
  isProfitableAfterGas(opportunity) {
    const gasEfficiency = opportunity.profitUSD / opportunity.gasEstimateUSD;
    return (
      opportunity.profitUSD >= this.config.MIN_PROFIT_USD &&
      opportunity.gasEstimateUSD <= this.config.MAX_GAS_COST_USD &&
      gasEfficiency >= this.config.PROFIT_TO_GAS_RATIO
    );
  }

  /**
   * Process profitable opportunities
   */
  async processOpportunities(opportunities) {
    if (opportunities.length === 0) return;
    
    // Sort by profit
    const sortedOpportunities = opportunities.sort((a, b) => b.profitUSD - a.profitUSD);
    const bestOpportunity = sortedOpportunities[0];
    
    console.log(`💰 Found ${opportunities.length} opportunities`);
    console.log(`🎯 Best: ${bestOpportunity.pair} - $${bestOpportunity.profitUSD.toFixed(3)} profit`);
    console.log(`   ${bestOpportunity.buyDex} → ${bestOpportunity.sellDex}`);
    console.log(`   Gas efficiency: ${(bestOpportunity.profitUSD / bestOpportunity.gasEstimateUSD).toFixed(1)}x`);
    console.log(`   Debug: Received $${bestOpportunity.received.toFixed(2)}, Cost $${bestOpportunity.totalCost.toFixed(2)}`);
    
    // Update opportunities list
    this.opportunities = sortedOpportunities.slice(0, 5);
    
    // Execute best opportunity
    if (bestOpportunity.profitUSD >= this.config.MIN_PROFIT_USD) {
      await this.executeOpportunity(bestOpportunity);
    }
  }

  /**
   * Execute arbitrage opportunity
   */
  async executeOpportunity(opportunity) {
    try {
      console.log(`🚀 Executing ${opportunity.pair} arbitrage...`);
      this.stats.executionsAttempted++;
      
      // Load contract if not already loaded
      if (!this.contract) {
        await this.loadContract();
        if (!this.contract) {
          console.log('❌ Contract not available for execution');
          return;
        }
      }
      
      // Prepare arbitrage parameters
      const arbParams = {
        tokenA: opportunity.baseTokenAddress,
        tokenB: opportunity.targetTokenAddress,
        buyDEX: opportunity.buyRouter,
        sellDEX: opportunity.sellRouter,
        flashloanAmount: ethers.parseUnits(opportunity.flashloanAmount.toString(), 6),
        minProfit: ethers.parseUnits((opportunity.profitUSD * 0.8).toString(), 6) // 20% slippage tolerance
      };
      
      console.log('📋 Transaction parameters:');
      console.log(`   Flashloan: $${opportunity.flashloanAmount} USDC`);
      console.log(`   Buy DEX: ${opportunity.buyDex}`);
      console.log(`   Sell DEX: ${opportunity.sellDex}`);
      console.log(`   Expected profit: $${opportunity.profitUSD.toFixed(2)}`);
      
      // Execute the transaction
      const tx = await this.contract.executeArbitrage(arbParams, {
        gasLimit: 300000,
        maxFeePerGas: ethers.parseUnits('30', 'gwei'),
        maxPriorityFeePerGas: ethers.parseUnits('2', 'gwei'),
        type: 2 // EIP-1559 transaction type
      });
      
      console.log(`⏳ Transaction sent: ${tx.hash}`);
      console.log('⌛ Waiting for confirmation...');
      
      const receipt = await tx.wait();
      
      if (receipt.status === 1) {
        this.stats.successfulExecutions++;
        this.stats.totalProfitUSD += opportunity.profitUSD;
        console.log(`✅ Arbitrage executed successfully! Profit: $${opportunity.profitUSD.toFixed(3)}`);
        console.log(`   Gas used: ${receipt.gasUsed.toString()}`);
      } else {
        console.log('❌ Transaction failed');
      }
      
    } catch (error) {
      console.error('❌ Execution error:', error.message);
      this.stats.errors++;
    }
  }

  /**
   * Get scanner statistics
   */
  getStats() {
    return {
      ...this.stats,
      isRunning: this.isRunning,
      currentOpportunities: this.opportunities.length,
      config: this.config,
      deploymentId: this.deploymentId,
      uptime: Date.now() - this.startTime
    };
  }

  /**
   * Stop scanning
   */
  stop() {
    this.isRunning = false;
    console.log('🛑 Fixed cloud scanner stopped');
  }

  /**
   * Helper function for delays
   */
  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// Auto-start if run directly
if (require.main === module) {
  const scanner = new FixedCloudArbitrageScanner();
  
  scanner.initialize().then(() => {
    return scanner.startScanning();
  }).catch(error => {
    console.error('❌ Fixed cloud scanner initialization failed:', error);
    process.exit(1);
  });
  
  // Handle graceful shutdown
  process.on('SIGINT', () => {
    console.log('\n🛑 Shutting down fixed cloud scanner...');
    scanner.stop();
    process.exit(0);
  });
  
  // Handle uncaught exceptions
  process.on('uncaughtException', (error) => {
    console.error('❌ Uncaught exception:', error);
    scanner.stats.errors++;
  });
  
  process.on('unhandledRejection', (reason, promise) => {
    console.error('❌ Unhandled rejection at:', promise, 'reason:', reason);
    scanner.stats.errors++;
  });
}

module.exports = FixedCloudArbitrageScanner;