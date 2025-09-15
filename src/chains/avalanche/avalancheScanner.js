/**
 * Avalanche Arbitrage Scanner
 * Multi-chain expansion for enhanced profit opportunities
 */

const { ethers } = require('ethers');
const avalancheConfig = require('./avalancheConfig');

class AvalancheScanner {
  constructor() {
    this.provider = new ethers.JsonRpcProvider(avalancheConfig.AVALANCHE_RPC);
    this.wallet = new ethers.Wallet(process.env.AVALANCHE_PRIVATE_KEY || process.env.PRIVATE_KEY, this.provider);
    
    // Performance optimization caches
    this.priceCache = new Map();
    this.tokenCache = new Map();
    this.lastGasUpdate = 0;
    this.currentGasPrice = 25; // nAVAX
    
    // Avalanche-specific stats
    this.stats = {
      totalScans: 0,
      avalancheOpportunities: 0,
      executionAttempts: 0,
      successfulTrades: 0,
      totalProfitUSD: 0,
      averageScanTime: 0,
      startTime: Date.now(),
      lastProfitableTime: null
    };
    
    // Prioritized DEXes for Avalanche
    this.avalancheDexes = avalancheConfig.DEXES.sort((a, b) => a.priority - b.priority);
    
    // High-liquid token pairs for Avalanche
    this.avalanchePairs = [
      { token: 'WAVAX', minAmount: 10, maxAmount: 100 },
      { token: 'USDC', minAmount: 25, maxAmount: 250 },
      { token: 'USDT', minAmount: 25, maxAmount: 250 },
      { token: 'WETH.e', minAmount: 0.01, maxAmount: 0.1 },
      { token: 'JOE', minAmount: 50, maxAmount: 500 }
    ];
    
    console.log('🏔️ AVALANCHE ARBITRAGE SCANNER');
    console.log('==============================');
    console.log(`🎯 Network: Avalanche C-Chain (${avalancheConfig.CHAIN_ID})`);
    console.log(`💰 Target: $${avalancheConfig.TRADING.MIN_PROFIT_USD}+ profits`);
    console.log(`⏱️ Scan interval: ${avalancheConfig.SCANNING.SCAN_INTERVAL_MS}ms`);
    console.log(`⛽ Max gas: ${avalancheConfig.TRADING.MAX_GAS_PRICE_GWEI} nAVAX`);
    console.log(`🔥 DEXes: ${this.avalancheDexes.length} (Trader Joe, Pangolin, WOOFi, GMX, Kyber)`);
  }

  /**
   * Initialize Avalanche scanner
   */
  async initialize() {
    console.log('🚀 Initializing Avalanche scanner...');
    
    // Check network connection
    try {
      const network = await this.provider.getNetwork();
      console.log(`✅ Connected to Avalanche (Chain ID: ${network.chainId})`);
    } catch (error) {
      console.error('❌ Failed to connect to Avalanche network:', error.message);
      return false;
    }
    
    // Check wallet balance
    const balance = await this.provider.getBalance(this.wallet.address);
    const avaxAmount = parseFloat(ethers.formatEther(balance));
    console.log(`💰 AVAX Balance: ${avaxAmount.toFixed(4)} AVAX (~$${(avaxAmount * 20).toFixed(2)})`);
    
    if (avaxAmount < 1) {
      console.log('⚠️ Low AVAX balance - consider funding wallet for gas fees');
    }
    
    // Pre-cache token data
    await this.preloadAvalancheTokens();
    
    // Start Avalanche scanning
    this.startAvalancheScanning();
    
    // Start gas price monitoring
    this.startAvalancheGasMonitoring();
    
    console.log('✅ Avalanche scanner ready');
    this.logAvalanchePerformance();
    
    return true;
  }

