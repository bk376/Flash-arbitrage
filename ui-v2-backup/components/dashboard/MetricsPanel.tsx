'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { TrendingUp, TrendingDown, Minus, DollarSign, Target, Clock, Zap } from 'lucide-react'
import { cn, formatCurrency, formatPercentage, calculatePercentageChange } from '@/lib/utils'
import { Card, CardContent } from '@/components/ui/Card'

interface MetricData {
  current: number
  previous: number
  label: string
  format: 'currency' | 'percentage' | 'number'
  icon: React.ComponentType<any>
  color?: 'profit' | 'warning' | 'danger' | 'primary'
}

interface MetricsPanelProps {
  totalProfit: number
  previousProfit: number
  successRate: number
  previousSuccessRate: number
  hourlyRate: number
  previousHourlyRate: number
  opportunityCount: number
  className?: string
}

function MetricCard({ 
  current, 
  previous, 
  label, 
  format, 
  icon: Icon, 
  color = 'primary' 
}: MetricData) {
  const change = calculatePercentageChange(current, previous)
  const isPositive = change > 0
  const isNegative = change < 0
  const isNeutral = change === 0

  const formatValue = (value: number) => {
    switch (format) {
      case 'currency':
        return formatCurrency(value)
      case 'percentage':
        return formatPercentage(value)
      case 'number':
        return value.toLocaleString()
      default:
        return value.toString()
    }
  }

  const colorClasses = {
    profit: 'text-profit-cyan',
    warning: 'text-warning',
    danger: 'text-danger',
    primary: 'text-action-blue'
  }

  return (
    <Card hover glow="blue" className="relative overflow-hidden">
      <CardContent className="p-0">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-4 right-4">
            <Icon className="w-16 h-16" />
          </div>
        </div>

        <div className="relative p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <Icon className={cn('w-5 h-5', colorClasses[color])} />
              <span className="text-sm font-medium text-text-secondary">{label}</span>
            </div>

            {/* Change Indicator */}
            <div className={cn(
              'flex items-center space-x-1 text-xs font-medium',
              isPositive && 'text-success',
              isNegative && 'text-danger',
              isNeutral && 'text-text-muted'
            )}>
              {isPositive && <TrendingUp className="w-3 h-3" />}
              {isNegative && <TrendingDown className="w-3 h-3" />}
              {isNeutral && <Minus className="w-3 h-3" />}
              <span>
                {isNeutral ? '0%' : `${isPositive ? '+' : ''}${formatPercentage(Math.abs(change))}`}
              </span>
            </div>
          </div>

          {/* Main Value */}
          <motion.div
            key={current}
            initial={{ scale: 1.1, opacity: 0.8 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.3 }}
            className="mb-2"
          >
            <div className="text-3xl font-bold text-text-primary">
              {formatValue(current)}
            </div>
          </motion.div>

          {/* Previous Value */}
          <div className="text-sm text-text-muted">
            Previous: {formatValue(previous)}
          </div>

          {/* Progress Indication */}
          {format === 'percentage' && (
            <div className="mt-4">
              <div className="w-full bg-bg-tertiary rounded-full h-2">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(100, current)}%` }}
                  transition={{ duration: 0.8, delay: 0.2 }}
                  className={cn(
                    'h-2 rounded-full',
                    current >= 80 ? 'bg-success' : 
                    current >= 60 ? 'bg-warning' : 'bg-danger'
                  )}
                />
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

export function MetricsPanel({
  totalProfit,
  previousProfit,
  successRate,
  previousSuccessRate,
  hourlyRate,
  previousHourlyRate,
  opportunityCount,
  className
}: MetricsPanelProps) {
  const metrics: MetricData[] = [
    {
      current: totalProfit,
      previous: previousProfit,
      label: 'Total Profit',
      format: 'currency',
      icon: DollarSign,
      color: 'profit'
    },
    {
      current: successRate,
      previous: previousSuccessRate,
      label: 'Success Rate',
      format: 'percentage',
      icon: Target,
      color: 'primary'
    },
    {
      current: hourlyRate,
      previous: previousHourlyRate,
      label: 'Hourly Rate',
      format: 'currency',
      icon: Clock,
      color: 'warning'
    },
    {
      current: opportunityCount,
      previous: 0,
      label: 'Live Opportunities',
      format: 'number',
      icon: Zap,
      color: 'profit'
    }
  ]

  return (
    <div className={cn('grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6', className)}>
      {metrics.map((metric, index) => (
        <motion.div
          key={metric.label}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: index * 0.1 }}
        >
          <MetricCard {...metric} />
        </motion.div>
      ))}
    </div>
  )
}

export default MetricsPanel