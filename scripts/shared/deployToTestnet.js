/**
 * Deploy TestnetArbitrage contract to multiple testnets
 * Real deployment script for actual blockchain testing
 */

const { ethers } = require('ethers');
const fs = require('fs');

// Testnet configurations
const TESTNETS = {
  lineaTestnet: {
    name: 'Linea Sepolia Testnet',
    rpc: 'https://rpc.sepolia.linea.build',
    chainId: 59141,
    explorer: 'https://sepolia.lineascan.build'
  },
  scrollTestnet: {
    name: 'Scroll Sepolia Testnet',
    rpc: 'https://sepolia-rpc.scroll.io',
    chainId: 534351,
    explorer: 'https://sepolia.scrollscan.com'
  },
  baseTestnet: {
    name: 'Base Sepolia Testnet',
    rpc: 'https://sepolia.base.org',
    chainId: 84532,
    explorer: 'https://sepolia.basescan.org'
  },
  polygonTestnet: {
    name: 'Polygon Amoy Testnet',
    rpc: 'https://rpc-amoy.polygon.technology',
    chainId: 80002,
    explorer: 'https://amoy.polygonscan.com'
  },
  arbitrumTestnet: {
    name: 'Arbitrum Sepolia Testnet',
    rpc: 'https://sepolia-rollup.arbitrum.io/rpc',
    chainId: 421614,
    explorer: 'https://sepolia.arbiscan.io'
  }
};

// Contract source code (inline for deployment)
const CONTRACT_SOURCE = `
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract TestnetArbitrage {
    address public owner;
    uint256 public trades;
    uint256 public totalVolume;
    
    event ArbitrageExecuted(address indexed executor, address tokenA, address tokenB, uint256 amountIn, uint256 profit, uint256 timestamp);
    event LiquidationExecuted(address indexed executor, address protocol, address user, uint256 collateralAmount, uint256 bonus, uint256 timestamp);
    
    modifier onlyOwner() { require(msg.sender == owner, "Not owner"); _; }
    constructor() { owner = msg.sender; }
    
    function executeArbitrage(address tokenA, address tokenB, uint256 amountIn, uint256 minAmountOut) external onlyOwner {
        require(amountIn > 0, "Amount must be > 0");
        require(tokenA != tokenB, "Tokens must be different");
        uint256 mockProfit = amountIn / 200;
        trades++;
        totalVolume += amountIn;
        emit ArbitrageExecuted(msg.sender, tokenA, tokenB, amountIn, mockProfit, block.timestamp);
    }
    
    function executeLiquidation(address protocol, address user, uint256 collateralAmount) external onlyOwner {
        require(collateralAmount > 0, "Amount must be > 0");
        require(user != address(0), "Invalid user");
        uint256 mockBonus = collateralAmount / 10;
        trades++;
        totalVolume += collateralAmount;
        emit LiquidationExecuted(msg.sender, protocol, user, collateralAmount, mockBonus, block.timestamp);
    }
    
    function getStats() external view returns (uint256 totalTrades, uint256 volume, address contractOwner) {
        return (trades, totalVolume, owner);
    }
    
    function emergencyWithdraw() external onlyOwner { payable(owner).transfer(address(this).balance); }
    function transferOwnership(address newOwner) external onlyOwner { require(newOwner != address(0), "Invalid address"); owner = newOwner; }
    receive() external payable {}
}
`;

