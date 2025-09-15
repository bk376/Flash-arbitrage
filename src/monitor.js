const { ethers } = require('ethers');
const cron = require('node-cron');
const OpportunityScanner = require('./scanner');
const config = require('./config');

class ArbitrageMonitor {
  constructor() {
    this.provider = new ethers.JsonRpcProvider(config.POLYGON_RPC);
    this.wallet = new ethers.Wallet(config.PRIVATE_KEY, this.provider);
    this.scanner = new OpportunityScanner();
    this.contract = null;
    this.isExecuting = false;
    
    // Load contract if deployed
    this.loadContract();
  }

  async loadContract() {
    try {
      const fs = require('fs');
      if (fs.existsSync('deployment.json')) {
        const deployment = JSON.parse(fs.readFileSync('deployment.json', 'utf8'));
        
        // Load contract ABI
        const contractArtifact = require('../artifacts/contracts/FlashloanArbitrage.sol/FlashloanArbitrage.json');
        
        this.contract = new ethers.Contract(
          deployment.contractAddress,
          contractArtifact.abi,
          this.wallet
        );
        
        console.log(`✅ Contract loaded: ${deployment.contractAddress}`);
      } else {
        console.log("⚠️  No deployment.json found. Deploy contract first.");
      }
    } catch (error) {
      console.error("Failed to load contract:", error.message);
    }
  }

  /**
   * Start monitoring for opportunities
   */
  startMonitoring() {
    console.log("🤖 Starting arbitrage monitoring bot...");
    console.log(`📊 Scanning every ${config.SCANNING.SCAN_INTERVAL_MS / 1000} seconds`);
    console.log(`💰 Minimum profit: $${config.TRADING.MIN_PROFIT_USD}`);
    
    // Initial scan
    this.scanAndExecute();
    
    // Schedule regular scans
    const intervalMinutes = Math.ceil(config.SCANNING.SCAN_INTERVAL_MS / 60000);
    cron.schedule(`*/${intervalMinutes} * * * *`, () => {
      this.scanAndExecute();
    });
    
    // Keep process alive
    console.log("✅ Monitor started. Press Ctrl+C to stop.");
  }

  /**
   * Scan for opportunities and execute if profitable
   */
  async scanAndExecute() {
    if (this.isExecuting) {
      console.log("⏳ Previous execution still running, skipping scan...");
      return;
    }

    try {
      console.log(`\n🔍 Scanning for opportunities... ${new Date().toLocaleTimeString()}`);
      
      const opportunities = await this.scanner.scanOpportunities();
      const bestOpportunities = this.scanner.getBestOpportunities(5); // Get more options
      
      if (bestOpportunities.length === 0) {
        console.log("😔 No profitable opportunities found.");
        return;
      }
      
      // Filter opportunities by available capital and gas efficiency
      const affordableOpportunities = this.filterByCapitalConstraints(bestOpportunities);
      
      if (affordableOpportunities.length === 0) {
        console.log(`💔 Found ${bestOpportunities.length} opportunities but none affordable with current capital`);
        return;
      }
      
      console.log(`\n💎 Found ${affordableOpportunities.length} affordable opportunities:`);
      affordableOpportunities.forEach((opp, index) => {
        const gasEfficiency = (opp.profitUSD / opp.estimatedGasCost).toFixed(1);
        console.log(`${index + 1}. ${opp.pair}: $${opp.profitUSD.toFixed(3)} profit (${opp.profitPercent.toFixed(2)}%) - Gas Efficiency: ${gasEfficiency}x`);
        console.log(`   ${opp.buyDex} → ${opp.sellDex}, Amount: $${opp.flashloanAmount}`);
      });
      
      // Execute the most gas-efficient opportunity
      const bestOpp = affordableOpportunities[0];
      if (bestOpp.profitUSD >= config.TRADING.MIN_PROFIT_USD) {
        await this.executeArbitrage(bestOpp);
      }
      
    } catch (error) {
      console.error("❌ Scan and execute failed:", error.message);
      // Enhanced error recovery
      await this.handleScanError(error);
    }
  }

