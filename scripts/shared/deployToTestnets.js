/**
 * Deploy to Testnets First - Lower cost, validate strategy
 * Then scale to mainnets once proven
 */

const { ethers } = require('hardhat');
const fs = require('fs');
const path = require('path');

// Testnet configurations for profitable chains
const TESTNET_CONFIGS = {
  baseSepolia: {
    chainId: 84532,
    name: 'Base Sepolia',
    rpc: 'https://sepolia.base.org',
    gasToken: 'ETH',
    explorerUrl: 'https://sepolia.basescan.org',
    faucet: 'https://coinbase.com/faucets/base-ethereum-goerli-faucet',
    opportunity: 'HIGH', // New chain, low competition
    competition: 2
  },
  arbitrumSepolia: {
    chainId: 421614, 
    name: 'Arbitrum Sepolia',
    rpc: 'https://sepolia-rollup.arbitrum.io/rpc',
    gasToken: 'ETH',
    explorerUrl: 'https://sepolia.arbiscan.io',
    faucet: 'https://faucet.quicknode.com/arbitrum/sepolia',
    opportunity: 'HIGH',
    competition: 2
  },
  polygonAmoy: {
    chainId: 80002,
    name: 'Polygon Amoy',
    rpc: 'https://rpc-amoy.polygon.technology',
    gasToken: 'MATIC',
    explorerUrl: 'https://amoy.polygonscan.com',
    faucet: 'https://faucet.polygon.technology',
    opportunity: 'MEDIUM', // Already deployed here
    competition: 5
  },
  sepoliaEth: {
    chainId: 11155111,
    name: 'Ethereum Sepolia',
    rpc: 'https://ethereum-sepolia.blockpi.network/v1/rpc/public',
    gasToken: 'ETH',
    explorerUrl: 'https://sepolia.etherscan.io',
    faucet: 'https://sepoliafaucet.com',
    opportunity: 'LOW', // High competition even on testnet
    competition: 8
  }
};

const CONTRACT_NAME = 'UltraCompetitiveArbitrage';

class TestnetDeployer {
  constructor() {
    this.deployments = {};
    this.errors = {};
  }

  async deployToTestnets() {
    console.log('🧪 TESTNET DEPLOYMENT STRATEGY');
    console.log('==============================');
    console.log('💡 Testing on low-cost networks before mainnet scaling');
    
    // Priority order: highest opportunity, lowest cost
    const deploymentOrder = ['baseSepolia', 'arbitrumSepolia', 'polygonAmoy'];
    
    for (const chainName of deploymentOrder) {
      try {
        console.log(`\n🔥 Deploying to ${chainName}...`);
        await this.deployToTestnet(chainName);
        
        // Small delay between deployments
        await new Promise(resolve => setTimeout(resolve, 5000));
      } catch (error) {
        console.error(`❌ Failed ${chainName}:`, error.message);
        this.errors[chainName] = error.message;
        
        // Continue with other deployments
        continue;
      }
    }

    await this.generateTestnetReport();
  }