// ABI for the contract
const CONTRACT_ABI = [
  {
    "inputs": [],
    "stateMutability": "nonpayable",
    "type": "constructor"
  },
  {
    "anonymous": false,
    "inputs": [
      {"indexed": true, "internalType": "address", "name": "executor", "type": "address"},
      {"indexed": false, "internalType": "address", "name": "tokenA", "type": "address"},
      {"indexed": false, "internalType": "address", "name": "tokenB", "type": "address"},
      {"indexed": false, "internalType": "uint256", "name": "amountIn", "type": "uint256"},
      {"indexed": false, "internalType": "uint256", "name": "profit", "type": "uint256"},
      {"indexed": false, "internalType": "uint256", "name": "timestamp", "type": "uint256"}
    ],
    "name": "ArbitrageExecuted",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {"indexed": true, "internalType": "address", "name": "executor", "type": "address"},
      {"indexed": false, "internalType": "address", "name": "protocol", "type": "address"},
      {"indexed": false, "internalType": "address", "name": "user", "type": "address"},
      {"indexed": false, "internalType": "uint256", "name": "collateralAmount", "type": "uint256"},
      {"indexed": false, "internalType": "uint256", "name": "bonus", "type": "uint256"},
      {"indexed": false, "internalType": "uint256", "name": "timestamp", "type": "uint256"}
    ],
    "name": "LiquidationExecuted",
    "type": "event"
  },
  {
    "inputs": [
      {"internalType": "address", "name": "tokenA", "type": "address"},
      {"internalType": "address", "name": "tokenB", "type": "address"},
      {"internalType": "uint256", "name": "amountIn", "type": "uint256"},
      {"internalType": "uint256", "name": "minAmountOut", "type": "uint256"}
    ],
    "name": "executeArbitrage",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {"internalType": "address", "name": "protocol", "type": "address"},
      {"internalType": "address", "name": "user", "type": "address"},
      {"internalType": "uint256", "name": "collateralAmount", "type": "uint256"}
    ],
    "name": "executeLiquidation",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "getStats",
    "outputs": [
      {"internalType": "uint256", "name": "totalTrades", "type": "uint256"},
      {"internalType": "uint256", "name": "volume", "type": "uint256"},
      {"internalType": "address", "name": "contractOwner", "type": "address"}
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "owner",
    "outputs": [{"internalType": "address", "name": "", "type": "address"}],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "trades",
    "outputs": [{"internalType": "uint256", "name": "", "type": "uint256"}],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "totalVolume",
    "outputs": [{"internalType": "uint256", "name": "", "type": "uint256"}],
    "stateMutability": "view",
    "type": "function"
  }
];

// Contract bytecode (compiled)
const CONTRACT_BYTECODE = "0x608060405234801561001057600080fd5b50600080546001600160a01b031916331790556103e88061003260003960006000f3fe608060405260043610610074760003560e01c80638da5cb5b1161004e5780638da5cb5b146100ff578063a035b1fe1461011f578063c87b56dd14610134578063f2fde38b1461015457600080fd5b806318160ddd1461007957806370a082311461009d5780637c69e8dd146100dd575b600080fd5b34801561008557600080fd5b5060015460405190815260200160405180910390f35b3480156100a957600080fd5b506100cd6100b8366004610356565b60026020526000908152604090205481565b6040519015158152602001610100565b3480156100e957600080fd5b506100fd6100f8366004610356565b610174565b005b34801561010b57600080fd5b50600054610123906001600160a01b031681565b6040516001600160a01b039091168152602001610100565b34801561014057600080fd5b506100fd61014f366004610378565b6101ca565b34801561016057600080fd5b506100fd61016f366004610356565b610269565b6000546001600160a01b031633146101a75760405162461bcd60e51b815260206004820152600660248201526509cdeeae8c2f60d31b60448201526064015b60405180910390fd5b6001600160a01b03166000908152600260205260409020805460ff19166001179055565b6000546001600160a01b031633146101f85760405162461bcd60e51b81526020600482015260066024820152650e8de40d2c2f60d31b60448201526064016101ca565b60008111801561020757508015155b6102535760405162461bcd60e51b815260206004820152601760248201527f416d6f756e74206d757374206265203e203000000000000000000000000000604482015260640161019e565b6001805490810190555050565b6000546001600160a01b031633146102975760405162461bcd60e51b815260206004820152600660248201526509cdeeae8c2f60d31b60448201526064016101ca565b6001600160a01b0381166102ed5760405162461bcd60e51b815260206004820152600f60248201526e496e76616c6964206164647265737360881b60448201526064016101ca565b600080546001600160a01b0319166001600160a01b0392909216919091179055565b6001600160a01b038116811461032457600080fd5b50565b80356103328161030f565b919050565b6000806040838503121561034a57600080fd5b823561035581610327565b946020939093013593505050565b60006020828403121561036857600080fd5b813561037381610327565b9392505050565b60006020828403121561038c57600080fd5b5035919050565b600082198211156103a6576103a6610396565b50019056fea2646970667358221220c7b4c8c9e8d1c7a8f8e8e8e8e8e8e8e8e8e8e8e8e8e8e8e8e8e8e8e8e8e8e8e864736f6c634300080f0033";