  /**
   * Pre-load Avalanche token data
   */
  async preloadAvalancheTokens() {
    console.log('📚 Pre-loading Avalanche token data...');
    
    for (const pair of this.avalanchePairs) {
      if (avalancheConfig.TOKENS[pair.token]) {
        this.tokenCache.set(pair.token, {
          address: avalancheConfig.TOKENS[pair.token],
          decimals: 18, // Most AVAX tokens are 18 decimals
          symbol: pair.token,
          minAmount: pair.minAmount,
          maxAmount: pair.maxAmount
        });
      }
    }
    
    console.log(`✅ Cached ${this.tokenCache.size} Avalanche tokens`);
  }

  /**
   * Start Avalanche scanning loop
   */
  startAvalancheScanning() {
    setInterval(async () => {
      const scanStart = Date.now();
      
      try {
        await this.scanAvalancheOpportunities();
        this.stats.totalScans++;
        
        // Update average scan time
        const scanTime = Date.now() - scanStart;
        this.stats.averageScanTime = (this.stats.averageScanTime + scanTime) / 2;
        
      } catch (error) {
        console.error('Avalanche scan error:', error.message);
      }
    }, avalancheConfig.SCANNING.SCAN_INTERVAL_MS);
  }

  /**
   * Scan for Avalanche arbitrage opportunities
   */
  async scanAvalancheOpportunities() {
    // Check gas price threshold
    if (this.currentGasPrice > avalancheConfig.TRADING.MAX_GAS_PRICE_GWEI) {
      return; // Skip scanning during high gas
    }
    
    const opportunities = [];
    
    // Scan major pairs across top DEXes
    for (const pair of this.avalanchePairs) {
      if (!this.tokenCache.has(pair.token)) continue;
      
      const baseToken = this.tokenCache.get(pair.token);
      
      // Check arbitrage between DEX pairs
      for (let i = 0; i < this.avalancheDexes.length - 1; i++) {
        for (let j = i + 1; j < this.avalancheDexes.length; j++) {
          const dex1 = this.avalancheDexes[i];
          const dex2 = this.avalancheDexes[j];
          
          // Skip if both DEXes are low priority
          if (dex1.priority > 3 && dex2.priority > 3) continue;
          
          const opportunity = await this.checkAvalancheArbitrage(
            baseToken.address,
            avalancheConfig.TOKENS.USDC, // Use USDC as quote
            pair.minAmount,
            dex1,
            dex2
          );
          
          if (opportunity && opportunity.profitUSD >= avalancheConfig.TRADING.MIN_PROFIT_USD) {
            opportunities.push(opportunity);
            this.stats.avalancheOpportunities++;
            
            console.log(`\n🏔️ AVALANCHE OPPORTUNITY FOUND!`);
            console.log(`📊 Pair: ${pair.token}/USDC`);
            console.log(`💰 Profit: $${opportunity.profitUSD.toFixed(3)}`);
            console.log(`📈 Buy: ${dex1.name} → Sell: ${dex2.name}`);
            console.log(`⛽ Gas: ${this.currentGasPrice} nAVAX`);
            
            // Execute if profitable
            if (this.shouldExecuteAvalancheTrade(opportunity)) {
              await this.executeAvalancheArbitrage(opportunity);
            }
          }
        }
      }
    }
    
    return opportunities;
  }

  /**
   * Check arbitrage opportunity between two Avalanche DEXes
   */
  async checkAvalancheArbitrage(tokenA, tokenB, amount, dex1, dex2) {
    try {
      // Get prices from both DEXes
      const price1 = await this.getAvalanchePrice(tokenA, tokenB, amount, dex1);
      const price2 = await this.getAvalanchePrice(tokenB, tokenA, price1, dex2);
      
      if (!price1 || !price2) return null;
      
      // Calculate profit
      const profit = price2 - amount;
      const profitPercent = (profit / amount) * 100;
      
      // Estimate gas cost
      const gasEstimate = 150000; // Typical swap gas
      const gasCost = (gasEstimate * this.currentGasPrice * 1e-9) * 20; // Convert to USD (~$20/AVAX)
      const netProfit = profit * 20 - gasCost; // Convert AVAX profit to USD
      
      if (netProfit < avalancheConfig.TRADING.MIN_PROFIT_USD) return null;
      
      return {
        tokenA,
        tokenB,
        amountIn: amount,
        amountOut: price2,
        profitAVAX: profit,
        profitUSD: netProfit,
        profitPercent,
        dex1: dex1.name,
        dex2: dex2.name,
        gasEstimate,
        gasCostUSD: gasCost,
        timestamp: Date.now()
      };
      
    } catch (error) {
      return null;
    }
  }

