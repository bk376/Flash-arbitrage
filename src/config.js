const config = {
  // Network Configuration
  POLYGON_RPC: process.env.POLYGON_RPC || 'https://polygon-mainnet.g.alchemy.com/v2/pGaOrG3j0JBy2bz-IMia6aWtTO2MSarM',
  PRIVATE_KEY: process.env.PRIVATE_KEY || 'f5819fdef7eb3dd44998234fc7ca53840c8ad190f59fc1d9a704dd267d4ddfc8',
  
  // Trading Configuration - REALISTIC SETTINGS
  TRADING: {
    MIN_PROFIT_USD: parseFloat(process.env.MIN_PROFIT_USD) || 0.50,  // $0.50 minimum (was $10)
    MAX_GAS_PRICE_GWEI: parseFloat(process.env.MAX_GAS_PRICE_GWEI) || 30,  // 30 gwei max (was 100)
    FLASHLOAN_AMOUNTS: [50, 100, 200, 500], // Smaller amounts for micro-arbitrage
    PROFIT_TO_GAS_RATIO: 2.5, // 2.5x gas cost (was 5x)
    MAX_GAS_COST_USD: 0.20 // $0.20 max gas cost (was $5)
  },
  
  // Scanning Configuration
  SCANNING: {
    SCAN_INTERVAL_MS: 30000, // 30 seconds
    BASE_TOKENS: ['USDC', 'USDT', 'WMATIC'],
    TOKENS_TO_SCAN: ['WETH', 'WBTC', 'DAI', 'USDC', 'USDT', 'WMATIC']
  },
  
  // Token Addresses (Polygon Mainnet)
  TOKENS: {
    USDC: '0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174',
    USDT: '0xc2132D05D31c914a87C6611C10748AEb04B58e8F',
    WMATIC: '0x0d500B1d8E8eF31E21C99d1Db9A6444d3ADf1270',
    WETH: '0x7ceB23fD6bC0adD59E62ac25578270cFf1b9f619',
    WBTC: '0x1BFD67037B42Cf73acF2047067bd4F2C47D9BfD6',
    DAI: '0x8f3Cf7ad23Cd3CaDbD9735AFf958023239c6A063'
  },
  
  // DEX Configuration
  DEXES: [
    {
      name: 'QuickSwap',
      router: '0xa5E0829CaCEd8fFDD4De3c43696c57F7D7A678ff',
      fee: 0.003 // 0.3%
    },
    {
      name: 'SushiSwap',
      router: '0x1b02dA8Cb0d097eB8D57A175b88c7D8b47997506',
      fee: 0.003 // 0.3%
    }
  ],
  
  // Monitoring Configuration
  MONITORING: {
    TELEGRAM_NOTIFICATIONS: false,
    TELEGRAM_BOT_TOKEN: process.env.TELEGRAM_BOT_TOKEN || '',
    TELEGRAM_CHAT_ID: process.env.TELEGRAM_CHAT_ID || ''
  }
};

module.exports = config;