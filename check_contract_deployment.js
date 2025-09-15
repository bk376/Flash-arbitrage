/**
 * Check if contracts are actually deployed and working across testnets
 */

const { ethers } = require('ethers');

const TESTNETS = {
  polygonTestnet: {
    name: 'Polygon Amoy',
    rpc: 'https://rpc-amoy.polygon.technology',
    explorer: 'https://amoy.polygonscan.com'
  },
  baseTestnet: {
    name: 'Base Sepolia',
    rpc: 'https://sepolia.base.org',
    explorer: 'https://sepolia.basescan.org'
  },
  arbitrumTestnet: {
    name: 'Arbitrum Sepolia',
    rpc: 'https://sepolia-rollup.arbitrum.io/rpc',
    explorer: 'https://sepolia.arbiscan.io'
  },
  scrollTestnet: {
    name: 'Scroll Sepolia',
    rpc: 'https://sepolia-rpc.scroll.io',
    explorer: 'https://sepolia.scrollscan.com'
  }
};

const CONTRACT_ADDRESSES = [
  '0xb59C6112d62cd07C2E8B35920C737d24B0993520', // Latest Polygon
  '0xCB0c51d39bFd5969265fc30d826432f002fa9297'  // Cross-chain address
];

async function checkContract(testnetKey, testnetConfig, contractAddress) {
  try {
    const provider = new ethers.JsonRpcProvider(testnetConfig.rpc);
    
    // Check if contract exists
    const code = await provider.getCode(contractAddress);
    const hasContract = code !== '0x';
    
    console.log(`\n${testnetConfig.name}:`);
    console.log(`  Contract: ${contractAddress}`);
    console.log(`  Exists: ${hasContract ? '✅ YES' : '❌ NO'}`);
    
    if (hasContract) {
      // Try to call contract function
      try {
        const contract = new ethers.Contract(
          contractAddress,
          ['function getStats() view returns (uint256, uint256, address)'],
          provider
        );
        
        const stats = await contract.getStats();
        console.log(`  Status: ✅ FUNCTIONAL`);
        console.log(`  Trades: ${stats[0]}`);
        console.log(`  Volume: ${ethers.formatEther(stats[1])} ETH`);
        console.log(`  Owner: ${stats[2]}`);
        console.log(`  Explorer: ${testnetConfig.explorer}/address/${contractAddress}`);
        
        return { testnet: testnetKey, address: contractAddress, status: 'WORKING' };
      } catch (error) {
        console.log(`  Status: ⚠️ EXISTS BUT NOT FUNCTIONAL`);
        console.log(`  Error: ${error.message.substring(0, 50)}...`);
        return { testnet: testnetKey, address: contractAddress, status: 'EXISTS_NOT_FUNCTIONAL' };
      }
    } else {
      console.log(`  Status: ❌ NOT DEPLOYED`);
      return { testnet: testnetKey, address: contractAddress, status: 'NOT_DEPLOYED' };
    }
    
  } catch (error) {
    console.log(`\n${testnetConfig.name}:`);
    console.log(`  Error: ❌ CONNECTION FAILED`);
    return { testnet: testnetKey, address: contractAddress, status: 'CONNECTION_ERROR' };
  }
}

async function checkAllContracts() {
  console.log('🔍 CHECKING CONTRACT DEPLOYMENTS ACROSS TESTNETS');
  console.log('================================================');
  
  const results = [];
  
  for (const address of CONTRACT_ADDRESSES) {
    console.log(`\n🔍 Checking address: ${address}`);
    console.log('='.repeat(50));
    
    for (const [testnetKey, testnetConfig] of Object.entries(TESTNETS)) {
      const result = await checkContract(testnetKey, testnetConfig, address);
      results.push(result);
    }
  }
  
  // Summary
  console.log('\n\n📊 DEPLOYMENT SUMMARY');
  console.log('=====================');
  
  const working = results.filter(r => r.status === 'WORKING');
  const existing = results.filter(r => r.status === 'EXISTS_NOT_FUNCTIONAL');
  const notDeployed = results.filter(r => r.status === 'NOT_DEPLOYED');
  
  console.log(`✅ Working contracts: ${working.length}`);
  working.forEach(r => console.log(`   - ${TESTNETS[r.testnet].name}: ${r.address}`));
  
  console.log(`⚠️ Existing but not functional: ${existing.length}`);
  existing.forEach(r => console.log(`   - ${TESTNETS[r.testnet].name}: ${r.address}`));
  
  console.log(`❌ Not deployed: ${notDeployed.length}`);
  notDeployed.forEach(r => console.log(`   - ${TESTNETS[r.testnet].name}: ${r.address}`));
  
  return results;
}

checkAllContracts();