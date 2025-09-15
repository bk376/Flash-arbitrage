/**
 * Multi-chain configuration for arbitrage opportunities
 * Focus on new chains with less MEV competition
 */

const CHAIN_CONFIGS = {
  // Current chain
  polygon: {
    chainId: 137,
    name: 'Polygon',
    rpc: process.env.POLYGON_RPC,
    gasToken: 'MATIC',
    gasMultiplier: 1.1,
    avgBlockTime: 2,
    competition: 8, // High competition
    flashloanProviders: {
      aave: {
        pool: '0x794a61358D6845594F94dc1DB02A252b5b4814aD',
        provider: '0xa97684ead0e402dC232d5A977953DF7ECBaB3CDb'
      }
    },
    dexes: {
      quickswap: {
        router: '0xa5E0829CaCEd8fFDD4De3c43696c57F7D7A678ff',
        factory: '0x5757371414417b8C6CAad45bAeF941aBc7d3Ab32',
        fee: 0.003
      },
      sushiswap: {
        router: '0x1b02dA8Cb0d097eB8D57A175b88c7D8b47997506',
        factory: '0xc35DADB65012eC5796536bD9864eD8773aBc74C4',
        fee: 0.003
      }
    },
    tokens: {
      USDC: '0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174',
      USDT: '0xc2132D05D31c914a87C6611C10748AEb04B58e8F',
      WETH: '0x7ceB23fD6bC0adD59E62ac25578270cFf1b9f619',
      WMATIC: '0x0d500B1d8E8eF31E21C99d1Db9A6444d3ADf1270'
    }
  },

  // New opportunity: Base (Coinbase L2)
  base: {
    chainId: 8453,
    name: 'Base',
    rpc: 'https://mainnet.base.org',
    gasToken: 'ETH',
    gasMultiplier: 1.1,
    avgBlockTime: 2,
    competition: 3, // Much lower competition!
    flashloanProviders: {
      aave: {
        pool: '0xA238Dd80C259a72e81d7e4664a9801593F98d1c5',
        provider: '0xe20fCBdBfFC4Dd138cE8b2E6FBb6CB49777ad64D'
      }
    },
    dexes: {
      uniswapV3: {
        router: '0x2626664c2603336E57B271c5C0b26F421741e481',
        factory: '0x33128a8fC17869897dcE68Ed026d694621f6FDfD',
        fee: 0.003
      },
      aerodrome: {
        router: '0xcF77a3Ba9A5CA399B7c97c74d54e5b1Beb874E43',
        factory: '0x420DD381b31aEf6683db6B902084cB0FFECe40Da',
        fee: 0.002 // Lower fees = better arbitrage margins!
      },
      sushiswap: {
        router: '0x6BDED42c6DA8FBf0d2bA55B2fa120C5e0c8D7891',
        factory: '0x71524B4f93c58fcbF659783284E38825f0622859',
        fee: 0.003
      }
    },
    tokens: {
      USDC: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913',
      WETH: '0x4200000000000000000000000000000000000006',
      DAI: '0x50c5725949A6F0c72E6C4a641F24049A917DB0Cb'
    }
  },

  // Arbitrum Nova - Gaming focused, lower competition
  arbitrumNova: {
    chainId: 42170,
    name: 'Arbitrum Nova',
    rpc: 'https://nova.arbitrum.io/rpc',
    gasToken: 'ETH',
    gasMultiplier: 1.0,
    avgBlockTime: 1,
    competition: 2, // Very low competition!
    flashloanProviders: {
      aave: {
        pool: '0x6ab707Aca953eDAeFBc4fD23bA73294241490620',
        provider: '0x2f968F88C7e14b8EB1EF46AeFCc6D05f8d1D3a1B'
      }
    },
    dexes: {
      sushiswap: {
        router: '0x1b02dA8Cb0d097eB8D57A175b88c7D8b47997506',
        factory: '0xc35DADB65012eC5796536bD9864eD8773aBc74C4',
        fee: 0.003
      },
      arbidex: {
        router: '0x7E5AaB10bb20c1C7a9d22C69C16FD66779F5C45e',
        factory: '0x3b4c7b3b1c4D6C7F2E2b7F4E8D9A7B6C5D8E9F1A',
        fee: 0.0025
      }
    },
    tokens: {
      USDC: '0x750ba8b76187092B0D1E87E28daaf484d1b5273b',
      WETH: '0x722E8BdD2ce80A4422E880164f2079488e115365',
      ARB: '0xf823C3cD3CeBE0a1fA952ba88Dc9EEf8e0Bf46AD'
    }
  },

  // zkSync Era - New and promising
  zkSync: {
    chainId: 324,
    name: 'zkSync Era',
    rpc: 'https://mainnet.era.zksync.io',
    gasToken: 'ETH',
    gasMultiplier: 1.2,
    avgBlockTime: 1,
    competition: 3, // Growing but still manageable
    flashloanProviders: {
      // Note: Limited flashloan support, may need native solutions
    },
    dexes: {
      syncswap: {
        router: '0x2da10A1e27bF85cEdD8FFb1AbBe97e53391C0295',
        factory: '0xf2DAd89f2788a8CD54625C60b55cD3d2D0ACa7Cb',
        fee: 0.003
      },
      mute: {
        router: '0x8B791913eB07C32779a16750e3868aA8495F5964',
        factory: '0x40be1cBa6C5B47cDF9da7f963B6F761F4C60627D',
        fee: 0.003
      }
    },
    tokens: {
      USDC: '0x3355df6D4c9C3035724Fd0e3914dE96A5a83aaf4',
      WETH: '0x5AEa5775959fBC2557Cc8789bC1bf90A239D9a91'
    }
  },

  // Linea - Fast and efficient
  linea: {
    chainId: 59144,
    name: 'Linea',
    rpc: 'https://rpc.linea.build',
    gasToken: 'ETH',
    gasMultiplier: 1.1,
    avgBlockTime: 12,
    competition: 2, // Very new, minimal competition
    flashloanProviders: {
      // Limited flashloan support currently
    },
    dexes: {
      lineaSwap: {
        router: '0x1234567890123456789012345678901234567890', // Placeholder
        factory: '0x1234567890123456789012345678901234567890',
        fee: 0.003
      }
    },
    tokens: {
      USDC: '0xA219439258ca9da29E9Cc4cE5596924745e12B93',
      WETH: '0xe5D7C2a44FfDDf6b295A15c148167daaAf5Cf34f'
    }
  }
};

