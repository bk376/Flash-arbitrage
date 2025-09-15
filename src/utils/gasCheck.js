const { ethers } = require('ethers');

/**
 * Check if wallet has sufficient MATIC for gas fees
 */
async function checkGasBalance(provider, walletAddress) {
  try {
    const balance = await provider.getBalance(walletAddress);
    const maticBalance = parseFloat(ethers.formatEther(balance));
    
    const minimumMatic = 0.1; // Need at least 0.1 MATIC
    
    console.log(`💰 Current MATIC balance: ${maticBalance.toFixed(4)} MATIC`);
    
    if (maticBalance < minimumMatic) {
      console.log("❌ Insufficient MATIC for gas fees!");
      console.log(`   Needed: ~${minimumMatic} MATIC ($${(minimumMatic * 0.8).toFixed(2)})`);
      console.log("\n💡 Get free MATIC:");
      console.log("1. 🎁 Polygon Gas Station: https://wallet.polygon.technology/gas-swap/");
      console.log("2. 🔄 Swap WETH→MATIC on QuickSwap: https://quickswap.exchange/");
      console.log("3. 🚰 Polygon Faucet: https://faucet.polygon.technology/");
      console.log("\n📋 After getting MATIC, run deployment again!");
      return false;
    }
    
    console.log(`✅ Sufficient MATIC for gas fees!`);
    
    // Estimate deployment cost
    const gasPrice = await provider.getFeeData();
    const gasPriceGwei = parseFloat(ethers.formatUnits(gasPrice.gasPrice, 'gwei'));
    const estimatedDeploymentCost = (gasPriceGwei * 2500000) / 1e9; // ~2.5M gas for deployment
    const costUSD = estimatedDeploymentCost * 0.8; // Assuming $0.8 per MATIC
    
    console.log(`⛽ Current gas price: ${gasPriceGwei.toFixed(2)} gwei`);
    console.log(`💸 Estimated deployment cost: ${estimatedDeploymentCost.toFixed(4)} MATIC (~$${costUSD.toFixed(2)})`);
    
    if (maticBalance < estimatedDeploymentCost * 2) {
      console.log("⚠️  Low MATIC balance. Consider getting more for safe deployment.");
    }
    
    return true;
  } catch (error) {
    console.error("❌ Failed to check gas balance:", error.message);
    return false;
  }
}

/**
 * Check WETH balance and suggest conversion
 */
async function checkWETHBalance(provider, walletAddress) {
  try {
    const wethAddress = '0x7ceB23fD6bC0adD59E62ac25578270cFf1b9f619'; // WETH on Polygon
    
    const wethContract = new ethers.Contract(
      wethAddress,
      ['function balanceOf(address) view returns (uint256)'],
      provider
    );
    
    const wethBalance = await wethContract.balanceOf(walletAddress);
    const wethAmount = parseFloat(ethers.formatEther(wethBalance));
    
    console.log(`🪙 WETH balance: ${wethAmount.toFixed(6)} WETH`);
    
    if (wethAmount > 0) {
      const wethValueUSD = wethAmount * 2500; // Rough ETH price
      console.log(`💵 WETH value: ~$${wethValueUSD.toFixed(2)}`);
      
      if (wethAmount >= 0.002) { // At least $5 worth
        console.log("✅ Good WETH balance for arbitrage trading!");
        console.log("💡 You can use this WETH for flashloan arbitrage once deployed.");
      } else {
        console.log("⚠️  Low WETH balance. Consider getting more for profitable arbitrage.");
      }
      
      return true;
    } else {
      console.log("❌ No WETH found. You'll need WETH or USDC for arbitrage.");
      return false;
    }
    
  } catch (error) {
    console.error("Failed to check WETH balance:", error.message);
    return false;
  }
}

/**
 * Full wallet check before deployment
 */
async function preDeploymentCheck(provider, walletAddress) {
  console.log("🔍 Checking wallet readiness for deployment...\n");
  
  const hasGas = await checkGasBalance(provider, walletAddress);
  console.log("");
  const hasWETH = await checkWETHBalance(provider, walletAddress);
  
  console.log("\n" + "=".repeat(50));
  
  if (hasGas && hasWETH) {
    console.log("🎉 Wallet ready for deployment and trading!");
    return true;
  } else if (hasWETH && !hasGas) {
    console.log("⏳ Get MATIC first, then deploy!");
    return false;
  } else if (hasGas && !hasWETH) {
    console.log("⚠️  Can deploy but need WETH/USDC for trading!");
    return true; // Can still deploy
  } else {
    console.log("❌ Need both MATIC and WETH before starting!");
    return false;
  }
}

module.exports = {
  checkGasBalance,
  checkWETHBalance,
  preDeploymentCheck
};