/**
 * RPC Health Monitor
 * Continuously monitors RPC endpoint health and performance across all chains
 */

const { getActiveDeployments, testRPCPerformance, RPC_ENDPOINTS } = require('../chains/multiChainDeployments');
const fs = require('fs');
const path = require('path');

class RPCHealthMonitor {
  constructor() {
    this.healthData = {};
    this.isMonitoring = false;
    this.monitoringInterval = null;
    this.logPath = 'logs/rpc-health.json';
    this.alertThreshold = 3000; // 3 seconds response time
    this.failureThreshold = 3; // 3 consecutive failures
  }

  async startMonitoring() {
    console.log('🏥 RPC HEALTH MONITOR STARTING');
    console.log('==============================');
    
    this.isMonitoring = true;
    await this.initializeHealthTracking();
    
    // Monitor every 30 seconds
    this.monitoringInterval = setInterval(async () => {
      await this.checkAllEndpoints();
    }, 30000);

    // Generate health reports every 5 minutes
    setInterval(async () => {
      await this.generateHealthReport();
    }, 300000);

    console.log('✅ RPC health monitoring active');
    console.log('🔍 Checking endpoints every 30 seconds');
    console.log('📊 Health reports every 5 minutes');
    
    // Do initial check
    await this.checkAllEndpoints();
  }

  async initializeHealthTracking() {
    const deployments = getActiveDeployments();
    
    for (const [chainKey, deployment] of Object.entries(deployments)) {
      this.healthData[chainKey] = {
        network: deployment.network,
        endpointCount: RPC_ENDPOINTS[chainKey]?.length || 0,
        currentEndpoint: null,
        healthScore: 100,
        responseTime: null,
        consecutiveFailures: 0,
        totalChecks: 0,
        successfulChecks: 0,
        averageResponseTime: 0,
        lastHealthy: Date.now(),
        status: 'UNKNOWN'
      };
    }

    console.log(`📋 Initialized health tracking for ${Object.keys(this.healthData).length} chains`);
  }

  async checkAllEndpoints() {
    console.log('\n🔍 CHECKING RPC HEALTH ACROSS ALL CHAINS');
    console.log('==========================================');

    for (const [chainKey, healthData] of Object.entries(this.healthData)) {
      await this.checkChainHealth(chainKey);
    }

    this.printHealthSummary();
    await this.saveHealthData();
  }

  async checkChainHealth(chainKey) {
    const healthData = this.healthData[chainKey];
    
    try {
      // Test all endpoints for this chain
      const performanceResults = await testRPCPerformance(chainKey);
      
      healthData.totalChecks++;
      
      if (performanceResults.length === 0) {
        this.recordFailure(chainKey, 'No endpoints available');
        return;
      }

      // Find the best performing endpoint
      const healthyEndpoints = performanceResults.filter(result => result.status === 'healthy');
      
      if (healthyEndpoints.length === 0) {
        this.recordFailure(chainKey, 'All endpoints failed');
        return;
      }

      // Record success
      const bestEndpoint = healthyEndpoints[0];
      this.recordSuccess(chainKey, bestEndpoint);
      
    } catch (error) {
      this.recordFailure(chainKey, error.message);
    }
  }

  recordSuccess(chainKey, endpointResult) {
    const healthData = this.healthData[chainKey];
    
    healthData.successfulChecks++;
    healthData.consecutiveFailures = 0;
    healthData.responseTime = endpointResult.responseTime;
    healthData.currentEndpoint = endpointResult.endpoint;
    healthData.lastHealthy = Date.now();
    
    // Update average response time
    const successRate = healthData.successfulChecks / healthData.totalChecks;
    healthData.averageResponseTime = (healthData.averageResponseTime + endpointResult.responseTime) / 2;
    
    // Calculate health score (0-100)
    let score = 100;
    if (endpointResult.responseTime > this.alertThreshold) score -= 20;
    if (endpointResult.responseTime > this.alertThreshold * 2) score -= 30;
    if (successRate < 0.9) score -= (1 - successRate) * 50;
    
    healthData.healthScore = Math.max(0, score);
    healthData.status = score > 80 ? 'HEALTHY' : score > 50 ? 'DEGRADED' : 'UNHEALTHY';

    console.log(`✅ ${healthData.network}: ${healthData.status} (${endpointResult.responseTime}ms)`);
  }

