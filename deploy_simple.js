/**
 * Simple deployment script using properly compiled contract
 */

const { ethers } = require('ethers');
const fs = require('fs');

// Load compiled contract
const compiled = JSON.parse(fs.readFileSync('compiled-contract.json', 'utf8'));

// Multi-testnet support
const TESTNETS = {
  polygonTestnet: {
    name: 'Polygon Amoy Testnet',
    rpc: 'https://rpc-amoy.polygon.technology',
    chainId: 80002,
    explorer: 'https://amoy.polygonscan.com'
  },
  scrollTestnet: {
    name: 'Scroll Sepolia Testnet',
    rpc: 'https://sepolia-rpc.scroll.io',
    chainId: 534351,
    explorer: 'https://sepolia.scrollscan.com'
  },
  arbitrumTestnet: {
    name: 'Arbitrum Sepolia Testnet',
    rpc: 'https://sepolia-rollup.arbitrum.io/rpc',
    chainId: 421614,
    explorer: 'https://sepolia.arbiscan.io'
  },
  baseTestnet: {
    name: 'Base Sepolia Testnet',
    rpc: 'https://sepolia.base.org',
    chainId: 84532,
    explorer: 'https://sepolia.basescan.org'
  }
};

async function deployToTestnet(testnetKey = 'polygonTestnet') {
  try {
    const testnet = TESTNETS[testnetKey];
    if (!testnet) {
      console.log(`❌ Unknown testnet: ${testnetKey}`);
      return false;
    }

    console.log(`🚀 DEPLOYING TO ${testnet.name.toUpperCase()}`);
    console.log('='.repeat(testnet.name.length + 16));
    
    // Use private key from environment
    const privateKey = process.env.PRIVATE_KEY || 'f5819fdef7eb3dd44998234fc7ca53840c8ad190f59fc1d9a704dd267d4ddfc8';
    
    // Create provider and wallet
    const provider = new ethers.JsonRpcProvider(testnet.rpc);
    const wallet = new ethers.Wallet(privateKey, provider);
    
    console.log(`🔑 Deployer: ${wallet.address}`);
    
    // Check network connection
    const network = await provider.getNetwork();
    console.log(`✅ Connected to chain ID: ${network.chainId}`);
    
    // Check wallet balance
    const balance = await provider.getBalance(wallet.address);
    const balanceEth = ethers.formatEther(balance);
    console.log(`💰 Wallet balance: ${balanceEth} MATIC`);
    
    if (balance === 0n) {
      console.log(`❌ No MATIC found. Need testnet tokens.`);
      return false;
    }
    
    // Create contract factory
    const contractFactory = new ethers.ContractFactory(
      compiled.abi,
      compiled.bytecode,
      wallet
    );
    
    console.log(`⚡ Deploying TestnetArbitrage contract...`);
    
    // Deploy contract with very low gas for testnet
    const gasPrice = testnet.chainId === 80002 ? 
      ethers.parseUnits('1', 'gwei') :  // Polygon Amoy - very low
      ethers.parseUnits('0.1', 'gwei');  // Other testnets - ultra low
      
    const contract = await contractFactory.deploy({
      gasLimit: 500000,  // Reduced gas limit
      gasPrice: gasPrice
    });
    
    console.log(`📝 Transaction hash: ${contract.deploymentTransaction().hash}`);
    console.log(`⏳ Waiting for deployment confirmation...`);
    
    await contract.waitForDeployment();
    
    const contractAddress = await contract.getAddress();
    
    console.log(`\\n✅ CONTRACT DEPLOYED SUCCESSFULLY!`);
    console.log(`   Address: ${contractAddress}`);
    console.log(`   Explorer: ${testnet.explorer}/address/${contractAddress}`);
    
    // Test contract functionality
    console.log(`\\n🧪 Testing contract functionality...`);
    const stats = await contract.getStats();
    console.log(`   Initial trades: ${stats[0]}`);
    console.log(`   Initial volume: ${stats[1]}`);
    console.log(`   Owner: ${stats[2]}`);
    
    // Test arbitrage execution
    console.log(`\\n⚡ Testing arbitrage execution...`);
    const arbTx = await contract.executeArbitrage(
      "0x1234567890123456789012345678901234567890", // Mock token A
      "0x0987654321098765432109876543210987654321", // Mock token B
      ethers.parseEther("0.001"), // 0.001 MATIC
      0, // Min amount out
      { gasLimit: 100000, gasPrice: gasPrice }
    );
    
    console.log(`   Transaction: ${arbTx.hash}`);
    await arbTx.wait();
    console.log(`   ✅ Arbitrage test successful!`);
    
    // Check updated stats
    const newStats = await contract.getStats();
    console.log(`   Updated trades: ${newStats[0]}`);
    console.log(`   Updated volume: ${ethers.formatEther(newStats[1])} MATIC`);
    
    // Save deployment info
    const deploymentInfo = {
      timestamp: new Date().toISOString(),
      network: testnet.name,
      chainId: testnet.chainId,
      contractAddress,
      explorerUrl: `${testnet.explorer}/address/${contractAddress}`,
      deployerAddress: wallet.address,
      deploymentTxHash: contract.deploymentTransaction().hash,
      testTxHash: arbTx.hash,
      contractAbi: compiled.abi
    };
    
    const filename = `${testnetKey}-deployment.json`;
    fs.writeFileSync(filename, JSON.stringify(deploymentInfo, null, 2));
    
    console.log(`\\n💾 Deployment info saved to ${filename}`);
    console.log(`\\n🎉 DEPLOYMENT COMPLETE!`);
    console.log(`\\n🎯 NEXT STEPS:`);
    console.log(`1. Update MEV scanner with contract address: ${contractAddress}`);
    console.log(`2. Start real testnet MEV scanning`);
    console.log(`3. Monitor contract events on explorer`);
    
    return { success: true, contractAddress, testnetKey };
    
  } catch (error) {
    console.log(`❌ Deployment failed: ${error.message}`);
    return { success: false, error: error.message, testnetKey };
  }
}

// Get testnet from command line argument
const testnetArg = process.argv[2] || 'polygonTestnet';

// Run deployment
deployToTestnet(testnetArg).then(result => {
  if (result.success) {
    console.log(`\\n✅ Successfully deployed to ${result.testnetKey}: ${result.contractAddress}`);
  } else {
    console.log(`\\n❌ Failed to deploy to ${result.testnetKey}: ${result.error}`);
  }
  process.exit(result.success ? 0 : 1);
});