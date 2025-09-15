/**
 * Multi-Chain MEV Coordinator Service
 * Coordinates MEV opportunities across your deployed contracts on multiple chains
 */

const { ethers } = require('ethers');
const {
  getActiveDeployments,
  getHighOpportunityChains,
  getReliableRPC,
  getDeploymentStats,
  getMEVStrategyConfig
} = require('../chains/multiChainDeployments');

class MultiChainCoordinator {
  constructor() {
    this.providers = new Map();
    this.contracts = new Map();
    this.isRunning = false;
    this.stats = {
      totalScans: 0,
      opportunitiesFound: 0,
      successfulTrades: 0,
      totalProfit: 0,
      chainPerformance: {}
    };
    this.startTime = Date.now();
  }

  async initialize() {
    console.log('🚀 MULTI-CHAIN MEV COORDINATOR STARTING');
    console.log('=======================================');
    
    const deploymentStats = getDeploymentStats();
    console.log(`🔗 Active Chains: ${deploymentStats.totalChains}`);
    console.log(`⚡ High Opportunity: ${deploymentStats.highOpportunityChains}`);
    console.log(`🎯 Total Opportunity Score: ${deploymentStats.totalOpportunityScore}x`);
    console.log(`📊 Average Competition: ${deploymentStats.averageCompetition.toFixed(1)}/10`);

    // Initialize connections to all chains
    const highOpportunityChains = getHighOpportunityChains();
    
    for (const chain of highOpportunityChains) {
      try {
        await this.initializeChain(chain.chainKey, chain);
        console.log(`✅ ${chain.network} initialized`);
      } catch (error) {
        console.error(`❌ Failed to initialize ${chain.network}:`, error.message);
      }
    }

    console.log(`\n🎉 Initialized ${this.providers.size} chains successfully!`);
    return this.providers.size > 0;
  }

  async initializeChain(chainKey, config) {
    // Get reliable RPC endpoint with retry logic
    const rpc = await this.getReliableRPCWithRetry(chainKey);
    if (!rpc) {
      throw new Error(`No reliable RPC for ${chainKey}`);
    }

    // Create provider with connection timeout and retry
    const provider = new ethers.JsonRpcProvider(rpc, undefined, {
      staticNetwork: true,
      batchMaxCount: 1
    });
    
    // Test connection with timeout
    const network = await Promise.race([
      provider.getNetwork(),
      new Promise((_, reject) => setTimeout(() => reject(new Error('RPC timeout')), 10000))
    ]);

    // Initialize contract
    const contractAddress = config.contractAddress;
    const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);
    
    // Simple contract interface for UltraMinimalArbitrage
    const contractABI = [
      'function owner() view returns (address)',
      'function executeArbitrage(address tokenA, address tokenB, uint256 amountIn, uint256 minAmountOut) external',
      'function getStats() view returns (uint256 totalTrades, uint256 volume, address contractOwner)',
      'event ArbitrageExecuted(address indexed executor, address tokenA, address tokenB, uint256 amountIn, uint256 profit, uint256 timestamp)'
    ];

    const contract = new ethers.Contract(contractAddress, contractABI, wallet);

    // Store connections
    this.providers.set(chainKey, provider);
    this.contracts.set(chainKey, contract);

    // Initialize chain performance tracking
    this.stats.chainPerformance[chainKey] = {
      scans: 0,
      opportunities: 0,
      executions: 0,
      profit: 0,
      lastActivity: Date.now()
    };

