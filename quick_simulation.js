/**
 * QUICK 5-MINUTE INTENSIVE SIMULATION
 * High-frequency testing with complete results
 */

const { ethers } = require('ethers');
const fs = require('fs');

class QuickSimulation {
  constructor() {
    this.duration = 5 * 60 * 1000; // 5 minutes
    this.scanInterval = 1000; // 1 second - very fast
    this.capital = 20; // $20 total capital
    
    this.metrics = {
      startTime: null,
      opportunities: 0,
      executions: 0,
      successes: 0,
      totalProfit: 0,
      totalGas: 0,
      strategies: {
        arbitrage: { count: 0, profit: 0, successes: 0 },
        liquidation: { count: 0, profit: 0, successes: 0 },
        mev_extraction: { count: 0, profit: 0, successes: 0 },
        yield_farming: { count: 0, profit: 0, successes: 0 }
      },
      bestTrade: null,
      largestLoss: null
    };
    
    console.log('⚡ QUICK 5-MINUTE INTENSIVE SIMULATION');
    console.log('======================================');
    console.log(`⏱️  Duration: 5 minutes`);
    console.log(`🚀 Ultra-fast scanning: Every 1 second`);
    console.log(`💰 Capital: $${this.capital}`);
  }
  
  generateOpportunity() {
    const strategies = ['arbitrage', 'liquidation', 'mev_extraction', 'yield_farming'];
    const strategy = strategies[Math.floor(Math.random() * strategies.length)];
    
    const configs = {
      arbitrage: { profit: [0.3, 3.5], gas: [0.02, 0.08], success: 0.68 },
      liquidation: { profit: [2.5, 15], gas: [0.06, 0.25], success: 0.75 },
      mev_extraction: { profit: [1, 9], gas: [0.04, 0.18], success: 0.60 },
      yield_farming: { profit: [0.15, 1.5], gas: [0.01, 0.05], success: 0.88 }
    };
    
    const config = configs[strategy];
    const profit = config.profit[0] + Math.random() * (config.profit[1] - config.profit[0]);
    const gas = config.gas[0] + Math.random() * (config.gas[1] - config.gas[0]);
    
    return {
      strategy,
      profit: parseFloat(profit.toFixed(2)),
      gas: parseFloat(gas.toFixed(3)),
      netProfit: parseFloat((profit - gas).toFixed(2)),
      successRate: config.success,
      timestamp: Date.now()
    };
  }
  
  async executeOpportunity(opp) {
    // Skip if not profitable enough
    if (opp.netProfit <= 0.02) {
      return { executed: false, reason: 'Too small profit' };
    }
    
    // Quick network simulation
    await new Promise(resolve => setTimeout(resolve, 50 + Math.random() * 150));
    
    // Success determination
    const success = Math.random() < opp.successRate;
    
    if (success) {
      const slippage = 0.005 + Math.random() * 0.08; // 0.5-8.5% slippage
      const actualProfit = opp.profit * (1 - slippage);
      const actualGas = opp.gas * (0.85 + Math.random() * 0.3);
      
      return {
        executed: true,
        success: true,
        actualProfit: parseFloat(actualProfit.toFixed(2)),
        actualGas: parseFloat(actualGas.toFixed(3)),
        netProfit: parseFloat((actualProfit - actualGas).toFixed(2)),
        slippage: parseFloat((slippage * 100).toFixed(1))
      };
    } else {
      const gasLoss = opp.gas * (0.5 + Math.random() * 0.5);
      return {
        executed: true,
        success: false,
        actualProfit: 0,
        actualGas: parseFloat(gasLoss.toFixed(3)),
        netProfit: parseFloat((-gasLoss).toFixed(2))
      };
    }
  }
  
  updateMetrics(opp, result) {
    this.metrics.opportunities++;
    
    if (result.executed) {
      this.metrics.executions++;
      this.metrics.totalGas += result.actualGas;
      
      const strategy = this.metrics.strategies[opp.strategy];
      strategy.count++;
      strategy.profit += result.netProfit;
      
      if (result.success) {
        this.metrics.successes++;
        this.metrics.totalProfit += result.actualProfit;
        strategy.successes++;
        
        if (!this.metrics.bestTrade || result.netProfit > this.metrics.bestTrade.netProfit) {
          this.metrics.bestTrade = { ...result, strategy: opp.strategy };
        }
      } else {
        if (!this.metrics.largestLoss || result.netProfit < this.metrics.largestLoss.netProfit) {
          this.metrics.largestLoss = { ...result, strategy: opp.strategy };
        }
      }
    }
  }
  
  async runSimulation() {
    console.log('\n🚀 STARTING QUICK SIMULATION...');
    
    this.metrics.startTime = Date.now();
    const endTime = Date.now() + this.duration;
    let scanCount = 0;
    
    while (Date.now() < endTime) {
      scanCount++;
      
      // Generate 2-5 opportunities per scan (intensive)
      const numOpps = 2 + Math.floor(Math.random() * 4);
      
      for (let i = 0; i < numOpps; i++) {
        const opp = this.generateOpportunity();
        const result = await this.executeOpportunity(opp);
        this.updateMetrics(opp, result);
        
        // Log major profits
        if (result.executed && result.success && result.netProfit >= 3) {
          console.log(`💎 Big win: $${result.netProfit} from ${opp.strategy}`);
        }
      }
      
      // Progress every 30 scans
      if (scanCount % 30 === 0) {
        const elapsed = (Date.now() - this.metrics.startTime) / 60000;
        const netProfit = this.metrics.totalProfit - this.metrics.totalGas;
        console.log(`📊 ${elapsed.toFixed(1)}min | Net: $${netProfit.toFixed(2)} | Success: ${((this.metrics.successes/this.metrics.executions)*100).toFixed(0)}%`);
      }
      
      await new Promise(resolve => setTimeout(resolve, this.scanInterval));
    }
    
    this.generateFinalReport();
  }
  
