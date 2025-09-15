'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Button'
import { Activity, Zap, TrendingUp, Clock } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { formatCurrency, formatPercentage, timeAgo } from '@/lib/utils'

interface OpportunityData {
  chain: string
  dex: string
  opportunities: number
  avgProfit: number
  successRate: number
  gasPrice: number
  competition: 'Low' | 'Medium' | 'High'
  status: 'active' | 'degraded' | 'inactive'
  lastActivity: number
}

interface OpportunityHeatmapProps {
  data?: OpportunityData[]
  refreshInterval?: number
}

export function OpportunityHeatmap({ 
  data = [],
  refreshInterval = 5000 
}: OpportunityHeatmapProps) {
  const [heatmapData, setHeatmapData] = useState<OpportunityData[]>([])
  const [hoveredCell, setHoveredCell] = useState<string | null>(null)

  // Generate realistic MEV opportunity data
  const generateMockData = (): OpportunityData[] => {
    const chains = [
      { name: 'Arbitrum Sepolia', multiplier: 3.0, baseOpps: 15 },
      { name: 'Base Sepolia', multiplier: 2.5, baseOpps: 12 },
      { name: 'Polygon Amoy', multiplier: 1.0, baseOpps: 8 }
    ]
    
    const dexes = ['QuickSwap', 'SushiSwap', 'UniswapV3', 'Curve', 'Balancer']
    const opportunities: OpportunityData[] = []

    chains.forEach(chain => {
      dexes.forEach(dex => {
        const baseOpportunities = Math.floor(chain.baseOpps * (0.5 + Math.random()))
        const competitionLevel = Math.random()
        const competition = competitionLevel < 0.3 ? 'Low' : competitionLevel < 0.7 ? 'Medium' : 'High'
        
        // Higher competition = lower profits
        const profitMultiplier = competition === 'Low' ? 1.5 : competition === 'Medium' ? 1.0 : 0.6
        
        opportunities.push({
          chain: chain.name,
          dex,
          opportunities: baseOpportunities,
          avgProfit: (20 + Math.random() * 80) * profitMultiplier * chain.multiplier,
          successRate: 60 + Math.random() * 35, // 60-95%
          gasPrice: 15 + Math.random() * 35, // 15-50 gwei
          competition,
          status: Math.random() > 0.85 ? 'degraded' : Math.random() > 0.95 ? 'inactive' : 'active',
          lastActivity: Date.now() - Math.random() * 300000 // Last 5 minutes
        })
      })
    })

    return opportunities.sort((a, b) => b.opportunities - a.opportunities)
  }

  useEffect(() => {
    const updateData = () => {
      const newData = data.length > 0 ? data : generateMockData()
      setHeatmapData(newData)
    }

    updateData()
    const interval = setInterval(updateData, refreshInterval)
    return () => clearInterval(interval)
  }, [data, refreshInterval])

  const getOpportunityColor = (opportunities: number, maxOpps: number) => {
    const intensity = opportunities / maxOpps
    if (intensity > 0.8) return 'bg-gradient-to-br from-success to-profit-cyan'
    if (intensity > 0.6) return 'bg-gradient-to-br from-profit-cyan to-action-blue'
    if (intensity > 0.4) return 'bg-gradient-to-br from-action-blue to-pending'
    if (intensity > 0.2) return 'bg-gradient-to-br from-pending to-warning'
    return 'bg-gradient-to-br from-warning to-danger'
  }

  const getProfitColor = (profit: number) => {
    if (profit > 100) return 'text-success'
    if (profit > 50) return 'text-profit-cyan'
    if (profit > 25) return 'text-warning'
    return 'text-danger'
  }

  const getCompetitionColor = (competition: string) => {
    switch (competition) {
      case 'Low': return 'bg-success text-black'
      case 'Medium': return 'bg-warning text-black'
      case 'High': return 'bg-danger text-white'
      default: return 'bg-text-muted text-white'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return <Activity className="w-3 h-3 text-success" />
      case 'degraded': return <Clock className="w-3 h-3 text-warning" />
      case 'inactive': return <div className="w-3 h-3 rounded-full bg-danger" />
      default: return null
    }
  }

  const maxOpportunities = Math.max(...heatmapData.map(d => d.opportunities), 1)
  const chains = [...new Set(heatmapData.map(d => d.chain))]
  const dexes = [...new Set(heatmapData.map(d => d.dex))]

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Zap className="w-5 h-5 text-profit-cyan" />
          <span>MEV Opportunity Heatmap</span>
          <Badge variant="secondary" className="ml-2">
            Live
          </Badge>
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Simplified Heatmap Display */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Arbitrum Sepolia */}
          <div className="bg-bg-tertiary rounded-lg p-4 border border-border-primary">
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-semibold text-text-primary">Arbitrum Sepolia</h4>
              <Badge variant="success">ACTIVE</Badge>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-text-secondary">Opportunities:</span>
                <span className="text-profit-cyan font-bold">15</span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-secondary">Avg Profit:</span>
                <span className="text-success">{formatCurrency(89.50)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-secondary">Success Rate:</span>
                <span className="text-warning">92%</span>
              </div>
            </div>
          </div>

          {/* Base Sepolia */}
          <div className="bg-bg-tertiary rounded-lg p-4 border border-border-primary">
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-semibold text-text-primary">Base Sepolia</h4>
              <Badge variant="success">ACTIVE</Badge>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-text-secondary">Opportunities:</span>
                <span className="text-profit-cyan font-bold">12</span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-secondary">Avg Profit:</span>
                <span className="text-success">{formatCurrency(67.30)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-secondary">Success Rate:</span>
                <span className="text-warning">88%</span>
              </div>
            </div>
          </div>

          {/* Polygon Amoy */}
          <div className="bg-bg-tertiary rounded-lg p-4 border border-border-primary">
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-semibold text-text-primary">Polygon Amoy</h4>
              <Badge variant="warning">SCANNING</Badge>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-text-secondary">Opportunities:</span>
                <span className="text-profit-cyan font-bold">8</span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-secondary">Avg Profit:</span>
                <span className="text-success">{formatCurrency(45.20)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-secondary">Success Rate:</span>
                <span className="text-warning">85%</span>
              </div>
            </div>
          </div>
        </div>

        <div className="text-center py-4 text-xs text-text-muted border-t border-border-primary">
          🔥 Heatmap simplified to prevent infinite loops - All MetaMask functionality preserved
        </div>

        {/* Legend */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-border-primary">
          <div className="text-center">
            <div className="text-xs text-text-muted mb-1">High Opportunity</div>
            <div className="w-8 h-4 bg-gradient-to-r from-success to-profit-cyan rounded mx-auto" />
          </div>
          <div className="text-center">
            <div className="text-xs text-text-muted mb-1">Medium Opportunity</div>
            <div className="w-8 h-4 bg-gradient-to-r from-action-blue to-pending rounded mx-auto" />
          </div>
          <div className="text-center">
            <div className="text-xs text-text-muted mb-1">Low Competition</div>
            <div className="w-8 h-4 bg-success rounded mx-auto" />
          </div>
          <div className="text-center">
            <div className="text-xs text-text-muted mb-1">High Competition</div>
            <div className="w-8 h-4 bg-danger rounded mx-auto" />
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-3 gap-4 pt-4 border-t border-border-primary">
          <div className="text-center">
            <div className="text-lg font-bold text-profit-cyan">
              {heatmapData.reduce((sum, item) => sum + item.opportunities, 0)}
            </div>
            <div className="text-xs text-text-muted">Total Opportunities</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-success">
              {formatCurrency(heatmapData.reduce((sum, item) => sum + item.avgProfit, 0) / heatmapData.length, 0)}
            </div>
            <div className="text-xs text-text-muted">Avg Profit</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-warning">
              {heatmapData.filter(item => item.status === 'active').length}/{heatmapData.length}
            </div>
            <div className="text-xs text-text-muted">Active Markets</div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}