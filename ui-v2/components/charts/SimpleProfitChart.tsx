'use client'

import React, { useState, useEffect } from 'react'
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Area,
  AreaChart,
  ComposedChart,
  Bar
} from 'recharts'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { TrendingUp, TrendingDown, DollarSign } from 'lucide-react'

interface ProfitDataPoint {
  time: string
  profit: number
  cumulativeProfit: number
  volume: number
  opportunities: number
}

interface SimpleProfitChartProps {
  data?: ProfitDataPoint[]
  height?: number
  title?: string
  timeframe?: '1H' | '4H' | '24H' | '7D' | '30D'
  onTimeframeChange?: (timeframe: '1H' | '4H' | '24H' | '7D' | '30D') => void
}

export function SimpleProfitChart({ 
  data = [],
  height = 400,
  title = "MEV Profit Analytics",
  timeframe = '24H',
  onTimeframeChange
}: SimpleProfitChartProps) {
  const [chartData, setChartData] = useState<ProfitDataPoint[]>([])
  const [totalProfit, setTotalProfit] = useState(0)
  const [profitChange, setProfitChange] = useState(0)

  // Generate realistic MEV profit data
  const generateMockData = (timeframe: string): ProfitDataPoint[] => {
    const intervals = {
      '1H': { count: 60, interval: 60 * 1000, label: 'HH:mm' },
      '4H': { count: 48, interval: 5 * 60 * 1000, label: 'HH:mm' },
      '24H': { count: 96, interval: 15 * 60 * 1000, label: 'HH:mm' },
      '7D': { count: 168, interval: 60 * 60 * 1000, label: 'DD/MM' },
      '30D': { count: 120, interval: 6 * 60 * 60 * 1000, label: 'DD/MM' }
    }

    const config = intervals[timeframe as keyof typeof intervals]
    const points: ProfitDataPoint[] = []
    let cumulativeProfit = 120 // Starting profit

    for (let i = 0; i < config.count; i++) {
      const timestamp = Date.now() - (config.count - i) * config.interval
      
      // Simulate MEV profit patterns
      const baseProfit = Math.random() * 50 + 5 // $5-55 per opportunity
      const successRate = 0.65 + Math.random() * 0.25 // 65-90% success
      const opportunityFreq = Math.random() > 0.7 ? 1 : 0 // 30% chance of opportunity
      
      const periodProfit = opportunityFreq * baseProfit * successRate
      cumulativeProfit += periodProfit
      
      const volume = opportunityFreq * (500 + Math.random() * 4500) // $500-5k volume
      const opportunities = opportunityFreq ? Math.floor(1 + Math.random() * 3) : 0
      
      points.push({
        time: new Date(timestamp).toLocaleTimeString('en-US', { 
          hour: '2-digit', 
          minute: '2-digit',
          hour12: false 
        }),
        profit: Number(periodProfit.toFixed(2)),
        cumulativeProfit: Number(cumulativeProfit.toFixed(2)),
        volume: Number(volume.toFixed(0)),
        opportunities
      })
    }

    return points
  }

  useEffect(() => {
    const mockData = data.length > 0 ? data : generateMockData(timeframe)
    setChartData(mockData)

    // Calculate stats
    const total = mockData[mockData.length - 1]?.cumulativeProfit || 0
    setTotalProfit(total)
    
    if (mockData.length >= 2) {
      const previous = mockData[mockData.length - 2]?.cumulativeProfit || 0
      const change = previous > 0 ? ((total - previous) / previous) * 100 : 0
      setProfitChange(change)
    }
  }, [timeframe, data])

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-bg-secondary border border-border-primary rounded-lg p-3 shadow-lg">
          <p className="text-text-primary font-medium">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} className="text-sm" style={{ color: entry.color }}>
              {entry.name}: {entry.name.includes('Profit') ? '$' : ''}{entry.value}
              {entry.name === 'Volume' ? ' USD' : ''}
            </p>
          ))}
        </div>
      )
    }
    return null
  }

  const timeframes = ['1H', '4H', '24H', '7D', '30D'] as const

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <CardTitle className="flex items-center space-x-2">
              <DollarSign className="w-5 h-5 text-profit-cyan" />
              <span>{title}</span>
            </CardTitle>
            
            {/* Profit Stats */}
            <div className="flex items-center space-x-4 text-sm">
              <div className="flex items-center space-x-1">
                <span className="text-text-muted">Total:</span>
                <span className="text-success font-mono font-bold">
                  ${totalProfit.toFixed(2)}
                </span>
              </div>
              
              <div className="flex items-center space-x-1">
                {profitChange >= 0 ? (
                  <TrendingUp className="w-4 h-4 text-success" />
                ) : (
                  <TrendingDown className="w-4 h-4 text-danger" />
                )}
                <span className={`font-mono ${profitChange >= 0 ? 'text-success' : 'text-danger'}`}>
                  {profitChange >= 0 ? '+' : ''}{profitChange.toFixed(2)}%
                </span>
              </div>
            </div>
          </div>

          {/* Timeframe Selector */}
          <div className="flex items-center space-x-1 bg-bg-secondary rounded-lg p-1">
            {timeframes.map((tf) => (
              <Button
                key={tf}
                variant={timeframe === tf ? "primary" : "ghost"}
                size="sm"
                onClick={() => onTimeframeChange?.(tf)}
                className="px-3 py-1 text-xs"
              >
                {tf}
              </Button>
            ))}
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Main Chart */}
        <div style={{ height: `${height}px` }}>
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
              <defs>
                <linearGradient id="profitGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00d4ff" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#00d4ff" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="volumeGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
              </defs>
              
              <CartesianGrid 
                strokeDasharray="3 3" 
                stroke="rgba(47, 138, 245, 0.1)" 
                vertical={false}
              />
              
              <XAxis 
                dataKey="time" 
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#94a3b8', fontSize: 11 }}
                interval="preserveStartEnd"
              />
              
              <YAxis 
                yAxisId="profit"
                orientation="right"
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#94a3b8', fontSize: 11 }}
                tickFormatter={(value) => `$${value}`}
              />
              
              <YAxis 
                yAxisId="volume"
                orientation="left"
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#94a3b8', fontSize: 11 }}
                tickFormatter={(value) => `$${value}`}
              />
              
              <Tooltip content={<CustomTooltip />} />
              
              {/* Volume Bars */}
              <Bar 
                yAxisId="volume"
                dataKey="volume" 
                fill="url(#volumeGradient)"
                name="Volume"
                opacity={0.6}
              />
              
              {/* Cumulative Profit Area */}
              <Area 
                yAxisId="profit"
                type="monotone" 
                dataKey="cumulativeProfit" 
                stroke="#00d4ff" 
                strokeWidth={2}
                fill="url(#profitGradient)"
                name="Cumulative Profit"
              />
              
              {/* Period Profit Line */}
              <Line 
                yAxisId="profit"
                type="monotone" 
                dataKey="profit" 
                stroke="#10b981" 
                strokeWidth={2}
                dot={{ fill: '#10b981', r: 3 }}
                activeDot={{ r: 5, fill: '#10b981' }}
                name="Period Profit"
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-4 gap-4 pt-4 border-t border-border-primary">
          <div className="text-center">
            <div className="text-lg font-bold text-profit-cyan">
              {chartData.reduce((sum, item) => sum + item.opportunities, 0)}
            </div>
            <div className="text-xs text-text-muted">Total Opportunities</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-success">
              ${(chartData.reduce((sum, item) => sum + item.profit, 0)).toFixed(2)}
            </div>
            <div className="text-xs text-text-muted">Period Profit</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-warning">
              ${(chartData.reduce((sum, item) => sum + item.volume, 0) / 1000).toFixed(1)}k
            </div>
            <div className="text-xs text-text-muted">Total Volume</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-text-primary">
              {chartData.filter(item => item.profit > 0).length}
            </div>
            <div className="text-xs text-text-muted">Profitable Periods</div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}