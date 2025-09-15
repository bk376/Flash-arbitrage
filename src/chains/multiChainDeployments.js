/**
 * Multi-Chain Deployment Registry
 * Active contract deployments across profitable chains
 */

const ACTIVE_DEPLOYMENTS = {
  // Original profitable deployment
  polygon_amoy: {
    network: 'Polygon Amoy Testnet',
    chainId: 80002,
    contractAddress: '0xb59C6112d62cd07C2E8B35920C737d24B0993520',
    rpc: 'https://rpc-amoy.polygon.technology',
    explorer: 'https://amoy.polygonscan.com',
    gasToken: 'MATIC',
    status: 'ACTIVE',
    opportunity: 'MEDIUM',
    competitionLevel: 5,
    deployedAt: '2025-07-27T08:42:16.679Z',
    profitGenerated: '$12.60+',
    successRate: '63% ROI'
  },

  // NEW: Base Sepolia - HIGH OPPORTUNITY
  base_sepolia: {
    network: 'Base Sepolia',
    chainId: 84532,
    contractAddress: '0xb59C6112d62cd07C2E8B35920C737d24B0993520',
    rpc: 'https://sepolia.base.org',
    explorer: 'https://sepolia.basescan.org',
    gasToken: 'ETH',
    status: 'ACTIVE',
    opportunity: 'HIGH',
    competitionLevel: 2,
    deployedAt: '2025-07-27T17:42:28.281Z',
    deploymentTx: '0x1f4e5b69106d370d0701d5c7c5ff1e4cc08cd5742fe01383043c996628e6202f',
    opportunityMultiplier: 2.5
  },

  // NEW: Arbitrum Sepolia - HIGH OPPORTUNITY  
  arbitrum_sepolia: {
    network: 'Arbitrum Sepolia',
    chainId: 421614,
    contractAddress: '0x1E3fD4Af1181C84F587DB43a3E455f3359De2C58',
    rpc: 'https://sepolia-rollup.arbitrum.io/rpc',
    explorer: 'https://sepolia.arbiscan.io',
    gasToken: 'ETH',
    status: 'ACTIVE',
    opportunity: 'HIGH',
    competitionLevel: 2,
    deployedAt: '2025-07-27T17:42:37.010Z',
    deploymentTx: '0x64217ed37f3260defe745abe1b73ef3b5c0edbb30c372b6fa83e073b6b492d45',
    opportunityMultiplier: 3.0
  }
};

// Backup/Alternative RPC endpoints for reliability
const RPC_ENDPOINTS = {
  polygon_amoy: [
    'https://rpc-amoy.polygon.technology',
    'https://polygon-amoy.drpc.org', 
    'https://amoy.public.blastapi.io',
    'https://polygon-amoy.blockpi.network/v1/rpc/public',
    'https://amoy.polygonscan.com/api'
  ],
  base_sepolia: [
    'https://sepolia.base.org',
    'https://base-sepolia.blockpi.network/v1/rpc/public',
    'https://base-sepolia.public.blastapi.io',
    'https://sepolia.base.org/api',
    'https://base-sepolia.infura.io/v3/9aa3d95b3bc440fa88ea12eaa4456161'
  ],
  arbitrum_sepolia: [
    'https://sepolia-rollup.arbitrum.io/rpc',
    'https://arbitrum-sepolia.blockpi.network/v1/rpc/public', 
    'https://arbitrum-sepolia.public.blastapi.io',
    'https://sepolia.arbitrum.io/rpc',
    'https://arbitrum-sepolia.infura.io/v3/9aa3d95b3bc440fa88ea12eaa4456161'
  ]
};

/**
 * Get all active deployments
 */
function getActiveDeployments() {
  return ACTIVE_DEPLOYMENTS;
}

/**
 * Get deployment by chain
 */
function getDeployment(chainKey) {
  return ACTIVE_DEPLOYMENTS[chainKey];
}

/**
 * Get high opportunity chains (sorted by opportunity score)
 */
function getHighOpportunityChains() {
  return Object.entries(ACTIVE_DEPLOYMENTS)
    .filter(([_, config]) => config.opportunity === 'HIGH')
    .sort((a, b) => (b[1].opportunityMultiplier || 1) - (a[1].opportunityMultiplier || 1))
    .map(([chainKey, config]) => ({ chainKey, ...config }));
}

/**
 * Get reliable RPC endpoint for chain with enhanced testing
 */
