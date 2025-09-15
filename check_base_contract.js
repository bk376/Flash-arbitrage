/**
 * Check if Base Sepolia contract deployment actually worked
 */

const { ethers } = require('ethers');

async function checkBaseContract() {
  try {
    const provider = new ethers.JsonRpcProvider('https://sepolia.base.org');
    const contractAddress = '0x156D5a211f7691bcB424Db9ffcDFf9a74d4e5Ff0';
    
    console.log('🔍 CHECKING BASE SEPOLIA CONTRACT');
    console.log('=================================');
    console.log(`Address: ${contractAddress}`);
    console.log(`Explorer: https://sepolia.basescan.org/address/${contractAddress}`);
    
    // Check if contract exists
    const code = await provider.getCode(contractAddress);
    const hasContract = code !== '0x';
    
    console.log(`\nContract exists: ${hasContract ? '✅ YES' : '❌ NO'}`);
    console.log(`Code length: ${code.length} bytes`);
    
    if (hasContract) {
      console.log('\n🧪 TESTING CONTRACT FUNCTIONALITY...');
      
      // Load simple contract ABI
      const simpleAbi = [
        'function getStats() view returns (uint256, address)',
        'function trades() view returns (uint256)',
        'function owner() view returns (address)',
        'function executeTrade(uint256 amount)'
      ];
      
      const contract = new ethers.Contract(contractAddress, simpleAbi, provider);
      
      try {
        const stats = await contract.getStats();
        console.log(`✅ Contract is functional!`);
        console.log(`   Trades: ${stats[0]}`);
        console.log(`   Owner: ${stats[1]}`);
        
        const trades = await contract.trades();
        console.log(`   Trade count: ${trades}`);
        
        return {
          success: true,
          address: contractAddress,
          functional: true,
          trades: stats[0].toString(),
          owner: stats[1]
        };
        
      } catch (error) {
        console.log(`⚠️ Contract exists but may not be functional`);
        console.log(`   Error: ${error.message.substring(0, 100)}...`);
        
        return {
          success: true,
          address: contractAddress,
          functional: false,
          error: error.message
        };
      }
    } else {
      return {
        success: false,
        address: contractAddress,
        error: 'Contract not found'
      };
    }
    
  } catch (error) {
    console.log(`❌ Connection error: ${error.message}`);
    return {
      success: false,
      error: error.message
    };
  }
}

checkBaseContract().then(result => {
  console.log('\n📊 RESULT:');
  console.log(JSON.stringify(result, null, 2));
});