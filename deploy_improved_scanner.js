#!/usr/bin/env node

/**
 * Deployment Script for Improved Ultra-Competitive Scanner
 * Handles deployment, monitoring, and management
 */

const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

class ScannerDeployment {
  constructor() {
    this.scannerProcess = null;
    this.logFile = 'improved_scanner.log';
    this.isRunning = false;
    this.startTime = null;
  }

  /**
   * Deploy and start the improved scanner
   */
  async deploy() {
    console.log('🚀 DEPLOYING IMPROVED ULTRA-COMPETITIVE SCANNER');
    console.log('==============================================');
    
    try {
      // Check if scanner file exists
      const scannerPath = path.join(__dirname, 'src', 'improvedUltraCompetitiveScanner.js');
      if (!fs.existsSync(scannerPath)) {
        throw new Error('Improved scanner file not found');
      }

      // Start the scanner process
      await this.startScanner();
      
      // Set up monitoring
      this.setupMonitoring();
      
      console.log('✅ Scanner deployed successfully!');
      console.log(`📊 Logs: ${this.logFile}`);
      console.log('🔄 Scanner is now running in the background');
      console.log('');
      console.log('📋 Management Commands:');
      console.log('  - Check status: npm run scanner:status');
      console.log('  - View logs: npm run scanner:logs');
      console.log('  - Stop scanner: npm run scanner:stop');
      console.log('  - Restart scanner: npm run scanner:restart');
      
    } catch (error) {
      console.error('❌ Deployment failed:', error.message);
      process.exit(1);
    }
  }

  /**
   * Start the scanner process
   */
  async startScanner() {
    return new Promise((resolve, reject) => {
      console.log('🔄 Starting improved scanner...');
      
      this.scannerProcess = spawn('node', ['src/improvedUltraCompetitiveScanner.js'], {
        stdio: ['pipe', 'pipe', 'pipe'],
        detached: false
      });

      // Set up logging
      const logStream = fs.createWriteStream(this.logFile, { flags: 'a' });
      
      this.scannerProcess.stdout.on('data', (data) => {
        const output = data.toString();
        console.log(output.trim());
        logStream.write(`[${new Date().toISOString()}] ${output}`);
      });

      this.scannerProcess.stderr.on('data', (data) => {
        const error = data.toString();
        console.error(error.trim());
        logStream.write(`[${new Date().toISOString()}] ERROR: ${error}`);
      });

      this.scannerProcess.on('close', (code) => {
        console.log(`🛑 Scanner process exited with code ${code}`);
        this.isRunning = false;
        logStream.end();
      });

      this.scannerProcess.on('error', (error) => {
        console.error('❌ Scanner process error:', error.message);
        reject(error);
      });

      // Give the process a moment to start
      setTimeout(() => {
        if (this.scannerProcess && !this.scannerProcess.killed) {
          this.isRunning = true;
          this.startTime = new Date();
          resolve();
        } else {
          reject(new Error('Scanner failed to start'));
        }
      }, 2000);
    });
  }

  /**
   * Set up monitoring and health checks
   */
  setupMonitoring() {
    // Health check every 5 minutes
    setInterval(() => {
      this.performHealthCheck();
    }, 5 * 60 * 1000);

    // Log rotation every hour
    setInterval(() => {
      this.rotateLogs();
    }, 60 * 60 * 1000);

    console.log('📊 Monitoring systems activated');
  }

  /**
   * Perform health check
   */
  performHealthCheck() {
    if (!this.isRunning || !this.scannerProcess) {
      console.log('⚠️ Health check: Scanner not running');
      return;
    }

    // Check if process is still alive
    if (this.scannerProcess.killed) {
      console.log('❌ Health check: Scanner process died');
      this.isRunning = false;
      return;
    }

    // Check log file for recent activity
    try {
      const stats = fs.statSync(this.logFile);
      const lastModified = new Date(stats.mtime);
      const now = new Date();
      const timeDiff = now - lastModified;

      if (timeDiff > 10 * 60 * 1000) { // 10 minutes
        console.log('⚠️ Health check: No recent log activity');
      } else {
        console.log('✅ Health check: Scanner running normally');
      }
    } catch (error) {
      console.log('⚠️ Health check: Could not read log file');
    }
  }

  /**
   * Rotate log files
   */
  rotateLogs() {
    try {
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const rotatedLogFile = `improved_scanner_${timestamp}.log`;
      
      if (fs.existsSync(this.logFile)) {
        fs.renameSync(this.logFile, rotatedLogFile);
        console.log(`📄 Log rotated: ${rotatedLogFile}`);
      }
    } catch (error) {
      console.log('⚠️ Log rotation failed:', error.message);
    }
  }

  /**
   * Get deployment status
   */
  getStatus() {
    const uptime = this.startTime ? Date.now() - this.startTime.getTime() : 0;
    const uptimeMinutes = Math.floor(uptime / (1000 * 60));
    
    return {
      isRunning: this.isRunning,
      startTime: this.startTime,
      uptimeMinutes: uptimeMinutes,
      logFile: this.logFile,
      pid: this.scannerProcess ? this.scannerProcess.pid : null
    };
  }

  /**
   * Stop the scanner
   */
  stop() {
    if (this.scannerProcess && !this.scannerProcess.killed) {
      console.log('🛑 Stopping scanner...');
      this.scannerProcess.kill('SIGTERM');
      this.isRunning = false;
      console.log('✅ Scanner stopped');
    } else {
      console.log('⚠️ Scanner is not running');
    }
  }

  /**
   * Restart the scanner
   */
  async restart() {
    console.log('🔄 Restarting scanner...');
    this.stop();
    
    // Wait a moment before restarting
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    await this.startScanner();
    console.log('✅ Scanner restarted');
  }
}

// CLI interface
if (require.main === module) {
  const deployment = new ScannerDeployment();
  
  const command = process.argv[2];
  
  switch (command) {
    case 'deploy':
      deployment.deploy().catch(console.error);
      break;
      
    case 'status':
      const status = deployment.getStatus();
      console.log('📊 SCANNER STATUS');
      console.log('=================');
      console.log(`Status: ${status.isRunning ? '✅ Running' : '❌ Stopped'}`);
      console.log(`PID: ${status.pid || 'N/A'}`);
      console.log(`Uptime: ${status.uptimeMinutes} minutes`);
      console.log(`Log file: ${status.logFile}`);
      break;
      
    case 'stop':
      deployment.stop();
      break;
      
    case 'restart':
      deployment.restart().catch(console.error);
      break;
      
    case 'logs':
      if (fs.existsSync(deployment.logFile)) {
        const logs = fs.readFileSync(deployment.logFile, 'utf8');
        console.log('📄 RECENT LOGS');
        console.log('==============');
        console.log(logs.split('\n').slice(-50).join('\n')); // Last 50 lines
      } else {
        console.log('📄 No logs found');
      }
      break;
      
    default:
      console.log('🚀 Improved Scanner Deployment Tool');
      console.log('===================================');
      console.log('');
      console.log('Usage: node deploy_improved_scanner.js <command>');
      console.log('');
      console.log('Commands:');
      console.log('  deploy   - Deploy and start the scanner');
      console.log('  status   - Check scanner status');
      console.log('  logs     - View recent logs');
      console.log('  stop     - Stop the scanner');
      console.log('  restart  - Restart the scanner');
      console.log('');
      console.log('Examples:');
      console.log('  node deploy_improved_scanner.js deploy');
      console.log('  node deploy_improved_scanner.js status');
      break;
  }
}

module.exports = ScannerDeployment;