/**
 * Avalanche Fuji Testnet Configuration
 * For safe testing before mainnet deployment
 */

require('dotenv').config();

module.exports = {
  // Avalanche Fuji Testnet Configuration
  AVALANCHE_RPC: 'https://api.avax-test.network/ext/bc/C/rpc',
  AVALANCHE_RPC_BACKUP: 'https://rpc.ankr.com/avalanche_fuji',
  CHAIN_ID: 43113,
  NATIVE_TOKEN: 'AVAX',
  NETWORK_NAME: 'Avalanche Fuji Testnet',

  // Smart Contract Addresses on Avalanche Fuji Testnet
  CONTRACTS: {
    // DEX Routers (Testnet)
    TRADER_JOE_ROUTER: '0xd7f655E3376cE2D7A2b08fF01Eb3B1023191A901',
    PANGOLIN_ROUTER: '0x2D99ABD9008Dc933ff5c0CD271B88309593aB921',
    
    // Aave V3 Testnet (for flashloans)
    AAVE_POOL_PROVIDER: '0x1775ECC8362dB6CaB0c7A9C0957cF656A5276c29',
    AAVE_POOL: '0xb47673b7a73D78743AFF1487AF69dBB5763F00cA'
  },

  // Testnet Token Addresses
  TOKENS: {
    WAVAX: '0xd00ae08403B9bbb9124bB305C09058E32C39A48c',
    USDC: '0x5425890298aed601595a70AB815c96711a31Bc65', // USDC testnet
    LINK: '0x0b9d5D9136855f6FEc3c0993feE6E9CE8a297846',
    DAI: '0x51BC2DfB9D12d9dB50C855A5330fBA0faF761D15'
  },

  // Testnet DEX Configuration
  DEXES: [
    {
      name: 'TraderJoe-Testnet',
      router: '0xd7f655E3376cE2D7A2b08fF01Eb3B1023191A901',
      factory: '0xF5c7d9733e5f53abCC1695820c4818C59B457C2C',
      fee: 0.003,
      type: 'UniswapV2',
      priority: 1,
      testnet: true
    },
    {
      name: 'Pangolin-Testnet',
      router: '0x2D99ABD9008Dc933ff5c0CD271B88309593aB921',
      factory: '0xE4A575550C2b460d2307b82dCd7aFe84AD1484dd',
      fee: 0.003,
      type: 'UniswapV2',
      priority: 2,
      testnet: true
    }
  ],

  // Testnet Trading Parameters
  TRADING: {
    MIN_PROFIT_USD: 0.001, // Much lower for testnet
    MAX_GAS_PRICE_GWEI: 50, // Higher tolerance for testnet
    FLASHLOAN_AMOUNTS: [1, 5, 10, 25], // Smaller amounts for testing
    SLIPPAGE_TOLERANCE: 0.01, // 1% - more relaxed for testnet
    DEADLINE_SECONDS: 30,
    MAX_GAS_COST_USD: 0.10,
    PROFIT_TO_GAS_RATIO: 2.0,
    TEST_MODE: true
  },

  // Testnet Scanning Configuration
  SCANNING: {
    SCAN_INTERVAL_MS: 100, // Slower for testnet
    TOKENS_TO_SCAN: ['WAVAX', 'USDC', 'LINK', 'DAI'],
    BASE_TOKENS: ['WAVAX', 'USDC'],
    TRIANGULAR_ARBITRAGE: true,
    PARALLEL_SCANNING: false, // Keep simple for testing
    MAX_CONCURRENT_SCANS: 2,
    TEST_MODE: true
  },

  // Testnet Network Settings
  NETWORK: {
    BLOCK_TIME: 2,
    FINALITY_BLOCKS: 1,
    MAX_REORG_DEPTH: 2,
    RPC_TIMEOUT: 10000, // 10 second timeout for testnet
    RETRY_ATTEMPTS: 5,
    HEALTH_CHECK_INTERVAL: 60000, // 1 minute
    IS_TESTNET: true
  },

  // Testnet Faucets
  FAUCETS: {
    AVAX: 'https://faucet.avax.network/',
    CORE: 'https://core.app/tools/testnet-faucet',
    CHAINLINK: 'https://faucets.chain.link/fuji'
  },

  // Testnet Monitoring
  MONITORING: {
    LOG_LEVEL: 'debug',
    VERBOSE_LOGGING: true,
    TEST_ALERTS: true,
    PROFIT_THRESHOLD_ALERT: 1.0, // Alert on $1+ profits (testnet)
    ERROR_THRESHOLD_ALERT: 3
  }
};