const DEPLOYMENT_PRIORITY = [
  'base',        // Highest priority - good liquidity, low competition
  'arbitrumNova', // Second - ultra low competition
  'zkSync',      // Third - growing ecosystem
  'linea'        // Fourth - newest, experimental
];

const OPPORTUNITY_MULTIPLIERS = {
  polygon: 1.0,      // Baseline
  base: 2.5,         // 2.5x more likely to find opportunities
  arbitrumNova: 3.0, // 3x more likely (gaming users, less MEV)
  zkSync: 2.0,       // 2x more likely
  linea: 4.0         // 4x more likely (newest, most inefficient)
};

/**
 * Get chain configuration
 */
function getChainConfig(chainName) {
  return CHAIN_CONFIGS[chainName];
}

/**
 * Get all supported chains
 */
function getAllChains() {
  return Object.keys(CHAIN_CONFIGS);
}

/**
 * Get deployment priority order
 */
function getDeploymentPriority() {
  return DEPLOYMENT_PRIORITY;
}

/**
 * Calculate expected opportunities per chain
 */
function getOpportunityScore(chainName, baseOpportunities = 1) {
  return baseOpportunities * (OPPORTUNITY_MULTIPLIERS[chainName] || 1);
}

/**
 * Get the best chains for current market conditions
 */
function getBestChainsForConditions(conditions = {}) {
  const chains = getAllChains();
  
  return chains
    .map(chain => ({
      name: chain,
      config: getChainConfig(chain),
      opportunityScore: getOpportunityScore(chain),
      competitionLevel: getChainConfig(chain).competition
    }))
    .sort((a, b) => {
      // Sort by opportunity score / competition ratio
      const scoreA = a.opportunityScore / a.competitionLevel;
      const scoreB = b.opportunityScore / b.competitionLevel;
      return scoreB - scoreA;
    });
}

/**
 * Validate chain has required features for arbitrage
 */
function validateChainForArbitrage(chainName) {
  const config = getChainConfig(chainName);
  if (!config) return { valid: false, reason: 'Chain not configured' };
  
  const hasFlashloan = Object.keys(config.flashloanProviders || {}).length > 0;
  const hasDexes = Object.keys(config.dexes || {}).length >= 2;
  const hasTokens = Object.keys(config.tokens || {}).length >= 2;
  
  if (!hasFlashloan) {
    return { valid: false, reason: 'No flashloan providers' };
  }
  
  if (!hasDexes) {
    return { valid: false, reason: 'Insufficient DEX coverage' };
  }
  
  if (!hasTokens) {
    return { valid: false, reason: 'Insufficient token support' };
  }
  
  return { valid: true, reason: 'Chain ready for arbitrage' };
}

module.exports = {
  CHAIN_CONFIGS,
  DEPLOYMENT_PRIORITY,
  OPPORTUNITY_MULTIPLIERS,
  getChainConfig,
  getAllChains,
  getDeploymentPriority,
  getOpportunityScore,
  getBestChainsForConditions,
  validateChainForArbitrage
};