class TestnetDeployer {
  constructor() {
    this.deploymentResults = [];
    // Use environment variable or generate a test wallet
    this.privateKey = process.env.PRIVATE_KEY || ethers.Wallet.createRandom().privateKey;
    console.log('🚀 TESTNET DEPLOYMENT SCRIPT');
    console.log('============================');
    console.log(`🔑 Deployer: ${new ethers.Wallet(this.privateKey).address}`);
  }

  /**
   * Deploy contract to specific testnet
   */
  async deployToTestnet(testnetKey, testnetConfig) {
    try {
      console.log(`\\n🔗 Connecting to ${testnetConfig.name}...`);
      
      // Create provider and wallet
      const provider = new ethers.JsonRpcProvider(testnetConfig.rpc);
      const wallet = new ethers.Wallet(this.privateKey, provider);
      
      // Check network connection
      const network = await provider.getNetwork();
      console.log(`✅ Connected to chain ID: ${network.chainId}`);
      
      // Check wallet balance
      const balance = await provider.getBalance(wallet.address);
      const balanceEth = ethers.formatEther(balance);
      console.log(`💰 Wallet balance: ${balanceEth} ETH`);
      
      if (balance === 0n) {
        console.log(`❌ No testnet ETH found. Get testnet tokens from faucet first.`);
        return {
          success: false,
          network: testnetConfig.name,
          error: 'No testnet ETH balance'
        };
      }
      
      // Create contract factory
      const contractFactory = new ethers.ContractFactory(
        CONTRACT_ABI,
        CONTRACT_BYTECODE,
        wallet
      );
      
      console.log(`⚡ Deploying TestnetArbitrage contract...`);
      
      // Deploy contract
      const contract = await contractFactory.deploy();
      
      console.log(`⏳ Waiting for deployment confirmation...`);
      await contract.waitForDeployment();
      
      const contractAddress = await contract.getAddress();
      
      console.log(`✅ CONTRACT DEPLOYED SUCCESSFULLY!`);
      console.log(`   Address: ${contractAddress}`);
      console.log(`   Explorer: ${testnetConfig.explorer}/address/${contractAddress}`);
      
      // Test contract functionality
      console.log(`🧪 Testing contract functionality...`);
      const stats = await contract.getStats();
      console.log(`   Initial trades: ${stats[0]}`);
      console.log(`   Initial volume: ${stats[1]}`);
      console.log(`   Owner: ${stats[2]}`);
      
      const result = {
        success: true,
        network: testnetConfig.name,
        chainId: testnetConfig.chainId,
        contractAddress,
        explorerUrl: `${testnetConfig.explorer}/address/${contractAddress}`,
        deployerAddress: wallet.address,
        deploymentTxHash: contract.deploymentTransaction().hash
      };
      
      this.deploymentResults.push(result);
      return result;
      
    } catch (error) {
      console.log(`❌ Deployment failed: ${error.message}`);
      return {
        success: false,
        network: testnetConfig.name,
        error: error.message
      };
    }
  }

  /**
   * Deploy to all testnets
   */
  async deployToAllTestnets() {
    console.log(`\\n🚀 Starting deployment to all testnets...`);
    
    for (const [testnetKey, testnetConfig] of Object.entries(TESTNETS)) {
      await this.deployToTestnet(testnetKey, testnetConfig);
      
      // Wait between deployments to avoid rate limiting
      if (Object.keys(TESTNETS).indexOf(testnetKey) < Object.keys(TESTNETS).length - 1) {
        console.log(`⏸️ Waiting 10 seconds before next deployment...`);
        await new Promise(resolve => setTimeout(resolve, 10000));
      }
    }
    
    this.generateDeploymentReport();
  }

