'use client'

import { useState, useEffect } from 'react'
import { 
  Target, 
  Activity, 
  TrendingDown,
  DollarSign,
  AlertTriangle,
  CheckCircle,
  Clock,
  Eye,
  Zap
} from 'lucide-react'

interface LiquidationOpportunity {
  user: string
  healthFactor: number
  collateralUSD: number
  debtUSD: number
  collateralAsset: string
  debtAsset: string
  liquidationBonus: number
  estimatedProfit: number
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH'
  protocol: string
}

interface ProtocolStats {
  name: string
  logo: string
  tvl: number
  usersMonitored: number
  liquidatableUsers: number
  avgHealthFactor: number
  status: 'active' | 'scanning' | 'inactive'
}

export default function LiquidationService() {
  const [isActive, setIsActive] = useState(true)
  const [lastScan, setLastScan] = useState(new Date())
  const [scanCount, setScanCount] = useState(2847)

  const [contractAddress] = useState('0x156D5a211f7691bcB424Db9ffcDFf9a74d4e5Ff0')
  
  const [protocols] = useState<ProtocolStats[]>([
    {
      name: 'Aave V3',
      logo: '👻',
      tvl: 1200000000,
      usersMonitored: 15847,
      liquidatableUsers: 12,
      avgHealthFactor: 2.34,
      status: 'scanning'
    },
    {
      name: 'Compound',
      logo: '🏛️',
      tvl: 890000000,
      usersMonitored: 8934,
      liquidatableUsers: 7,
      avgHealthFactor: 1.98,
      status: 'inactive'
    },
    {
      name: 'Venus',
      logo: '♀️',
      tvl: 450000000,
      usersMonitored: 4567,
      liquidatableUsers: 3,
      avgHealthFactor: 2.12,
      status: 'inactive'
    }
  ])

  const [opportunities, setOpportunities] = useState<LiquidationOpportunity[]>([
    {
      user: '0x742d35Cc6634C0532925a3b8D87Cd9dA4d5b6fd',
      healthFactor: 1.08,
      collateralUSD: 45000,
      debtUSD: 38000,
      collateralAsset: 'WMATIC',
      debtAsset: 'USDC',
      liquidationBonus: 2250,
      estimatedProfit: 1950, // After gas costs
      riskLevel: 'MEDIUM',
      protocol: 'Aave V3'
    },
    {
      user: '0x8ba1f109551bD432803012645Hac136c0c8b6fd',
      healthFactor: 1.03,
      collateralUSD: 78000,
      debtUSD: 67000,
      collateralAsset: 'WETH',
      debtAsset: 'USDT',
      liquidationBonus: 3900,
      estimatedProfit: 3650,
      riskLevel: 'HIGH',
      protocol: 'Aave V3'
    },
    {
      user: '0x123d35Cc6634C0532925a3b8D87Cd9dA4d5b9af',
      healthFactor: 1.12,
      collateralUSD: 25000,
      debtUSD: 20000,
      collateralAsset: 'WBTC',
      debtAsset: 'USDC',
      liquidationBonus: 1250,
      estimatedProfit: 1100,
      riskLevel: 'LOW',
      protocol: 'Aave V3'
    }
  ])

  // Simulate real-time updates
  useEffect(() => {
    const interval = setInterval(() => {
      setScanCount(prev => prev + 1)
      setLastScan(new Date())
      
      // Simulate health factor changes
      setOpportunities(prev => prev.map(opp => ({
        ...opp,
        healthFactor: Math.max(0.95, opp.healthFactor + (Math.random() * 0.1 - 0.05))
      })))
    }, 3000)

    return () => clearInterval(interval)
  }, [])

  const totalLiquidatable = protocols.reduce((sum, p) => sum + p.liquidatableUsers, 0)
  const totalTVL = protocols.reduce((sum, p) => sum + p.tvl, 0)
  const potentialProfit = opportunities.reduce((sum, opp) => sum + opp.estimatedProfit, 0)

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-red-900 via-orange-900 to-red-900 rounded-2xl p-8 text-white">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center space-x-3 mb-4">
              <Target className="h-8 w-8" />
              <h1 className="text-3xl font-bold">Liquidation Hunter</h1>
              <div className={`px-3 py-1 rounded-full text-sm font-semibold ${
                isActive ? 'bg-green-500/20 text-green-300' : 'bg-red-500/20 text-red-300'
              }`}>
                {isActive ? 'Hunting' : 'Idle'}
              </div>
            </div>
            <p className="text-orange-200 text-lg">AI-powered liquidation opportunity detection across protocols</p>
          </div>
          
          <div className="text-right">
            <div className="text-3xl font-bold">${potentialProfit.toLocaleString()}</div>
            <div className="text-orange-200">Potential Profit</div>
          </div>
        </div>
        
        <div className="grid grid-cols-4 gap-6 mt-8">
          <div className="text-center">
            <div className="text-2xl font-bold">{scanCount.toLocaleString()}</div>
            <div className="text-orange-200 text-sm">Health Checks</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold">{totalLiquidatable}</div>
            <div className="text-orange-200 text-sm">Liquidatable Users</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold">{opportunities.length}</div>
            <div className="text-orange-200 text-sm">Active Opportunities</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold">${(totalTVL / 1000000000).toFixed(1)}B</div>
            <div className="text-orange-200 text-sm">Total TVL</div>
          </div>
        </div>
      </div>

      {/* Contract Status */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
          <CheckCircle className="h-6 w-6 mr-2 text-green-500" />
          Smart Contract Status
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-green-50 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <span className="text-green-800 font-medium">Contract Address</span>
              <CheckCircle className="h-5 w-5 text-green-500" />
            </div>
            <div className="text-sm text-green-600 mt-1 font-mono">
              {contractAddress}
            </div>
            <a 
              href={`https://polygonscan.com/address/${contractAddress}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-green-700 hover:underline mt-2 block"
            >
              View on PolygonScan →
            </a>
          </div>
          
          <div className="bg-blue-50 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <span className="text-blue-800 font-medium">Network</span>
              <Activity className="h-5 w-5 text-blue-500" />
            </div>
            <div className="text-sm text-blue-600 mt-1">Polygon Mainnet</div>
            <div className="text-xs text-blue-700 mt-2">Gas: ~32.5 gwei</div>
          </div>
          
          <div className="bg-purple-50 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <span className="text-purple-800 font-medium">Last Deployment</span>
              <Clock className="h-5 w-5 text-purple-500" />
            </div>
            <div className="text-sm text-purple-600 mt-1">Jan 26, 2025</div>
            <div className="text-xs text-purple-700 mt-2">Cost: 0.125 MATIC</div>
          </div>
        </div>
      </div>

      {/* Protocol Monitoring */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
          <Eye className="h-6 w-6 mr-2" />
          Protocol Monitoring
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {protocols.map((protocol, index) => (
            <div key={index} className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg transition-all duration-300">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <span className="text-3xl">{protocol.logo}</span>
                  <div>
                    <h3 className="font-semibold text-gray-900">{protocol.name}</h3>
                    <p className="text-sm text-gray-600">${(protocol.tvl / 1000000000).toFixed(1)}B TVL</p>
                  </div>
                </div>
                <div className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  protocol.status === 'scanning' ? 'bg-green-100 text-green-700' :
                  protocol.status === 'active' ? 'bg-blue-100 text-blue-700' :
                  'bg-gray-100 text-gray-700'
                }`}>
                  {protocol.status}
                </div>
              </div>
              
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Users Monitored:</span>
                  <span className="font-medium">{protocol.usersMonitored.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Liquidatable:</span>
                  <span className="font-medium text-red-600">{protocol.liquidatableUsers}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Avg Health Factor:</span>
                  <span className={`font-medium ${protocol.avgHealthFactor < 1.5 ? 'text-red-600' : 'text-green-600'}`}>
                    {protocol.avgHealthFactor.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Active Opportunities */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
          <Zap className="h-6 w-6 mr-2" />
          Live Liquidation Opportunities
          <span className="ml-3 text-sm font-normal text-gray-600">
            Updated {lastScan.toLocaleTimeString()}
          </span>
        </h2>
        
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Health Factor</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Collateral</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Debt</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Est. Profit</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Risk</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {opportunities.map((opp, index) => (
                  <tr key={index} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div>
                          <div className="text-sm font-medium text-gray-900 font-mono">
                            {opp.user.slice(0, 8)}...{opp.user.slice(-6)}
                          </div>
                          <div className="text-sm text-gray-500">{opp.protocol}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className={`text-sm font-bold ${
                        opp.healthFactor < 1.05 ? 'text-red-600' : 
                        opp.healthFactor < 1.1 ? 'text-orange-600' : 'text-green-600'
                      }`}>
                        {opp.healthFactor.toFixed(3)}
                      </div>
                      <div className="text-xs text-gray-500">
                        {opp.healthFactor < 1.0 ? 'Liquidatable' : 'At Risk'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        ${opp.collateralUSD.toLocaleString()}
                      </div>
                      <div className="text-sm text-gray-500">{opp.collateralAsset}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        ${opp.debtUSD.toLocaleString()}
                      </div>
                      <div className="text-sm text-gray-500">{opp.debtAsset}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-bold text-green-600">
                        ${opp.estimatedProfit.toLocaleString()}
                      </div>
                      <div className="text-xs text-gray-500">
                        After gas costs
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        opp.riskLevel === 'HIGH' ? 'bg-red-100 text-red-800' :
                        opp.riskLevel === 'MEDIUM' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-green-100 text-green-800'
                      }`}>
                        {opp.riskLevel}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <button 
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                          opp.healthFactor < 1.0 
                            ? 'bg-red-500 hover:bg-red-600 text-white' 
                            : 'bg-orange-500 hover:bg-orange-600 text-white'
                        }`}
                        onClick={() => {
                          alert(`Would execute liquidation for ${opp.user.slice(0, 8)}... 
Expected profit: $${opp.estimatedProfit}
(Demo mode - not executing real transaction)`)
                        }}
                      >
                        {opp.healthFactor < 1.0 ? 'Liquidate' : 'Monitor'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Live Activity */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
          <Activity className="h-6 w-6 mr-2" />
          Live Activity
        </h2>
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {Array.from({ length: 8 }, (_, i) => (
              <div key={i} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-b-0">
                <div className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-orange-500 rounded-full animate-pulse"></div>
                  <span className="text-sm text-gray-600">
                    {new Date(Date.now() - i * 3000).toLocaleTimeString()}
                  </span>
                  <span className="text-sm text-gray-900">
                    Health factor check: {opportunities[i % opportunities.length]?.user.slice(0, 8)}...
                  </span>
                </div>
                <span className="text-sm text-orange-600">
                  HF: {opportunities[i % opportunities.length]?.healthFactor.toFixed(3)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}