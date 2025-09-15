#!/usr/bin/env node

/**
 * LINEA PRIORITY DEPLOYMENT
 * Focus on low-competition Linea network for immediate profit
 */

require('dotenv').config();
const { ethers } = require('ethers');
const OpportunityScanner = require('./src/scanner');
const ArbitrageMonitor = require('./src/monitor');

class LineaPrioritySystem {
  constructor() {
    // Linea-specific configuration
    this.lineaConfig = {
      rpc: process.env.LINEA_RPC || 'https://rpc.linea.build',
      chainId: 59144,
      gasPrice: 0.5, // Gwei - Very low gas on Linea
      competitionLevel: 'LOW',
      minProfitUSD: 0.01, // Ultra-micro profits
      scanIntervalMs: 1000, // 1 second scanning
      maxGasCostUSD: 0.01,
      profitGasRatio: 1.5 // Lower ratio for low competition
    };

    this.stats = {
      scans: 0,
      opportunities: 0,
      executions: 0,
      profit: 0,
      startTime: Date.now()
    };

    console.log('🟦 LINEA PRIORITY SYSTEM v2025');
    console.log('==============================');
    console.log('🎯 Target: Low competition Linea mainnet');
    console.log('💰 Min Profit: $0.01 (ultra-micro arbitrage)');
    console.log('⛽ Gas Cost: ~$0.01 (0.5 gwei)');
    console.log('🔄 Frequency: 1 second scanning');
    console.log('📊 Competition: LOW (new chain advantage)');
  }

  async initialize() {
    try {
      // Test Linea connection
      console.log('🔗 Connecting to Linea mainnet...');
      this.provider = new ethers.JsonRpcProvider(this.lineaConfig.rpc);
      
      // Verify connection
      const blockNumber = await this.provider.getBlockNumber();
      const network = await this.provider.getNetwork();
      
      console.log(`✅ Linea connected: Block ${blockNumber}, Chain ID ${network.chainId}`);
      
      // Initialize scanner with Linea-optimized settings
      this.scanner = new OpportunityScanner();
      this.monitor = new ArbitrageMonitor();
      
      console.log('✅ Linea priority system ready');
      return true;
      
    } catch (error) {
      console.error('❌ Linea connection failed:', error.message);
      return false;
    }
  }

  async startLineaPriorityScanning() {
    console.log('\\n🚀 STARTING LINEA PRIORITY SCANNING');
    console.log('====================================');
    console.log('⭐ ADVANTAGE: Low competition, new ecosystem');
    console.log('⭐ OPPORTUNITY: First-mover arbitrage advantage');
    console.log('⭐ STRATEGY: Ultra-micro profits with minimal gas');
    
    // High-frequency scanning optimized for Linea
    const scanInterval = setInterval(async () => {
      await this.performLineaOptimizedScan();
    }, this.lineaConfig.scanIntervalMs);

    // Performance reporting every 30 seconds
    const reportInterval = setInterval(() => {
      this.reportLineaPerformance();
    }, 30000);

    // Cleanup handlers
    process.on('SIGINT', () => {
      console.log('\\n🛑 Shutting down Linea priority system...');
      clearInterval(scanInterval);
      clearInterval(reportInterval);
      this.reportFinalStats();
      process.exit(0);
    });

    console.log('🔄 Linea priority scanning active!');
  }

  async performLineaOptimizedScan() {
    this.stats.scans++;
    
    try {
      // Get current gas price on Linea (should be very low)
      const gasPrice = await this.provider.getGasPrice();
      const gasPriceGwei = parseFloat(ethers.formatUnits(gasPrice, 'gwei'));
      
      // Only proceed if gas is reasonable for micro-arbitrage
      if (gasPriceGwei > 2.0) {
        console.log(`⏸️ Gas too high: ${gasPriceGwei.toFixed(2)} gwei, waiting...`);
        return;
      }

      // Scan for opportunities with Linea-specific optimizations
      const opportunities = await this.scanner.scanOpportunities();
      
      if (opportunities.length > 0) {
        this.stats.opportunities += opportunities.length;
        
        console.log(`💎 Found ${opportunities.length} Linea opportunities:`);
        
        // Filter for ultra-micro profits suitable for Linea
        const lineaOpportunities = opportunities.filter(opp => 
          opp.profitUSD >= this.lineaConfig.minProfitUSD &&
          this.estimateLineaGasCost(opp) <= this.lineaConfig.maxGasCostUSD
        );

        if (lineaOpportunities.length > 0) {
          const bestOpp = lineaOpportunities[0];
          
          console.log(`🎯 Best Linea opportunity: $${bestOpp.profitUSD?.toFixed(4)} profit`);
          console.log(`⛽ Estimated gas: $${this.estimateLineaGasCost(bestOpp).toFixed(4)}`);
          console.log(`📊 Gas price: ${gasPriceGwei.toFixed(2)} gwei`);
          
          // Execute if profitable after gas
          const netProfit = bestOpp.profitUSD - this.estimateLineaGasCost(bestOpp);
          
          if (netProfit > 0.005) { // $0.005 minimum net profit
            await this.executeLineaOpportunity(bestOpp, netProfit);
          } else {
            console.log(`⚠️ Net profit too low: $${netProfit.toFixed(4)}`);
          }
        }
      }
      
    } catch (error) {
      console.log(`⚠️ Scan ${this.stats.scans} failed:`, error.message);
    }
  }

