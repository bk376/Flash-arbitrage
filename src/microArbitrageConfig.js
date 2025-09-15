/**
 * Ultra-Efficient Micro-Arbitrage Configuration
 * Optimized for speed and minimal capital requirements
 */

module.exports = {
  // Ultra-fast scanning - focus only on viable opportunities
  MICRO_SCANNING: {
    SCAN_INTERVAL_MS: 50, // 50ms - 2x faster
    MAX_TRIANGULAR_PATHS: 20, // Reduce from 720 to 20 most promising
    SKIP_CROSS_CHAIN: true, // We can't afford bridge fees
    SKIP_DEEP_POOL_ANALYSIS: true, // Focus on micro opportunities
    PRIORITY_PAIRS: ['USDC/USDT', 'USDC/DAI', 'WETH/USDC'], // Only scan profitable pairs
  },

  // Micro-capital optimizations
  MICRO_TRADING: {
    MIN_PROFIT_USD: 0.005, // $0.005 minimum - ultra-micro
    TRADE_SIZES: [2, 3, 5, 8, 10, 15], // Even smaller trades
    MAX_GAS_GWEI: 30, // Never pay more than 30 gwei
    TARGET_NET_PROFIT: 0.50, // $0.50 minimum after gas
  },

  // Speed optimizations
  PERFORMANCE: {
    GAS_UPDATE_INTERVAL_MS: 5000, // Update gas every 5 seconds instead of constantly
    BATCH_RPC_CALLS: true, // Batch multiple RPC calls
    CACHE_TOKEN_DATA: true, // Cache token info to avoid repeated calls
    SKIP_SLIPPAGE_MONITORING: true, // Skip for micro trades
    USE_LOCAL_PRICE_CACHE: true, // Cache prices for 1-2 seconds
  },

  // Balanced coverage - optimal speed vs opportunity detection
  MICRO_TARGETS: {
    FOCUS_DEXES: ['QuickSwap', 'SushiSwap', 'Uniswap V3', 'Curve', 'Balancer'], // Top 5 liquid DEXes
    FOCUS_TOKENS: ['USDC', 'USDT', 'DAI', 'WETH'], // Only stable/liquid tokens
    IGNORE_LOW_LIQUIDITY: true, // Skip pools with <$10K liquidity
    MAXIMUM_SLIPPAGE: 0.02, // 2% max slippage for micro trades
  }
};