#!/usr/bin/env node

const ArbitrageMonitor = require('./monitor');
const OpportunityScanner = require('./scanner');

const commands = {
  monitor: 'Start continuous monitoring and execution',
  scan: 'Run a single scan for opportunities',
  balance: 'Check wallet balances',
  stats: 'Show contract statistics',
  help: 'Show this help message'
};

async function main() {
  const command = process.argv[2] || 'help';
  
  console.log('🔥 Flashloan Arbitrage System');
  console.log('================================');
  
  switch (command) {
    case 'monitor':
      const monitor = new ArbitrageMonitor();
      await monitor.getWalletBalance();
      monitor.startMonitoring();
      break;
      
    case 'scan':
      const scanner = new OpportunityScanner();
      console.log('🔍 Scanning for opportunities...\n');
      
      await scanner.scanOpportunities();
      const opportunities = scanner.getBestOpportunities();
      
      if (opportunities.length === 0) {
        console.log('😔 No profitable opportunities found.');
        console.log('💡 Try again later or adjust MIN_PROFIT_USD in .env');
      } else {
        console.log(`💎 Found ${opportunities.length} opportunities:\n`);
        opportunities.forEach((opp, index) => {
          console.log(`${index + 1}. ${opp.pair}`);
          console.log(`   Profit: $${opp.profitUSD.toFixed(2)} (${opp.profitPercent.toFixed(2)}%)`);
          console.log(`   Amount: $${opp.flashloanAmount} flashloan`);
          console.log(`   Route: ${opp.buyDex} → ${opp.sellDex}`);
          console.log(`   Gas: ~$${opp.gasEstimateUSD.toFixed(2)}`);
          console.log('');
        });
        
        console.log('🚀 To execute automatically, run: npm start monitor');
      }
      break;
      
    case 'balance':
      const balanceMonitor = new ArbitrageMonitor();
      await balanceMonitor.getWalletBalance();
      break;
      
    case 'stats':
      const statsMonitor = new ArbitrageMonitor();
      await statsMonitor.logContractStats();
      break;
      
    case 'help':
    default:
      console.log('Available commands:\n');
      Object.entries(commands).forEach(([cmd, desc]) => {
        console.log(`  npm start ${cmd.padEnd(8)} - ${desc}`);
      });
      console.log('\nExamples:');
      console.log('  npm start scan     # Find opportunities');
      console.log('  npm start monitor  # Start automated trading');
      console.log('  npm start balance  # Check wallet');
      console.log('\n💡 Make sure to:');
      console.log('  1. Copy .env.example to .env and configure');
      console.log('  2. Deploy contract: npm run deploy:polygon');
      console.log('  3. Fund wallet with MATIC for gas');
      break;
  }
}

if (require.main === module) {
  main().catch(console.error);
}

module.exports = { ArbitrageMonitor, OpportunityScanner };