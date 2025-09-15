/**
 * Check if "failed" deployments actually created working contracts
 */

const { ethers } = require('ethers');

const CONTRACTS = [
  {
    address: '0x6a9e0a804aEe72E49449473f2990F079331C6F6b',
    chain: 'Arbitrum Sepolia',
    rpc: 'https://sepolia-rollup.arbitrum.io/rpc',
    explorer: 'https://sepolia.arbiscan.io'
  },
  {
    address: '0x4BD7d48F608E934f72f08a86A1825CA0fC76d6Cc', 
    chain: 'Arbitrum Sepolia',
    rpc: 'https://sepolia-rollup.arbitrum.io/rpc',
    explorer: 'https://sepolia.arbiscan.io'
  },
  {
    address: '0x156D5a211f7691bcB424Db9ffcDFf9a74d4e5Ff0',
    chain: 'Base Sepolia',
    rpc: 'https://sepolia.base.org',
    explorer: 'https://sepolia.basescan.org'
  }
];

async function checkContract(contractInfo) {
  try {
    console.log(`\n🔍 CHECKING: ${contractInfo.chain}`);
    console.log(`   Address: ${contractInfo.address}`);
    console.log(`   Explorer: ${contractInfo.explorer}/address/${contractInfo.address}`);
    
    const provider = new ethers.JsonRpcProvider(contractInfo.rpc);
    
    // Check if contract exists
    const code = await provider.getCode(contractInfo.address);
    const hasCode = code !== '0x';
    
    console.log(`   Has Code: ${hasCode ? '✅ YES' : '❌ NO'}`);
    console.log(`   Code Length: ${code.length} bytes`);
    
    if (hasCode) {
      console.log(`   🎉 CONTRACT EXISTS!`);
      
      // Try different ABI calls
      const simpleAbi = ['function count() view returns (uint256)'];
      const arbitrageAbi = ['function getStats() view returns (uint256, address)', 'function trades() view returns (uint256)'];
      
      // Try simple counter
      try {
        const simpleContract = new ethers.Contract(contractInfo.address, simpleAbi, provider);
        const count = await simpleContract.count();
        console.log(`   ✅ Simple contract - Count: ${count}`);
        return { exists: true, functional: true, type: 'simple', count: count.toString() };
      } catch (error) {
        console.log(`   ❌ Not a simple counter contract`);
      }
      
      // Try arbitrage contract
      try {
        const arbitrageContract = new ethers.Contract(contractInfo.address, arbitrageAbi, provider);
        const stats = await arbitrageContract.getStats();
        console.log(`   ✅ Arbitrage contract - Trades: ${stats[0]}, Owner: ${stats[1]}`);
        return { exists: true, functional: true, type: 'arbitrage', trades: stats[0].toString(), owner: stats[1] };
      } catch (error) {
        console.log(`   ❌ Not an arbitrage contract`);
      }
      
      return { exists: true, functional: false, type: 'unknown' };
    } else {
      return { exists: false };
    }
    
  } catch (error) {
    console.log(`   ❌ Error: ${error.message}`);
    return { exists: false, error: error.message };
  }
}

async function checkAllContracts() {
  console.log('🔍 CHECKING "FAILED" CONTRACT DEPLOYMENTS');
  console.log('=========================================');
  
  const results = [];
  
  for (const contractInfo of CONTRACTS) {
    const result = await checkContract(contractInfo);
    results.push({ ...contractInfo, ...result });
  }
  
  console.log('\n📊 SUMMARY:');
  console.log('===========');
  
  const working = results.filter(r => r.exists && r.functional);
  const existing = results.filter(r => r.exists && !r.functional);
  const failed = results.filter(r => !r.exists);
  
  console.log(`✅ Working contracts: ${working.length}`);
  working.forEach(r => {
    console.log(`   - ${r.chain}: ${r.address} (${r.type})`);
  });
  
  console.log(`⚠️ Existing but not functional: ${existing.length}`);
  existing.forEach(r => {
    console.log(`   - ${r.chain}: ${r.address}`);
  });
  
  console.log(`❌ Not deployed: ${failed.length}`);
  failed.forEach(r => {
    console.log(`   - ${r.chain}: ${r.address}`);
  });
  
  if (working.length > 0) {
    console.log('\n🎉 WE HAVE WORKING CONTRACTS ON OTHER TESTNETS!');
  }
  
  return results;
}

checkAllContracts();