async function getReliableRPC(chainKey) {
  const endpoints = RPC_ENDPOINTS[chainKey];
  if (!endpoints) return null;

  console.log(`🔍 Testing ${endpoints.length} RPC endpoints for ${chainKey}...`);

  // Test endpoints in order with timeout and health checks
  for (let i = 0; i < endpoints.length; i++) {
    const rpc = endpoints[i];
    try {
      const { ethers } = require('ethers');
      
      // Create provider with timeout settings
      const provider = new ethers.JsonRpcProvider(rpc, undefined, {
        staticNetwork: true,
        batchMaxCount: 1
      });

      // Test connection with timeout (5 seconds)
      const startTime = Date.now();
      await Promise.race([
        provider.getNetwork(),
        new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout')), 5000))
      ]);
      
      const responseTime = Date.now() - startTime;
      
      // Additional health check - try to get latest block
      const blockNumber = await Promise.race([
        provider.getBlockNumber(),
        new Promise((_, reject) => setTimeout(() => reject(new Error('Block timeout')), 3000))
      ]);
      
      console.log(`✅ RPC #${i+1} healthy: ${rpc.slice(0, 50)}... (${responseTime}ms, block: ${blockNumber})`);
      return rpc;
      
    } catch (error) {
      console.warn(`❌ RPC #${i+1} failed: ${rpc.slice(0, 50)}... (${error.message})`);
      continue;
    }
  }
  
  console.error(`🚨 All ${endpoints.length} RPC endpoints failed for ${chainKey}`);
  return null;
}

/**
 * Get RPC endpoint performance metrics
 */
async function testRPCPerformance(chainKey) {
  const endpoints = RPC_ENDPOINTS[chainKey];
  if (!endpoints) return [];

  const results = [];
  
  for (let i = 0; i < endpoints.length; i++) {
    const rpc = endpoints[i];
    try {
      const { ethers } = require('ethers');
      const provider = new ethers.JsonRpcProvider(rpc);
      
      const startTime = Date.now();
      const [network, blockNumber] = await Promise.all([
        Promise.race([
          provider.getNetwork(),
          new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout')), 5000))
        ]),
        Promise.race([
          provider.getBlockNumber(),
          new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout')), 5000))
        ])
      ]);
      const responseTime = Date.now() - startTime;
      
      results.push({
        endpoint: rpc,
        status: 'healthy',
        responseTime,
        blockNumber,
        chainId: network.chainId
      });
      
    } catch (error) {
      results.push({
        endpoint: rpc,
        status: 'failed',
        error: error.message,
        responseTime: null
      });
    }
  }
  
  return results.sort((a, b) => (a.responseTime || 999999) - (b.responseTime || 999999));
}

/**
 * Calculate total opportunity score across all chains
 */
function getTotalOpportunityScore() {
  return Object.values(ACTIVE_DEPLOYMENTS).reduce((total, config) => {
    return total + (config.opportunityMultiplier || 1);
  }, 0);
}

/**
 * Get deployment statistics
 */
function getDeploymentStats() {
  const deployments = Object.values(ACTIVE_DEPLOYMENTS);
  
  return {
    totalChains: deployments.length,
    highOpportunityChains: deployments.filter(d => d.opportunity === 'HIGH').length,
    mediumOpportunityChains: deployments.filter(d => d.opportunity === 'MEDIUM').length,
    totalOpportunityScore: getTotalOpportunityScore(),
    averageCompetition: deployments.reduce((sum, d) => sum + d.competitionLevel, 0) / deployments.length,
    activeContracts: deployments.filter(d => d.status === 'ACTIVE').length
  };
}

/**
 * Get MEV strategy configuration for multi-chain
 */
function getMEVStrategyConfig() {
  return {
    priorityOrder: ['arbitrum_sepolia', 'base_sepolia', 'polygon_amoy'],
    scanInterval: 2000, // 2 seconds
    gasMultipliers: {
      arbitrum_sepolia: 1.0, // Low gas fees
      base_sepolia: 1.1, 
      polygon_amoy: 1.2
    },
    profitThresholds: {
      arbitrum_sepolia: 0.5, // Lower threshold due to low competition
      base_sepolia: 0.8,
      polygon_amoy: 1.0 // Higher threshold due to more competition
    }
  };
}

module.exports = {
  ACTIVE_DEPLOYMENTS,
  RPC_ENDPOINTS,
  getActiveDeployments,
  getDeployment,
  getHighOpportunityChains,
  getReliableRPC,
  testRPCPerformance,
  getTotalOpportunityScore,
  getDeploymentStats,
  getMEVStrategyConfig
};