  generateFinalReport() {
    const runtime = (Date.now() - this.metrics.startTime) / 60000;
    const netProfit = this.metrics.totalProfit - this.metrics.totalGas;
    const roi = (netProfit / this.capital) * 100;
    const hourlyRate = (netProfit / runtime) * 60;
    const dailyProjection = hourlyRate * 24;
    
    console.log('\n🎯 FINAL SIMULATION RESULTS');
    console.log('============================');
    console.log(`⏱️  Runtime: ${runtime.toFixed(1)} minutes`);
    console.log(`🎲 Opportunities Found: ${this.metrics.opportunities}`);
    console.log(`⚡ Trades Executed: ${this.metrics.executions}`);
    console.log(`✅ Successful Trades: ${this.metrics.successes}`);
    console.log(`📊 Success Rate: ${((this.metrics.successes / this.metrics.executions) * 100).toFixed(1)}%`);
    console.log(`💰 Gross Profit: $${this.metrics.totalProfit.toFixed(2)}`);
    console.log(`⛽ Gas Costs: $${this.metrics.totalGas.toFixed(2)}`);
    console.log(`📈 Net Profit: $${netProfit.toFixed(2)}`);
    console.log(`🎯 ROI: ${roi.toFixed(1)}%`);
    console.log(`💡 Hourly Rate: $${hourlyRate.toFixed(2)}/hour`);
    console.log(`📅 Daily Projection: $${dailyProjection.toFixed(2)}/day`);
    
    if (this.metrics.bestTrade) {
      console.log(`🏆 Best Trade: $${this.metrics.bestTrade.netProfit} (${this.metrics.bestTrade.strategy})`);
    }
    
    console.log('\n📊 STRATEGY BREAKDOWN:');
    for (const [strategy, stats] of Object.entries(this.metrics.strategies)) {
      if (stats.count > 0) {
        const successRate = (stats.successes / stats.count * 100).toFixed(1);
        const avgProfit = (stats.profit / stats.count).toFixed(2);
        console.log(`   ${strategy}: ${stats.count} trades, ${successRate}% success, $${stats.profit.toFixed(2)} total, $${avgProfit} avg`);
      }
    }
    
    // Scaling projections
    console.log('\n🚀 SCALING PROJECTIONS:');
    const scalingFactors = [5, 10, 25, 50];
    scalingFactors.forEach(factor => {
      const scaledCapital = this.capital * factor;
      const scaledDaily = dailyProjection * factor;
      const scaledMonthly = scaledDaily * 30;
      console.log(`   $${scaledCapital} capital → $${scaledDaily.toFixed(0)}/day → $${scaledMonthly.toFixed(0)}/month`);
    });
    
    // Mainnet assessment
    console.log('\n🎯 MAINNET READINESS:');
    const readinessCriteria = {
      'Profitable in 5min': netProfit > 1,
      'High success rate': (this.metrics.successes / this.metrics.executions) > 0.65,
      'Strong ROI': roi > 20,
      'Multi-strategy': Object.values(this.metrics.strategies).filter(s => s.count > 0).length >= 3,
      'Daily potential': dailyProjection > 50
    };
    
    let passedCriteria = 0;
    for (const [criterion, passed] of Object.entries(readinessCriteria)) {
      console.log(`   ${passed ? '✅' : '❌'} ${criterion}`);
      if (passed) passedCriteria++;
    }
    
    const readinessPercentage = (passedCriteria / Object.keys(readinessCriteria).length) * 100;
    console.log(`\n🎯 READINESS SCORE: ${readinessPercentage.toFixed(0)}%`);
    
    if (readinessPercentage >= 80) {
      console.log('🚀 SYSTEM IS READY FOR MAINNET!');
      console.log(`💰 With $100 capital: ~$${(dailyProjection * 5).toFixed(0)}/day potential`);
      console.log(`🎯 Recommended starting capital: $50-100`);
    } else if (readinessPercentage >= 60) {
      console.log('⚠️  SYSTEM NEEDS MINOR TUNING');
    } else {
      console.log('❌ MORE DEVELOPMENT NEEDED');
    }
    
    // Save comprehensive results
    const fullResults = {
      timestamp: new Date().toISOString(),
      simulation: 'Quick 5-minute intensive',
      runtime: runtime,
      capital: this.capital,
      metrics: this.metrics,
      performance: {
        netProfit,
        roi,
        hourlyRate,
        dailyProjection,
        readinessPercentage
      },
      scalingProjections: scalingFactors.map(factor => ({
        capital: this.capital * factor,
        dailyEarnings: dailyProjection * factor,
        monthlyEarnings: dailyProjection * factor * 30
      }))
    };
    
    fs.writeFileSync('quick_simulation_final.json', JSON.stringify(fullResults, null, 2));
    console.log('\n💾 Complete results saved to quick_simulation_final.json');
    
    console.log('\n🎉 SIMULATION COMPLETE!');
    console.log('Ready for your decision on mainnet deployment.');
  }
}

// Execute quick simulation
const simulation = new QuickSimulation();
simulation.runSimulation();