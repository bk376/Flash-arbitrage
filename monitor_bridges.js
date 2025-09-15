/**
 * Monitor bridge completion and auto-deploy when ready
 */

const { ethers } = require('ethers');
const { execSync } = require('child_process');

const TESTNETS = {
  baseTestnet: {
    name: 'Base Sepolia',
    rpc: 'https://sepolia.base.org',
    chainId: 84532
  },
  arbitrumTestnet: {
    name: 'Arbitrum Sepolia',
    rpc: 'https://sepolia-rollup.arbitrum.io/rpc',
    chainId: 421614
  },
  scrollTestnet: {
    name: 'Scroll Sepolia',
    rpc: 'https://sepolia-rpc.scroll.io',
    chainId: 534351
  },
  lineaTestnet: {
    name: 'Linea Sepolia',
    rpc: 'https://rpc.sepolia.linea.build',
    chainId: 59141
  }
};

async function checkAndDeploy() {
  console.log(`\\n🔍 Checking bridge completion... ${new Date().toLocaleTimeString()}`);
  
  const privateKey = 'f5819fdef7eb3dd44998234fc7ca53840c8ad190f59fc1d9a704dd267d4ddfc8';
  
  for (const [testnetKey, testnetConfig] of Object.entries(TESTNETS)) {
    try {
      const provider = new ethers.JsonRpcProvider(testnetConfig.rpc);
      const wallet = new ethers.Wallet(privateKey, provider);
      const balance = await provider.getBalance(wallet.address);
      const balanceEth = ethers.formatEther(balance);
      
      if (balance > 0) {
        console.log(`🎉 ${testnetConfig.name}: ${balanceEth} ETH - DEPLOYING NOW!`);
        
        try {
          // Deploy using our simple deployment script
          execSync(`PRIVATE_KEY=${privateKey} node deploy_simple.js`, {
            env: { 
              ...process.env, 
              PRIVATE_KEY: privateKey,
              TARGET_NETWORK: testnetKey
            },
            stdio: 'inherit'
          });
          
          console.log(`✅ ${testnetConfig.name} deployment completed!`);
          
          // Remove from monitoring list
          delete TESTNETS[testnetKey];
          
        } catch (error) {
          console.log(`❌ ${testnetConfig.name} deployment failed: ${error.message}`);
        }
      } else {
        console.log(`⏳ ${testnetConfig.name}: Still waiting for bridge...`);
      }
      
    } catch (error) {
      console.log(`❌ ${testnetConfig.name}: Connection error`);
    }
  }
  
  if (Object.keys(TESTNETS).length === 0) {
    console.log(`\\n🎉 ALL BRIDGES COMPLETED AND DEPLOYED!`);
    process.exit(0);
  }
}

console.log(`🌉 BRIDGE MONITOR STARTED`);
console.log(`========================`);
console.log(`Monitoring: Base, Arbitrum, Scroll, Linea`);
console.log(`Will auto-deploy when bridges complete...`);

// Check every 60 seconds
checkAndDeploy();
const interval = setInterval(checkAndDeploy, 60000);

// Stop after 30 minutes
setTimeout(() => {
  clearInterval(interval);
  console.log(`\\n⏰ Monitoring stopped after 30 minutes`);
  console.log(`Run 'node check_balances.js' to check manually`);
  process.exit(0);
}, 30 * 60 * 1000);