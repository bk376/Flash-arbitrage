/**
 * Check balances across all testnets
 */

const { ethers } = require('ethers');

const TESTNETS = {
  lineaTestnet: {
    name: 'Linea Sepolia Testnet',
    rpc: 'https://rpc.sepolia.linea.build',
    chainId: 59141
  },
  scrollTestnet: {
    name: 'Scroll Sepolia Testnet',
    rpc: 'https://sepolia-rpc.scroll.io',
    chainId: 534351
  },
  baseTestnet: {
    name: 'Base Sepolia Testnet',
    rpc: 'https://sepolia.base.org',
    chainId: 84532
  },
  polygonTestnet: {
    name: 'Polygon Amoy Testnet',
    rpc: 'https://rpc-amoy.polygon.technology',
    chainId: 80002
  },
  arbitrumTestnet: {
    name: 'Arbitrum Sepolia Testnet',
    rpc: 'https://sepolia-rollup.arbitrum.io/rpc',
    chainId: 421614
  }
};

async function checkBalance(testnetKey, testnetConfig) {
  try {
    const privateKey = process.env.PRIVATE_KEY || 'f5819fdef7eb3dd44998234fc7ca53840c8ad190f59fc1d9a704dd267d4ddfc8';
    const provider = new ethers.JsonRpcProvider(testnetConfig.rpc);
    const wallet = new ethers.Wallet(privateKey, provider);
    
    const balance = await provider.getBalance(wallet.address);
    const balanceEth = ethers.formatEther(balance);
    
    console.log(`${testnetConfig.name}:`);
    console.log(`  Balance: ${balanceEth} ETH`);
    console.log(`  Status: ${balance > 0 ? '✅ Ready to deploy' : '❌ Need tokens'}`);
    console.log('');
    
    return { testnetKey, name: testnetConfig.name, balance: balanceEth, hasTokens: balance > 0 };
    
  } catch (error) {
    console.log(`${testnetConfig.name}:`);
    console.log(`  Error: ${error.message}`);
    console.log('');
    return { testnetKey, name: testnetConfig.name, balance: '0', hasTokens: false, error: error.message };
  }
}

async function checkAllBalances() {
  console.log('🔍 CHECKING TESTNET BALANCES');
  console.log('============================');
  console.log(`Address: 0x6941B361cF78896A0d753A9aDB5178a3d4fb90C0\n`);
  
  const results = [];
  
  for (const [testnetKey, testnetConfig] of Object.entries(TESTNETS)) {
    const result = await checkBalance(testnetKey, testnetConfig);
    results.push(result);
  }
  
  console.log('📊 SUMMARY:');
  console.log('===========');
  
  const readyToDeploy = results.filter(r => r.hasTokens);
  const needTokens = results.filter(r => !r.hasTokens);
  
  console.log(`✅ Ready to deploy: ${readyToDeploy.length}/${results.length}`);
  readyToDeploy.forEach(r => console.log(`   - ${r.name}: ${r.balance} ETH`));
  
  console.log(`❌ Need tokens: ${needTokens.length}/${results.length}`);
  needTokens.forEach(r => console.log(`   - ${r.name}`));
  
  if (readyToDeploy.length > 0) {
    console.log('\n🚀 NEXT STEPS:');
    console.log('Run deployments for testnets with tokens:');
    readyToDeploy.forEach(r => {
      console.log(`   PRIVATE_KEY=f5819fdef7eb3dd44998234fc7ca53840c8ad190f59fc1d9a704dd267d4ddfc8 node deploy_simple.js ${r.testnetKey}`);
    });
  }
}

checkAllBalances();