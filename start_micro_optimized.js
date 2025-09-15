/**
 * MICRO-CAPITAL OPTIMIZED STARTUP SCRIPT
 * Designed for $12 capital - Maximum efficiency mode
 */

const ArbitrageMonitor = require('./src/monitor');
const UltraMicroScanner = require('./src/ultraMicroScanner');
const config = require('./src/config');

async function startMicroOptimizedSystem() {
  console.log('🚀 MICRO-CAPITAL ARBITRAGE SYSTEM v2025');
  console.log('=======================================');
  console.log(`💰 Capital: $12 MATIC (19.6 MATIC available)`);
  console.log(`🎯 Target: $${config.TRADING.MIN_PROFIT_USD}+ profits`);
  console.log(`⛽ Max Gas: $${config.TRADING.MAX_GAS_COST_USD} per trade`);
  console.log(`🔥 Efficiency: ${config.TRADING.PROFIT_TO_GAS_RATIO}x minimum`);
  console.log(`⚡ Speed: ${config.SCANNING.SCAN_INTERVAL_MS}ms scanning`);
  console.log('');

  try {
    // Initialize ultra-micro scanner
    console.log('🔧 Initializing ultra-micro scanner...');
    const microScanner = new UltraMicroScanner();
    await microScanner.initialize();
    
    // Initialize optimized monitor
    console.log('🔧 Initializing capital-aware monitor...');
    const monitor = new ArbitrageMonitor();
    
    // Replace scanner with our optimized version
    monitor.scanner = microScanner;
    
    // Start monitoring with micro-optimizations
    console.log('🚀 Starting micro-optimized monitoring...');
    monitor.startMonitoring();
    
    // Log system status every 60 seconds
    setInterval(() => {
      console.log(`\n📊 SYSTEM STATUS - ${new Date().toLocaleTimeString()}`);
      console.log(`   Scans: ${microScanner.stats.totalScans}`);
      console.log(`   Opportunities: ${microScanner.stats.microOpportunities}`);
      console.log(`   Success Rate: ${microScanner.stats.microOpportunities > 0 ? 
        ((microScanner.stats.successfulTrades / microScanner.stats.microOpportunities) * 100).toFixed(1) + '%' : 
        'N/A'}`);
      console.log(`   Avg Scan Time: ${microScanner.stats.averageScanTime.toFixed(0)}ms`);
      
      if (microScanner.stats.totalProfitUSD > 0) {
        console.log(`   💰 Total Profit: $${microScanner.stats.totalProfitUSD.toFixed(3)}`);
      }
    }, 60000);
    
    // Graceful shutdown handling
    process.on('SIGINT', () => {
      console.log('\n🛑 Shutting down micro-optimized system...');
      microScanner.stop();
      console.log('✅ System stopped. Final stats:');
      console.log(`   Total Scans: ${microScanner.stats.totalScans}`);
      console.log(`   Opportunities Found: ${microScanner.stats.microOpportunities}`);
      console.log(`   Successful Trades: ${microScanner.stats.successfulTrades}`);
      console.log(`   Total Profit: $${microScanner.stats.totalProfitUSD.toFixed(3)}`);
      process.exit(0);
    });
    
    console.log('✅ Micro-optimized system running');
    console.log('   Press Ctrl+C to stop');
    
  } catch (error) {
    console.error('❌ Failed to start micro-optimized system:', error.message);
    process.exit(1);
  }
}

// Immediate capital assessment
async function assessCapital() {
  console.log('💰 CAPITAL ASSESSMENT');
  console.log('====================');
  
  try {
    const { ethers } = require('ethers');
    const provider = new ethers.JsonRpcProvider(config.POLYGON_RPC);
    const wallet = new ethers.Wallet(config.PRIVATE_KEY, provider);
    
    const maticBalance = await provider.getBalance(wallet.address);
    const maticAmount = parseFloat(ethers.formatEther(maticBalance));
    const maticValueUSD = maticAmount * 0.6; // $0.60 per MATIC
    
    console.log(`📍 Wallet: ${wallet.address}`);
    console.log(`💎 MATIC Balance: ${maticAmount.toFixed(4)} ($${maticValueUSD.toFixed(2)})`);
    
    // Capital efficiency calculations
    const maxGasCostUSD = config.TRADING.MAX_GAS_COST_USD;
    const maxTradesWithCurrentGas = Math.floor(maticValueUSD / maxGasCostUSD);
    const minProfitPerTrade = config.TRADING.MIN_PROFIT_USD;
    
    console.log(`⛽ Max Gas Cost: $${maxGasCostUSD} per trade`);
    console.log(`🔢 Max Trades Possible: ${maxTradesWithCurrentGas}`);
    console.log(`💰 Min Profit Target: $${minProfitPerTrade} per trade`);
    console.log(`🎯 Daily Target: 5-10 trades ($${(minProfitPerTrade * 7.5).toFixed(2)} profit)`);
    
    if (maticAmount < 5) {
      console.log('⚠️ WARNING: Low MATIC balance. Consider adding more for gas.');
    } else if (maticAmount > 15) {
      console.log('✅ EXCELLENT: Sufficient MATIC for extended operations.');
    } else {
      console.log('✅ GOOD: Adequate MATIC for micro-arbitrage operations.');
    }
    
    console.log('');
    
  } catch (error) {
    console.error('❌ Capital assessment failed:', error.message);
  }
}

// Main execution
(async () => {
  await assessCapital();
  await startMicroOptimizedSystem();
})();