  recordFailure(chainKey, reason) {
    const healthData = this.healthData[chainKey];
    
    healthData.consecutiveFailures++;
    healthData.responseTime = null;
    
    // Decrease health score based on consecutive failures
    healthData.healthScore = Math.max(0, healthData.healthScore - (healthData.consecutiveFailures * 15));
    
    if (healthData.consecutiveFailures >= this.failureThreshold) {
      healthData.status = 'CRITICAL';
    } else {
      healthData.status = 'UNHEALTHY';
    }

    console.log(`❌ ${healthData.network}: ${healthData.status} (${reason})`);
    
    // Generate alert for critical failures
    if (healthData.consecutiveFailures >= this.failureThreshold) {
      this.generateAlert(chainKey, `CRITICAL: ${healthData.consecutiveFailures} consecutive failures`);
    }
  }

  printHealthSummary() {
    console.log('\n🏥 RPC HEALTH SUMMARY');
    console.log('====================');

    const sortedChains = Object.entries(this.healthData)
      .sort((a, b) => b[1].healthScore - a[1].healthScore);

    for (const [chainKey, data] of sortedChains) {
      const statusIcon = this.getStatusIcon(data.status);
      const successRate = data.totalChecks > 0 ? ((data.successfulChecks / data.totalChecks) * 100).toFixed(1) : '0';
      const timeSinceHealthy = Math.floor((Date.now() - data.lastHealthy) / 60000);

      console.log(`${statusIcon} ${data.network}:`);
      console.log(`   Health Score: ${data.healthScore.toFixed(1)}/100`);
      console.log(`   Success Rate: ${successRate}% (${data.successfulChecks}/${data.totalChecks})`);
      console.log(`   Response Time: ${data.responseTime ? `${data.responseTime}ms` : 'N/A'}`);
      console.log(`   Consecutive Failures: ${data.consecutiveFailures}`);
      console.log(`   Available Endpoints: ${data.endpointCount}`);
      console.log(`   Last Healthy: ${timeSinceHealthy}m ago`);
    }
  }

  getStatusIcon(status) {
    switch (status) {
      case 'HEALTHY': return '🟢';
      case 'DEGRADED': return '🟡';
      case 'UNHEALTHY': return '🔴';
      case 'CRITICAL': return '💀';
      default: return '⚪';
    }
  }

  generateAlert(chainKey, message) {
    const alert = {
      timestamp: new Date().toISOString(),
      chain: chainKey,
      message,
      severity: 'HIGH'
    };

    console.log(`🚨 RPC ALERT: ${message} for ${this.healthData[chainKey].network}`);
    
    // Could integrate with alerting systems here
    // For now, just log to console and save to file
  }

  async generateHealthReport() {
    const report = {
      timestamp: new Date().toISOString(),
      summary: this.generateHealthSummary(),
      chains: this.healthData,
      recommendations: this.generateRecommendations()
    };

    const reportPath = 'logs/rpc-health-report.json';
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    
    console.log('\n📋 RPC HEALTH REPORT GENERATED');
    console.log(`📄 Saved to: ${reportPath}`);
    
    this.printKeyInsights(report);
  }

