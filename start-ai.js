#!/usr/bin/env node

const AIArbitrageMonitor = require('./src/ai/aiMonitor');

console.log('🧠 Starting AI-Enhanced Arbitrage System');
console.log('=====================================');

// Check if Claude API key is configured
if (!process.env.CLAUDE_API_KEY || process.env.CLAUDE_API_KEY.includes('your_claude')) {
  console.log('⚠️  Claude API Key not configured!');
  console.log('');
  console.log('To enable AI features:');
  console.log('1. Get your Claude Pro API key from: https://console.anthropic.com/');
  console.log('2. Add it to your .env file:');
  console.log('   CLAUDE_API_KEY=your_actual_api_key_here');
  console.log('');
  console.log('For now, running with AI fallback features...');
  console.log('');
}

const aiMonitor = new AIArbitrageMonitor();

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down AI-Enhanced System...');
  process.exit(0);
});

// Start the AI system
aiMonitor.startAIMonitoring().catch(error => {
  console.error('❌ Failed to start AI system:', error.message);
  process.exit(1);
});