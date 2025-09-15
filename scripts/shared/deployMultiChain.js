/**
 * Multi-Chain Deployment Script
 * Deploy the MEV arbitrage contract to multiple chains for maximum profit potential
 */

const { ethers } = require('hardhat');
const fs = require('fs');
const path = require('path');
const { 
  getDeploymentPriority, 
  getChainConfig, 
  validateChainForArbitrage,
  getOpportunityScore 
} = require('../src/chains/multiChainConfig');

// Contract to deploy (your proven profitable contract)
const CONTRACT_NAME = 'UltraCompetitiveArbitrage';

class MultiChainDeployer {
  constructor() {
    this.deployments = {};
    this.gasEstimates = {};
    this.errors = {};
  }

  /**
   * Deploy to all priority chains
   */
  async deployToAllChains() {
    console.log('🚀 MULTI-CHAIN DEPLOYMENT STARTING');
    console.log('===================================');
    
    const deploymentOrder = getDeploymentPriority();
    
    for (const chainName of deploymentOrder) {
      try {
        console.log(`\n🔥 Deploying to ${chainName.toUpperCase()}...`);
        await this.deployToChain(chainName);
        
        // Wait between deployments to avoid rate limits
        if (deploymentOrder.indexOf(chainName) < deploymentOrder.length - 1) {
          console.log('⏳ Waiting 10 seconds before next deployment...');
          await new Promise(resolve => setTimeout(resolve, 10000));
        }
      } catch (error) {
        console.error(`❌ Failed to deploy to ${chainName}:`, error.message);
        this.errors[chainName] = error.message;
        continue; // Continue with other chains
      }
    }

    await this.generateDeploymentReport();
  }

  /**
   * Deploy to a specific chain
   */
  async deployToChain(chainName) {
    const chainConfig = getChainConfig(chainName);
    if (!chainConfig) {
      throw new Error(`Chain ${chainName} not configured`);
    }

    // Validate chain is ready for arbitrage
    const validation = validateChainForArbitrage(chainName);
    if (!validation.valid) {
      throw new Error(`Chain validation failed: ${validation.reason}`);
    }

    console.log(`📋 Chain: ${chainConfig.name} (ID: ${chainConfig.chainId})`);
    console.log(`⚡ Competition Level: ${chainConfig.competition}/10`);
    console.log(`🎯 Opportunity Score: ${getOpportunityScore(chainName)}x`);

    // Set up provider for this chain
    let provider;
    try {
      provider = new ethers.JsonRpcProvider(chainConfig.rpc);
      await provider.getNetwork(); // Test connection
      console.log(`✅ Connected to ${chainName} RPC`);
    } catch (error) {
      throw new Error(`RPC connection failed: ${error.message}`);
    }

    // Get deployer wallet
    let wallet;
    try {
      const privateKey = process.env.PRIVATE_KEY;
      if (!privateKey) {
        throw new Error('PRIVATE_KEY environment variable not set');
      }
      wallet = new ethers.Wallet(privateKey, provider);
      
      // Check balance
      const balance = await wallet.provider.getBalance(wallet.address);
      const gasToken = chainConfig.gasToken;
      console.log(`💰 Deployer Balance: ${ethers.formatEther(balance)} ${gasToken}`);
      
      if (balance < ethers.parseEther('0.001')) {
        throw new Error(`Insufficient ${gasToken} balance for deployment`);
      }
    } catch (error) {
      throw new Error(`Wallet setup failed: ${error.message}`);
    }

    // Compile and deploy contract
    console.log(`🔨 Compiling ${CONTRACT_NAME}...`);
    
    let contractFactory;
    try {
      contractFactory = await ethers.getContractFactory(CONTRACT_NAME, wallet);
    } catch (error) {
      throw new Error(`Contract compilation failed: ${error.message}`);
    }

    // Estimate gas
    console.log('⛽ Estimating deployment gas...');
    let gasEstimate;
    try {
      gasEstimate = await contractFactory.getDeployTransaction().estimateGas();
      this.gasEstimates[chainName] = gasEstimate;
      console.log(`⛽ Estimated Gas: ${gasEstimate.toString()}`);
    } catch (error) {
      console.warn(`⚠️ Gas estimation failed: ${error.message}`);
      gasEstimate = ethers.parseUnits('2000000', 'wei'); // Fallback
    }

    // Deploy with optimized gas settings
    console.log('🚀 Deploying contract...');
    const gasPrice = await provider.getFeeData();
    
    const deploymentTx = await contractFactory.deploy({
      gasLimit: Math.floor(Number(gasEstimate) * chainConfig.gasMultiplier),
      gasPrice: gasPrice.gasPrice
    });

    console.log(`📝 Deployment TX: ${deploymentTx.deploymentTransaction().hash}`);
    console.log('⏳ Waiting for confirmation...');

    // Wait for deployment
    const contract = await deploymentTx.waitForDeployment();
    const contractAddress = await contract.getAddress();
    
    console.log(`✅ Contract deployed to: ${contractAddress}`);

    // Test the contract
    console.log('🧪 Testing contract functionality...');
    try {
      const owner = await contract.owner();
      console.log(`👤 Contract Owner: ${owner}`);
      
      const stats = await contract.getStats();
      console.log(`📊 Initial Stats - Trades: ${stats[0]}, Volume: ${stats[1]}`);
      
      console.log('✅ Contract functionality verified');
    } catch (error) {
      console.warn(`⚠️ Contract test failed: ${error.message}`);
    }

    // Save deployment info
    const deploymentInfo = {
      timestamp: new Date().toISOString(),
      network: chainConfig.name,
      chainId: chainConfig.chainId,
      contractAddress: contractAddress,
      deployerAddress: wallet.address,
      deploymentTxHash: deploymentTx.deploymentTransaction().hash,
      gasUsed: gasEstimate.toString(),
      opportunityScore: getOpportunityScore(chainName),
      competitionLevel: chainConfig.competition,
      contractAbi: contractFactory.interface.formatJson()
    };

    this.deployments[chainName] = deploymentInfo;

    // Save to individual file
    const deploymentFile = path.join(__dirname, '..', `${chainName}-deployment.json`);
    fs.writeFileSync(deploymentFile, JSON.stringify(deploymentInfo, null, 2));
    
    console.log(`✅ ${chainName.toUpperCase()} DEPLOYMENT COMPLETE!`);
    console.log(`📄 Deployment saved to: ${deploymentFile}`);
    
    return deploymentInfo;
  }