  generateHealthSummary() {
    const allChains = Object.values(this.healthData);
    
    return {
      totalChains: allChains.length,
      healthyChains: allChains.filter(chain => chain.status === 'HEALTHY').length,
      degradedChains: allChains.filter(chain => chain.status === 'DEGRADED').length,
      unhealthyChains: allChains.filter(chain => chain.status === 'UNHEALTHY').length,
      criticalChains: allChains.filter(chain => chain.status === 'CRITICAL').length,
      averageHealthScore: allChains.reduce((sum, chain) => sum + chain.healthScore, 0) / allChains.length,
      averageResponseTime: allChains
        .filter(chain => chain.responseTime)
        .reduce((sum, chain) => sum + chain.responseTime, 0) / allChains.filter(chain => chain.responseTime).length || 0,
      overallStatus: this.calculateOverallStatus(allChains)
    };
  }

  calculateOverallStatus(chains) {
    const criticalCount = chains.filter(c => c.status === 'CRITICAL').length;
    const unhealthyCount = chains.filter(c => c.status === 'UNHEALTHY').length;
    const degradedCount = chains.filter(c => c.status === 'DEGRADED').length;
    
    if (criticalCount > 0) return 'CRITICAL';
    if (unhealthyCount > chains.length / 2) return 'UNHEALTHY';
    if (degradedCount > 0 || unhealthyCount > 0) return 'DEGRADED';
    return 'HEALTHY';
  }

  generateRecommendations() {
    const recommendations = [];
    
    for (const [chainKey, data] of Object.entries(this.healthData)) {
      if (data.status === 'CRITICAL') {
        recommendations.push({
          priority: 'URGENT',
          chain: chainKey,
          message: `${data.network} RPC endpoints are completely down - investigate immediately`
        });
      } else if (data.consecutiveFailures >= 2) {
        recommendations.push({
          priority: 'HIGH',
          chain: chainKey,
          message: `${data.network} experiencing connection issues - consider switching to backup endpoints`
        });
      } else if (data.responseTime && data.responseTime > this.alertThreshold) {
        recommendations.push({
          priority: 'MEDIUM',
          chain: chainKey,
          message: `${data.network} response time is slow (${data.responseTime}ms) - monitor for performance issues`
        });
      }
    }
    
    return recommendations;
  }

  printKeyInsights(report) {
    console.log('\n💡 KEY RPC INSIGHTS:');
    console.log(`🏥 Overall Status: ${report.summary.overallStatus}`);
    console.log(`✅ Healthy Chains: ${report.summary.healthyChains}/${report.summary.totalChains}`);
    console.log(`⚡ Average Response: ${report.summary.averageResponseTime.toFixed(0)}ms`);
    console.log(`📊 Average Health Score: ${report.summary.averageHealthScore.toFixed(1)}/100`);
    
    if (report.recommendations.length > 0) {
      console.log('\n🎯 TOP RECOMMENDATIONS:');
      report.recommendations.slice(0, 2).forEach(rec => {
        console.log(`   [${rec.priority}] ${rec.message}`);
      });
    }
  }

  async saveHealthData() {
    try {
      const logEntry = {
        timestamp: new Date().toISOString(),
        healthData: this.healthData
      };

      let logs = [];
      if (fs.existsSync(this.logPath)) {
        logs = JSON.parse(fs.readFileSync(this.logPath, 'utf8'));
      }
      
      logs.unshift(logEntry);
      logs = logs.slice(0, 100); // Keep last 100 entries
      
      fs.writeFileSync(this.logPath, JSON.stringify(logs, null, 2));
    } catch (error) {
      console.warn('⚠️ Failed to save health data:', error.message);
    }
  }

  stop() {
    console.log('\n🏥 Stopping RPC Health Monitor...');
    this.isMonitoring = false;
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
    }
    this.generateHealthReport();
  }
}

// Main execution
async function main() {
  const monitor = new RPCHealthMonitor();
  await monitor.startMonitoring();

  // Graceful shutdown
  process.on('SIGINT', () => {
    monitor.stop();
    process.exit(0);
  });
}

// Run if called directly
if (require.main === module) {
  main();
}

module.exports = { RPCHealthMonitor };