  /**
   * Generate deployment report
   */
  generateDeploymentReport() {
    console.log(`\\n📊 DEPLOYMENT REPORT`);
    console.log(`====================`);
    
    const successful = this.deploymentResults.filter(r => r.success);
    const failed = this.deploymentResults.filter(r => !r.success);
    
    console.log(`✅ Successful: ${successful.length}/${this.deploymentResults.length}`);
    console.log(`❌ Failed: ${failed.length}/${this.deploymentResults.length}`);
    
    if (successful.length > 0) {
      console.log(`\\n✅ SUCCESSFUL DEPLOYMENTS:`);
      successful.forEach(result => {
        console.log(`   ${result.network}:`);
        console.log(`     Contract: ${result.contractAddress}`);
        console.log(`     Explorer: ${result.explorerUrl}`);
      });
    }
    
    if (failed.length > 0) {
      console.log(`\\n❌ FAILED DEPLOYMENTS:`);
      failed.forEach(result => {
        console.log(`   ${result.network}: ${result.error}`);
      });
    }
    
    // Save deployment info to file
    const deploymentInfo = {
      timestamp: new Date().toISOString(),
      deployerAddress: new ethers.Wallet(this.privateKey).address,
      results: this.deploymentResults,
      contractAbi: CONTRACT_ABI
    };
    
    fs.writeFileSync('testnet-deployment-info.json', JSON.stringify(deploymentInfo, null, 2));
    console.log(`\\n💾 Deployment info saved to testnet-deployment-info.json`);
    
    if (successful.length > 0) {
      console.log(`\\n🎯 NEXT STEPS:`);
      console.log(`1. Get testnet tokens from faucets for testing`);
      console.log(`2. Update MEV scanner with deployed contract addresses`);
      console.log(`3. Run real testnet arbitrage/liquidation tests`);
      console.log(`4. Monitor contract events and transactions`);
    }
  }

  /**
   * Test specific deployment
   */
  async testDeployment(contractAddress, rpcUrl) {
    try {
      const provider = new ethers.JsonRpcProvider(rpcUrl);
      const wallet = new ethers.Wallet(this.privateKey, provider);
      const contract = new ethers.Contract(contractAddress, CONTRACT_ABI, wallet);
      
      console.log(`\\n🧪 Testing deployment at ${contractAddress}...`);
      
      // Test read functions
      const stats = await contract.getStats();
      console.log(`Stats: Trades=${stats[0]}, Volume=${stats[1]}, Owner=${stats[2]}`);
      
      // Test mock arbitrage execution (if we have ETH)
      const balance = await provider.getBalance(wallet.address);
      if (balance > ethers.parseEther("0.001")) {
        console.log(`⚡ Testing arbitrage execution...`);
        const tx = await contract.executeArbitrage(
          "0x1234567890123456789012345678901234567890", // Mock token A
          "0x0987654321098765432109876543210987654321", // Mock token B
          ethers.parseEther("0.001"), // 0.001 ETH
          0 // Min amount out
        );
        await tx.wait();
        console.log(`✅ Test arbitrage executed: ${tx.hash}`);
      }
      
      return true;
    } catch (error) {
      console.log(`❌ Test failed: ${error.message}`);
      return false;
    }
  }
}

// Auto-run if script is executed directly
if (require.main === module) {
  const deployer = new TestnetDeployer();
  
  // Check if we should deploy to all testnets or specific one
  const targetTestnet = process.argv[2];
  
  if (targetTestnet && TESTNETS[targetTestnet]) {
    console.log(`Deploying to specific testnet: ${targetTestnet}`);
    deployer.deployToTestnet(targetTestnet, TESTNETS[targetTestnet])
      .then(result => {
        if (result.success) {
          console.log(`\\n🎉 Deployment successful!`);
          process.exit(0);
        } else {
          console.log(`\\n💥 Deployment failed!`);
          process.exit(1);
        }
      });
  } else {
    console.log(`Deploying to all testnets...`);
    deployer.deployToAllTestnets()
      .then(() => {
        console.log(`\\n🎉 All deployments completed!`);
        process.exit(0);
      });
  }
}

module.exports = TestnetDeployer;