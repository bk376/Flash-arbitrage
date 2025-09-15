'use client'

import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  BarChart3, 
  Zap, 
  Target, 
  TrendingUp, 
  Settings, 
  ChevronLeft, 
  ChevronRight,
  Activity
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface SidebarProps {
  activeTab: string
  onTabChange: (tab: string) => void
  opportunityCount: number
  className?: string
}

const navigationItems = [
  { id: 'dashboard', label: 'Dashboard', icon: BarChart3, badge: null },
  { id: 'opportunities', label: 'Live Opportunities', icon: Zap, badge: 'count' },
  { id: 'strategies', label: 'Strategy Manager', icon: Target, badge: null },
  { id: 'performance', label: 'Performance', icon: TrendingUp, badge: null },
  { id: 'contracts', label: 'Contract Manager', icon: Activity, badge: null },
  { id: 'settings', label: 'Settings', icon: Settings, badge: null },
]

export function Sidebar({
  activeTab,
  onTabChange,
  opportunityCount,
  className
}: SidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false)

  return (
    <motion.aside
      initial={{ x: -300 }}
      animate={{ x: 0, width: isCollapsed ? 80 : 280 }}
      transition={{ duration: 0.3 }}
      className={cn(
        'fixed left-0 top-16 bottom-0 z-40',
        'bg-bg-secondary/95 backdrop-blur-md',
        'border-r border-border-primary',
        'overflow-hidden',
        className
      )}
    >
      {/* Collapse Toggle */}
      <div className="flex justify-end p-4">
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsCollapsed(!isCollapsed)}
          className={cn(
            'p-2 rounded-lg',
            'bg-bg-tertiary hover:bg-bg-hover',
            'border border-border-primary hover:border-border-hover',
            'transition-all duration-200'
          )}
        >
          {isCollapsed ? (
            <ChevronRight className="w-4 h-4 text-text-secondary" />
          ) : (
            <ChevronLeft className="w-4 h-4 text-text-secondary" />
          )}
        </motion.button>
      </div>

      {/* Navigation */}
      <nav className="px-4 pb-4">
        <div className="space-y-2">
          {navigationItems.map((item) => {
            const isActive = activeTab === item.id
            const Icon = item.icon
            const badgeValue = item.badge === 'count' ? opportunityCount : null

            return (
              <motion.button
                key={item.id}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onTabChange(item.id)}
                className={cn(
                  'w-full flex items-center space-x-3 p-3 rounded-lg',
                  'transition-all duration-200 text-left',
                  isActive
                    ? 'bg-gradient-primary text-white shadow-glow-blue'
                    : 'text-text-secondary hover:text-text-primary hover:bg-bg-hover'
                )}
              >
                <Icon className={cn(
                  'w-5 h-5 flex-shrink-0',
                  isActive ? 'text-white' : 'text-text-secondary'
                )} />
                
                <AnimatePresence>
                  {!isCollapsed && (
                    <motion.div
                      initial={{ opacity: 0, width: 0 }}
                      animate={{ opacity: 1, width: 'auto' }}
                      exit={{ opacity: 0, width: 0 }}
                      className="flex items-center justify-between w-full"
                    >
                      <span className="font-medium">{item.label}</span>
                      
                      {badgeValue !== null && badgeValue > 0 && (
                        <motion.span
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className={cn(
                            'px-2 py-1 text-xs font-bold rounded-full',
                            'bg-warning text-black'
                          )}
                        >
                          {badgeValue}
                        </motion.span>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.button>
            )
          })}
        </div>
      </nav>

      {/* Collapsed Badge Indicators */}
      <AnimatePresence>
        {isCollapsed && opportunityCount > 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0 }}
            className="absolute top-32 right-2"
          >
            <div className="w-6 h-6 bg-warning text-black text-xs font-bold rounded-full flex items-center justify-center">
              {opportunityCount > 99 ? '99+' : opportunityCount}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer Info */}
      <AnimatePresence>
        {!isCollapsed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute bottom-4 left-4 right-4"
          >
            <div className="p-3 bg-bg-tertiary rounded-lg border border-border-primary">
              <div className="text-xs text-text-muted mb-1">Version</div>
              <div className="text-sm font-medium text-text-secondary">v1.0.0</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.aside>
  )
}

export default Sidebar