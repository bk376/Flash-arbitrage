'use client'

import { useState, useEffect } from 'react'
import { RefreshCw, Play, TrendingUp, Clock, DollarSign } from 'lucide-react'

interface Opportunity {
  id: string
  pair: string
  profit: number
  profitPercent: number
  buyDex: string
  sellDex: string
  flashloanAmount: number
  gasEstimate: number
  timestamp: number
  status: 'available' | 'executing' | 'executed' | 'expired'
}

export default function OpportunitiesPage() {
  const [opportunities, setOpportunities] = useState<Opportunity[]>([])
  const [isScanning, setIsScanning] = useState(false)
  const [lastScan, setLastScan] = useState(new Date())

  const mockOpportunities: Opportunity[] = [
    {
      id: '1',
      pair: 'WETH/USDC',
      profit: 12.50,
      profitPercent: 2.5,
      buyDex: 'QuickSwap',
      sellDex: 'SushiSwap',
      flashloanAmount: 500,
      gasEstimate: 1.2,
      timestamp: Date.now(),
      status: 'available'
    },
    {
      id: '2',
      pair: 'WMATIC/USDC',
      profit: 8.30,
      profitPercent: 1.8,
      buyDex: 'SushiSwap',
      sellDex: 'QuickSwap',
      flashloanAmount: 300,
      gasEstimate: 0.8,
      timestamp: Date.now() - 60000,
      status: 'available'
    }
  ]

  const handleManualScan = async () => {
    setIsScanning(true)
    // Simulate scan delay
    setTimeout(() => {
      setOpportunities(Math.random() > 0.5 ? mockOpportunities : [])
      setLastScan(new Date())
      setIsScanning(false)
    }, 2000)
  }

  const handleExecute = async (opportunityId: string) => {
    setOpportunities(prev => 
      prev.map(opp => 
        opp.id === opportunityId 
          ? { ...opp, status: 'executing' }
          : opp
      )
    )
    
    // Simulate execution
    setTimeout(() => {
      setOpportunities(prev => 
        prev.map(opp => 
          opp.id === opportunityId 
            ? { ...opp, status: 'executed' }
            : opp
        )
      )
    }, 5000)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available': return 'bg-success-100 text-success-800'
      case 'executing': return 'bg-warning-100 text-warning-800'
      case 'executed': return 'bg-primary-100 text-primary-800'
      case 'expired': return 'bg-gray-100 text-gray-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'available': return <TrendingUp className="h-4 w-4" />
      case 'executing': return <Clock className="h-4 w-4 animate-spin" />
      case 'executed': return <DollarSign className="h-4 w-4" />
      default: return <Clock className="h-4 w-4" />
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Arbitrage Opportunities</h1>
          <p className="text-gray-600 mt-1">
            Real-time scanning across QuickSwap and SushiSwap
          </p>
        </div>
        
        <button 
          onClick={handleManualScan}
          disabled={isScanning}
          className="btn btn-primary flex items-center"
        >
          <RefreshCw className={`h-4 w-4 mr-2 ${isScanning ? 'animate-spin' : ''}`} />
          {isScanning ? 'Scanning...' : 'Manual Scan'}
        </button>
      </div>

      {/* Scan Status */}
      <div className="card">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <div className="status-dot status-online mr-3"></div>
            <div>
              <div className="font-medium text-gray-900">
                Automatic Scanning Active
              </div>
              <div className="text-sm text-gray-600">
                Last scan: {lastScan.toLocaleTimeString()}
              </div>
            </div>
          </div>
          
          <div className="text-right">
            <div className="text-lg font-semibold text-gray-900">
              {opportunities.length}
            </div>
            <div className="text-sm text-gray-600">
              opportunities found
            </div>
          </div>
        </div>
      </div>

      {/* Opportunities List */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Available Opportunities</h3>
          <div className="text-sm text-gray-600">
            Minimum profit: $5.00
          </div>
        </div>
        
        {opportunities.length === 0 ? (
          <div className="text-center py-12">
            <TrendingUp className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h4 className="text-lg font-medium text-gray-900 mb-2">
              No Opportunities Found
            </h4>
            <p className="text-gray-600 mb-4">
              The system hasn't detected any profitable arbitrage opportunities yet. 
              This is normal during low volatility periods.
            </p>
            <div className="text-sm text-gray-500">
              💡 Try during market hours (9AM-4PM UTC) or volatile periods for better results
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Pair
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Route
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Profit
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Amount
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {opportunities.map((opp) => (
                  <tr key={opp.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="font-medium text-gray-900">{opp.pair}</div>
                      <div className="text-sm text-gray-600">
                        Gas: ~${opp.gasEstimate.toFixed(2)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {opp.buyDex} → {opp.sellDex}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-lg font-semibold text-success-600">
                        ${opp.profit.toFixed(2)}
                      </div>
                      <div className="text-sm text-gray-600">
                        {opp.profitPercent.toFixed(2)}%
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        ${opp.flashloanAmount} flashloan
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(opp.status)}`}>
                        {getStatusIcon(opp.status)}
                        <span className="ml-1 capitalize">{opp.status}</span>
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {opp.status === 'available' && (
                        <button
                          onClick={() => handleExecute(opp.id)}
                          className="btn btn-success btn-sm flex items-center"
                        >
                          <Play className="h-4 w-4 mr-1" />
                          Execute
                        </button>
                      )}
                      {opp.status === 'executing' && (
                        <div className="text-sm text-warning-600 flex items-center">
                          <Clock className="h-4 w-4 mr-1 animate-spin" />
                          Executing...
                        </div>
                      )}
                      {opp.status === 'executed' && (
                        <div className="text-sm text-success-600 flex items-center">
                          <DollarSign className="h-4 w-4 mr-1" />
                          Completed
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Scanning Configuration */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Scan Settings</h3>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Minimum Profit (USD)
              </label>
              <input 
                type="number" 
                defaultValue="5"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Scan Interval (seconds)
              </label>
              <input 
                type="number" 
                defaultValue="30"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
            
            <button className="w-full btn btn-secondary">
              Update Settings
            </button>
          </div>
        </div>
        
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">DEX Coverage</h3>
          </div>
          
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-700">QuickSwap</span>
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-success-100 text-success-800">
                Active
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-700">SushiSwap</span>
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-success-100 text-success-800">
                Active
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-700">Uniswap V3</span>
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-800">
                Planned
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}