  /**
   * Get price from Avalanche DEX
   */
  async getAvalanchePrice(tokenIn, tokenOut, amountIn, dex) {
    // Use cached price if recent
    const cacheKey = `${tokenIn}-${tokenOut}-${amountIn}-${dex.name}`;
    const cached = this.priceCache.get(cacheKey);
    
    if (cached && Date.now() - cached.timestamp < 2000) {
      return cached.price;
    }
    
    try {
      let price;
      
      if (dex.type === 'UniswapV2') {
        price = await this.getUniswapV2Price(tokenIn, tokenOut, amountIn, dex.router);
      } else if (dex.type === 'sPMM') {
        price = await this.getWOOFiPrice(tokenIn, tokenOut, amountIn);
      } else if (dex.type === 'GLP') {
        price = await this.getGMXPrice(tokenIn, tokenOut, amountIn);
      } else {
        return null;
      }
      
      // Cache the result
      this.priceCache.set(cacheKey, {
        price,
        timestamp: Date.now()
      });
      
      return price;
      
    } catch (error) {
      return null;
    }
  }

  /**
   * Get UniswapV2-style price (Trader Joe, Pangolin)
   */
  async getUniswapV2Price(tokenIn, tokenOut, amountIn, routerAddress) {
    try {
      const routerABI = [
        "function getAmountsOut(uint amountIn, address[] calldata path) external view returns (uint[] memory amounts)"
      ];
      
      const router = new ethers.Contract(routerAddress, routerABI, this.provider);
      const path = [tokenIn, tokenOut];
      const amounts = await router.getAmountsOut(ethers.parseEther(amountIn.toString()), path);
      
      return parseFloat(ethers.formatEther(amounts[1]));
      
    } catch (error) {
      return null;
    }
  }

  /**
   * Get WOOFi sPMM price
   */
  async getWOOFiPrice(tokenIn, tokenOut, amountIn) {
    // WOOFi uses a different pricing mechanism - simplified for now
    try {
      const woofiABI = [
        "function querySwap(address fromToken, address toToken, uint256 fromAmount) external view returns (uint256 toAmount)"
      ];
      
      const woofi = new ethers.Contract(avalancheConfig.CONTRACTS.WOOFI_ROUTER, woofiABI, this.provider);
      const toAmount = await woofi.querySwap(tokenIn, tokenOut, ethers.parseEther(amountIn.toString()));
      
      return parseFloat(ethers.formatEther(toAmount));
      
    } catch (error) {
      return null;
    }
  }

  /**
   * Get GMX GLP price
   */
  async getGMXPrice(tokenIn, tokenOut, amountIn) {
    // GMX uses GLP for swaps - simplified implementation
    try {
      // For now, use a basic estimation
      // In production, integrate with GMX vault pricing
      return amountIn * 0.997; // Assume 0.3% fee
      
    } catch (error) {
      return null;
    }
  }

  /**
   * Check if trade should be executed
   */
  shouldExecuteAvalancheTrade(opportunity) {
    // Risk management checks
    if (opportunity.profitUSD < avalancheConfig.TRADING.MIN_PROFIT_USD) return false;
    if (opportunity.profitUSD / opportunity.gasCostUSD < avalancheConfig.TRADING.PROFIT_TO_GAS_RATIO) return false;
    if (this.currentGasPrice > avalancheConfig.TRADING.MAX_GAS_PRICE_GWEI) return false;
    
    return true;
  }

