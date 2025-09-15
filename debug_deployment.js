/**
 * Debug deployment issues across testnets
 * Check why we get same addresses and execution failures
 */

const { ethers } = require('ethers');
const fs = require('fs');

const compiled = JSON.parse(fs.readFileSync('simple-compiled.json', 'utf8'));

const TESTNETS = {
  arbitrumTestnet: {
    name: 'Arbitrum Sepolia',
    rpc: 'https://sepolia-rollup.arbitrum.io/rpc',
    chainId: 421614
  },
  scrollTestnet: {
    name: 'Scroll Sepolia', 
    rpc: 'https://sepolia-rpc.scroll.io',
    chainId: 534351
  },
  baseTestnet: {
    name: 'Base Sepolia',
    rpc: 'https://sepolia.base.org',
    chainId: 84532
  }
};

async function debugTestnet(testnetKey, testnetConfig) {
  try {
    console.log(`\n🔍 DEBUGGING: ${testnetConfig.name}`);
    console.log('='.repeat(40));
    
    const provider = new ethers.JsonRpcProvider(testnetConfig.rpc);
    const privateKey = 'f5819fdef7eb3dd44998234fc7ca53840c8ad190f59fc1d9a704dd267d4ddfc8';
    const wallet = new ethers.Wallet(privateKey, provider);
    
    // Check connection
    const network = await provider.getNetwork();
    console.log(`📡 Connected to chain ID: ${network.chainId}`);
    
    // Check balance
    const balance = await provider.getBalance(wallet.address);
    console.log(`💰 Balance: ${ethers.formatEther(balance)} ETH`);
    
    // Check nonce
    const nonce = await provider.getTransactionCount(wallet.address);
    console.log(`🔢 Nonce: ${nonce}`);
    
    // Predict contract address
    const predictedAddress = ethers.getCreateAddress({
      from: wallet.address,
      nonce: nonce
    });
    console.log(`🎯 Predicted address: ${predictedAddress}`);
    
    // Check if predicted address already has code
    const existingCode = await provider.getCode(predictedAddress);
    const hasExistingCode = existingCode !== '0x';
    console.log(`📝 Address has code: ${hasExistingCode ? 'YES' : 'NO'}`);
    
    if (hasExistingCode) {
      console.log(`⚠️  Address already used! Code length: ${existingCode.length}`);
      
      // Try to interact with existing contract
      try {
        const existingContract = new ethers.Contract(
          predictedAddress,
          compiled.abi,
          provider
        );
        const stats = await existingContract.getStats();
        console.log(`✅ Existing contract works! Trades: ${stats[0]}, Owner: ${stats[1]}`);
      } catch (error) {
        console.log(`❌ Existing contract not functional: ${error.message.substring(0, 50)}...`);
      }
    }
    
    // Check gas price
    const feeData = await provider.getFeeData();
    console.log(`⛽ Gas Price: ${ethers.formatUnits(feeData.gasPrice || 0n, 'gwei')} gwei`);
    console.log(`⛽ Max Fee: ${ethers.formatUnits(feeData.maxFeePerGas || 0n, 'gwei')} gwei`);
    
    // Estimate gas for deployment
    const factory = new ethers.ContractFactory(compiled.abi, compiled.bytecode, wallet);
    try {
      const gasEstimate = await factory.getDeployTransaction().estimateGas?.(provider);
      console.log(`📊 Gas estimate: ${gasEstimate}`);
    } catch (error) {
      console.log(`❌ Gas estimation failed: ${error.message.substring(0, 50)}...`);
    }
    
    return {
      testnet: testnetKey,
      chainId: network.chainId,
      balance: ethers.formatEther(balance),
      nonce,
      predictedAddress,
      hasExistingCode,
      gasPrice: ethers.formatUnits(feeData.gasPrice || 0n, 'gwei')
    };
    
  } catch (error) {
    console.log(`❌ Debug failed: ${error.message}`);
    return {
      testnet: testnetKey,
      error: error.message
    };
  }
}

async function debugAllTestnets() {
  console.log('🐛 DEBUGGING TESTNET DEPLOYMENTS');
  console.log('================================');
  
  const results = [];
  
  for (const [testnetKey, testnetConfig] of Object.entries(TESTNETS)) {
    const result = await debugTestnet(testnetKey, testnetConfig);
    results.push(result);
  }
  
  console.log('\n📊 DEBUG SUMMARY');
  console.log('================');
  
  results.forEach(r => {
    if (r.error) {
      console.log(`❌ ${r.testnet}: ${r.error}`);
    } else {
      console.log(`${r.hasExistingCode ? '⚠️' : '✅'} ${r.testnet}:`);
      console.log(`   Chain: ${r.chainId}`);
      console.log(`   Balance: ${r.balance} ETH`);
      console.log(`   Nonce: ${r.nonce}`);
      console.log(`   Address: ${r.predictedAddress}`);
      console.log(`   Has Code: ${r.hasExistingCode}`);
      console.log(`   Gas Price: ${r.gasPrice} gwei`);
    }
  });
  
  // Check if all predicted addresses are the same
  const addresses = results.filter(r => !r.error).map(r => r.predictedAddress);
  const uniqueAddresses = [...new Set(addresses)];
  
  console.log(`\n🎯 Address Analysis:`);
  console.log(`   Predicted addresses: ${addresses.length}`);
  console.log(`   Unique addresses: ${uniqueAddresses.length}`);
  
  if (uniqueAddresses.length === 1) {
    console.log(`   ⚠️  All chains predict SAME address: ${uniqueAddresses[0]}`);
    console.log(`   💡 This explains the deployment conflicts!`);
  } else {
    console.log(`   ✅ Addresses are different (good)`);
  }
}

debugAllTestnets();