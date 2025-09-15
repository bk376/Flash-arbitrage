/**
 * Avalanche Network Configuration
 * Multi-chain arbitrage expansion configuration
 */

require('dotenv').config();

module.exports = {
  // Avalanche Network Configuration
  AVALANCHE_RPC: process.env.AVALANCHE_RPC || 'https://api.avax.network/ext/bc/C/rpc',
  AVALANCHE_RPC_BACKUP: 'https://rpc.ankr.com/avalanche',
  CHAIN_ID: 43114,
  NATIVE_TOKEN: 'AVAX',

  // Smart Contract Addresses on Avalanche C-Chain
  CONTRACTS: {
    // DEX Routers
    TRADER_JOE_ROUTER: '0x60aE616a2155Ee3d9A68541Ba4544862310933d4',
    PANGOLIN_ROUTER: '0xE54Ca86531e17Ef3616d22Ca28b0D458b6C89106', 
    WOOFI_ROUTER: '0x51AF494f1B4d3f77835951840196989DC197C9d6',
    GMX_ROUTER: '0xaBBc5F99639c9B6bCb58544ddf04EFA6802F4064',
    KYBER_ROUTER: '0x8Efa5A9AD6D594Cf76830267077B78cE0Bc5A5F8',
    
    // Aggregators
    PARASWAP_ROUTER: '0xDEF171Fe48CF0115B1d80b88dc8eAB59176FEe57',
    ODOS_ROUTER: '0x88de50B233052e4Fb783d4F6db78Cc34fEa3e9FC',
    
    // Aave V3 (for flashloans)
    AAVE_POOL_PROVIDER: '0xa97684ead0e402dC232d5A977953DF7ECBaB3CDb',
    AAVE_POOL: '0x794a61358D6845594F94dc1DB02A252b5b4814aD'
  },

  // Token Addresses on Avalanche
  TOKENS: {
    WAVAX: '0xB31f66AA3C1e785363F0875A1B74E27b85FD66c7',
    USDC: '0xB97EF9Ef8734C71904D8002F8b6Bc66Dd9c48a6E', // USDC.e
    'USDC.e': '0xA7D7079b0FEaD91F3e65f86E8915Cb59c1a4C664', // Native USDC
    USDT: '0x9702230A8Ea53601f5cD2dc00fDBc13d4dF4A8c7', // USDT.e
    'WETH.e': '0x49D5c2BdFfac6CE2BFdB6640F4F80f226bc10bAB', // Bridged ETH
    'WBTC.e': '0x50b7545627a5162F82A992c33b87aDc75187B218', // Bridged BTC
    JOE: '0x6e84a6216eA6dACC71eE8E6b0275edC68c3E3A30', // TraderJoe token
    PNG: '0x60781C2586D68229fde47564546784ab3fACA982', // Pangolin token
    QI: '0x8729438EB15e2C8B576fCc6AeCdA6A148776C0F5', // Benqi token
    XAVA: '0xd1c3f94DE7e5B45fa4eDBBA472491a9f4B166FC4', // Avalaunch token
    TIME: '0xb54f16fB19478766A268F172C9480f8da1a7c9C3', // Wonderland TIME
    MIM: '0x130966628846BFd36ff31a822705796e8cb8C18D'  // Magic Internet Money
  },

  // DEX Configuration - Avalanche Specific
  DEXES: [
    // Tier 1: Highest Liquidity DEXes
    {
      name: 'TraderJoe',
      router: '0x60aE616a2155Ee3d9A68541Ba4544862310933d4',
      factory: '0x9Ad6C38BE94206cA50bb0d90783181662f0Cfa10',
      fee: 0.003, // 0.3%
      type: 'UniswapV2',
      tvl: 4000000000, // $4B TVL
      priority: 1
    },
    {
      name: 'Pangolin',
      router: '0xE54Ca86531e17Ef3616d22Ca28b0D458b6C89106',
      factory: '0xefa94DE7a203D6Aa119479d4ae179ef5a88E1297',
      fee: 0.003, // 0.3%
      type: 'UniswapV2',
      tvl: 150000000, // $150M TVL
      priority: 2
    },
    {
      name: 'WOOFi',
      router: '0x51AF494f1B4d3f77835951840196989DC197C9d6',
      factory: '0x0000000000000000000000000000000000000000', // sPMM based
      fee: 0.0025, // Variable, ~0.25%
      type: 'sPMM',
      tvl: 75000000, // $75M TVL
      priority: 3
    },
    {
      name: 'GMX',
      router: '0xaBBc5F99639c9B6bCb58544ddf04EFA6802F4064',
      factory: '0x0000000000000000000000000000000000000000',
      fee: 0.003, // 0.3% for swaps
      type: 'GLP',
      tvl: 200000000, // $200M TVL
      priority: 4
    },
    {
      name: 'KyberSwap',
      router: '0x8Efa5A9AD6D594Cf76830267077B78cE0Bc5A5F8',
      factory: '0x5F1dddbf348aC2fbe22a163e30F99F9ECE3DD50a',
      fee: 0.008, // Dynamic, ~0.8%
      type: 'UniswapV3',
      tvl: 50000000, // $50M TVL
      priority: 5
    }
  ],

  // Trading Parameters - Avalanche Optimized
  TRADING: {
    MIN_PROFIT_USD: parseFloat(process.env.AVAX_MIN_PROFIT_USD) || 0.01, // Higher threshold due to better opportunities
    MAX_GAS_PRICE_GWEI: parseInt(process.env.AVAX_MAX_GAS_PRICE_GWEI) || 25, // AVAX gas in nAVAX (25 gwei = 25 nAVAX)
    FLASHLOAN_AMOUNTS: [10, 25, 50, 100, 250, 500], // AVAX amounts
    SLIPPAGE_TOLERANCE: 0.005, // 0.5% - tighter due to better liquidity
    DEADLINE_SECONDS: 15, // Faster finality
    MAX_GAS_COST_USD: 0.05, // Higher gas budget due to better margins
    PROFIT_TO_GAS_RATIO: 3.0, // Profit must be 3x gas cost
    NATIVE_WRAP_THRESHOLD: 1.0, // Auto-wrap AVAX to WAVAX above 1 AVAX
    CROSS_CHAIN_MIN_PROFIT: 0.25 // Higher threshold for cross-chain arb
  },

  // Scanning Configuration - Avalanche Specific
  SCANNING: {
    SCAN_INTERVAL_MS: 75, // Slightly slower due to subnet coordination
    TOKENS_TO_SCAN: [
      'WAVAX', 'USDC', 'USDT', 'WETH.e', 'WBTC.e', 'JOE', 'PNG', 'QI'
    ],
    BASE_TOKENS: ['WAVAX', 'USDC'], // Most liquid pairs
    TRIANGULAR_ARBITRAGE: true,
    PARALLEL_SCANNING: true,
    MAX_CONCURRENT_SCANS: 5, // Conservative for stability
    SUBNET_MONITORING: false, // Phase 2 feature
    CROSS_CHAIN_SCANNING: false // Phase 2 feature
  },

  // Subnet Configuration (Future)
  SUBNETS: {
    DFK_CHAIN: {
      name: 'DeFi Kingdoms',
      rpc: 'https://avax-dfk.gateway.pokt.network/v1/lb/6244818c00b9f0003ad1b619/ext/bc/q2aTwKuyzgs8pynF7UXBZCU7DejbZbZ6EUyHr3JQzYgwNPUPi/rpc',
      chainId: 53935,
      enabled: false // Phase 3
    },
    SWIMMER_NETWORK: {
      name: 'Crabada Network',
      rpc: 'https://subnets.avax.network/swimmer/mainnet/rpc',
      chainId: 73772,
      enabled: false // Phase 3
    },
    DEXALOT: {
      name: 'Dexalot Subnet',
      rpc: 'https://subnets.avax.network/dexalot/mainnet/rpc',
      chainId: 432204,
      enabled: false // Phase 3
    }
  },

  // Network Specific Settings
  NETWORK: {
    BLOCK_TIME: 2, // 2 second block time
    FINALITY_BLOCKS: 1, // Near-instant finality
    MAX_REORG_DEPTH: 2,
    RPC_TIMEOUT: 5000, // 5 second timeout
    RETRY_ATTEMPTS: 3,
    HEALTH_CHECK_INTERVAL: 30000 // 30 seconds
  },

  // Bridge Configurations (Cross-chain arbitrage)
  BRIDGES: {
    AVALANCHE_BRIDGE: {
      ethereum: '0x8EB8a3b98659Cce290402893d0123abb75E3ab28',
      avalanche: '0x0000000000000000000000000000000000000000',
      enabled: false // Phase 2
    },
    MULTICHAIN: {
      router: '0x1CcCA1cE62c62F7Be95d4A67722a8fDbed6EEcb4',
      enabled: false // Phase 2
    }
  },

  // Monitoring and Alerts
  MONITORING: {
    SUBNET_HEALTH_CHECK: true,
    CROSS_CHAIN_MONITORING: false, // Phase 2
    TELEGRAM_AVALANCHE_ALERTS: process.env.TELEGRAM_AVALANCHE_ALERTS === 'true',
    PROFIT_THRESHOLD_ALERT: 25.0, // Alert on $25+ profits
    ERROR_THRESHOLD_ALERT: 5 // Alert after 5 consecutive errors
  }
};