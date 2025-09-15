'use client'

import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Clock, TrendingUp, Zap, AlertTriangle } from 'lucide-react'
import { cn, formatCurrency, formatPercentage, getStrategyColor, getStrategyIcon } from '@/lib/utils'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'

interface Opportunity {
  id: string
  strategy: string
  profit: number
  gas: number
  netProfit: number
  confidence: number
  urgency: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
  timeLeft: number
  source: string
  timestamp: number
}

interface OpportunityCardProps {
  opportunity: Opportunity
  onExecute: (id: string) => void
  className?: string
}

export function OpportunityCard({
  opportunity,
  onExecute,
  className
}: OpportunityCardProps) {
  const [timeLeft, setTimeLeft] = useState(opportunity.timeLeft)
  const [isExecuting, setIsExecuting] = useState(false)

  // Countdown timer
  useEffect(() => {
    if (timeLeft <= 0) return

    const timer = setInterval(() => {
      setTimeLeft(prev => Math.max(0, prev - 1))
    }, 1000)

    return () => clearInterval(timer)
  }, [timeLeft])

  const handleExecute = async () => {
    setIsExecuting(true)
    try {
      await onExecute(opportunity.id)
    } finally {
      setIsExecuting(false)
    }
  }

  const urgencyConfig = {
    LOW: { color: 'text-text-secondary', bg: 'bg-text-secondary/10', border: 'border-text-secondary/20' },
    MEDIUM: { color: 'text-warning', bg: 'bg-warning/10', border: 'border-warning/20' },
    HIGH: { color: 'text-profit-cyan', bg: 'bg-profit-cyan/10', border: 'border-profit-cyan/20' },
    CRITICAL: { color: 'text-danger', bg: 'bg-danger/10', border: 'border-danger/20' }
  }

  const urgencyStyles = urgencyConfig[opportunity.urgency]
  const isExpired = timeLeft <= 0
  const isUrgent = timeLeft <= 10
  const strategyIcon = getStrategyIcon(opportunity.strategy)
  const strategyColor = getStrategyColor(opportunity.strategy)

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, x: 100, scale: 0.95 }}
        animate={{ opacity: 1, x: 0, scale: 1 }}
        exit={{ opacity: 0, x: -100, scale: 0.95 }}
        transition={{ duration: 0.3 }}
        className={className}
      >
        <Card
          hover={!isExpired}
          glow={opportunity.urgency === 'CRITICAL' ? 'cyan' : 'blue'}
          className={cn(
            'relative overflow-hidden',
            isExpired && 'opacity-50 cursor-not-allowed',
            isUrgent && !isExpired && 'animate-glow',
            opportunity.urgency === 'CRITICAL' && 'ring-1 ring-danger/50'
          )}
        >
          {/* Urgency Indicator */}
          <div className="absolute top-0 right-0 w-1 h-full bg-gradient-to-b from-transparent via-transparent to-transparent">
            <div className={cn(
              'w-full h-full',
              opportunity.urgency === 'CRITICAL' && 'bg-danger',
              opportunity.urgency === 'HIGH' && 'bg-profit-cyan',
              opportunity.urgency === 'MEDIUM' && 'bg-warning',
              opportunity.urgency === 'LOW' && 'bg-text-secondary'
            )} />
          </div>

          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <span className="text-2xl">{strategyIcon}</span>
              <div>
                <h3 className={cn('font-semibold capitalize', strategyColor)}>
                  {opportunity.strategy.replace('_', ' ')}
                </h3>
                <p className="text-xs text-text-muted">{opportunity.source}</p>
              </div>
            </div>

            <div className={cn(
              'flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium border',
              urgencyStyles.color,
              urgencyStyles.bg,
              urgencyStyles.border
            )}>
              {opportunity.urgency === 'CRITICAL' && <AlertTriangle className="w-3 h-3" />}
              <span>{opportunity.urgency}</span>
            </div>
          </div>

          {/* Profit Information */}
          <div className="grid grid-cols-3 gap-3 mb-4">
            <div className="text-center">
              <div className="text-xs text-text-muted mb-1">Gross Profit</div>
              <div className="text-lg font-bold text-success">
                {formatCurrency(opportunity.profit)}
              </div>
            </div>

            <div className="text-center">
              <div className="text-xs text-text-muted mb-1">Gas Cost</div>
              <div className="text-lg font-bold text-danger">
                {formatCurrency(opportunity.gas)}
              </div>
            </div>

            <div className="text-center">
              <div className="text-xs text-text-muted mb-1">Net Profit</div>
              <div className="text-xl font-bold text-profit-cyan">
                {formatCurrency(opportunity.netProfit)}
              </div>
            </div>
          </div>

          {/* Confidence Bar */}
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-text-muted">Confidence</span>
              <span className="text-sm font-medium text-text-primary">
                {formatPercentage(opportunity.confidence)}
              </span>
            </div>
            <div className="w-full bg-bg-tertiary rounded-full h-2">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${opportunity.confidence}%` }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className={cn(
                  'h-2 rounded-full bg-gradient-to-r',
                  opportunity.confidence >= 80 
                    ? 'from-success to-success' 
                    : opportunity.confidence >= 60 
                    ? 'from-warning to-warning'
                    : 'from-danger to-danger'
                )}
              />
            </div>
          </div>

          {/* Time Left */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <Clock className={cn(
                'w-4 h-4',
                isUrgent ? 'text-danger animate-pulse' : 'text-text-secondary'
              )} />
              <span className={cn(
                'text-sm font-medium',
                isUrgent ? 'text-danger' : 'text-text-secondary'
              )}>
                {isExpired ? 'Expired' : `${timeLeft}s left`}
              </span>
            </div>

            <motion.div
              animate={{ 
                scale: isUrgent && !isExpired ? [1, 1.1, 1] : 1 
              }}
              transition={{ duration: 1, repeat: isUrgent ? Infinity : 0 }}
              className={cn(
                'text-xs px-2 py-1 rounded-full font-medium',
                timeLeft > 20 && 'bg-success/20 text-success',
                timeLeft <= 20 && timeLeft > 10 && 'bg-warning/20 text-warning',
                timeLeft <= 10 && timeLeft > 0 && 'bg-danger/20 text-danger',
                timeLeft <= 0 && 'bg-text-secondary/20 text-text-secondary'
              )}
            >
              {timeLeft > 0 ? `${timeLeft}s` : 'EXPIRED'}
            </motion.div>
          </div>

          {/* Execute Button */}
          <Button
            variant={opportunity.urgency === 'CRITICAL' ? 'danger' : 'primary'}
            size="lg"
            className="w-full"
            disabled={isExpired || isExecuting}
            loading={isExecuting}
            icon={<Zap className="w-4 h-4" />}
            onClick={handleExecute}
          >
            {isExpired ? 'Expired' : 'Execute MEV'}
          </Button>

          {/* ROI Indicator */}
          <div className="mt-3 flex items-center justify-center space-x-2">
            <TrendingUp className="w-3 h-3 text-text-muted" />
            <span className="text-xs text-text-muted">
              ROI: {formatPercentage((opportunity.netProfit / opportunity.profit) * 100)}
            </span>
          </div>
        </Card>
      </motion.div>
    </AnimatePresence>
  )
}

export default OpportunityCard