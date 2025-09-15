/**
 * Reliable Multi-Chain Deployment
 * Deploy your proven profitable contract to high-opportunity chains
 */

const { ethers } = require('hardhat');
const fs = require('fs');

// Target chains with good balances and opportunities
const TARGET_CHAINS = {
  base_sepolia: {
    name: 'Base Sepolia',
    chainId: 84532,
    rpc: 'https://sepolia.base.org',
    explorer: 'https://sepolia.basescan.org',
    gasToken: 'ETH',
    opportunity: 'HIGH',
    minBalance: '0.001' // ETH
  },
  arbitrum_sepolia: {
    name: 'Arbitrum Sepolia', 
    chainId: 421614,
    rpc: 'https://sepolia-rollup.arbitrum.io/rpc',
    explorer: 'https://sepolia.arbiscan.io',
    gasToken: 'ETH',
    opportunity: 'HIGH',
    minBalance: '0.001' // ETH
  },
  polygon_mumbai: {
    name: 'Polygon Mumbai',
    chainId: 80001,
    rpc: 'https://rpc-mumbai.maticvigil.com',
    explorer: 'https://mumbai.polygonscan.com',
    gasToken: 'MATIC',
    opportunity: 'MEDIUM',
    minBalance: '0.1' // MATIC
  }
};

// Use your proven contract
const CONTRACT_NAME = 'UltraMinimalArbitrage'; // Simpler, more reliable

class ReliableDeployer {
  constructor() {
    this.successes = [];
    this.failures = [];
  }

  async deployToChains() {
    console.log('🚀 RELIABLE MULTI-CHAIN DEPLOYMENT');
    console.log('==================================');
    console.log('💡 Using proven UltraMinimalArbitrage contract');

    for (const [chainKey, config] of Object.entries(TARGET_CHAINS)) {
      console.log(`\n🔥 Deploying to ${config.name}...`);
      
      try {
        const result = await this.deployToChain(chainKey, config);
        this.successes.push({ chainKey, config, ...result });
        console.log(`✅ ${config.name} deployment SUCCESS!`);
        
        // Wait between deployments
        await this.sleep(3000);
        
      } catch (error) {
        console.error(`❌ ${config.name} failed:`, error.message);
        this.failures.push({ chainKey, config, error: error.message });
        continue;
      }
    }

    this.generateReport();
  }

  async deployToChain(chainKey, config) {
    console.log(`📋 Chain: ${config.name} (${config.chainId})`);
    console.log(`🎯 Opportunity: ${config.opportunity}`);

    // Setup provider
    const provider = new ethers.JsonRpcProvider(config.rpc);
    
    // Test connection
    try {
      await provider.getNetwork();
      console.log('✅ RPC connection established');
    } catch (error) {
      throw new Error(`RPC connection failed: ${error.message}`);
    }

    // Setup wallet
    const privateKey = process.env.PRIVATE_KEY;
    if (!privateKey) {
      throw new Error('PRIVATE_KEY not set');
    }

    const wallet = new ethers.Wallet(privateKey, provider);
    console.log(`👤 Deployer: ${wallet.address}`);

    // Check balance
    const balance = await provider.getBalance(wallet.address);
    const balanceFormatted = ethers.formatEther(balance);
    console.log(`💰 Balance: ${balanceFormatted} ${config.gasToken}`);

    if (parseFloat(balanceFormatted) < parseFloat(config.minBalance)) {
      throw new Error(`Insufficient balance. Need ${config.minBalance} ${config.gasToken}`);
    }

    // Deploy contract with minimal complexity
    console.log('🔨 Preparing deployment...');
    
    let contractFactory;
    try {
      contractFactory = await ethers.getContractFactory(CONTRACT_NAME, wallet);
      console.log('✅ Contract factory created');
    } catch (error) {
      throw new Error(`Contract compilation failed: ${error.message}`);
    }

    // Get gas price
    const feeData = await provider.getFeeData();
    console.log(`⛽ Gas price: ${ethers.formatUnits(feeData.gasPrice, 'gwei')} gwei`);

    // Deploy with conservative gas settings
    console.log('🚀 Deploying contract...');
    
    const deployTransaction = await contractFactory.deploy({
      gasPrice: feeData.gasPrice,
      gasLimit: 2000000 // Conservative limit
    });

    console.log(`📝 TX Hash: ${deployTransaction.deploymentTransaction().hash}`);
    console.log('⏳ Waiting for confirmation...');

    // Wait for deployment
    await deployTransaction.waitForDeployment();
    const contractAddress = await deployTransaction.getAddress();

    console.log(`🎉 Contract deployed: ${contractAddress}`);
    console.log(`🔗 Explorer: ${config.explorer}/address/${contractAddress}`);

    // Basic contract test
    try {
      const owner = await deployTransaction.owner();
      console.log(`👤 Contract owner: ${owner}`);
      console.log('✅ Contract is functional');
    } catch (error) {
      console.warn(`⚠️ Contract test warning: ${error.message}`);
    }

    // Save deployment info
    const deploymentInfo = {
      timestamp: new Date().toISOString(),
      network: config.name,
      chainId: config.chainId,
      contractAddress: contractAddress,
      explorerUrl: `${config.explorer}/address/${contractAddress}`,
      deployerAddress: wallet.address,
      deploymentTxHash: deployTransaction.deploymentTransaction().hash,
      opportunity: config.opportunity,
      gasUsed: '~2000000', // Estimate
      status: 'SUCCESS'
    };

    // Save individual deployment file
    const filename = `${chainKey.replace('_', '-')}-deployment.json`;
    fs.writeFileSync(filename, JSON.stringify(deploymentInfo, null, 2));
    console.log(`📄 Saved: ${filename}`);

    return deploymentInfo;
  }

