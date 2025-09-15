'use client'

import { useState, useEffect } from 'react'
import { 
  TrendingUp, 
  Activity, 
  Zap,
  Globe,
  DollarSign,
  Clock,
  AlertCircle,
  Play,
  Pause,
  RefreshCw
} from 'lucide-react'

interface DEX {
  name: string
  chain: string
  logo: string
  volume24h: number
  pairs: number
  status: 'active' | 'inactive' | 'scanning'
  lastScan: string
  opportunities: number
}

interface Chain {
  name: string
  logo: string
  rpc: string
  gasPrice: number
  status: 'connected' | 'disconnected' | 'syncing'
  blockHeight: number
  dexCount: number
}

export default function ArbitrageService() {
  const [isRunning, setIsRunning] = useState(true)
  const [scanCount, setScanCount] = useState(1847)
  const [lastUpdate, setLastUpdate] = useState(new Date())

  const [chains] = useState<Chain[]>([
    {
      name: 'Polygon',
      logo: '🔷',
      rpc: 'https://polygon-rpc.com',
      gasPrice: 32.5,
      status: 'connected',
      blockHeight: 52847293,
      dexCount: 18
    },
    {
      name: 'Base',
      logo: '🔵',
      rpc: 'https://mainnet.base.org',
      gasPrice: 0.8,
      status: 'connected',
      blockHeight: 8947384,
      dexCount: 8
    },
    {
      name: 'Arbitrum',
      logo: '🌀',
      rpc: 'https://arb1.arbitrum.io/rpc',
      gasPrice: 0.1,
      status: 'connected',
      blockHeight: 173847293,
      dexCount: 12
    },
    {
      name: 'Optimism',
      logo: '🔴',
      rpc: 'https://mainnet.optimism.io',
      gasPrice: 0.2,
      status: 'syncing',
      blockHeight: 115847293,
      dexCount: 9
    },
    {
      name: 'BSC',
      logo: '🟡',
      rpc: 'https://bsc-dataseed1.binance.org',
      gasPrice: 5.2,
      status: 'connected',
      blockHeight: 35847293,
      dexCount: 15
    }
  ])

  const [dexes] = useState<DEX[]>([
    // Polygon DEXes
    { name: 'QuickSwap', chain: 'Polygon', logo: '⚡', volume24h: 45000000, pairs: 2847, status: 'scanning', lastScan: '2s ago', opportunities: 0 },
    { name: 'SushiSwap', chain: 'Polygon', logo: '🍣', volume24h: 32000000, pairs: 1923, status: 'scanning', lastScan: '1s ago', opportunities: 0 },
    { name: 'Uniswap V3', chain: 'Polygon', logo: '🦄', volume24h: 89000000, pairs: 3847, status: 'scanning', lastScan: '3s ago', opportunities: 0 },
    { name: 'Balancer', chain: 'Polygon', logo: '⚖️', volume24h: 12000000, pairs: 847, status: 'active', lastScan: '5s ago', opportunities: 0 },
    { name: 'Curve', chain: 'Polygon', logo: '📈', volume24h: 78000000, pairs: 234, status: 'scanning', lastScan: '2s ago', opportunities: 0 },
    { name: 'Kyber', chain: 'Polygon', logo: '💎', volume24h: 8900000, pairs: 567, status: 'active', lastScan: '4s ago', opportunities: 0 },
    { name: 'DODO', chain: 'Polygon', logo: '🦤', volume24h: 5600000, pairs: 445, status: 'scanning', lastScan: '1s ago', opportunities: 0 },
    { name: '1inch', chain: 'Polygon', logo: '1️⃣', volume24h: 34000000, pairs: 1234, status: 'active', lastScan: '3s ago', opportunities: 0 },
    
    // Base DEXes
    { name: 'Uniswap V3', chain: 'Base', logo: '🦄', volume24h: 156000000, pairs: 2847, status: 'scanning', lastScan: '2s ago', opportunities: 0 },
    { name: 'Aerodrome', chain: 'Base', logo: '✈️', volume24h: 23000000, pairs: 678, status: 'active', lastScan: '4s ago', opportunities: 0 },
    { name: 'SushiSwap', chain: 'Base', logo: '🍣', volume24h: 18000000, pairs: 423, status: 'scanning', lastScan: '1s ago', opportunities: 0 },
    { name: 'Curve', chain: 'Base', logo: '📈', volume24h: 34000000, pairs: 156, status: 'active', lastScan: '5s ago', opportunities: 0 },
    
    // Arbitrum DEXes
    { name: 'Uniswap V3', chain: 'Arbitrum', logo: '🦄', volume24h: 234000000, pairs: 4567, status: 'scanning', lastScan: '1s ago', opportunities: 0 },
    { name: 'SushiSwap', chain: 'Arbitrum', logo: '🍣', volume24h: 45000000, pairs: 1847, status: 'active', lastScan: '3s ago', opportunities: 0 },
    { name: 'Balancer', chain: 'Arbitrum', logo: '⚖️', volume24h: 23000000, pairs: 634, status: 'scanning', lastScan: '2s ago', opportunities: 0 },
    { name: 'Curve', chain: 'Arbitrum', logo: '📈', volume24h: 89000000, pairs: 287, status: 'active', lastScan: '4s ago', opportunities: 0 },
    { name: 'Camelot', chain: 'Arbitrum', logo: '🏰', volume24h: 12000000, pairs: 445, status: 'scanning', lastScan: '1s ago', opportunities: 0 },
    { name: 'GMX', chain: 'Arbitrum', logo: '📊', volume24h: 67000000, pairs: 123, status: 'active', lastScan: '5s ago', opportunities: 0 },
    
    // Additional DEXes
    { name: 'PancakeSwap', chain: 'BSC', logo: '🥞', volume24h: 123000000, pairs: 5647, status: 'scanning', lastScan: '2s ago', opportunities: 0 },
    { name: 'Velodrome', chain: 'Optimism', logo: '🏎️', volume24h: 34000000, pairs: 867, status: 'active', lastScan: '3s ago', opportunities: 0 }
  ])

  // Simulate real-time updates
  useEffect(() => {
    const interval = setInterval(() => {
      setScanCount(prev => prev + 1)
      setLastUpdate(new Date())
    }, 5000)

    return () => clearInterval(interval)
  }, [])

  const totalVolume = dexes.reduce((sum, dex) => sum + dex.volume24h, 0)
  const totalPairs = dexes.reduce((sum, dex) => sum + dex.pairs, 0)
  const activeDexes = dexes.filter(dex => dex.status === 'scanning' || dex.status === 'active').length

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-900 via-purple-900 to-blue-900 rounded-2xl p-8 text-white">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center space-x-3 mb-4">
              <TrendingUp className="h-8 w-8" />
              <h1 className="text-3xl font-bold">Arbitrage Bot</h1>
              <div className={`px-3 py-1 rounded-full text-sm font-semibold ${
                isRunning ? 'bg-green-500/20 text-green-300' : 'bg-red-500/20 text-red-300'
              }`}>
                {isRunning ? 'Running' : 'Stopped'}
              </div>
            </div>
            <p className="text-blue-200 text-lg">Multi-chain arbitrage scanning with AI optimization</p>
          </div>
          
          <div className="flex items-center space-x-4">
            <button
              onClick={() => setIsRunning(!isRunning)}
              className={`flex items-center space-x-2 px-6 py-3 rounded-lg font-semibold transition-colors ${
                isRunning 
                  ? 'bg-red-500 hover:bg-red-600 text-white' 
                  : 'bg-green-500 hover:bg-green-600 text-white'
              }`}
            >
              {isRunning ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
              <span>{isRunning ? 'Stop' : 'Start'}</span>
            </button>
          </div>
        </div>
        
        <div className="grid grid-cols-4 gap-6 mt-8">
          <div className="text-center">
            <div className="text-2xl font-bold">{scanCount.toLocaleString()}</div>
            <div className="text-blue-200 text-sm">Total Scans</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold">{activeDexes}</div>
            <div className="text-blue-200 text-sm">Active DEXes</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold">${(totalVolume / 1000000).toFixed(0)}M</div>
            <div className="text-blue-200 text-sm">24h Volume</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold">0</div>
            <div className="text-blue-200 text-sm">Opportunities</div>
          </div>
        </div>
      </div>

      {/* Chain Status */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
          <Globe className="h-6 w-6 mr-2" />
          Chain Status
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {chains.map((chain, index) => (
            <div key={index} className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg transition-all duration-300">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <span className="text-2xl">{chain.logo}</span>
                  <div>
                    <h3 className="font-semibold text-gray-900">{chain.name}</h3>
                    <p className="text-sm text-gray-600">{chain.dexCount} DEXes</p>
                  </div>
                </div>
                <div className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  chain.status === 'connected' ? 'bg-green-100 text-green-700' :
                  chain.status === 'syncing' ? 'bg-yellow-100 text-yellow-700' :
                  'bg-red-100 text-red-700'
                }`}>
                  {chain.status}
                </div>
              </div>
              
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Gas Price:</span>
                  <span className="font-medium">{chain.gasPrice} gwei</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Block Height:</span>
                  <span className="font-medium">{chain.blockHeight.toLocaleString()}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* DEX Monitoring */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
          <Activity className="h-6 w-6 mr-2" />
          DEX Monitoring
          <span className="ml-3 text-sm font-normal text-gray-600">
            Last update: {lastUpdate.toLocaleTimeString()}
          </span>
        </h2>
        
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">DEX</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Chain</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">24h Volume</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Pairs</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Last Scan</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Opportunities</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {dexes.map((dex, index) => (
                  <tr key={index} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-3">
                        <span className="text-xl">{dex.logo}</span>
                        <span className="font-medium text-gray-900">{dex.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm text-gray-600">{dex.chain}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm font-medium text-gray-900">
                        ${(dex.volume24h / 1000000).toFixed(1)}M
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm text-gray-600">{dex.pairs.toLocaleString()}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-2">
                        <div className={`w-2 h-2 rounded-full ${
                          dex.status === 'scanning' ? 'bg-blue-500 animate-pulse' :
                          dex.status === 'active' ? 'bg-green-500' : 'bg-gray-400'
                        }`}></div>
                        <span className={`text-xs font-semibold ${
                          dex.status === 'scanning' ? 'text-blue-600' :
                          dex.status === 'active' ? 'text-green-600' : 'text-gray-600'
                        }`}>
                          {dex.status}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm text-gray-600">{dex.lastScan}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm font-medium text-gray-900">{dex.opportunities}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Live Activity Feed */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
          <Zap className="h-6 w-6 mr-2" />
          Live Activity
        </h2>
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {Array.from({ length: 10 }, (_, i) => (
              <div key={i} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-b-0">
                <div className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                  <span className="text-sm text-gray-600">
                    {new Date(Date.now() - i * 5000).toLocaleTimeString()}
                  </span>
                  <span className="text-sm text-gray-900">
                    Scanning {dexes[i % dexes.length].name} on {dexes[i % dexes.length].chain}
                  </span>
                </div>
                <span className="text-sm text-red-600">No opportunities</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}