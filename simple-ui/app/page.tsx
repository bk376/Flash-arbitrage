'use client'

import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import Header from '@/components/layout/Header'
import Sidebar from '@/components/layout/Sidebar'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import { Badge, Button } from '@/components/ui/Button'
import { formatCurrency, formatPercentage, timeAgo } from '@/lib/utils'
import { TrendingUp, TrendingDown, Activity, Zap, Network, Settings } from 'lucide-react'
import { SimpleProfitChart } from '@/components/charts/SimpleProfitChart'
import { OpportunityHeatmap } from '@/components/charts/OpportunityHeatmap'
import { OpportunityCard } from '@/components/opportunities/OpportunityCard'
import { useMetaMask } from '@/hooks/useMetaMask'

export default function Dashboard() {
  const [totalProfit, setTotalProfit] = useState(634.82)
  const [opportunities, setOpportunities] = useState(8)
  const [successRate, setSuccessRate] = useState(87.5)
  const [isLive, setIsLive] = useState(true)
  const [activeTab, setActiveTab] = useState('dashboard')
  const [chartTimeframe, setChartTimeframe] = useState<'1H' | '4H' | '24H' | '7D' | '30D'>('24H')
  
  // MetaMask integration
  const {
    isConnected,
    chainId,
    networkType,
    networkName,
    switchNetwork,
    isSupported
  } = useMetaMask()
  
  // Network mode - automatically determined by MetaMask or manually set
  const [networkMode, setNetworkMode] = useState<'testnet' | 'mainnet'>('mainnet')
  const [competitionLevel, setCompetitionLevel] = useState<'LOW' | 'MEDIUM' | 'HIGH' | 'EXTREME'>('MEDIUM')
  const [optimalTiming, setOptimalTiming] = useState(false)
  const [currentHour, setCurrentHour] = useState(new Date().getUTCHours())

  // Enhanced metrics with trends
  const [metrics, setMetrics] = useState({
    totalProfit: { value: 634.82, change: 12.5, trend: 'up' },
    opportunities: { value: 8, change: -15.2, trend: 'down' },
    successRate: { value: 87.5, change: 2.3, trend: 'up' },
    avgProfit: { value: 15.67, change: 8.9, trend: 'up' }
  })

  // Enhanced chain data with testnet/mainnet separation
  const [testnetData, setTestnetData] = useState([
    { 
      name: 'Arbitrum Sepolia', 
      profit: 125.67, 
      opportunities: 5, 
      status: 'active',
      successRate: 92.3,
      lastActivity: new Date(Date.now() - 2 * 60 * 1000),
      type: 'testnet',
      contract: '0x1E3fD4Af1181C84F587DB43a3E455f3359De2C58',
      scans: 8245,
      threshold: '$0.50'
    },
    { 
      name: 'Base Sepolia', 
      profit: 89.23, 
      opportunities: 3, 
      status: 'active',
      successRate: 88.7,
      lastActivity: new Date(Date.now() - 1 * 60 * 1000),
      type: 'testnet',
      contract: '0xb59C6112d62cd07C2E8B35920C737d24B0993520',
      scans: 6892,
      threshold: '$0.30'
    },
    { 
      name: 'Polygon Amoy', 
      profit: 67.45, 
      opportunities: 2, 
      status: 'scanning',
      successRate: 91.2,
      lastActivity: new Date(Date.now() - 5 * 60 * 1000),
      type: 'testnet',
      contract: '0x3A4B...C9D1',
      scans: 4567,
      threshold: '$0.25'
    }
  ])

  const [mainnetData, setMainnetData] = useState([
    { 
      name: 'Polygon Mainnet', 
      profit: 342.15, 
      opportunities: 5, 
      status: 'active',
      successRate: 89.4,
      lastActivity: new Date(Date.now() - 1 * 60 * 1000),
      type: 'mainnet',
      contract: '0xCB0c51d39bFd5969265fc30d826432f002fa9297',
      scans: 14352,
      threshold: '$5.00'
    },
    { 
      name: 'Base Mainnet', 
      profit: 0.00, 
      opportunities: 0, 
      status: 'deploying',
      successRate: 0,
      lastActivity: new Date(Date.now() - 30 * 60 * 1000),
      type: 'mainnet',
      contract: 'Deploying...',
      scans: 0,
      threshold: '$8.00'
    },
    { 
      name: 'Arbitrum Mainnet', 
      profit: 0.00, 
      opportunities: 0, 
      status: 'connecting',
      successRate: 0,
      lastActivity: new Date(Date.now() - 60 * 60 * 1000),
      type: 'mainnet',
      contract: 'Ready to Deploy',
      scans: 0,
      threshold: '$10.00'
    }
  ])

  // Activities data
  const [activities, setActivities] = useState([
    {
      id: '1',
      type: 'arbitrage',
      chain: 'Polygon',
      description: 'USDC/WETH arbitrage executed',
      profit: 15.67,
      time: new Date(Date.now() - 2 * 60 * 1000),
      txHash: '0x1a2b3c4d...',
      status: 'success'
    },
    {
      id: '2',
      type: 'liquidation',
      chain: 'Arbitrum',
      description: 'Liquidation bonus captured',
      profit: 8.91,
      time: new Date(Date.now() - 5 * 60 * 1000),
      txHash: '0x5e6f7g8h...',
      status: 'success'
    },
    {
      id: '3',
      type: 'test',
      chain: 'Base Sepolia',
      description: 'Test execution successful',
      profit: 0,
      time: new Date(Date.now() - 8 * 60 * 1000),
      txHash: '0x9i0j1k2l...',
      status: 'test'
    }
  ])

  // Mock live opportunities
  const [liveOpportunities, setLiveOpportunities] = useState([
    {
      id: '1',
      strategy: 'arbitrage',
      profit: 12.34,
      gas: 0.89,
      netProfit: 11.45,
      confidence: 94.2,
      urgency: 'HIGH' as const,
      timeLeft: 8,
      timestamp: Date.now(),
      source: 'QuickSwap → SushiSwap',
      chain: 'Polygon'
    },
    {
      id: '2',
      strategy: 'liquidation',
      profit: 8.91,
      gas: 0.67,
      netProfit: 8.24,
      confidence: 87.6,
      urgency: 'MEDIUM' as const,
      timeLeft: 23,
      timestamp: Date.now(),
      source: 'Aave V3',
      chain: 'Arbitrum'
    }
  ])

  const handleExecuteOpportunity = async (id: string) => {
    // Simulate execution
    console.log('Executing opportunity:', id)
  }

  // Competition level calculation
  useEffect(() => {
    const hour = new Date().getUTCHours()
    setCurrentHour(hour)
    
    // Determine optimal timing (US/EU overlap)
    const optimal = (hour >= 13 && hour <= 17) // 1-5 PM UTC
    setOptimalTiming(optimal)
    
    // Set competition based on timing and network
    if (optimal) {
      setCompetitionLevel('EXTREME')
    } else if (hour >= 6 && hour <= 22) {
      setCompetitionLevel(networkMode === 'mainnet' ? 'HIGH' : 'MEDIUM')
    } else {
      setCompetitionLevel('LOW')
    }
  }, [networkMode])

  // Auto-sync network mode with MetaMask (with debouncing)
  useEffect(() => {
    if (isConnected && networkType && networkMode !== networkType) {
      // Only update if the network mode actually changed
      const timeoutId = setTimeout(() => {
        setNetworkMode(networkType)
      }, 100) // Small delay to prevent rapid updates
      
      return () => clearTimeout(timeoutId)
    }
  }, [isConnected, networkType, networkMode])

  // Simulate live data updates (reduced frequency to prevent conflicts)
  useEffect(() => {
    const interval = setInterval(() => {
      // Update metrics periodically (less aggressive updates)
      setMetrics(prev => ({
        ...prev,
        totalProfit: {
          ...prev.totalProfit,
          value: Math.max(0, prev.totalProfit.value + (Math.random() - 0.3) * 5) // Smaller changes
        }
      }))

      // Update opportunities (less frequent updates)
      setLiveOpportunities(prev => prev.map(opp => ({
        ...opp,
        timeLeft: Math.max(0, opp.timeLeft - 1)
      })).filter(opp => opp.timeLeft > 0))
    }, 5000) // Increased interval to 5 seconds
    
    return () => clearInterval(interval)
  }, [])

  const getTrendColor = (change: number) => {
    return change > 0 ? 'text-success' : 'text-danger'
  }

  // Handle non-dashboard tabs
  if (activeTab !== 'dashboard') {
    return (
      <div className="min-h-screen bg-bg-primary">
        <Header
          totalProfit={totalProfit}
          isLive={isLive}
          activeChain="Multi-Chain"
        />
        <Sidebar
          activeTab={activeTab}
          onTabChange={setActiveTab}
          opportunityCount={opportunities}
        />
        <main className="pt-16 pl-80 min-h-screen">
          <div className="p-6">
            <div className="bg-bg-secondary rounded-xl p-8 text-center">
              <h2 className="text-2xl font-bold text-text-primary mb-4">
                {activeTab === 'opportunities' && 'Live MEV Opportunities'}
                {activeTab === 'strategies' && 'Strategy Manager'}
                {activeTab === 'contracts' && 'Contract Manager'}
                {activeTab === 'settings' && 'Settings'}
              </h2>
              <p className="text-text-secondary">
                This section will be implemented in the next phase.
              </p>
            </div>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      <Header 
        totalProfit={totalProfit}
        isLive={isLive}
        activeChain="Multi-Chain"
      />
      <Sidebar 
        activeTab={activeTab}
        onTabChange={setActiveTab}
        opportunityCount={opportunities}
      />
      
      <main className="pt-16 pl-80 min-h-screen">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-6"
        >
          {/* Network Mode Switcher & MetaMask Integration */}
          <div className="flex items-center justify-between mb-6 p-4 bg-bg-secondary rounded-xl border border-border-primary">
            <div className="flex items-center space-x-6">
              {/* Network Mode Toggle */}
              <div className="flex items-center space-x-3">
                <span className="text-text-secondary text-sm font-medium">Network Mode:</span>
                <div className="flex bg-bg-tertiary rounded-lg p-1">
                  {(['testnet', 'mainnet'] as const).map((mode) => (
                    <button
                      key={mode}
                      onClick={() => setNetworkMode(mode)}
                      className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${
                        networkMode === mode
                          ? mode === 'testnet' ? 'bg-warning text-bg-primary' :
                            'bg-profit-cyan text-bg-primary'
                          : 'text-text-muted hover:text-text-secondary'
                      }`}
                    >
                      {mode.toUpperCase()}
                    </button>
                  ))}
                </div>
                {isConnected && networkType && networkType !== networkMode && (
                  <Badge variant="warning" className="text-xs">
                    MetaMask: {networkType.toUpperCase()}
                  </Badge>
                )}
              </div>

              {/* Quick Network Switch */}
              <div className="flex items-center space-x-3">
                <span className="text-text-secondary text-sm font-medium">Quick Switch:</span>
                <div className="flex space-x-2">
                  {networkMode === 'testnet' ? (
                    <>
                      <Button size="sm" variant="ghost" onClick={() => switchNetwork(421614)}>
                        ARB Sepolia
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => switchNetwork(84532)}>
                        Base Sepolia
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => switchNetwork(80002)}>
                        Polygon Amoy
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button size="sm" variant="ghost" onClick={() => switchNetwork(137)}>
                        Polygon
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => switchNetwork(8453)}>
                        Base
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => switchNetwork(42161)}>
                        Arbitrum
                      </Button>
                    </>
                  )}
                </div>
              </div>

              {/* Competition Level Indicator */}
              <div className="flex items-center space-x-3">
                <span className="text-text-secondary text-sm font-medium">Competition:</span>
                <div className={`flex items-center space-x-2 px-3 py-1 rounded-lg ${
                  competitionLevel === 'LOW' ? 'bg-success/20 text-success' :
                  competitionLevel === 'MEDIUM' ? 'bg-warning/20 text-warning' :
                  competitionLevel === 'HIGH' ? 'bg-danger/20 text-danger' :
                  'bg-danger text-white'
                }`}>
                  <div className={`w-2 h-2 rounded-full ${
                    competitionLevel === 'LOW' ? 'bg-success animate-pulse' :
                    competitionLevel === 'MEDIUM' ? 'bg-warning animate-pulse' :
                    competitionLevel === 'HIGH' ? 'bg-danger animate-pulse' :
                    'bg-white animate-pulse'
                  }`} />
                  <span className="text-xs font-bold">{competitionLevel}</span>
                </div>
              </div>
            </div>

            {/* Optimal Timing Indicator */}
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <div className="text-xs text-text-muted">Current Time (UTC)</div>
                <div className="text-sm font-mono font-bold text-text-primary">
                  {currentHour.toString().padStart(2, '0')}:00
                </div>
              </div>
              
              {optimalTiming && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="flex items-center space-x-2 bg-success/20 text-success px-3 py-2 rounded-lg"
                >
                  <Zap className="w-4 h-4" />
                  <span className="text-xs font-bold">OPTIMAL TIMING</span>
                </motion.div>
              )}
              
              {!optimalTiming && competitionLevel === 'EXTREME' && (
                <div className="flex items-center space-x-2 bg-danger/20 text-danger px-3 py-2 rounded-lg">
                  <span className="text-xs font-bold">HIGH COMPETITION</span>
                </div>
              )}
            </div>
          </div>

          {/* Enhanced Metrics Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card glow="cyan" animate>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-text-secondary text-sm">Total Profit</h3>
                  <div className={`flex items-center space-x-1 ${getTrendColor(metrics.totalProfit.change)}`}>
                    <TrendingUp className={`w-3 h-3 ${metrics.totalProfit.change > 0 ? '' : 'hidden'}`} />
                    <TrendingDown className={`w-3 h-3 ${metrics.totalProfit.change <= 0 ? '' : 'hidden'}`} />
                    <span className="text-xs">{formatPercentage(Math.abs(metrics.totalProfit.change))}</span>
                  </div>
                </div>
                <div className="text-3xl font-bold text-profit-cyan">
                  {formatCurrency(metrics.totalProfit.value)}
                </div>
              </CardContent>
            </Card>

            <Card glow="blue" animate>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-text-secondary text-sm">Opportunities</h3>
                  <div className={`flex items-center space-x-1 ${getTrendColor(metrics.opportunities.change)}`}>
                    <TrendingUp className={`w-3 h-3 ${metrics.opportunities.change > 0 ? '' : 'hidden'}`} />
                    <TrendingDown className={`w-3 h-3 ${metrics.opportunities.change <= 0 ? '' : 'hidden'}`} />
                    <span className="text-xs">{formatPercentage(Math.abs(metrics.opportunities.change))}</span>
                  </div>
                </div>
                <div className="text-3xl font-bold text-action-blue">
                  {metrics.opportunities.value}
                </div>
              </CardContent>
            </Card>

            <Card glow="success" animate>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-text-secondary text-sm">Success Rate</h3>
                  <div className={`flex items-center space-x-1 ${getTrendColor(metrics.successRate.change)}`}>
                    <TrendingUp className={`w-3 h-3 ${metrics.successRate.change > 0 ? '' : 'hidden'}`} />
                    <TrendingDown className={`w-3 h-3 ${metrics.successRate.change <= 0 ? '' : 'hidden'}`} />
                    <span className="text-xs">{formatPercentage(Math.abs(metrics.successRate.change))}</span>
                  </div>
                </div>
                <div className="text-3xl font-bold text-success">
                  {formatPercentage(metrics.successRate.value)}
                </div>
              </CardContent>
            </Card>

            <Card glow="warning" animate>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-text-secondary text-sm">Avg Profit</h3>
                  <div className={`flex items-center space-x-1 ${getTrendColor(metrics.avgProfit.change)}`}>
                    <TrendingUp className={`w-3 h-3 ${metrics.avgProfit.change > 0 ? '' : 'hidden'}`} />
                    <TrendingDown className={`w-3 h-3 ${metrics.avgProfit.change <= 0 ? '' : 'hidden'}`} />
                    <span className="text-xs">{formatPercentage(Math.abs(metrics.avgProfit.change))}</span>
                  </div>
                </div>
                <div className="text-3xl font-bold text-warning">
                  {formatCurrency(metrics.avgProfit.value)}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Profit Charts */}
          <div className="mb-8">
            <SimpleProfitChart 
              timeframe={chartTimeframe}
              onTimeframeChange={setChartTimeframe}
              height={350}
              title={`MEV Profit Analytics (${chartTimeframe})`}
            />
          </div>

          {/* Opportunity Heatmap */}
          <div className="mb-8">
            <OpportunityHeatmap 
              data={[]} // Mock data generated internally
            />
          </div>

          {/* Network Status - Mode-Based Display */}
          <div className="grid gap-6 mb-8 grid-cols-1">
            {/* Mainnet Networks - Show Current Network */}
            {networkMode === 'mainnet' && (
              <Card animate>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <div className="w-3 h-3 rounded-full bg-profit-cyan animate-pulse" />
                    <span>{isConnected && networkName ? `${networkName} Network` : 'Mainnet Networks'}</span>
                    <Badge variant="success">💎 PRODUCTION</Badge>
                    {isConnected && chainId && (
                      <Badge variant="default" className="text-xs">
                        Chain ID: {chainId}
                      </Badge>
                    )}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {isConnected && isSupported ? (
                    <div className="space-y-4">
                      {/* Current Network Status */}
                      <div className="bg-bg-tertiary rounded-lg p-4 border border-border-primary">
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="font-semibold text-text-primary flex items-center space-x-2">
                            <Network className="w-4 h-4 text-profit-cyan" />
                            <span>{networkName}</span>
                          </h4>
                          <Badge variant="success">Active</Badge>
                        </div>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="text-text-muted">Contract:</span>
                            <p className="font-mono text-xs text-text-primary mt-1">
                              {chainId === 137 ? '0xCB0c...9297' : 
                               chainId === 8453 ? 'Deploying...' : 
                               chainId === 42161 ? 'Ready to Deploy' : 
                               'Not Deployed'}
                            </p>
                          </div>
                          <div>
                            <span className="text-text-muted">Status:</span>
                            <p className="text-text-primary mt-1">
                              {chainId === 137 ? '🟢 Active' : 
                               chainId === 8453 ? '🟡 Deploying' : 
                               chainId === 42161 ? '⚪ Ready' : 
                               '🔴 Not Available'}
                            </p>
                          </div>
                          <div>
                            <span className="text-text-muted">Opportunities:</span>
                            <p className="text-text-primary mt-1">
                              {chainId === 137 ? '5 Active' : 
                               chainId === 8453 ? '0 (Deploying)' : 
                               chainId === 42161 ? '0 (Not Deployed)' : 
                               '0'}
                            </p>
                          </div>
                          <div>
                            <span className="text-text-muted">Today's Profit:</span>
                            <p className="text-profit-cyan font-semibold mt-1">
                              {chainId === 137 ? '$342.15' : 
                               chainId === 8453 ? '$0.00' : 
                               chainId === 42161 ? '$0.00' : 
                               '$0.00'}
                            </p>
                          </div>
                        </div>
                        
                        {/* Action Buttons */}
                        <div className="flex space-x-2 mt-4">
                          {chainId === 137 ? (
                            <>
                              <Button size="sm" variant="primary">⚡ Execute Trades</Button>
                              <Button size="sm" variant="ghost">📊 View Analytics</Button>
                            </>
                          ) : chainId === 8453 ? (
                            <>
                              <Button size="sm" variant="warning">🚀 Deploy Contract</Button>
                              <Button size="sm" variant="ghost">📋 View Status</Button>
                            </>
                          ) : chainId === 42161 ? (
                            <>
                              <Button size="sm" variant="primary">🚀 Deploy Now</Button>
                              <Button size="sm" variant="ghost">💡 Analyze Potential</Button>
                            </>
                          ) : (
                            <Button size="sm" variant="ghost" disabled>⚠️ Network Not Supported</Button>
                          )}
                        </div>
                      </div>

                      {/* Quick Network Switch Options */}
                      <div className="bg-bg-hover rounded-lg p-3 border border-border-primary">
                        <h5 className="text-sm font-medium text-text-primary mb-2">Switch to Other Mainnets:</h5>
                        <div className="flex space-x-2">
                          {chainId !== 137 && (
                            <Button size="sm" variant="ghost" onClick={() => switchNetwork(137)}>
                              Polygon {chainId === 137 ? '(Current)' : ''}
                            </Button>
                          )}
                          {chainId !== 8453 && (
                            <Button size="sm" variant="ghost" onClick={() => switchNetwork(8453)}>
                              Base {chainId === 8453 ? '(Current)' : ''}
                            </Button>
                          )}
                          {chainId !== 42161 && (
                            <Button size="sm" variant="ghost" onClick={() => switchNetwork(42161)}>
                              Arbitrum {chainId === 42161 ? '(Current)' : ''}
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <Network className="w-12 h-12 mx-auto mb-4 text-text-muted opacity-50" />
                      <h3 className="text-lg font-medium text-text-primary mb-2">
                        Connect to MetaMask
                      </h3>
                      <p className="text-text-muted mb-4">
                        Connect your wallet to view mainnet opportunities and execute trades
                      </p>
                      {!isConnected && (
                        <p className="text-sm text-text-muted">
                          Use the "Connect Wallet" button in the header to get started
                        </p>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Testnet Mode - Multiple Networks */}
            {networkMode === 'testnet' && (
              <div className="space-y-4">
                <div className="bg-warning/10 border border-warning/30 rounded-lg p-4">
                  <div className="flex items-center space-x-2 mb-2">
                    <div className="w-3 h-3 bg-warning rounded-full animate-pulse" />
                    <h3 className="font-semibold text-warning">🧪 TESTNET MODE - SAFE TESTING</h3>
                  </div>
                  <p className="text-sm text-text-muted">
                    All operations use test tokens. No real money at risk. Perfect for strategy development.
                  </p>
                </div>

                {/* All Testnets Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {testnetData.map((chain, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="bg-bg-tertiary rounded-lg p-4 border border-border-primary hover:border-border-hover transition-all"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="font-semibold text-text-primary">{chain.name}</h4>
                        <Badge variant={
                          chain.status === 'active' ? 'success' : 
                          chain.status === 'scanning' ? 'warning' :
                          'secondary'
                        }>
                          {chain.status.toUpperCase()}
                        </Badge>
                      </div>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-text-secondary">Contract:</span>
                          <span className="text-text-muted text-xs font-mono">{chain.contract}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-text-secondary">Profit:</span>
                          <span className="text-success font-mono">{formatCurrency(chain.profit)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-text-secondary">Scans:</span>
                          <span className="text-action-blue">{chain.scans?.toLocaleString() || 0}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-text-secondary">Min Profit:</span>
                          <span className="text-profit-cyan">{chain.threshold}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-text-secondary">Success Rate:</span>
                          <span className="text-text-primary">{formatPercentage(chain.successRate)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-text-secondary">Last Activity:</span>
                          <span className="text-text-muted text-xs">{timeAgo(chain.lastActivity)}</span>
                        </div>
                      </div>
                      <div className="flex space-x-2 mt-3">
                        <Button 
                          size="sm" 
                          variant="ghost" 
                          onClick={() => switchNetwork(
                            chain.name.includes('Arbitrum') ? 421614 :
                            chain.name.includes('Base') ? 84532 :
                            chain.name.includes('Polygon') ? 80002 :
                            534351
                          )}
                        >
                          🔗 Connect & Test
                        </Button>
                        <Button size="sm" variant="ghost">
                          📊 Analytics
                        </Button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Recent Activity */}
          <Card animate>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Activity className="w-5 h-5 text-profit-cyan" />
                <span>Recent Activity</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-border-primary">
                {activities.map((activity, index) => (
                  <motion.div
                    key={activity.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-center justify-between p-4 hover:bg-bg-hover transition-colors"
                  >
                    <div className="flex items-center space-x-3">
                      <div className={`w-2 h-2 rounded-full ${
                        activity.status === 'success' ? 'bg-success' :
                        activity.status === 'test' ? 'bg-warning' :
                        'bg-danger'
                      }`} />
                      <div>
                        <div className="font-medium text-text-primary">
                          {activity.description}
                        </div>
                        <div className="text-sm text-text-secondary">
                          {activity.chain} • {timeAgo(activity.time)} • {activity.txHash}
                        </div>
                      </div>
                    </div>
                    <div className={`font-mono font-bold ${
                      activity.profit > 0 ? 'text-success' : 'text-danger'
                    }`}>
                      {activity.profit > 0 ? '+' : ''}{formatCurrency(activity.profit)}
                    </div>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </main>
    </div>
  )
}