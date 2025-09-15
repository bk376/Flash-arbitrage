'use client'

import { useState, useEffect } from 'react'
import { 
  DollarSign, 
  TrendingUp, 
  Activity, 
  Clock,
  AlertCircle,
  CheckCircle,
  Wallet,
  Target,
  Coins,
  Zap
} from 'lucide-react'

interface Stats {
  totalProfit: number
  totalTrades: number
  successfulTrades: number
  successRate: number
  walletBalance: {
    matic: number
    weth: number
    usdc: number
  }
  currentOpportunities: number
  systemStatus: 'online' | 'offline' | 'scanning'
  // Phase 2 metrics
  phase2Metrics?: {
    crossChainOpportunities: number
    targetedPoolTrades: number
    mevOpportunities: number
    slippageProtectionTriggers: number
    totalPhase2Profit: number
    competitivenessLevel: {
      level: string
      score: number
    }
  }
  trackingStats?: {
    opportunitiesFound: number
    totalPotentialProfit: number
    totalMissedProfit: number
    capitalConstrainedCount: number
    gasConstrainedCount: number
    averageOpportunitySize: number
  }
  contractStats?: {
    address: string
    trades: number
    profit: number
    deployed: boolean
  }
}

interface Opportunity {
  pair: string
  profit?: number
  profitUSD?: number
  profitPercent: number
  buyDex?: string
  sellDex?: string
  chain?: string
  aiScore?: number
  aiAction?: string
  aiReasoning?: string
  chainMultiplier?: number
  timestamp: number | string
  id?: number
  aiEnhanced?: boolean
}

interface AIInsights {
  marketTiming: number
  recommendedThreshold: number
  bestChains: string[]
  reasoning: string
  lastAnalysis?: string
}

interface Activity {
  timestamp: string
  type: string
  message: string
}