  /**
   * Filter opportunities by capital constraints and gas efficiency
   */
  filterByCapitalConstraints(opportunities) {
    return opportunities.filter(opp => {
      // Calculate estimated gas cost
      const gasPrice = 25; // gwei (our max)
      const gasLimit = 300000; // our reduced gas limit
      const gasCostETH = (gasPrice * gasLimit) / 1e9;
      const gasCostUSD = gasCostETH * 2000; // Assume $2000 ETH
      
      opp.estimatedGasCost = gasCostUSD;
      
      // Must meet gas efficiency ratio
      const gasEfficiency = opp.profitUSD / gasCostUSD;
      if (gasEfficiency < config.TRADING.PROFIT_TO_GAS_RATIO) {
        return false;
      }
      
      // Must not exceed max gas cost
      if (gasCostUSD > config.TRADING.MAX_GAS_COST_USD) {
        return false;
      }
      
      // Must be executable with our capital (19.6 MATIC available)
      const requiredMatic = gasCostUSD / 0.6; // Assume $0.60 MATIC
      if (requiredMatic > 15) { // Keep 4.6 MATIC buffer
        return false;
      }
      
      return true;
    }).sort((a, b) => (b.profitUSD / b.estimatedGasCost) - (a.profitUSD / a.estimatedGasCost));
  }

  /**
   * Handle scanning errors with recovery strategies
   */
  async handleScanError(error) {
    console.log("🔄 Implementing error recovery...");
    
    // Wait before retrying
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Check RPC connection
    try {
      await this.provider.getBlockNumber();
      console.log("✅ RPC connection healthy");
    } catch (rpcError) {
      console.log("⚠️ RPC connection issue, waiting 5 seconds...");
      await new Promise(resolve => setTimeout(resolve, 5000));
    }
  }

  /**
   * Execute arbitrage opportunity
   */
  async executeArbitrage(opportunity) {
    if (!this.contract) {
      console.log("❌ Contract not loaded. Deploy first.");
      return;
    }

    this.isExecuting = true;
    
    try {
      console.log(`\n🚀 Executing arbitrage for ${opportunity.pair}...`);
      
      // Validate opportunity is still profitable
      const isValid = await this.scanner.validateOpportunity(opportunity);
      if (!isValid) {
        console.log("⚠️ Opportunity no longer valid, skipping...");
        return;
      }
      
      // Check gas price
      const gasPrice = await this.provider.getFeeData();
      const gasPriceGwei = parseFloat(ethers.formatUnits(gasPrice.gasPrice, 'gwei'));
      
      if (gasPriceGwei > config.TRADING.MAX_GAS_PRICE_GWEI) {
        console.log(`⛽ Gas price too high: ${gasPriceGwei.toFixed(2)} gwei (max: ${config.TRADING.MAX_GAS_PRICE_GWEI})`);
        return;
      }
      
      // Prepare arbitrage parameters
      const arbParams = {
        tokenA: opportunity.targetTokenAddress,
        tokenB: opportunity.baseTokenAddress,
        buyDEX: opportunity.buyRouter,
        sellDEX: opportunity.sellRouter,
        flashloanAmount: ethers.parseUnits(opportunity.flashloanAmount.toString(), 6), // USDC has 6 decimals
        minProfit: ethers.parseUnits((opportunity.profitUSD * 0.8).toString(), 6) // 20% slippage tolerance
      };
      
      console.log("📋 Transaction parameters:");
      console.log(`   Flashloan: $${opportunity.flashloanAmount} USDC`);
      console.log(`   Buy DEX: ${opportunity.buyDex}`);
      console.log(`   Sell DEX: ${opportunity.sellDex}`);
      console.log(`   Expected profit: $${opportunity.profitUSD.toFixed(2)}`);
      console.log(`   Gas price: ${gasPriceGwei.toFixed(2)} gwei`);
      
      // Execute the transaction with EIP-1559 format
      const tx = await this.contract.executeArbitrage(arbParams, {
        gasLimit: 300000, // Reduced gas limit for efficiency
        maxFeePerGas: gasPrice.maxFeePerGas || gasPrice.gasPrice,
        maxPriorityFeePerGas: gasPrice.maxPriorityFeePerGas || ethers.parseUnits('2', 'gwei'),
        type: 2 // EIP-1559 transaction type
      });
      
      console.log(`⏳ Transaction sent: ${tx.hash}`);
      console.log("⌛ Waiting for confirmation...");
      
      const receipt = await tx.wait();
      
      if (receipt.status === 1) {
        console.log(`✅ Arbitrage executed successfully!`);
        console.log(`   Gas used: ${receipt.gasUsed.toString()}`);
        console.log(`   Block: ${receipt.blockNumber}`);
        
        // Get contract stats
        await this.logContractStats();
        
        // Send notification if configured
        await this.sendNotification(`✅ Arbitrage executed: ${opportunity.pair} - $${opportunity.profitUSD.toFixed(2)} profit`);
        
      } else {
        console.log("❌ Transaction failed");
        await this.sendNotification(`❌ Arbitrage failed: ${opportunity.pair}`);
      }
      
    } catch (error) {
      console.error("❌ Execution failed:", error.message);
      
      // Handle common errors
      if (error.message.includes('insufficient profit')) {
        console.log("💡 Tip: The opportunity became less profitable during execution");
      } else if (error.message.includes('gas')) {
        console.log("💡 Tip: Try increasing gas limit or lowering gas price");
      }
      
      await this.sendNotification(`❌ Execution error: ${error.message.substring(0, 100)}`);
    } finally {
      this.isExecuting = false;
      console.log("─".repeat(60));
    }
  }

