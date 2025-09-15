const { ethers } = require("hardhat");
const { preDeploymentCheck } = require("../src/utils/gasCheck");

async function main() {
  console.log("🚀 Deploying FlashloanArbitrage contract...");
  
  // Get deployer account
  const signers = await ethers.getSigners();
  
  if (signers.length === 0) {
    console.error("❌ No signers found! Make sure PRIVATE_KEY is set in .env");
    process.exit(1);
  }
  
  const deployer = signers[0];
  console.log("📝 Deploying with account:", deployer.address);
  
  // Pre-deployment wallet check
  const walletReady = await preDeploymentCheck(deployer.provider, deployer.address);
  
  if (!walletReady) {
    console.log("\n❌ Wallet not ready for deployment!");
    console.log("📋 Follow the instructions above to get MATIC and try again.");
    process.exit(1);
  }
  
  console.log("\n✅ Wallet checks passed! Proceeding with deployment...\n");
  
  // Deploy the contract
  const FlashloanArbitrage = await ethers.getContractFactory("FlashloanArbitrage");
  
  console.log("⏳ Deploying contract...");
  const contract = await FlashloanArbitrage.deploy();
  
  console.log("⌛ Waiting for deployment confirmation...");
  await contract.waitForDeployment();
  
  const contractAddress = await contract.getAddress();
  console.log("✅ FlashloanArbitrage deployed to:", contractAddress);
  
  // Save deployment info
  const deploymentInfo = {
    contractAddress: contractAddress,
    deployer: deployer.address,
    network: "polygon",
    timestamp: new Date().toISOString(),
    gasUsed: "Estimated ~2.5M gas",
    transactionHash: contract.deploymentTransaction()?.hash
  };
  
  console.log("\n📊 Deployment Summary:");
  console.log("==========================================");
  console.log("Contract Address:", deploymentInfo.contractAddress);
  console.log("Deployer:", deploymentInfo.deployer);
  console.log("Network:", deploymentInfo.network);
  console.log("Transaction Hash:", deploymentInfo.transactionHash);
  console.log("==========================================");
  
  // Save to file
  const fs = require('fs');
  fs.writeFileSync(
    'deployment.json', 
    JSON.stringify(deploymentInfo, null, 2)
  );
  
  console.log("\n💾 Deployment info saved to deployment.json");
  
  // Instructions for next steps
  console.log("\n🎯 Next Steps:");
  console.log("1. Add the contract address to your .env file:");
  console.log(`   CONTRACT_ADDRESS=${contractAddress}`);
  console.log("2. Verify the contract on Polygonscan (optional):");
  console.log(`   npx hardhat verify --network polygon ${contractAddress}`);
  console.log("3. Fund your wallet with some USDC for testing");
  console.log("4. Run the scanner to find opportunities:");
  console.log("   npm run scan");
  console.log("5. Start the monitoring bot:");
  console.log("   npm run monitor");
  
  console.log("\n🚀 Ready to start earning from arbitrage!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Deployment failed:", error);
    process.exit(1);
  });