  /**
   * Generate comprehensive deployment report
   */
  async generateDeploymentReport() {
    console.log('\n🎯 MULTI-CHAIN DEPLOYMENT REPORT');
    console.log('=================================');

    const successfulDeployments = Object.keys(this.deployments);
    const failedDeployments = Object.keys(this.errors);

    console.log(`✅ Successful Deployments: ${successfulDeployments.length}`);
    console.log(`❌ Failed Deployments: ${failedDeployments.length}`);

    if (successfulDeployments.length > 0) {
      console.log('\n📋 DEPLOYED CONTRACTS:');
      successfulDeployments.forEach(chainName => {
        const deployment = this.deployments[chainName];
        console.log(`\n🔗 ${deployment.network}`);
        console.log(`   Address: ${deployment.contractAddress}`);
        console.log(`   Chain ID: ${deployment.chainId}`);
        console.log(`   Opportunity Score: ${deployment.opportunityScore}x`);
        console.log(`   Competition: ${deployment.competitionLevel}/10`);
        console.log(`   TX Hash: ${deployment.deploymentTxHash}`);
      });
    }

    if (failedDeployments.length > 0) {
      console.log('\n❌ DEPLOYMENT FAILURES:');
      failedDeployments.forEach(chainName => {
        console.log(`\n🔗 ${chainName}: ${this.errors[chainName]}`);
      });
    }

    // Calculate profit potential
    const totalOpportunityScore = successfulDeployments.reduce((sum, chainName) => {
      return sum + getOpportunityScore(chainName);
    }, 0);

    console.log('\n💰 PROFIT POTENTIAL ANALYSIS:');
    console.log(`🎯 Total Opportunity Score: ${totalOpportunityScore}x`);
    console.log(`📈 Expected Performance Increase: ${((totalOpportunityScore - 1) * 100).toFixed(0)}%`);
    
    if (successfulDeployments.length > 0) {
      console.log('🚀 Your MEV empire is now live on multiple chains!');
      console.log('💎 Start the coordinatorService to begin cross-chain profit generation');
    }

    // Save master deployment file
    const masterDeployment = {
      timestamp: new Date().toISOString(),
      totalDeployments: successfulDeployments.length,
      successfulChains: successfulDeployments,
      failedChains: failedDeployments,
      deployments: this.deployments,
      errors: this.errors,
      totalOpportunityScore: totalOpportunityScore,
      expectedPerformanceIncrease: `${((totalOpportunityScore - 1) * 100).toFixed(0)}%`
    };

    const masterFile = path.join(__dirname, '..', 'multi-chain-deployment.json');
    fs.writeFileSync(masterFile, JSON.stringify(masterDeployment, null, 2));
    
    console.log(`\n📄 Master deployment report saved to: ${masterFile}`);
  }
}

// Main execution
async function main() {
  const deployer = new MultiChainDeployer();
  
  try {
    await deployer.deployToAllChains();
  } catch (error) {
    console.error('💥 Deployment process failed:', error);
    process.exit(1);
  }
}

// Run if called directly
if (require.main === module) {
  main()
    .then(() => {
      console.log('\n🎉 Multi-chain deployment process completed!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 Fatal error:', error);
      process.exit(1);
    });
}

module.exports = { MultiChainDeployer };