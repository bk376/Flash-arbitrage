/**
 * Deploy OptimizedArbitrage contract
 * Recommended upgrade based on analysis
 */

const { ethers } = require("hardhat");
const fs = require('fs');

async function main() {
  console.log("🚀 DEPLOYING OPTIMIZED ARBITRAGE CONTRACT");
  console.log("=========================================");
  
  const [deployer] = await ethers.getSigners();
  console.log("📝 Deploying with account:", deployer.address);
  
  const balance = await ethers.provider.getBalance(deployer.address);
  console.log("💰 Account balance:", ethers.formatEther(balance), "MATIC");
  
  // Get current gas price
  const feeData = await ethers.provider.getFeeData();
  console.log("⛽ Current gas price:", ethers.formatUnits(feeData.gasPrice, "gwei"), "gwei");
  
  try {
    console.log("\n🔄 Deploying OptimizedArbitrage contract...");
    
    const OptimizedArbitrage = await ethers.getContractFactory("OptimizedArbitrage");
    
    // Estimate deployment gas
    const deploymentData = OptimizedArbitrage.getDeployTransaction();
    const estimatedGas = await ethers.provider.estimateGas(deploymentData);
    const estimatedCost = estimatedGas * feeData.gasPrice;
    
    console.log("📊 Estimated deployment gas:", estimatedGas.toString());
    console.log("💸 Estimated deployment cost:", ethers.formatEther(estimatedCost), "MATIC");
    
    // Deploy contract
    console.log("\n⏳ Deploying contract...");
    const contract = await OptimizedArbitrage.deploy();
    
    console.log("⌛ Waiting for deployment confirmation...");
    await contract.waitForDeployment();
    
    const contractAddress = await contract.getAddress();
    console.log("✅ OptimizedArbitrage deployed to:", contractAddress);
    
    // Test basic contract functions
    console.log("\n🧪 Testing contract functionality...");
    
    const owner = await contract.owner();
    console.log("👤 Contract owner:", owner);
    
    const stats = await contract.stats();
    console.log("📊 Initial stats:", {
      totalTrades: stats.totalTrades.toString(),
      successfulTrades: stats.successfulTrades.toString(),
      totalProfit: ethers.formatEther(stats.totalProfit)
    });
    
    // Save deployment info
    const deploymentInfo = {
      contractAddress: contractAddress,
      deployer: deployer.address,
      network: "polygon",
      timestamp: new Date().toISOString(),
      gasUsed: estimatedGas.toString(),
      transactionHash: contract.deploymentTransaction()?.hash || "unknown",
      contractType: "OptimizedArbitrage",
      features: [
        "Gas optimized",
        "MEV protection", 
        "Slippage protection",
        "5 DEX support",
        "Emergency stop"
      ]
    };
    
    fs.writeFileSync('optimized-deployment.json', JSON.stringify(deploymentInfo, null, 2));
    console.log("\n💾 Deployment info saved to optimized-deployment.json");
    
    console.log("\n📊 Deployment Summary:");
    console.log("======================");
    console.log("Contract Address:", contractAddress);
    console.log("Deployer:", deployer.address);
    console.log("Network: polygon");
    console.log("Gas Used:", estimatedGas.toString());
    console.log("Contract Type: OptimizedArbitrage");
    
    console.log("\n🎯 Next Steps:");
    console.log("1. Update .env with new contract address:");
    console.log(`   CONTRACT_ADDRESS=${contractAddress}`);
    console.log("2. Test with the scanner:");
    console.log("   npm run scan");
    console.log("3. Start monitoring with optimized contract:");
    console.log("   npm run monitor");
    console.log("4. Compare performance with basic contract");
    
    console.log("\n🚀 OptimizedArbitrage ready for enhanced arbitrage!");
    
  } catch (error) {
    console.error("❌ Deployment failed:", error.message);
    if (error.transaction) {
      console.error("Transaction hash:", error.transaction.hash);
    }
    console.error("💡 Try again with higher gas price or check network status");
    process.exit(1);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });