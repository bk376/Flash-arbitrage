'use client'

import { useState } from 'react'
import { 
  BarChart3, 
  Wallet, 
  Settings, 
  Activity, 
  TrendingUp,
  Clock,
  Bot,
  Zap,
  Target,
  Coins,
  MessageCircle,
  Brain,
  Network
} from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { clsx } from 'clsx'

const navigation = [
  { name: 'AI Dashboard', href: '/', icon: Brain, badge: 'AI' },
  { name: 'AI Chat', href: '/ai-chat', icon: MessageCircle, badge: 'New' },
  { 
    name: 'Services', 
    icon: Network,
    children: [
      { name: 'Arbitrage Bot', href: '/services/arbitrage', icon: TrendingUp },
      { name: 'Liquidation Hunter', href: '/services/liquidation', icon: Target },
      { name: 'Yield Optimizer', href: '/services/yield', icon: Coins },
      { name: 'MEV Protector', href: '/services/mev', icon: Zap },
    ]
  },
  { name: 'Portfolio', href: '/portfolio', icon: Wallet },
  { name: 'Analytics', href: '/analytics', icon: Activity },
  { name: 'Trade History', href: '/history', icon: Clock },
  { name: 'Settings', href: '/settings', icon: Settings },
]

export default function Sidebar() {
  const pathname = usePathname()
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set(['Services']))

  const toggleExpanded = (itemName: string) => {
    const newExpanded = new Set(expandedItems)
    if (newExpanded.has(itemName)) {
      newExpanded.delete(itemName)
    } else {
      newExpanded.add(itemName)
    }
    setExpandedItems(newExpanded)
  }

  return (
    <div className="w-72 bg-gradient-to-b from-slate-900 to-slate-800 shadow-xl border-r border-slate-700">
      {/* Header */}
      <div className="p-6 border-b border-slate-700">
        <div className="flex items-center">
          <div className="p-2 bg-gradient-to-br from-purple-500 to-blue-600 rounded-xl">
            <Bot className="h-6 w-6 text-white" />
          </div>
          <div className="ml-3">
            <h1 className="text-lg font-bold text-white">
              AI DeFi Platform
            </h1>
            <p className="text-xs text-slate-400">Multi-Chain Intelligence</p>
          </div>
        </div>
      </div>
      
      <nav className="px-4 py-6 flex-1 overflow-y-auto">
        <ul className="space-y-1">
          {navigation.map((item) => {
            if (item.children) {
              const isExpanded = expandedItems.has(item.name)
              return (
                <li key={item.name}>
                  <button
                    onClick={() => toggleExpanded(item.name)}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-700/50 transition-all duration-200"
                  >
                    <div className="flex items-center">
                      <item.icon className="h-5 w-5 mr-3" />
                      {item.name}
                    </div>
                    <div className={`transform transition-transform duration-200 ${isExpanded ? 'rotate-90' : ''}`}>
                      ▶
                    </div>
                  </button>
                  
                  {isExpanded && (
                    <ul className="ml-6 mt-2 space-y-1 border-l-2 border-slate-700 pl-4">
                      {item.children.map((child) => {
                        const isActive = pathname === child.href
                        return (
                          <li key={child.name}>
                            <Link
                              href={child.href}
                              className={clsx(
                                'flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200',
                                isActive
                                  ? 'bg-gradient-to-r from-purple-500/20 to-blue-500/20 text-white border-l-2 border-purple-400'
                                  : 'text-slate-400 hover:text-white hover:bg-slate-700/30'
                              )}
                            >
                              <child.icon className="h-4 w-4 mr-3" />
                              {child.name}
                            </Link>
                          </li>
                        )
                      })}
                    </ul>
                  )}
                </li>
              )
            }

            const isActive = pathname === item.href
            return (
              <li key={item.name}>
                <Link
                  href={item.href}
                  className={clsx(
                    'flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200',
                    isActive
                      ? 'bg-gradient-to-r from-purple-500/20 to-blue-500/20 text-white border-l-2 border-purple-400'
                      : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
                  )}
                >
                  <div className="flex items-center">
                    <item.icon className="h-5 w-5 mr-3" />
                    {item.name}
                  </div>
                  {item.badge && (
                    <span className={clsx(
                      'px-2 py-1 text-xs font-semibold rounded-full',
                      item.badge === 'AI' ? 'bg-purple-500 text-white' : 'bg-green-500 text-white'
                    )}>
                      {item.badge}
                    </span>
                  )}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>
      
      {/* AI Status */}
      <div className="px-6 py-4 border-t border-slate-700 bg-slate-800/50">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-medium text-slate-300">AI Status</span>
          <div className="flex items-center">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse mr-2"></div>
            <span className="text-xs text-green-400">Online</span>
          </div>
        </div>
        
        <div className="space-y-2 text-xs text-slate-400">
          <div className="flex justify-between">
            <span>Arbitrage Scanner</span>
            <span className="text-red-400">0 ops</span>
          </div>
          <div className="flex justify-between">
            <span>AI Agents</span>
            <span className="text-green-400">4 active</span>
          </div>
          <div className="flex justify-between">
            <span>Multi-Chain</span>
            <span className="text-blue-400">5 chains</span>
          </div>
        </div>
      </div>
    </div>
  )
}