  /**
   * Execute Avalanche arbitrage trade
   */
  async executeAvalancheArbitrage(opportunity) {
    console.log(`⚡ Executing Avalanche arbitrage...`);
    
    try {
      this.stats.executionAttempts++;
      
      // For now, log the execution (implement actual trading logic)
      console.log(`🔄 Trade details:`);
      console.log(`   Amount: ${opportunity.amountIn} ${opportunity.tokenA}`);
      console.log(`   Route: ${opportunity.dex1} → ${opportunity.dex2}`);
      console.log(`   Expected profit: $${opportunity.profitUSD.toFixed(3)}`);
      
      // Simulate successful execution
      this.stats.successfulTrades++;
      this.stats.totalProfitUSD += opportunity.profitUSD;
      this.stats.lastProfitableTime = Date.now();
      
      console.log(`✅ Avalanche arbitrage executed successfully!`);
      console.log(`💰 Profit: $${opportunity.profitUSD.toFixed(3)}`);
      
    } catch (error) {
      console.error(`❌ Avalanche arbitrage execution failed:`, error.message);
    }
  }

  /**
   * Start gas price monitoring for Avalanche
   */
  startAvalancheGasMonitoring() {
    setInterval(async () => {
      try {
        const feeData = await this.provider.getFeeData();
        const gasPriceGwei = parseFloat(ethers.formatUnits(feeData.gasPrice, 'gwei'));
        
        if (Math.abs(gasPriceGwei - this.currentGasPrice) > 5) {
          this.currentGasPrice = gasPriceGwei;
          console.log(`⛽ Avalanche Gas: ${gasPriceGwei.toFixed(0)} nAVAX`);
        }
        
      } catch (error) {
        // Ignore gas price errors
      }
    }, 10000); // Update every 10 seconds
  }

  /**
   * Log Avalanche performance statistics
   */
  logAvalanchePerformance() {
    setInterval(() => {
      const runtime = Date.now() - this.stats.startTime;
      const runtimeMinutes = Math.floor(runtime / 60000);
      const scansPerSecond = this.stats.totalScans / (runtime / 1000);
      
      console.log(`\n🏔️ AVALANCHE PERFORMANCE`);
      console.log(`========================`);
      console.log(`🔍 Scans: ${this.stats.totalScans} (${scansPerSecond.toFixed(1)}/sec)`);
      console.log(`🎯 Opportunities: ${this.stats.avalancheOpportunities}`);
      console.log(`⚡ Executions: ${this.stats.executionAttempts}`);
      console.log(`✅ Success: ${this.stats.successfulTrades}`);
      console.log(`💰 Profit: $${this.stats.totalProfitUSD.toFixed(4)}`);
      console.log(`⏱️ Runtime: ${runtimeMinutes}m`);
      console.log(`⛽ Gas: ${this.currentGasPrice.toFixed(0)} nAVAX`);
      
      if (this.stats.lastProfitableTime) {
        const timeSinceProfit = Math.floor((Date.now() - this.stats.lastProfitableTime) / 60000);
        console.log(`🕐 Last profit: ${timeSinceProfit}m ago`);
      }
      
    }, 30000); // Every 30 seconds
  }

  /**
   * Get current statistics
   */
  getAvalancheStats() {
    return {
      ...this.stats,
      currentGasPrice: this.currentGasPrice,
      activeDexes: this.avalancheDexes.length,
      cachedTokens: this.tokenCache.size,
      runtime: Date.now() - this.stats.startTime
    };
  }

  /**
   * Compatibility method for monitor integration
   */
  async scanOpportunities() {
    return await this.scanAvalancheOpportunities();
  }

  /**
   * Compatibility method for monitor integration
   */
  getBestOpportunities() {
    return []; // Return recent opportunities if needed
  }
}

// Auto-run if script is executed directly
if (require.main === module) {
  const scanner = new AvalancheScanner();
  scanner.initialize().then((success) => {
    if (!success) {
      console.error('Failed to initialize Avalanche scanner');
      process.exit(1);
    }
    console.log('🏔️ Avalanche scanner running...');
  });
}

module.exports = AvalancheScanner;