  /**
   * Log contract statistics
   */
  async logContractStats() {
    try {
      const stats = await this.contract.getStats();
      console.log("\n📊 Contract Statistics:");
      console.log(`   Total trades: ${stats._totalTrades}`);
      console.log(`   Successful: ${stats._successfulTrades}`);
      console.log(`   Success rate: ${stats._successRate}%`);
      console.log(`   Total profit: ${ethers.formatUnits(stats._totalProfit, 6)} USDC`);
    } catch (error) {
      console.log("Could not fetch contract stats:", error.message);
    }
  }

  /**
   * Send notification (if configured)
   */
  async sendNotification(message) {
    if (!config.MONITORING.TELEGRAM_NOTIFICATIONS) return;
    
    try {
      // Implement Telegram notification
      console.log(`📱 Notification: ${message}`);
    } catch (error) {
      console.log("Failed to send notification:", error.message);
    }
  }

  /**
   * Get wallet balance
   */
  async getWalletBalance() {
    try {
      const maticBalance = await this.provider.getBalance(this.wallet.address);
      
      // Get USDC balance
      const usdcContract = new ethers.Contract(
        config.TOKENS.USDC,
        ['function balanceOf(address) view returns (uint256)'],
        this.provider
      );
      const usdcBalance = await usdcContract.balanceOf(this.wallet.address);
      
      console.log("\n💰 Wallet Balances:");
      console.log(`   MATIC: ${ethers.formatEther(maticBalance)}`);
      console.log(`   USDC: ${ethers.formatUnits(usdcBalance, 6)}`);
      
    } catch (error) {
      console.log("Could not fetch wallet balance:", error.message);
    }
  }

  /**
   * Emergency stop
   */
  stop() {
    console.log("🛑 Stopping arbitrage monitor...");
    process.exit(0);
  }
}

module.exports = ArbitrageMonitor;

// CLI usage
if (require.main === module) {
  const monitor = new ArbitrageMonitor();
  
  // Handle graceful shutdown
  process.on('SIGINT', () => {
    console.log('\n🛑 Received shutdown signal...');
    monitor.stop();
  });
  
  // Show wallet balance
  monitor.getWalletBalance();
  
  // Start monitoring
  monitor.startMonitoring();
}