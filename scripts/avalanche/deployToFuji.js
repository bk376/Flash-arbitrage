/**
 * Deploy OptimizedArbitrage to Avalanche Fuji Testnet
 * Safe testing environment before mainnet deployment
 */

const { ethers } = require("hardhat");
const fs = require('fs');

async function main() {
  console.log("🏔️ DEPLOYING TO AVALANCHE FUJI TESTNET");
  console.log("=====================================");
  
  const [deployer] = await ethers.getSigners();
  console.log("📝 Deploying with account:", deployer.address);
  
  const balance = await ethers.provider.getBalance(deployer.address);
  console.log("💰 Account balance:", ethers.formatEther(balance), "AVAX");
  
  if (parseFloat(ethers.formatEther(balance)) < 1) {
    console.log("⚠️ Low AVAX balance!");
    console.log("💡 Get testnet AVAX from: https://faucet.avax.network/");
    console.log("💡 Or from Core wallet: https://core.app/tools/testnet-faucet");
  }
  
  // Get current gas price
  const feeData = await ethers.provider.getFeeData();
  console.log("⛽ Current gas price:", ethers.formatUnits(feeData.gasPrice, "gwei"), "gwei");
  
  try {
    console.log("\\n🔄 Deploying OptimizedArbitrage to Fuji testnet...");
    
    const OptimizedArbitrage = await ethers.getContractFactory("OptimizedArbitrage");
    
    // Estimate deployment gas
    const deploymentData = OptimizedArbitrage.getDeployTransaction();
    const estimatedGas = await ethers.provider.estimateGas(deploymentData);
    const estimatedCost = estimatedGas * feeData.gasPrice;
    
    console.log("📊 Estimated deployment gas:", estimatedGas.toString());
    console.log("💸 Estimated deployment cost:", ethers.formatEther(estimatedCost), "AVAX");
    
    // Deploy contract
    console.log("\\n⏳ Deploying contract...");
    const contract = await OptimizedArbitrage.deploy();
    
    console.log("⌛ Waiting for deployment confirmation...");
    await contract.waitForDeployment();
    
    const contractAddress = await contract.getAddress();
    console.log("✅ OptimizedArbitrage deployed to Fuji:", contractAddress);
    
    // Verify network
    const network = await ethers.provider.getNetwork();
    console.log("🌐 Network confirmed:", network.name, "Chain ID:", network.chainId.toString());
    
    if (network.chainId.toString() !== "43113") {
      console.log("⚠️ WARNING: Not on Fuji testnet (expected chain ID: 43113)");
    }
    
    // Test basic contract functions
    console.log("\\n🧪 Testing contract functionality...");
    
    const owner = await contract.owner();
    console.log("👤 Contract owner:", owner);
    
    const stats = await contract.stats();
    console.log("📊 Initial stats:", {
      totalTrades: stats.totalTrades.toString(),
      successfulTrades: stats.successfulTrades.toString(), 
      totalProfit: ethers.formatEther(stats.totalProfit)
    });
    
    // Test Fuji-specific configuration
    console.log("\\n🔧 Fuji Testnet Configuration:");
    console.log("   Trader Joe Router: 0xd7f655E3376cE2D7A2b08fF01Eb3B1023191A901");
    console.log("   Pangolin Router: 0x2D99ABD9008Dc933ff5c0CD271B88309593aB921");
    console.log("   WAVAX: 0xd00ae08403B9bbb9124bB305C09058E32C39A48c");
    console.log("   USDC: 0x5425890298aed601595a70AB815c96711a31Bc65");
    
    // Save deployment info
    const deploymentInfo = {
      contractAddress: contractAddress,
      deployer: deployer.address,
      network: "avalanche-fuji",
      chainId: network.chainId.toString(),
      timestamp: new Date().toISOString(),
      gasUsed: estimatedGas.toString(),
      transactionHash: contract.deploymentTransaction()?.hash || "unknown",
      contractType: "OptimizedArbitrage",
      testnet: true,
      features: [
        "Gas optimized",
        "MEV protection", 
        "Slippage protection",
        "Multi-DEX support",
        "Emergency stop",
        "Testnet deployment"
      ],
      fujiConfiguration: {
        traderJoeRouter: "0xd7f655E3376cE2D7A2b08fF01Eb3B1023191A901",
        pangolinRouter: "0x2D99ABD9008Dc933ff5c0CD271B88309593aB921",
        aavePool: "0xb47673b7a73D78743AFF1487AF69dBB5763F00cA",
        wavax: "0xd00ae08403B9bbb9124bB305C09058E32C39A48c",
        usdc: "0x5425890298aed601595a70AB815c96711a31Bc65"
      }
    };
    
    fs.writeFileSync('fuji-deployment.json', JSON.stringify(deploymentInfo, null, 2));
    console.log("\\n💾 Fuji deployment info saved to fuji-deployment.json");
    
    console.log("\\n📊 Fuji Deployment Summary:");
    console.log("===========================");
    console.log("Contract Address:", contractAddress);
    console.log("Network: Avalanche Fuji Testnet");
    console.log("Chain ID:", network.chainId.toString());
    console.log("Deployer:", deployer.address);
    console.log("Gas Used:", estimatedGas.toString());
    console.log("Contract Type: OptimizedArbitrage (Testnet)");
    
    console.log("\\n🎯 Next Steps:");
    console.log("1. Update .env with testnet contract address:");
    console.log(`   FUJI_CONTRACT_ADDRESS=${contractAddress}`);
    console.log("2. Test with Fuji scanner:");
    console.log("   npm run test:fuji");
    console.log("3. Get testnet tokens from faucets:");
    console.log("   - AVAX: https://faucet.avax.network/");
    console.log("   - USDC: Use DEX to swap some AVAX");
    console.log("4. Run small test trades to validate");
    console.log("5. Monitor for 24 hours before mainnet");
    
    console.log("\\n🏔️ Fuji testnet deployment complete!");
    console.log("Ready for safe testing with testnet tokens.");
    
  } catch (error) {
    console.error("❌ Fuji deployment failed:", error.message);
    if (error.transaction) {
      console.error("Transaction hash:", error.transaction.hash);
    }
    if (error.message.includes("insufficient funds")) {
      console.error("💡 Get testnet AVAX from: https://faucet.avax.network/");
    }
    console.error("💡 Check network configuration and try again");
    process.exit(1);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });