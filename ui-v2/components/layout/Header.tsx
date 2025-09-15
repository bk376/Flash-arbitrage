'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { Activity, Settings, Zap } from 'lucide-react'
import { cn, formatCurrency } from '@/lib/utils'

interface HeaderProps {
  totalProfit: number
  isLive: boolean
  activeChain: string
  className?: string
}

export function Header({
  totalProfit,
  isLive,
  activeChain,
  className
}: HeaderProps) {
  return (
    <motion.header
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        'fixed top-0 left-0 right-0 z-50 h-16',
        'bg-bg-primary/90 backdrop-blur-md border-b border-border-primary',
        'px-4 py-4',
        className
      )}
    >
      <div className="flex items-center justify-between max-w-7xl mx-auto">
        {/* Logo and Brand */}
        <div className="flex items-center space-x-4">
          <motion.div
            whileHover={{ scale: 1.05 }}
            className="flex items-center space-x-2"
          >
            <div className="w-8 h-8 bg-gradient-primary rounded-lg flex items-center justify-center">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold text-text-primary">
              MEV ARBITRAGE
            </h1>
          </motion.div>
        </div>

        {/* Status Bar */}
        <div className="flex items-center space-x-6">
          {/* Chain Status */}
          <div className="flex items-center space-x-2">
            <div className={cn(
              'w-3 h-3 rounded-full',
              isLive ? 'bg-success animate-pulse' : 'bg-danger'
            )} />
            <span className="text-sm font-medium text-text-secondary">
              {activeChain}
            </span>
            <span className={cn(
              'text-xs px-2 py-1 rounded-full font-medium',
              isLive 
                ? 'bg-success/20 text-success border border-success/30' 
                : 'bg-danger/20 text-danger border border-danger/30'
            )}>
              {isLive ? 'ACTIVE' : 'OFFLINE'}
            </span>
          </div>

          {/* Live Profit */}
          <div className="flex items-center space-x-2">
            <span className="text-sm text-text-secondary">Total Profit:</span>
            <motion.span
              key={totalProfit}
              initial={{ scale: 1.2, color: '#00d4ff' }}
              animate={{ scale: 1, color: '#ffffff' }}
              transition={{ duration: 0.3 }}
              className="text-lg font-bold text-text-primary"
            >
              {formatCurrency(totalProfit)}
            </motion.span>
          </div>

          {/* Live Indicator */}
          <div className="flex items-center space-x-2">
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="flex items-center space-x-1"
            >
              <Activity className="w-4 h-4 text-profit-cyan" />
              <span className="text-sm font-medium text-profit-cyan">
                LIVE
              </span>
            </motion.div>
          </div>

          {/* Settings */}
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            className={cn(
              'p-2 rounded-lg',
              'bg-bg-secondary hover:bg-bg-hover',
              'border border-border-primary hover:border-border-hover',
              'transition-all duration-200'
            )}
          >
            <Settings className="w-4 h-4 text-text-secondary" />
          </motion.button>
        </div>
      </div>
    </motion.header>
  )
}

export default Header