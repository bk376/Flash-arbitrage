/**
 * Test ultra-minimal deployment
 */

const { ethers } = require('ethers');
const fs = require('fs');

const compiled = JSON.parse(fs.readFileSync('ultra-compiled.json', 'utf8'));

async function testDeploy() {
  try {
    console.log('🧪 TESTING ULTRA-MINIMAL DEPLOYMENT');
    console.log('===================================');
    
    // Test on Arbitrum Sepolia
    const provider = new ethers.JsonRpcProvider('https://sepolia-rollup.arbitrum.io/rpc');
    const privateKey = 'f5819fdef7eb3dd44998234fc7ca53840c8ad190f59fc1d9a704dd267d4ddfc8';
    const wallet = new ethers.Wallet(privateKey, provider);
    
    console.log(`🔑 Deployer: ${wallet.address}`);
    
    const balance = await provider.getBalance(wallet.address);
    console.log(`💰 Balance: ${ethers.formatEther(balance)} ETH`);
    
    const nonce = await provider.getTransactionCount(wallet.address);
    console.log(`🔢 Nonce: ${nonce}`);
    
    // Create factory
    const factory = new ethers.ContractFactory(compiled.abi, compiled.bytecode, wallet);
    
    console.log(`⚡ Deploying ultra-simple contract...`);
    console.log(`📊 Bytecode size: ${compiled.bytecode.length} chars`);
    
    // Deploy with minimal gas
    const contract = await factory.deploy({
      gasLimit: 100000,
      gasPrice: ethers.parseUnits('0.1', 'gwei')
    });
    
    console.log(`📝 TX: ${contract.deploymentTransaction().hash}`);
    console.log(`⏳ Waiting for confirmation...`);
    
    await contract.waitForDeployment();
    const contractAddress = await contract.getAddress();
    
    console.log(`✅ SUCCESS!`);
    console.log(`   Address: ${contractAddress}`);
    console.log(`   Explorer: https://sepolia.arbiscan.io/address/${contractAddress}`);
    
    // Test functionality
    console.log(`\n🧪 Testing contract...`);
    const initialCount = await contract.count();
    console.log(`   Initial count: ${initialCount}`);
    
    // Increment counter
    const incrementTx = await contract.increment({
      gasLimit: 50000,
      gasPrice: ethers.parseUnits('0.1', 'gwei')
    });
    await incrementTx.wait();
    
    const newCount = await contract.count();
    console.log(`   New count: ${newCount}`);
    console.log(`   Increment TX: ${incrementTx.hash}`);
    
    if (newCount > initialCount) {
      console.log(`🎉 CONTRACT FULLY FUNCTIONAL!`);
      return { success: true, address: contractAddress };
    } else {
      console.log(`❌ Contract not working properly`);
      return { success: false, error: 'Function calls not working' };
    }
    
  } catch (error) {
    console.log(`❌ Test failed: ${error.message}`);
    return { success: false, error: error.message };
  }
}

testDeploy();