    console.log(`📍 ${config.network}: ${contractAddress}`);
    console.log(`🎯 Opportunity: ${config.opportunity} (${config.opportunityMultiplier || 1}x)`);
  }

  async start() {
    if (this.isRunning) {
      console.log('⚠️ Coordinator already running');
      return;
    }

    console.log('\n🔥 STARTING MULTI-CHAIN MEV SCANNING...');
    this.isRunning = true;

    const strategyConfig = getMEVStrategyConfig();
    console.log(`⏱️ Scan interval: ${strategyConfig.scanInterval}ms`);
    console.log(`📋 Priority order: ${strategyConfig.priorityOrder.join(' → ')}`);

    // Start scanning loop
    this.scanLoop(strategyConfig);

    // Start performance reporting
    this.startPerformanceReporting();
  }

  async scanLoop(config) {
    while (this.isRunning) {
      try {
        for (const chainKey of config.priorityOrder) {
          if (!this.providers.has(chainKey)) continue;

          await this.scanChainForOpportunities(chainKey, config);
          this.stats.totalScans++;
          this.stats.chainPerformance[chainKey].scans++;
        }

        // Wait before next scan cycle
        await this.sleep(config.scanInterval);

      } catch (error) {
        console.error('🚨 Scan loop error:', error.message);
        await this.sleep(5000); // Wait longer on error
      }
    }
  }

  async scanChainForOpportunities(chainKey, config) {
    let provider = this.providers.get(chainKey);
    const deployment = getActiveDeployments()[chainKey];
    
    try {
      // Check provider health and reconnect if needed
      if (!provider) {
        console.warn(`⚠️ No provider for ${chainKey}, attempting reconnection...`);
        const reconnected = await this.reconnectProvider(chainKey);
        if (!reconnected) return;
        provider = this.providers.get(chainKey);
      }

      // Get current gas price with timeout protection
      const feeData = await Promise.race([
        provider.getFeeData(),
        new Promise((_, reject) => setTimeout(() => reject(new Error('RPC timeout')), 8000))
      ]);
      const gasPriceGwei = parseFloat(ethers.formatUnits(feeData.gasPrice, 'gwei'));

      // Check for profitable conditions
      const profitThreshold = config.profitThresholds[chainKey];
      const gasMultiplier = config.gasMultipliers[chainKey];

      // Simple opportunity detection (can be enhanced)
      const isOpportunityPresent = await this.detectOpportunity(chainKey, profitThreshold);

      if (isOpportunityPresent) {
        this.stats.opportunitiesFound++;
        this.stats.chainPerformance[chainKey].opportunities++;
        
        console.log(`🎯 Opportunity detected on ${deployment.network}`);
        console.log(`   Gas: ${gasPriceGwei.toFixed(2)} gwei`);
        console.log(`   Threshold: $${profitThreshold}`);

        // Execute if conditions are met
        if (gasPriceGwei < 50) { // Gas safety check
          await this.executeOpportunity(chainKey, isOpportunityPresent);
        } else {
          console.log(`⛽ Gas too high (${gasPriceGwei.toFixed(2)} gwei), skipping`);
        }
      }

      this.stats.chainPerformance[chainKey].lastActivity = Date.now();

    } catch (error) {
      console.warn(`⚠️ ${deployment.network} scan error:`, error.message);
      
      // Handle RPC connection errors with automatic reconnection
      if (error.message.includes('timeout') || error.message.includes('JsonRpcProvider') || 
          error.message.includes('network') || error.message.includes('connection')) {
        console.log(`🔄 Attempting to reconnect ${deployment.network}...`);
        const reconnected = await this.reconnectProvider(chainKey);
        if (reconnected) {
          console.log(`✅ Successfully reconnected to ${deployment.network}`);
        } else {
          console.error(`❌ Failed to reconnect to ${deployment.network}, will retry next cycle`);
        }
      }
    }
  }

  async detectOpportunity(chainKey, threshold) {
    // Mock opportunity detection - replace with real logic
    const deployment = getActiveDeployments()[chainKey];
    const opportunityChance = (deployment.opportunityMultiplier || 1) * 0.01; // 1-3% chance based on multiplier

    if (Math.random() < opportunityChance) {
      return {
        type: 'arbitrage',
        estimatedProfit: threshold * (1 + Math.random()),
        confidence: 0.7 + Math.random() * 0.3,
        urgency: Math.random() > 0.8 ? 'HIGH' : 'MEDIUM'
      };
    }

    return null;
  }

  async executeOpportunity(chainKey, opportunity) {
    const deployment = getActiveDeployments()[chainKey];
    
    try {
      console.log(`⚡ EXECUTING on ${deployment.network}`);
      console.log(`   Estimated profit: $${opportunity.estimatedProfit.toFixed(3)}`);
      console.log(`   Confidence: ${(opportunity.confidence * 100).toFixed(1)}%`);

      // Mock execution - replace with real contract interaction
      const success = Math.random() < opportunity.confidence;

      if (success) {
        const actualProfit = opportunity.estimatedProfit * (0.8 + Math.random() * 0.4);
        
        this.stats.successfulTrades++;
        this.stats.totalProfit += actualProfit;
        this.stats.chainPerformance[chainKey].executions++;
        this.stats.chainPerformance[chainKey].profit += actualProfit;

        console.log(`✅ SUCCESS: +$${actualProfit.toFixed(3)} on ${deployment.network}`);
        
        // Log to opportunity logger
        await this.logOpportunity(chainKey, {
          type: 'success',
          profit: actualProfit,
          chain: deployment.network,
          timestamp: Date.now()
        });

      } else {
        console.log(`❌ FAILED: MEV execution on ${deployment.network}`);
      }

    } catch (error) {
      console.error(`💥 Execution error on ${deployment.network}:`, error.message);
    }
  }

  startPerformanceReporting() {
    setInterval(() => {
      this.printPerformanceReport();
    }, 30000); // Every 30 seconds
  }

  printPerformanceReport() {
    const runtime = (Date.now() - this.startTime) / 1000 / 60; // minutes
    const scanRate = (this.stats.totalScans / runtime).toFixed(1);

    console.log('\n📊 MULTI-CHAIN PERFORMANCE');
    console.log('==========================');
    console.log(`⏱️ Runtime: ${runtime.toFixed(1)} min`);
    console.log(`🔍 Total scans: ${this.stats.totalScans} (${scanRate}/min)`);
    console.log(`🎯 Opportunities: ${this.stats.opportunitiesFound}`);
    console.log(`⚡ Executions: ${this.stats.successfulTrades}`);
    console.log(`💰 Total profit: $${this.stats.totalProfit.toFixed(3)}`);

    console.log('\n📋 CHAIN BREAKDOWN:');
    for (const [chainKey, performance] of Object.entries(this.stats.chainPerformance)) {
      const deployment = getActiveDeployments()[chainKey];
      const successRate = performance.scans > 0 ? (performance.executions / performance.scans * 100).toFixed(1) : '0';
      
      console.log(`🔗 ${deployment.network}:`);
      console.log(`   Scans: ${performance.scans} | Opportunities: ${performance.opportunities}`);
      console.log(`   Executions: ${performance.executions} | Success Rate: ${successRate}%`);
      console.log(`   Profit: $${performance.profit.toFixed(3)} | Opportunity: ${deployment.opportunity}`);
    }
  }

  async logOpportunity(chainKey, data) {
    // Save to opportunity log
    const fs = require('fs');
    const logEntry = {
      timestamp: new Date().toISOString(),
      chain: chainKey,
      ...data
    };

    try {
      const logPath = 'logs/multi-chain-opportunities.json';
      let logs = [];
      
      if (fs.existsSync(logPath)) {
        logs = JSON.parse(fs.readFileSync(logPath, 'utf8'));
      }
      
      logs.unshift(logEntry);
      logs = logs.slice(0, 1000); // Keep last 1000 entries
      
      fs.writeFileSync(logPath, JSON.stringify(logs, null, 2));
    } catch (error) {
      console.warn('Log write error:', error.message);
    }
  }

  async getReliableRPCWithRetry(chainKey, maxRetries = 3) {
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const rpc = await getReliableRPC(chainKey);
        if (rpc) {
          console.log(`✅ RPC connected for ${chainKey}: ${rpc}`);
          return rpc;
        }
      } catch (error) {
        console.warn(`⚠️ RPC attempt ${attempt}/${maxRetries} failed for ${chainKey}:`, error.message);
        if (attempt < maxRetries) {
          await this.sleep(2000 * attempt); // Exponential backoff
        }
      }
    }
    
    console.error(`❌ All RPC attempts failed for ${chainKey}`);
    return null;
  }

  async reconnectProvider(chainKey) {
    console.log(`🔄 Reconnecting provider for ${chainKey}...`);
    
    try {
      const config = getActiveDeployments()[chainKey];
      if (!config) return false;

      // Get new RPC endpoint
      const rpc = await this.getReliableRPCWithRetry(chainKey);
      if (!rpc) return false;

      // Create new provider
      const provider = new ethers.JsonRpcProvider(rpc, undefined, {
        staticNetwork: true,
        batchMaxCount: 1
      });

      // Test connection
      await provider.getNetwork();

      // Update stored provider
      this.providers.set(chainKey, provider);
      
      // Recreate contract connection
      const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);
      const contractABI = [
        'function owner() view returns (address)',
        'function executeArbitrage(address tokenA, address tokenB, uint256 amountIn, uint256 minAmountOut) external',
        'function getStats() view returns (uint256 totalTrades, uint256 volume, address contractOwner)',
        'event ArbitrageExecuted(address indexed executor, address tokenA, address tokenB, uint256 amountIn, uint256 profit, uint256 timestamp)'
      ];
      const contract = new ethers.Contract(config.contractAddress, contractABI, wallet);
      this.contracts.set(chainKey, contract);

      console.log(`✅ Successfully reconnected ${chainKey}`);
      return true;

    } catch (error) {
      console.error(`❌ Failed to reconnect ${chainKey}:`, error.message);
      return false;
    }
  }

  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  stop() {
    console.log('\n🛑 Stopping Multi-Chain Coordinator...');
    this.isRunning = false;
    this.printPerformanceReport();
  }
}

// Main execution
async function main() {
  const coordinator = new MultiChainCoordinator();
  
  try {
    const initialized = await coordinator.initialize();
    
    if (initialized) {
      await coordinator.start();
    } else {
      console.error('💥 Failed to initialize any chains');
      process.exit(1);
    }
  } catch (error) {
    console.error('💥 Coordinator error:', error);
    process.exit(1);
  }

  // Graceful shutdown
  process.on('SIGINT', () => {
    coordinator.stop();
    process.exit(0);
  });
}

// Run if called directly
if (require.main === module) {
  main();
}

module.exports = { MultiChainCoordinator };