  async deployToTestnet(chainName) {
    const config = TESTNET_CONFIGS[chainName];
    if (!config) {
      throw new Error(`Testnet ${chainName} not configured`);
    }

    console.log(`📋 Chain: ${config.name} (ID: ${config.chainId})`);
    console.log(`⚡ Competition Level: ${config.competition}/10`);
    console.log(`🎯 Opportunity Level: ${config.opportunity}`);

    // Connect to testnet
    let provider;
    try {
      provider = new ethers.JsonRpcProvider(config.rpc);
      const network = await provider.getNetwork();
      console.log(`✅ Connected to ${config.name}`);
    } catch (error) {
      throw new Error(`RPC connection failed: ${error.message}`);
    }

    // Setup wallet
    const privateKey = process.env.PRIVATE_KEY;
    if (!privateKey) {
      throw new Error('PRIVATE_KEY not set');
    }
    
    const wallet = new ethers.Wallet(privateKey, provider);
    
    // Check balance
    const balance = await wallet.provider.getBalance(wallet.address);
    const formattedBalance = ethers.formatEther(balance);
    console.log(`💰 Balance: ${formattedBalance} ${config.gasToken}`);
    
    const minimumBalance = chainName === 'polygonAmoy' ? '0.1' : '0.001';
    if (parseFloat(formattedBalance) < parseFloat(minimumBalance)) {
      console.log(`⚠️ Insufficient balance. Need ${minimumBalance} ${config.gasToken}`);
      console.log(`🔗 Get testnet tokens: ${config.faucet}`);
      throw new Error(`Insufficient ${config.gasToken}. Use faucet: ${config.faucet}`);
    }

    // Deploy contract
    console.log(`🔨 Compiling ${CONTRACT_NAME}...`);
    const contractFactory = await ethers.getContractFactory(CONTRACT_NAME, wallet);
    
    console.log('⛽ Estimating gas...');
    const gasPrice = await provider.getFeeData();
    
    console.log('🚀 Deploying...');
    const contract = await contractFactory.deploy({
      gasPrice: gasPrice.gasPrice
    });

    await contract.waitForDeployment();
    const contractAddress = await contract.getAddress();
    
    console.log(`✅ Deployed: ${contractAddress}`);
    console.log(`🔗 Explorer: ${config.explorerUrl}/address/${contractAddress}`);

    // Test contract
    try {
      const owner = await contract.owner();
      console.log(`👤 Owner: ${owner}`);
      console.log('✅ Contract verified');
    } catch (error) {
      console.warn(`⚠️ Contract test failed: ${error.message}`);
    }

    // Save deployment
    const deploymentInfo = {
      timestamp: new Date().toISOString(),
      network: config.name,
      chainId: config.chainId,
      contractAddress: contractAddress,
      explorerUrl: `${config.explorerUrl}/address/${contractAddress}`,
      deployerAddress: wallet.address,
      deploymentTxHash: contract.deploymentTransaction().hash,
      opportunity: config.opportunity,
      competition: config.competition,
      faucet: config.faucet
    };

    this.deployments[chainName] = deploymentInfo;
    
    // Save individual file
    const fileName = `${chainName}-testnet-deployment.json`;
    fs.writeFileSync(fileName, JSON.stringify(deploymentInfo, null, 2));
    
    console.log(`📄 Saved: ${fileName}`);
    return deploymentInfo;
  }

  async generateTestnetReport() {
    console.log('\n🎯 TESTNET DEPLOYMENT REPORT');
    console.log('============================');

    const successful = Object.keys(this.deployments);
    const failed = Object.keys(this.errors);

    console.log(`✅ Successful: ${successful.length}`);
    console.log(`❌ Failed: ${failed.length}`);

    if (successful.length > 0) {
      console.log('\n📋 DEPLOYED CONTRACTS:');
      successful.forEach(chain => {
        const deployment = this.deployments[chain];
        console.log(`\n🔗 ${deployment.network}`);
        console.log(`   📍 ${deployment.contractAddress}`);
        console.log(`   🎯 Opportunity: ${deployment.opportunity}`);
        console.log(`   ⚡ Competition: ${deployment.competition}/10`);
        console.log(`   🔗 ${deployment.explorerUrl}`);
      });

      console.log('\n🚀 NEXT STEPS:');
      console.log('1. 🧪 Test the contracts with small amounts');
      console.log('2. 📊 Monitor performance for 24-48 hours');  
      console.log('3. 💰 Scale to mainnet on best performing chains');
      console.log('4. 🔄 Update coordinatorService to use new contracts');
    }

    if (failed.length > 0) {
      console.log('\n❌ FAILED DEPLOYMENTS:');
      failed.forEach(chain => {
        const config = TESTNET_CONFIGS[chain];
        console.log(`\n🔗 ${chain}: ${this.errors[chain]}`);
        if (config && config.faucet) {
          console.log(`   💧 Faucet: ${config.faucet}`);
        }
      });
    }

    // Save master report
    const report = {
      timestamp: new Date().toISOString(),
      summary: {
        successful: successful.length,
        failed: failed.length,
        totalAttempted: successful.length + failed.length
      },
      deployments: this.deployments,
      errors: this.errors,
      nextSteps: [
        'Test contracts with small amounts',
        'Monitor performance 24-48 hours',
        'Scale to mainnet on best chains',
        'Update coordinatorService'
      ]
    };

    fs.writeFileSync('testnet-deployment-report.json', JSON.stringify(report, null, 2));
    console.log('\n📄 Report saved: testnet-deployment-report.json');
  }
}

async function main() {
  const deployer = new TestnetDeployer();
  await deployer.deployToTestnets();
}

if (require.main === module) {
  main()
    .then(() => console.log('\n🎉 Testnet deployment completed!'))
    .catch(error => {
      console.error('💥 Error:', error);
      process.exit(1);
    });
}

module.exports = { TestnetDeployer };