/**
 * Deploy contracts with unique addresses using CREATE2 or dummy transactions
 */

const { ethers } = require('ethers');
const fs = require('fs');

const compiled = JSON.parse(fs.readFileSync('simple-compiled.json', 'utf8'));

const TESTNETS = {
  arbitrumTestnet: {
    name: 'Arbitrum Sepolia',
    rpc: 'https://sepolia-rollup.arbitrum.io/rpc',
    chainId: 421614,
    salt: 'arbitrum_2025',
    gasPrice: '15'
  },
  scrollTestnet: {
    name: 'Scroll Sepolia',
    rpc: 'https://sepolia-rpc.scroll.io', 
    chainId: 534351,
    salt: 'scroll_2025',
    gasPrice: '2'
  },
  baseTestnet: {
    name: 'Base Sepolia',
    rpc: 'https://sepolia.base.org',
    chainId: 84532,
    salt: 'base_2025',
    gasPrice: '1'
  }
};

async function deployWithUniqueness(testnetKey) {
  try {
    const testnet = TESTNETS[testnetKey];
    console.log(`🚀 UNIQUE DEPLOY: ${testnet.name.toUpperCase()}`);
    console.log('='.repeat(40));
    
    const provider = new ethers.JsonRpcProvider(testnet.rpc);
    const privateKey = 'f5819fdef7eb3dd44998234fc7ca53840c8ad190f59fc1d9a704dd267d4ddfc8';
    const wallet = new ethers.Wallet(privateKey, provider);
    
    console.log(`🔑 Deployer: ${wallet.address}`);
    
    // Check current nonce
    const currentNonce = await provider.getTransactionCount(wallet.address);
    console.log(`🔢 Current nonce: ${currentNonce}`);
    
    // Send a tiny dummy transaction to increment nonce if needed
    if (currentNonce < 3) {
      console.log(`⚡ Sending dummy transaction to increment nonce...`);
      const dummyTx = await wallet.sendTransaction({
        to: wallet.address, // Send to self
        value: 1, // 1 wei
        gasLimit: 21000,
        gasPrice: ethers.parseUnits(testnet.gasPrice, 'gwei')
      });
      await dummyTx.wait();
      console.log(`   Dummy TX: ${dummyTx.hash}`);
    }
    
    // Check new nonce
    const newNonce = await provider.getTransactionCount(wallet.address);
    const predictedAddress = ethers.getCreateAddress({
      from: wallet.address,
      nonce: newNonce
    });
    console.log(`🔢 New nonce: ${newNonce}`);
    console.log(`🎯 New predicted address: ${predictedAddress}`);
    
    // Check balance
    const balance = await provider.getBalance(wallet.address);
    console.log(`💰 Balance: ${ethers.formatEther(balance)} ETH`);
    
    // Deploy contract
    const factory = new ethers.ContractFactory(compiled.abi, compiled.bytecode, wallet);
    
    console.log(`⚡ Deploying contract...`);
    const contract = await factory.deploy({
      gasLimit: 300000,
      gasPrice: ethers.parseUnits(testnet.gasPrice, 'gwei')
    });
    
    console.log(`📝 TX: ${contract.deploymentTransaction().hash}`);
    console.log(`⏳ Waiting for confirmation...`);
    
    await contract.waitForDeployment();
    const contractAddress = await contract.getAddress();
    
    console.log(`✅ SUCCESS!`);
    console.log(`   Address: ${contractAddress}`);
    console.log(`   Expected: ${predictedAddress}`);
    console.log(`   Match: ${contractAddress === predictedAddress ? 'YES' : 'NO'}`);
    
    // Test contract functionality
    console.log(`\n🧪 Testing contract...`);
    const stats = await contract.getStats();
    console.log(`   Trades: ${stats[0]}`);
    console.log(`   Owner: ${stats[1]}`);
    
    // Execute test trade
    const testTx = await contract.executeTrade(
      ethers.parseEther("0.001"),
      {
        gasLimit: 100000,
        gasPrice: ethers.parseUnits(testnet.gasPrice, 'gwei')
      }
    );
    await testTx.wait();
    console.log(`   Test trade TX: ${testTx.hash}`);
    
    // Check updated stats
    const newStats = await contract.getStats();
    console.log(`   Updated trades: ${newStats[0]}`);
    
    // Save deployment info
    const deploymentInfo = {
      timestamp: new Date().toISOString(),
      testnet: testnetKey,
      network: testnet.name,
      chainId: testnet.chainId,
      contractAddress,
      deploymentTxHash: contract.deploymentTransaction().hash,
      testTxHash: testTx.hash,
      nonce: newNonce,
      working: true
    };
    
    fs.writeFileSync(`${testnetKey}-working.json`, JSON.stringify(deploymentInfo, null, 2));
    console.log(`💾 Saved: ${testnetKey}-working.json`);
    
    return {
      success: true,
      testnet: testnetKey,
      address: contractAddress,
      working: true
    };
    
  } catch (error) {
    console.log(`❌ Failed: ${error.message}`);
    return {
      success: false,
      testnet: testnetKey,
      error: error.message
    };
  }
}

// Deploy to specific testnet or all
const target = process.argv[2];

async function deployAll() {
  if (target && TESTNETS[target]) {
    const result = await deployWithUniqueness(target);
    console.log(`\n${result.success ? '✅' : '❌'} Final result: ${result.success ? result.address : result.error}`);
  } else {
    console.log('🚀 DEPLOYING WITH UNIQUE ADDRESSES');
    console.log('==================================');
    
    for (const testnetKey of Object.keys(TESTNETS)) {
      const result = await deployWithUniqueness(testnetKey);
      console.log(`${result.success ? '✅' : '❌'} ${testnetKey}: ${result.success ? result.address : result.error}\n`);
      
      if (result.success) {
        console.log('⏳ Waiting 10 seconds before next deployment...\n');
        await new Promise(resolve => setTimeout(resolve, 10000));
      }
    }
  }
}

deployAll();