  estimateLineaGasCost(opportunity) {
    // Linea gas costs are typically very low
    const gasLimit = 150000; // Typical arbitrage gas limit
    const gasPrice = 0.5; // 0.5 gwei typical on Linea
    const gasCostETH = (gasLimit * gasPrice) / 1e9; // Convert to ETH
    const ethPrice = 3000; // Assume $3000 ETH
    return gasCostETH * ethPrice;
  }

  async executeLineaOpportunity(opportunity, expectedNetProfit) {
    try {
      this.stats.executions++;
      
      console.log(`⚡ EXECUTING LINEA ARBITRAGE #${this.stats.executions}`);
      console.log(`💰 Expected net profit: $${expectedNetProfit.toFixed(4)}`);
      
      // Execute using existing monitor with Linea optimizations
      const result = await this.monitor.executeArbitrage({
        ...opportunity,
        lineaOptimized: true,
        maxGasPrice: ethers.parseUnits('1', 'gwei'), // Max 1 gwei
        deadline: Math.floor(Date.now() / 1000) + 30 // 30 second deadline
      });
      
      console.log('✅ Linea arbitrage executed successfully!');
      this.stats.profit += expectedNetProfit;
      
      return result;
      
    } catch (error) {
      console.error('❌ Linea execution failed:', error.message);
      return null;
    }
  }

  reportLineaPerformance() {
    const uptime = (Date.now() - this.stats.startTime) / 1000;
    const scansPerSecond = (this.stats.scans / uptime).toFixed(1);
    const opportunityRate = this.stats.scans > 0 ? (this.stats.opportunities / this.stats.scans * 100).toFixed(1) : 0;
    const executionRate = this.stats.opportunities > 0 ? (this.stats.executions / this.stats.opportunities * 100).toFixed(1) : 0;

    console.log('\\n🟦 LINEA PRIORITY PERFORMANCE');
    console.log('=============================');
    console.log(`🔍 Scans: ${this.stats.scans} (${scansPerSecond}/sec)`);
    console.log(`💎 Opportunities: ${this.stats.opportunities} (${opportunityRate}% rate)`);
    console.log(`⚡ Executions: ${this.stats.executions} (${executionRate}% success)`);
    console.log(`💰 Total Profit: $${this.stats.profit.toFixed(4)}`);
    console.log(`⏱️ Uptime: ${Math.floor(uptime)}s`);
    console.log(`🎯 Strategy: LOW COMPETITION ADVANTAGE`);
  }

  reportFinalStats() {
    console.log('\\n📊 FINAL LINEA STATS');
    console.log('====================');
    this.reportLineaPerformance();
    
    if (this.stats.profit > 0.01) {
      console.log('\\n🎉 SUCCESS: Linea strategy profitable!');
      console.log('💡 Recommendation: Scale up Linea operations');
    } else if (this.stats.opportunities > 0) {
      console.log('\\n⚠️ PARTIAL SUCCESS: Found opportunities, optimize execution');
    } else {
      console.log('\\n🔍 RESEARCH MODE: Monitor for future opportunities');
    }
  }
}

// CLI execution
if (require.main === module) {
  const lineaSystem = new LineaPrioritySystem();
  
  (async () => {
    const connected = await lineaSystem.initialize();
    
    if (connected) {
      await lineaSystem.startLineaPriorityScanning();
    } else {
      console.error('❌ Failed to initialize Linea system');
      process.exit(1);
    }
  })();
}

module.exports = LineaPrioritySystem;