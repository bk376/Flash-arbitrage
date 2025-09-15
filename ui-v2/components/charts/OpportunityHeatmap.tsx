'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Button'
import { Activity, Zap, TrendingUp, Clock } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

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
        {/* Heatmap Grid */}
        <div className="overflow-x-auto">
          <div className="min-w-full">
            {/* Header */}
            <div className="grid grid-cols-1 gap-4">
              <div className="flex items-center space-x-2 text-xs text-text-muted mb-2">
                <div className="w-32 font-medium">Chain / DEX</div>
                <div className="flex-1 grid grid-cols-5 gap-2 text-center">
                  <span>Opportunities</span>
                  <span>Avg Profit</span>
                  <span>Success Rate</span>
                  <span>Competition</span>
                  <span>Status</span>
                </div>
              </div>

              {/* Rows */}
              <div className="space-y-2">
                <AnimatePresence>
                  {heatmapData.map((item, index) => {
                    const cellId = `${item.chain}-${item.dex}`
                    const isHovered = hoveredCell === cellId
                    
                    return (
                      <motion.div
                        key={cellId}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ duration: 0.3, delay: index * 0.05 }}
                        className={`
                          flex items-center space-x-2 p-3 rounded-lg border transition-all duration-200
                          ${isHovered 
                            ? 'border-action-blue bg-bg-hover shadow-glow-blue' 
                            : 'border-border-primary bg-bg-secondary hover:border-border-hover'
                          }
                        `}
                        onMouseEnter={() => setHoveredCell(cellId)}
                        onMouseLeave={() => setHoveredCell(null)}
                      >
                        {/* Chain/DEX Label */}
                        <div className="w-32 flex flex-col">
                          <span className="font-medium text-text-primary text-sm">
                            {item.chain.replace(' Sepolia', '').replace(' Amoy', '')}
                          </span>
                          <span className="text-xs text-text-muted">{item.dex}</span>
                        </div>

                        {/* Metrics Grid */}
                        <div className="flex-1 grid grid-cols-5 gap-2 items-center">
                          {/* Opportunities */}
                          <div className="text-center">
                            <div className={`
                              inline-flex items-center justify-center w-12 h-8 rounded text-xs font-mono
                              ${getOpportunityColor(item.opportunities, maxOpportunities)}
                              text-white font-bold
                            `}>
                              {item.opportunities}
                            </div>
                          </div>

                          {/* Average Profit */}
                          <div className="text-center">
                            <span className={`font-mono text-sm font-bold ${getProfitColor(item.avgProfit)}`}>
                              ${item.avgProfit.toFixed(0)}
                            </span>
                          </div>

                          {/* Success Rate */}
                          <div className="text-center">
                            <div className="flex items-center justify-center space-x-1">
                              <div className="w-16 h-2 bg-bg-primary rounded-full overflow-hidden">
                                <div 
                                  className="h-full bg-gradient-to-r from-success to-profit-cyan transition-all duration-300"
                                  style={{ width: `${item.successRate}%` }}
                                />
                              </div>
                              <span className="text-xs font-mono">{item.successRate.toFixed(0)}%</span>
                            </div>
                          </div>

                          {/* Competition */}
                          <div className="text-center">
                            <span className={`
                              px-2 py-1 rounded text-xs font-medium
                              ${getCompetitionColor(item.competition)}
                            `}>
                              {item.competition}
                            </span>
                          </div>

                          {/* Status */}
                          <div className="text-center flex items-center justify-center space-x-1">
                            {getStatusIcon(item.status)}
                            <span className="text-xs text-text-muted">
                              {Math.floor((Date.now() - item.lastActivity) / 1000)}s
                            </span>
                          </div>
                        </div>
                      </motion.div>
                    )
                  })}
                </AnimatePresence>
              </div>
            </div>
          </div>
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
              ${(heatmapData.reduce((sum, item) => sum + item.avgProfit, 0) / heatmapData.length).toFixed(0)}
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