  generateReport() {
    console.log('\n🎯 DEPLOYMENT REPORT');
    console.log('====================');
    console.log(`✅ Successful deployments: ${this.successes.length}`);
    console.log(`❌ Failed deployments: ${this.failures.length}`);

    if (this.successes.length > 0) {
      console.log('\n🏆 SUCCESSFUL DEPLOYMENTS:');
      this.successes.forEach(({ config, contractAddress, explorerUrl }) => {
        console.log(`\n🔗 ${config.name}`);
        console.log(`   📍 ${contractAddress}`);
        console.log(`   🎯 Opportunity: ${config.opportunity}`);
        console.log(`   🔗 ${explorerUrl}`);
      });

      console.log('\n🚀 NEXT STEPS:');
      console.log('1. Update coordinatorService with new contract addresses');
      console.log('2. Start monitoring these chains for MEV opportunities');
      console.log('3. Scale capital allocation based on performance');

      // Calculate total opportunity expansion
      const highOpportunityChains = this.successes.filter(s => s.config.opportunity === 'HIGH').length;
      console.log(`\n💎 You now have contracts on ${this.successes.length} chains!`);
      console.log(`⚡ ${highOpportunityChains} high-opportunity chains activated`);
    }

    if (this.failures.length > 0) {
      console.log('\n❌ FAILED DEPLOYMENTS:');
      this.failures.forEach(({ config, error }) => {
        console.log(`\n🔗 ${config.name}: ${error}`);
      });

      console.log('\n💡 RETRY SUGGESTIONS:');
      console.log('- Get testnet tokens from faucets');
      console.log('- Check RPC endpoint status');
      console.log('- Try again during lower network congestion');
    }

    // Save master report
    const masterReport = {
      timestamp: new Date().toISOString(),
      summary: {
        attempted: this.successes.length + this.failures.length,
        successful: this.successes.length,
        failed: this.failures.length
      },
      successes: this.successes,
      failures: this.failures
    };

    fs.writeFileSync('multi-chain-deployment-report.json', JSON.stringify(masterReport, null, 2));
    console.log('\n📄 Master report: multi-chain-deployment-report.json');
  }

  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

async function main() {
  const deployer = new ReliableDeployer();
  await deployer.deployToChains();
}

if (require.main === module) {
  main()
    .then(() => {
      console.log('\n🎉 Multi-chain deployment completed!');
      process.exit(0);
    })
    .catch(error => {
      console.error('💥 Fatal error:', error);
      process.exit(1);
    });
}

module.exports = { ReliableDeployer };