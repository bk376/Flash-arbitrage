#!/usr/bin/env node

/**
 * Cloud Deployment Script for Arbitrage Scanner
 * Deploys to Railway (free hosting) with automatic configuration
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

class CloudDeployment {
  constructor() {
    this.projectName = 'arbitrage-scanner';
    this.deploymentPlatform = 'railway';
  }

  /**
   * Deploy to cloud hosting
   */
  async deploy() {
    console.log('☁️ CLOUD DEPLOYMENT FOR ARBITRAGE SCANNER');
    console.log('==========================================');
    console.log('');
    
    try {
      // Check if Railway CLI is installed
      await this.checkRailwayCLI();
      
      // Prepare deployment files
      await this.prepareDeploymentFiles();
      
      // Deploy to Railway
      await this.deployToRailway();
      
      console.log('');
      console.log('✅ DEPLOYMENT SUCCESSFUL!');
      console.log('========================');
      console.log('🚀 Your arbitrage scanner is now running in the cloud!');
      console.log('📊 Monitor it at: https://railway.app/dashboard');
      console.log('📄 View logs: railway logs');
      console.log('');
      console.log('🎯 Expected Performance:');
      console.log('   - 24/7 operation');
      console.log('   - 2-second scan intervals');
      console.log('   - Automatic opportunity detection');
      console.log('   - Real-time profit tracking');
      
    } catch (error) {
      console.error('❌ Deployment failed:', error.message);
      console.log('');
      console.log('🔧 Manual Deployment Steps:');
      console.log('1. Go to https://railway.app');
      console.log('2. Sign up with GitHub');
      console.log('3. Create new project from GitHub repo');
      console.log('4. Set environment variables');
      console.log('5. Deploy automatically');
      process.exit(1);
    }
  }

  /**
   * Check if Railway CLI is installed
   */
  async checkRailwayCLI() {
    try {
      execSync('railway --version', { stdio: 'pipe' });
      console.log('✅ Railway CLI detected');
    } catch (error) {
      console.log('📦 Installing Railway CLI...');
      try {
        execSync('npm install -g @railway/cli', { stdio: 'inherit' });
        console.log('✅ Railway CLI installed');
      } catch (installError) {
        throw new Error('Failed to install Railway CLI. Please install manually: npm install -g @railway/cli');
      }
    }
  }

  /**
   * Prepare deployment files
   */
  async prepareDeploymentFiles() {
    console.log('📋 Preparing deployment files...');
    
    // Ensure package.json has correct start script
    const packageJsonPath = path.join(__dirname, 'package.json');
    const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
    
    if (!packageJson.scripts['start:cloud']) {
      packageJson.scripts['start:cloud'] = 'node src/cloudScanner.js';
      fs.writeFileSync(packageJsonPath, JSON.stringify(packageJson, null, 2));
    }
    
    // Create .env.example for cloud deployment
    const envExample = `# Cloud Deployment Environment Variables
# Copy these to your Railway/Render environment variables

# Network Configuration
POLYGON_RPC=https://polygon-mainnet.g.alchemy.com/v2/pGaOrG3j0JBy2bz-IMia6aWtTO2MSarM
PRIVATE_KEY=your_private_key_here

# Trading Configuration
MIN_PROFIT_USD=0.50
MAX_GAS_COST_USD=0.20
SCAN_INTERVAL_MS=2000

# Environment
NODE_ENV=production

# Optional: Monitoring
TELEGRAM_BOT_TOKEN=your_telegram_bot_token
TELEGRAM_CHAT_ID=your_telegram_chat_id
`;
    
    fs.writeFileSync('.env.cloud', envExample);
    
    console.log('✅ Deployment files prepared');
  }

  /**
   * Deploy to Railway
   */
  async deployToRailway() {
    console.log('🚀 Deploying to Railway...');
    
    try {
      // Check if already logged in
      try {
        execSync('railway whoami', { stdio: 'pipe' });
        console.log('✅ Already logged in to Railway');
      } catch (error) {
        console.log('🔐 Please log in to Railway...');
        console.log('   Opening Railway login page...');
        execSync('railway login', { stdio: 'inherit' });
      }
      
      // Initialize Railway project
      try {
        execSync('railway status', { stdio: 'pipe' });
        console.log('✅ Railway project already linked');
      } catch (error) {
        console.log('🔗 Linking Railway project...');
        execSync('railway link', { stdio: 'inherit' });
      }
      
      // Set environment variables
      console.log('⚙️ Setting environment variables...');
      const envVars = [
        'POLYGON_RPC=https://polygon-mainnet.g.alchemy.com/v2/pGaOrG3j0JBy2bz-IMia6aWtTO2MSarM',
        'MIN_PROFIT_USD=0.50',
        'MAX_GAS_COST_USD=0.20',
        'SCAN_INTERVAL_MS=2000',
        'NODE_ENV=production'
      ];
      
      for (const envVar of envVars) {
        try {
          execSync(`railway variables set ${envVar}`, { stdio: 'pipe' });
        } catch (error) {
          console.log(`⚠️ Could not set ${envVar.split('=')[0]}`);
        }
      }
      
      // Deploy
      console.log('🚀 Deploying...');
      execSync('railway up', { stdio: 'inherit' });
      
      console.log('✅ Deployment completed');
      
    } catch (error) {
      throw new Error(`Railway deployment failed: ${error.message}`);
    }
  }

  /**
   * Show deployment status
   */
  async showStatus() {
    try {
      console.log('📊 DEPLOYMENT STATUS');
      console.log('====================');
      
      execSync('railway status', { stdio: 'inherit' });
      execSync('railway logs --tail 20', { stdio: 'inherit' });
      
    } catch (error) {
      console.log('❌ Could not get deployment status');
      console.log('   Make sure you are logged in: railway login');
    }
  }
}

// CLI interface
if (require.main === module) {
  const deployment = new CloudDeployment();
  
  const command = process.argv[2];
  
  switch (command) {
    case 'deploy':
      deployment.deploy().catch(console.error);
      break;
      
    case 'status':
      deployment.showStatus().catch(console.error);
      break;
      
    default:
      console.log('☁️ Cloud Deployment Tool for Arbitrage Scanner');
      console.log('=============================================');
      console.log('');
      console.log('Usage: node deploy_to_cloud.js <command>');
      console.log('');
      console.log('Commands:');
      console.log('  deploy   - Deploy scanner to Railway cloud hosting');
      console.log('  status   - Check deployment status and logs');
      console.log('');
      console.log('Examples:');
      console.log('  node deploy_to_cloud.js deploy');
      console.log('  node deploy_to_cloud.js status');
      console.log('');
      console.log('📋 Manual Deployment (Alternative):');
      console.log('1. Go to https://railway.app');
      console.log('2. Sign up with GitHub');
      console.log('3. Create new project from GitHub repo');
      console.log('4. Set environment variables:');
      console.log('   - POLYGON_RPC: https://polygon-mainnet.g.alchemy.com/v2/pGaOrG3j0JBy2bz-IMia6aWtTO2MSarM');
      console.log('   - MIN_PROFIT_USD: 0.50');
      console.log('   - MAX_GAS_COST_USD: 0.20');
      console.log('   - SCAN_INTERVAL_MS: 2000');
      console.log('   - NODE_ENV: production');
      console.log('5. Deploy automatically');
      break;
  }
}

module.exports = CloudDeployment;