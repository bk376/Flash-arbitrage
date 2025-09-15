/**
 * Minimal deployment script for testnet contracts
 * Ultra-low gas, maximum success rate
 */

const { ethers } = require('ethers');
const fs = require('fs');

// Load simple compiled contract
const compiled = JSON.parse(fs.readFileSync('simple-compiled.json', 'utf8'));

const TESTNETS = {
  baseTestnet: {
    name: 'Base Sepolia',
    rpc: 'https://sepolia.base.org',
    chainId: 84532,
    explorer: 'https://sepolia.basescan.org'
  },
  arbitrumTestnet: {
    name: 'Arbitrum Sepolia',
    rpc: 'https://sepolia-rollup.arbitrum.io/rpc',
    chainId: 421614,
    explorer: 'https://sepolia.arbiscan.io'
  },
  scrollTestnet: {
    name: 'Scroll Sepolia',
    rpc: 'https://sepolia-rpc.scroll.io',
    chainId: 534351,
    explorer: 'https://sepolia.scrollscan.com'
  }
};

async function deployMinimal(testnetKey) {
  try {
    const testnet = TESTNETS[testnetKey];
    if (!testnet) {
      console.log(`❌ Unknown testnet: ${testnetKey}`);
      return false;
    }

    console.log(`🚀 MINIMAL DEPLOY: ${testnet.name.toUpperCase()}`);
    console.log('='.repeat(40));
    
    const privateKey = 'f5819fdef7eb3dd44998234fc7ca53840c8ad190f59fc1d9a704dd267d4ddfc8';
    const provider = new ethers.JsonRpcProvider(testnet.rpc);
    const wallet = new ethers.Wallet(privateKey, provider);
    
    console.log(`🔑 Deployer: ${wallet.address}`);
    
    // Check balance
    const balance = await provider.getBalance(wallet.address);
    const balanceEth = ethers.formatEther(balance);
    console.log(`💰 Balance: ${balanceEth} ETH`);
    
    if (balance === 0n) {
      console.log(`❌ No funds`);
      return false;
    }
    
    // Create factory with minimal gas
    const contractFactory = new ethers.ContractFactory(
      compiled.abi,
      compiled.bytecode,
      wallet
    );
    
    console.log(`⚡ Deploying with minimal gas...`);
    
    // Network-appropriate gas settings
    let gasSettings;
    if (testnet.chainId === 84532) { // Base Sepolia
      gasSettings = {
        gasLimit: 200000,
        gasPrice: ethers.parseUnits('120', 'gwei') // High for Base
      };
    } else if (testnet.chainId === 421614) { // Arbitrum Sepolia
      gasSettings = {
        gasLimit: 200000,
        gasPrice: ethers.parseUnits('15', 'gwei') // Medium for Arbitrum
      };
    } else { // Scroll Sepolia
      gasSettings = {
        gasLimit: 200000,
        gasPrice: ethers.parseUnits('2', 'gwei') // Low for Scroll
      };
    }
    
    const contract = await contractFactory.deploy(gasSettings);
    
    console.log(`📝 TX: ${contract.deploymentTransaction().hash}`);
    console.log(`⏳ Waiting...`);
    
    await contract.waitForDeployment();
    const contractAddress = await contract.getAddress();
    
    console.log(`✅ SUCCESS!`);
    console.log(`   Address: ${contractAddress}`);
    console.log(`   Explorer: ${testnet.explorer}/address/${contractAddress}`);
    
    // Test contract
    const stats = await contract.getStats();
    console.log(`   Trades: ${stats[0]}`);
    console.log(`   Owner: ${stats[1]}`);
    
    // Test execution with appropriate gas
    const testGasPrice = gasSettings.gasPrice;
    const testTx = await contract.executeTrade(
      ethers.parseEther("0.001"),
      { gasLimit: 50000, gasPrice: testGasPrice }
    );
    await testTx.wait();
    console.log(`   Test TX: ${testTx.hash}`);
    
    // Save deployment
    const deploymentInfo = {
      timestamp: new Date().toISOString(),
      network: testnet.name,
      chainId: testnet.chainId,
      contractAddress,
      explorerUrl: `${testnet.explorer}/address/${contractAddress}`,
      deploymentTxHash: contract.deploymentTransaction().hash,
      testTxHash: testTx.hash
    };
    
    fs.writeFileSync(`${testnetKey}-simple.json`, JSON.stringify(deploymentInfo, null, 2));
    console.log(`💾 Saved: ${testnetKey}-simple.json`);
    
    return { success: true, address: contractAddress, testnet: testnetKey };
    
  } catch (error) {
    console.log(`❌ Failed: ${error.message}`);
    return { success: false, error: error.message, testnet: testnetKey };
  }
}

// Get testnet from argument or deploy to all
const target = process.argv[2];

async function deployAll() {
  if (target && TESTNETS[target]) {
    // Deploy to specific testnet
    const result = await deployMinimal(target);
    console.log(`\n${result.success ? '✅' : '❌'} ${target}: ${result.success ? result.address : result.error}`);
  } else {
    // Deploy to all testnets
    console.log('🚀 DEPLOYING TO ALL TESTNETS WITH TOKENS');
    console.log('=========================================');
    
    for (const testnetKey of Object.keys(TESTNETS)) {
      console.log(`\n${testnetKey}:`);
      const result = await deployMinimal(testnetKey);
      console.log(`${result.success ? '✅' : '❌'} ${result.success ? result.address : result.error}`);
      
      // Wait between deployments
      if (result.success) {
        console.log('⏳ Waiting 5 seconds before next deployment...');
        await new Promise(resolve => setTimeout(resolve, 5000));
      }
    }
  }
}

deployAll();