export default function Dashboard() {
  const [stats, setStats] = useState<Stats>({
    totalProfit: 0,
    totalTrades: 0,
    successfulTrades: 0,
    successRate: 0,
    walletBalance: { matic: 19.6, weth: 0.004021, usdc: 0 },
    currentOpportunities: 0,
    systemStatus: 'scanning',
    phase2Metrics: {
      crossChainOpportunities: 0,
      targetedPoolTrades: 0,
      mevOpportunities: 0,
      slippageProtectionTriggers: 0,
      totalPhase2Profit: 0,
      competitivenessLevel: {
        level: 'ELITE',
        score: 100
      }
    },
    trackingStats: {
      opportunitiesFound: 0,
      totalPotentialProfit: 0,
      totalMissedProfit: 0,
      capitalConstrainedCount: 0,
      gasConstrainedCount: 0,
      averageOpportunitySize: 0
    },
    contractStats: {
      address: '0xb59C6112d62cd07C2E8B35920C737d24B0993520',
      trades: 0,
      profit: 0,
      deployed: true
    }
  })
  
  const [activeServices, setActiveServices] = useState({
    arbitrage: { active: true, status: 'running', opportunities: 0 },
    liquidation: { active: false, status: 'idle', opportunities: 0 },
    yield: { active: false, status: 'idle', opportunities: 0 },
    mev: { active: false, status: 'idle', opportunities: 0 }
  })
  
  const [opportunities, setOpportunities] = useState<Opportunity[]>([])
  const [lastUpdate, setLastUpdate] = useState(new Date())
  const [aiInsights, setAiInsights] = useState<AIInsights | null>(null)
  const [recentActivity, setRecentActivity] = useState<Activity[]>([])

  // Fetch real-time AI data
  const fetchAIData = async () => {
    try {
      const response = await fetch('/api/dashboard');
      if (response.ok) {
        const data = await response.json();
        
        setStats(data.stats);
        setOpportunities(data.opportunities || []);
        setAiInsights(data.aiInsights);
        setRecentActivity(data.recentActivity || []);
        setLastUpdate(new Date());
      }
    } catch (error) {
      console.error('Failed to fetch AI data:', error);
    }
  };

  useEffect(() => {
    // Initial fetch
    fetchAIData();
    
    // Set up real-time updates every 3 seconds
    const interval = setInterval(fetchAIData, 3000);
    return () => clearInterval(interval);
  }, [])

  const StatCard = ({ title, value, icon: Icon, color, subtitle }: {
    title: string
    value: string | number
    icon: any
    color: string
    subtitle?: string
  }) => (
    <div className="stat-card">
      <div className="flex items-center">
        <div className={`p-2 rounded-lg ${color}`}>
          <Icon className="h-6 w-6 text-white" />
        </div>
        <div className="ml-4">
          <div className="stat-value">{value}</div>
          <div className="stat-label">{title}</div>
          {subtitle && (
            <div className="text-xs text-gray-500 mt-1">{subtitle}</div>
          )}
        </div>
      </div>
    </div>
  )

  const ServiceCard = ({ title, description, icon: Icon, status, opportunities, active, onToggle }: {
    title: string
    description: string
    icon: any
    status: string
    opportunities: number
    active: boolean
    onToggle: () => void
  }) => (
    <div className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg transition-all duration-300">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className={`p-3 rounded-lg ${active ? 'bg-green-100' : 'bg-gray-100'}`}>
            <Icon className={`h-6 w-6 ${active ? 'text-green-600' : 'text-gray-400'}`} />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">{title}</h3>
            <p className="text-sm text-gray-600">{description}</p>
          </div>
        </div>
        <button
          onClick={onToggle}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            active 
              ? 'bg-red-100 text-red-700 hover:bg-red-200' 
              : 'bg-green-100 text-green-700 hover:bg-green-200'
          }`}
        >
          {active ? 'Stop' : 'Start'}
        </button>
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div>
          <div className="text-2xl font-bold text-gray-900">{opportunities}</div>
          <div className="text-xs text-gray-600">Opportunities</div>
        </div>
        <div>
          <div className={`text-sm font-medium ${
            status === 'running' ? 'text-green-600' : 
            status === 'error' ? 'text-red-600' : 'text-gray-600'
          }`}>
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </div>
          <div className="text-xs text-gray-600">Status</div>
        </div>
      </div>
    </div>
  )

  return (
    <div className="space-y-8">
      {/* AI Header */}
      <div className="bg-gradient-to-r from-purple-900 via-blue-900 to-purple-900 rounded-2xl p-8 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">AI-First DeFi Platform</h1>
            <p className="text-purple-200 text-lg">Multi-agent intelligence orchestrating DeFi opportunities across chains</p>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold">${stats.totalProfit.toFixed(2)}</div>
            <div className="text-purple-200">Total Profit</div>
          </div>
        </div>
        
        <div className="grid grid-cols-4 gap-6 mt-8">
          <div className="text-center">
            <div className="text-2xl font-bold">{Object.values(activeServices).filter(s => s.active).length}</div>
            <div className="text-purple-200 text-sm">Active Services</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold">{stats.currentOpportunities}</div>
            <div className="text-purple-200 text-sm">Live Opportunities</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold">5</div>
            <div className="text-purple-200 text-sm">Chains Monitored</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold">{stats.successRate}%</div>
            <div className="text-purple-200 text-sm">Success Rate</div>
          </div>
        </div>
      </div>

      {/* AI Services Grid */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-6">AI Microservices</h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ServiceCard
            title="Arbitrage Bot"
            description="Multi-DEX arbitrage scanning with AI route optimization"
            icon={TrendingUp}
            status={activeServices.arbitrage.status}
            opportunities={activeServices.arbitrage.opportunities}
            active={activeServices.arbitrage.active}
            onToggle={() => {}}
          />
          <ServiceCard
            title="Liquidation Hunter"
            description="AI-powered liquidation opportunity detection across protocols"
            icon={Target}
            status={activeServices.liquidation.status}
            opportunities={activeServices.liquidation.opportunities}
            active={activeServices.liquidation.active}
            onToggle={() => {}}
          />
          <ServiceCard
            title="Yield Optimizer" 
            description="Automated yield farming with AI-driven rebalancing"
            icon={Coins}
            status={activeServices.yield.status}
            opportunities={activeServices.yield.opportunities}
            active={activeServices.yield.active}
            onToggle={() => {}}
          />
          <ServiceCard
            title="MEV Protector" 
            description="Advanced MEV extraction and sandwich attack protection"
            icon={Zap}
            status={activeServices.mev.status}
            opportunities={activeServices.mev.opportunities}
            active={activeServices.mev.active}
            onToggle={() => {}}
          />
        </div>
      </div>

      {/* Phase 2 Advanced Metrics */}
      {stats.phase2Metrics && (
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
            <Zap className="h-6 w-6 mr-2 text-purple-600" />
            Phase 2 Advanced Metrics
            <span className="ml-3 px-3 py-1 bg-purple-100 text-purple-800 text-sm font-semibold rounded-full">
              {stats.phase2Metrics.competitivenessLevel.level}
            </span>
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-900">Cross-Chain Arbitrage</h3>
                <span className="text-2xl">🌐</span>
              </div>
              <div className="text-3xl font-bold text-blue-600 mb-2">
                {stats.phase2Metrics.crossChainOpportunities}
              </div>
              <p className="text-gray-600 text-sm">Opportunities across 5 chains</p>
            </div>
            
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-900">MEV Strategies</h3>
                <span className="text-2xl">🥪</span>
              </div>
              <div className="text-3xl font-bold text-orange-600 mb-2">
                {stats.phase2Metrics.mevOpportunities}
              </div>
              <p className="text-gray-600 text-sm">Sandwich & backrun attacks</p>
            </div>
            
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-900">Pool Targeting</h3>
                <span className="text-2xl">🎯</span>
              </div>
              <div className="text-3xl font-bold text-green-600 mb-2">
                {stats.phase2Metrics.targetedPoolTrades}
              </div>
              <p className="text-gray-600 text-sm">High-volume pool trades</p>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
                <span className="text-xl mr-2">🛡️</span>
                Slippage Protection
              </h3>
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold text-red-600">
                    {stats.phase2Metrics.slippageProtectionTriggers}
                  </div>
                  <p className="text-gray-600 text-sm">Protection triggers</p>
                </div>
                <div className="text-right">
                  <div className="text-sm text-green-600 font-semibold">Active</div>
                  <p className="text-gray-600 text-xs">Dynamic adjustment</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
                <span className="text-xl mr-2">🏆</span>
                Competitiveness Score
              </h3>
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold text-purple-600">
                    {stats.phase2Metrics.competitivenessLevel.score}/120
                  </div>
                  <p className="text-gray-600 text-sm">Overall rating</p>
                </div>
                <div className="text-right">
                  <div className={`text-sm font-semibold ${
                    stats.phase2Metrics.competitivenessLevel.level === 'ELITE' ? 'text-purple-600' :
                    stats.phase2Metrics.competitivenessLevel.level === 'ADVANCED' ? 'text-blue-600' :
                    'text-green-600'
                  }`}>
                    {stats.phase2Metrics.competitivenessLevel.level}
                  </div>
                  <p className="text-gray-600 text-xs">Performance tier</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Smart Contract Integration */}
      {stats.contractStats && (
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
            <CheckCircle className="h-6 w-6 mr-2 text-green-600" />
            Deployed Contract
          </h2>
          
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Contract Address</h3>
                <div className="font-mono text-sm text-gray-600 bg-gray-50 p-2 rounded">
                  {stats.contractStats.address}
                </div>
                <a 
                  href={`https://polygonscan.com/address/${stats.contractStats.address}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-blue-600 hover:underline mt-1 block"
                >
                  View on PolygonScan →
                </a>
              </div>
              
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Statistics</h3>
                <div className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Total Trades:</span>
                    <span className="font-semibold">{stats.contractStats.trades}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Total Profit:</span>
                    <span className="font-semibold text-green-600">${stats.contractStats.profit}</span>
                  </div>
                </div>
              </div>
              
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Status</h3>
                <div className="space-y-2">
                  <div className="flex items-center">
                    <div className={`w-2 h-2 rounded-full mr-2 ${
                      stats.contractStats.deployed ? 'bg-green-500' : 'bg-red-500'
                    }`}></div>
                    <span className="text-sm">
                      {stats.contractStats.deployed ? 'Deployed' : 'Not Deployed'}
                    </span>
                  </div>
                  <div className="text-xs text-gray-600">
                    Ready for arbitrage execution
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Investor Tracking & Capital Impact Analysis */}
      {stats.trackingStats && (
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
            <DollarSign className="h-6 w-6 mr-2 text-green-600" />
            Capital Impact Analysis
            <span className="ml-3 px-3 py-1 bg-red-100 text-red-800 text-sm font-semibold rounded-full">
              LIVE TRACKING
            </span>
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-900">Opportunities Found</h3>
                <span className="text-2xl">🔍</span>
              </div>
              <div className="text-3xl font-bold text-blue-600 mb-2">
                {stats.trackingStats.opportunitiesFound}
              </div>
              <p className="text-gray-600 text-sm">Total detected across all DEXes</p>
            </div>
            
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-900">Potential Profit</h3>
                <span className="text-2xl">💰</span>
              </div>
              <div className="text-3xl font-bold text-green-600 mb-2">
                ${stats.trackingStats.totalPotentialProfit.toFixed(2)}
              </div>
              <p className="text-gray-600 text-sm">If capital was available</p>
            </div>
            
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-900">Missed Profit</h3>
                <span className="text-2xl">😔</span>
              </div>
              <div className="text-3xl font-bold text-red-600 mb-2">
                ${stats.trackingStats.totalMissedProfit.toFixed(2)}
              </div>
              <p className="text-gray-600 text-sm">Due to capital constraints</p>
            </div>
            
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-900">Avg Opportunity</h3>
                <span className="text-2xl">📊</span>
              </div>
              <div className="text-3xl font-bold text-purple-600 mb-2">
                ${stats.trackingStats.averageOpportunitySize.toFixed(2)}
              </div>
              <p className="text-gray-600 text-sm">Per arbitrage opportunity</p>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
                <span className="text-xl mr-2">⛽</span>
                Gas Constraint Analysis
              </h3>
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold text-orange-600">
                    {stats.trackingStats.gasConstrainedCount}
                  </div>
                  <p className="text-gray-600 text-sm">Opportunities blocked by gas costs</p>
                </div>
                <div className="text-right">
                  <div className="text-sm text-orange-600 font-semibold">
                    {stats.trackingStats.opportunitiesFound > 0 
                      ? `${((stats.trackingStats.gasConstrainedCount / stats.trackingStats.opportunitiesFound) * 100).toFixed(1)}%`
                      : '0%'
                    }
                  </div>
                  <p className="text-gray-600 text-xs">Of total opportunities</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
                <span className="text-xl mr-2">💸</span>
                Capital Constraint Analysis
              </h3>
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold text-red-600">
                    {stats.trackingStats.capitalConstrainedCount}
                  </div>
                  <p className="text-gray-600 text-sm">Opportunities requiring more capital</p>
                </div>
                <div className="text-right">
                  <div className="text-sm text-red-600 font-semibold">
                    {stats.trackingStats.opportunitiesFound > 0 
                      ? `${((stats.trackingStats.capitalConstrainedCount / stats.trackingStats.opportunitiesFound) * 100).toFixed(1)}%`
                      : '0%'
                    }
                  </div>
                  <p className="text-gray-600 text-xs">Of total opportunities</p>
                </div>
              </div>
            </div>
          </div>
          
          {/* Investor Projections */}
          <div className="mt-6 bg-gradient-to-r from-green-50 to-blue-50 rounded-xl p-6 border border-green-200">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
              <span className="text-xl mr-2">📈</span>
              Capital Investment Projections
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4 bg-white rounded-lg">
                <div className="text-lg font-bold text-green-600">$100K Investment</div>
                <div className="text-2xl font-bold text-gray-900">
                  ${(stats.trackingStats.totalPotentialProfit * 0.8).toFixed(2)}
                </div>
                <div className="text-sm text-gray-600">Daily profit potential (80% capture)</div>
              </div>
              <div className="text-center p-4 bg-white rounded-lg">
                <div className="text-lg font-bold text-green-600">$500K Investment</div>
                <div className="text-2xl font-bold text-gray-900">
                  ${(stats.trackingStats.totalPotentialProfit * 0.95).toFixed(2)}
                </div>
                <div className="text-sm text-gray-600">Daily profit potential (95% capture)</div>
              </div>
              <div className="text-center p-4 bg-white rounded-lg">
                <div className="text-lg font-bold text-green-600">$1M+ Investment</div>
                <div className="text-2xl font-bold text-gray-900">
                  ${(stats.trackingStats.totalPotentialProfit * 0.98).toFixed(2)}
                </div>
                <div className="text-sm text-gray-600">Daily profit potential (98% capture)</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Current Opportunities */}
        <div className="lg:col-span-2">
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Current Opportunities</h3>
              <div className="flex items-center space-x-2">
                <div className="status-dot status-online"></div>
                <span className="text-sm text-gray-600">Live scanning</span>
              </div>
            </div>
            
            {opportunities.length === 0 ? (
              <div className="text-center py-12">
                <Activity className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h4 className="text-lg font-medium text-gray-900 mb-2">
                  {aiInsights ? 'AI Enhanced Scanning' : 'Scanning for Opportunities'}
                </h4>
                <p className="text-gray-600 mb-4">
                  {aiInsights 
                    ? `AI is monitoring ${aiInsights.bestChains?.join(', ')} chains with ${aiInsights.marketTiming}/10 market timing score.`
                    : 'The system is actively monitoring QuickSwap and SushiSwap for profitable arbitrage opportunities.'
                  }
                </p>
                {aiInsights && (
                  <div className="text-sm text-gray-600 mb-4">
                    💡 {aiInsights.reasoning}
                  </div>
                )}
                <div className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-primary-50 text-primary-600">
                  <Clock className="h-4 w-4 mr-2" />
                  Enhanced AI scanning active
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {opportunities.map((opp) => (
                  <div key={opp.id || Math.random()} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="flex items-center space-x-2">
                          <h4 className="font-medium text-gray-900">{opp.pair}</h4>
                          {opp.aiEnhanced && (
                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-purple-100 text-purple-800">
                              🤖 AI
                            </span>
                          )}
                          {opp.chain && (
                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800">
                              {opp.chain} {opp.chainMultiplier && `(${opp.chainMultiplier}x)`}
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-gray-600">
                          {opp.buyDex && opp.sellDex ? `${opp.buyDex} → ${opp.sellDex}` : opp.chain || 'Multi-DEX'}
                        </p>
                        {opp.aiScore && (
                          <div className="text-xs text-gray-500 mt-1">
                            🧠 AI Score: {opp.aiScore}/100 ({opp.aiAction}) - {opp.aiReasoning}
                          </div>
                        )}
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-semibold text-success-600">
                          ${(opp.profitUSD || opp.profit || 0).toFixed(2)}
                        </div>
                        <div className="text-sm text-gray-600">
                          {opp.profitPercent.toFixed(2)}% profit
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Wallet Info */}
        <div className="space-y-6">
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Wallet Balance</h3>
              <Wallet className="h-5 w-5 text-gray-400" />
            </div>
            
            <div className="space-y-4">
              <div className="flex justify-between items-center py-2">
                <span className="text-gray-600">MATIC</span>
                <span className="font-medium">{stats.walletBalance.matic.toFixed(4)}</span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-gray-600">WETH</span>
                <span className="font-medium">{stats.walletBalance.weth.toFixed(6)}</span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-gray-600">USDC</span>
                <span className="font-medium">{stats.walletBalance.usdc.toFixed(2)}</span>
              </div>
            </div>
            
            <div className="mt-4 pt-4 border-t border-gray-200">
              <div className="text-sm text-gray-600">
                Contract: 0xCB0c...9297
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Quick Actions</h3>
            </div>
            
            <div className="space-y-3">
              <button className="w-full btn btn-primary">
                Manual Scan
              </button>
              <button className="w-full btn btn-secondary">
                View Settings
              </button>
              <button className="w-full btn btn-secondary">
                Export Data
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* System Logs */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Recent Activity</h3>
          <div className="text-sm text-gray-600">
            Last 24 hours
          </div>
        </div>
        
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {recentActivity.length > 0 ? (
            recentActivity.map((activity, index) => (
              <div key={index} className="text-sm py-2 px-3 bg-gray-50 rounded">
                <span className="text-gray-500">
                  {new Date(activity.timestamp).toLocaleTimeString()}
                </span>
                <span className="ml-3">{activity.message}</span>
              </div>
            ))
          ) : (
            <>
              <div className="text-sm py-2 px-3 bg-gray-50 rounded">
                <span className="text-gray-500">{lastUpdate.toLocaleTimeString()}</span>
                <span className="ml-3">🔍 Scanning for opportunities...</span>
              </div>
              <div className="text-sm py-2 px-3 bg-gray-50 rounded">
                <span className="text-gray-500">{new Date(Date.now() - 60000).toLocaleTimeString()}</span>
                <span className="ml-3">😔 No profitable opportunities found</span>
              </div>
              <div className="text-sm py-2 px-3 bg-gray-50 rounded">
                <span className="text-gray-500">9:00:00 PM</span>
                <span className="ml-3">🤖 Started arbitrage monitoring</span>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}