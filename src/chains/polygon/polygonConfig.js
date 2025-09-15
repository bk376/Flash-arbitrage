/**
 * Polygon Network Configuration
 * Optimized for ultra-micro arbitrage trading
 */

require('dotenv').config();

module.exports = {
  // Network configuration
  POLYGON_RPC: process.env.POLYGON_RPC || 'https://polygon-rpc.com',
  PRIVATE_KEY: process.env.PRIVATE_KEY,
  
  // Contract addresses on Polygon
  CONTRACTS: {
    AAVE_POOL_PROVIDER: '0xa97684ead0e402dC232d5A977953DF7ECBaB3CDb', // Aave V3
    QUICKSWAP_ROUTER: '0xa5E0829CaCEd8fFDD4De3c43696c57F7D7A678ff',
    SUSHISWAP_ROUTER: '0x1b02dA8Cb0d097eB8D57A175b88c7D8b47997506',
    UNISWAP_V3_ROUTER: '0xE592427A0AEce92De3Edee1F18E0157C05861564',
  },
  
  // Token addresses on Polygon - EXPANDED LIST
  TOKENS: {
    USDC: '0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174',
    USDT: '0xc2132D05D31c914a87C6611C10748AEb04B58e8F',
    WETH: '0x7ceB23fD6bC0adD59E62ac25578270cFf1b9f619',
    WMATIC: '0x0d500B1d8E8eF31E21C99d1Db9A6444d3ADf1270',
    DAI: '0x8f3Cf7ad23Cd3CaDbD9735AFf958023239c6A063',
    WBTC: '0x1bfd67037b42cf73acf2047067bd4f2c47d9bfd6',
    LINK: '0x53E0bca35eC356BD5ddDFebbD1Fc0fD03FaBad39',
    UNI: '0xb33EaAd8d922B1083446DC23f610c2567fB5180f',
    AAVE: '0xD6DF932A45C0f255f85145f286eA0b292B21C90B',
    CRV: '0x172370d5Cd63279eFa6d502DAB29171933a610AF',
  },
  
  // DEX configurations - ALL POLYGON DEXES (20+)
  DEXES: [
    // TIER 1: Largest DEXes
    {
      name: 'QuickSwap',
      router: '0xa5E0829CaCEd8fFDD4De3c43696c57F7D7A678ff',
      factory: '0x5757371414417b8C6CAad45bAeF941aBc7d3Ab32',
      fee: 0.003 // 0.3%
    },
    {
      name: 'SushiSwap',
      router: '0x1b02dA8Cb0d097eB8D57A175b88c7D8b47997506',
      factory: '0xc35DADB65012eC5796536bD9864eD8773aBc74C4',
      fee: 0.003 // 0.3%
    },
    {
      name: 'UniswapV3',
      router: '0xE592427A0AEce92De3Edee1F18E0157C05861564',
      factory: '0x1F98431c8aD98523631AE4a59f267346ea31F984',
      fee: 0.003 // 0.3% (variable: 0.05%, 0.3%, 1%)
    },

    // TIER 2: Major DEXes with good liquidity
    {
      name: 'Curve',
      router: '0x094d12e5b541784701FD8d65F11fc0598FBC6332',
      factory: '0x0000000000000000000000000000000000000000',
      fee: 0.0004 // 0.04%
    },
    {
      name: 'Balancer',
      router: '0xBA12222222228d8Ba445958a75a0704d566BF2C8', // Vault address
      factory: '0x0000000000000000000000000000000000000000',
      fee: 0.0025 // Variable
    },
    {
      name: 'DODO',
      router: '0xa222e6a71D1A1Dd5F279805fbe38d5329C1d0e70', 
      factory: '0x0000000000000000000000000000000000000000',
      fee: 0.003 // 0.3%
    },
    {
      name: 'KyberSwap',
      router: '0x546C79662E028B661dFB4767664d0273184E4dD1',
      factory: '0x5F1dddbf348aC2fbe22a163e30F99F9ECE3DD50a',
      fee: 0.001 // 0.1% to 1%
    },

    // TIER 3: Growing DEXes with unique features
    {
      name: 'ApeSwap',
      router: '0xC0788A3aD43d79aa53B09c2EaCc313A787d1d607',
      factory: '0xCf083Be4164828f00cAE704EC15a36D711491284',
      fee: 0.002 // 0.2%
    },
    {
      name: 'QuickSwapV3',
      router: '0xf5b509bB0909a69B1c207E495f687a596C168E12', // Algebra-based
      factory: '0x411b0fAcC3489691f28ad58c47006AF5E3Ab3A28',
      fee: 0.003 // Dynamic
    },
    {
      name: 'Dfyn',
      router: '0xA102072A4C07F06EC3B4900FDC4C7B80b6c57429',
      factory: '0xE7Fb3e833eFE5F9c441105EB65Ef8b261266423B',
      fee: 0.003 // 0.3%
    },
    {
      name: 'Polycat',
      router: '0x94930a328162957FF1dd48900aF67B5439336cBD',
      factory: '0x477Ce834Ae6b7aB003cCe4BC4d8697763FF456FA',
      fee: 0.002 // 0.2%
    },
    {
      name: 'WaultSwap',
      router: '0x3a1D87f206D12415f5b0A33E786967680AAb4f6d',
      factory: '0xa98ea6356A316b44Bf710D5f9b6b4eA0081409Ef',
      fee: 0.002 // 0.2%
    },

    // TIER 4: New/Rising DEXes (where opportunities might exist!)
    {
      name: 'Retro',
      router: '0x16327E3FbDaCA3bcF7E38F5Af2599D2DDc33aE52', 
      factory: '0x91e1B99072f2D7441E7815C946D70C7C1c6e9498',
      fee: 0.003 // 0.3%
    },
    {
      name: 'Algebra', // QuickSwap v3 backend
      router: '0xf5b509bB0909a69B1c207E495f687a596C168E12',
      factory: '0x411b0fAcC3489691f28ad58c47006AF5E3Ab3A28',
      fee: 0.002 // Variable
    },
    {
      name: 'MM Finance',
      router: '0x145677FC4d9b8F19B5D56d1820c48e0443049a30',
      factory: '0xd590cC180601AEcD6eeADD9B7f2B7611519544f4',
      fee: 0.0025 // 0.25%
    },
    {
      name: 'Meshswap',
      router: '0x10f4A785F458Bc144e3706575924889954946639',
      factory: '0x9F3044f7F9FC8bC9eD615d54845b4577B833282d',
      fee: 0.003 // 0.3%
    },
    {
      name: 'PolyDEX',
      router: '0x8711d67066b5D9262F96D40a5Ebe6ead8E3f2e72',
      factory: '0xC0eB85285d83217CD7c891702bcbC0FC401E2B9F',
      fee: 0.003 // 0.3%
    },
    {
      name: 'JetSwap',
      router: '0x5C6EC38fb0e2609672BDf628B1fD85a0A54aDB11',
      factory: '0x668ad0ed2622C62E24f0d5ab6B6Ac1b9D2cD4AC7',
      fee: 0.003 // 0.3%
    },
    {
      name: 'TetuSwap',
      router: '0x736FD9EabB15776A3adfea1B975c28DE2d3b8F90',
      factory: '0x684d8c187be9d9edcA7b4B7F7fD9e21fE9b1df55',
      fee: 0.003 // 0.3%
    },

    // TIER 5: Aggregators (might have unique routing)
    {
      name: '1inch',
      router: '0x11111112542D85B3EF69AE05771c2dCCfF4fAfE5',
      factory: '0x0000000000000000000000000000000000000000',
      fee: 0.001 // Dynamic routing
    },
    {
      name: 'Paraswap',
      router: '0xDEF171Fe48CF0115B1d80b88dc8eAB59176FEe57',
      factory: '0x0000000000000000000000000000000000000000',
      fee: 0.001 // Dynamic
    }
  ],
  
  // Trading parameters - EXTREME CAPITAL EFFICIENCY
  TRADING: {
    MIN_PROFIT_USD: 0.002, // Ultra-micro arbitrage - target $0.002+ profits
    MAX_GAS_PRICE_GWEI: parseInt(process.env.MAX_GAS_PRICE_GWEI) || 35, // Increased for market opportunities
    FLASHLOAN_AMOUNTS: [1, 2, 3, 5, 8, 10], // Micro amounts for available capital
    SLIPPAGE_TOLERANCE: 0.005, // 0.5% - tighter slippage for efficiency
    DEADLINE_SECONDS: 20, // Faster execution
    PRIVATE_MEMPOOL: false, // Disable Flashbots for micro trades
    BUNDLE_PRIORITY_FEE: 1, // Minimal priority fee
    DYNAMIC_GAS_PRICING: true, // Essential for micro-margins
    MAX_GAS_COST_USD: 0.02, // Never spend more than $0.02 on gas
    PROFIT_TO_GAS_RATIO: 2.0 // Profit must be 2x gas cost minimum (lowered for micro-ops)
  },
  
  // Scanning configuration - HYPER-AGGRESSIVE MICRO-ARBITRAGE
  SCANNING: {
    SCAN_INTERVAL_MS: 50, // 50ms - Maximum scanning speed for micro-opportunities
    MEMPOOL_MONITORING: true, // Essential for front-running detection
    BUNDLE_EXECUTION: false, // Too expensive for micro trades
    TOKENS_TO_SCAN: [
      'WETH', 'WMATIC', 'DAI', 'WBTC', 'LINK', 'UNI', 'AAVE', 'CRV',
      'USDC', 'USDT', 'SUSHI', 'QUICK' // Added more tokens for opportunities
    ],
    BASE_TOKENS: ['WMATIC', 'USDC'], // Use WMATIC (we have 19.6) + USDC
    TRIANGULAR_ARBITRAGE: true, // Critical for micro-arbitrage
    ADVANCED_GAS_ESTIMATION: true,
    PARALLEL_SCANNING: true, // Scan multiple DEXes simultaneously
    MAX_CONCURRENT_SCANS: 8, // Aggressive parallel processing
    MICRO_OPPORTUNITY_FOCUS: true, // Target sub-$1 profits
    PRICE_IMPACT_THRESHOLD: 0.001 // 0.1% max price impact
  },
  
  // Monitoring
  MONITORING: {
    LOG_LEVEL: 'info',
    TELEGRAM_NOTIFICATIONS: process.env.TELEGRAM_NOTIFICATIONS === 'true',
    TELEGRAM_BOT_TOKEN: process.env.TELEGRAM_BOT_TOKEN,
    TELEGRAM_CHAT_ID: process.env.TELEGRAM_CHAT_ID,
  }
};