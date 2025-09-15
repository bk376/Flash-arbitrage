'use client'

import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle, XCircle, Clock, Zap, TrendingUp } from 'lucide-react'
import { cn, formatCurrency, formatTimeAgo, getStrategyIcon } from '@/lib/utils'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'

interface ActivityItem {
  id: string
  type: 'success' | 'failure' | 'pending' | 'opportunity'
  strategy: string
  amount: number
  details: string
  timestamp: number
  txHash?: string
}

interface LiveActivityFeedProps {
  activities: ActivityItem[]
  maxItems?: number
  className?: string
}

function ActivityItemComponent({ activity }: { activity: ActivityItem }) {
  const typeConfig = {
    success: { 
      icon: CheckCircle, 
      color: 'text-success', 
      bg: 'bg-success/10', 
      border: 'border-success/20',
      prefix: '+'
    },
    failure: { 
      icon: XCircle, 
      color: 'text-danger', 
      bg: 'bg-danger/10', 
      border: 'border-danger/20',
      prefix: '-'
    },
    pending: { 
      icon: Clock, 
      color: 'text-warning', 
      bg: 'bg-warning/10', 
      border: 'border-warning/20',
      prefix: '~'
    },
    opportunity: { 
      icon: Zap, 
      color: 'text-profit-cyan', 
      bg: 'bg-profit-cyan/10', 
      border: 'border-profit-cyan/20',
      prefix: ''
    }
  }

  const config = typeConfig[activity.type]
  const Icon = config.icon
  const strategyIcon = getStrategyIcon(activity.strategy)

  return (
    <motion.div
      initial={{ opacity: 0, x: -50, scale: 0.95 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 50, scale: 0.95 }}
      transition={{ duration: 0.3 }}
      className={cn(
        'flex items-center space-x-3 p-3 rounded-lg border',
        'hover:bg-bg-hover transition-colors duration-200',
        config.bg,
        config.border
      )}
    >
      {/* Status Icon */}
      <div className={cn('flex-shrink-0', config.color)}>
        {activity.type === 'pending' ? (
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
          >
            <Icon className="w-5 h-5" />
          </motion.div>
        ) : (
          <Icon className="w-5 h-5" />
        )}
      </div>

      {/* Strategy Icon */}
      <div className="text-xl flex-shrink-0">
        {strategyIcon}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-medium text-text-primary capitalize truncate">
            {activity.strategy.replace('_', ' ')} {activity.type}
          </h4>
          <span className="text-xs text-text-muted">
            {formatTimeAgo(activity.timestamp)}
          </span>
        </div>
        <p className="text-xs text-text-secondary mt-1 truncate">
          {activity.details}
        </p>
        {activity.txHash && (
          <button className="text-xs text-action-blue hover:underline mt-1">
            View Transaction
          </button>
        )}
      </div>

      {/* Amount */}
      <div className={cn(
        'flex-shrink-0 text-right',
        activity.type === 'success' && 'text-success',
        activity.type === 'failure' && 'text-danger',
        activity.type === 'pending' && 'text-warning',
        activity.type === 'opportunity' && 'text-profit-cyan'
      )}>
        <div className="text-sm font-bold">
          {config.prefix}{formatCurrency(Math.abs(activity.amount))}
        </div>
      </div>
    </motion.div>
  )
}

export function LiveActivityFeed({
  activities,
  maxItems = 10,
  className
}: LiveActivityFeedProps) {
  const recentActivities = activities.slice(0, maxItems)
  const totalProfit = activities
    .filter(a => a.type === 'success')
    .reduce((sum, a) => sum + a.amount, 0)
  const totalLoss = activities
    .filter(a => a.type === 'failure')
    .reduce((sum, a) => sum + Math.abs(a.amount), 0)

  return (
    <Card className={className}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center space-x-2">
            <TrendingUp className="w-5 h-5 text-profit-cyan" />
            <span>Live Activity Feed</span>
          </CardTitle>
          
          <div className="flex items-center space-x-4 text-xs">
            <div className="flex items-center space-x-1">
              <div className="w-2 h-2 bg-success rounded-full" />
              <span className="text-text-muted">
                Profit: {formatCurrency(totalProfit)}
              </span>
            </div>
            <div className="flex items-center space-x-1">
              <div className="w-2 h-2 bg-danger rounded-full" />
              <span className="text-text-muted">
                Loss: {formatCurrency(totalLoss)}
              </span>
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        <div className="space-y-2 max-h-96 overflow-y-auto">
          <AnimatePresence mode="popLayout">
            {recentActivities.length > 0 ? (
              recentActivities.map((activity) => (
                <ActivityItemComponent key={activity.id} activity={activity} />
              ))
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-8 text-text-muted"
              >
                <Zap className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p>No recent activity</p>
                <p className="text-xs mt-1">Activities will appear here as they happen</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Real-time Indicator */}
        <div className="mt-4 pt-4 border-t border-border-primary">
          <div className="flex items-center justify-center space-x-2">
            <motion.div
              animate={{ scale: [1, 1.2, 1], opacity: [1, 0.7, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="w-2 h-2 bg-profit-cyan rounded-full"
            />
            <span className="text-xs text-text-muted">Live feed updating in real-time</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default LiveActivityFeed