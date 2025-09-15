import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import numeral from 'numeral'

/**
 * Utility function to merge Tailwind classes
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Format currency values with appropriate precision
 */
export function formatCurrency(value: number, precision: number = 2): string {
  if (value === 0) return '$0.00'
  if (Math.abs(value) < 0.01) return `$${value.toFixed(4)}`
  if (Math.abs(value) < 1) return `$${value.toFixed(3)}`
  if (Math.abs(value) < 1000) return `$${value.toFixed(precision)}`
  
  return numeral(value).format('$0,0.00')
}

/**
 * Format percentage values
 */
export function formatPercentage(value: number, precision: number = 1): string {
  return `${value.toFixed(precision)}%`
}

/**
 * Format large numbers with appropriate suffixes
 */
export function formatLargeNumber(value: number): string {
  return numeral(value).format('0.0a').toUpperCase()
}

/**
 * Calculate percentage change
 */
export function calculatePercentageChange(current: number, previous: number): number {
  if (previous === 0) return 0
  return ((current - previous) / previous) * 100
}

/**
 * Generate random ID for components
 */
export function generateId(): string {
  return Math.random().toString(36).substr(2, 9)
}

/**
 * Debounce function for performance optimization
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout
  return (...args: Parameters<T>) => {
    clearTimeout(timeout)
    timeout = setTimeout(() => func(...args), wait)
  }
}

/**
 * Throttle function for performance optimization
 */
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args)
      inThrottle = true
      setTimeout(() => (inThrottle = false), limit)
    }
  }
}

/**
 * Format time ago
 */
export function formatTimeAgo(timestamp: number): string {
  const now = Date.now()
  const diff = now - timestamp
  const seconds = Math.floor(diff / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)

  if (seconds < 60) return `${seconds}s ago`
  if (minutes < 60) return `${minutes}m ago`
  if (hours < 24) return `${hours}h ago`
  return `${days}d ago`
}

/**
 * Validate Ethereum address
 */
export function isValidEthereumAddress(address: string): boolean {
  return /^0x[a-fA-F0-9]{40}$/.test(address)
}

/**
 * Truncate Ethereum address for display
 */
export function truncateAddress(address: string, startLength: number = 6, endLength: number = 4): string {
  if (!isValidEthereumAddress(address)) return address
  return `${address.slice(0, startLength)}...${address.slice(-endLength)}`
}

/**
 * Get strategy color based on type
 */
export function getStrategyColor(strategy: string): string {
  const colors = {
    arbitrage: 'text-action-blue',
    liquidation: 'text-profit-cyan',
    mev_extraction: 'text-warning',
    yield_farming: 'text-success',
  }
  return colors[strategy as keyof typeof colors] || 'text-text-secondary'
}

/**
 * Get strategy icon based on type
 */
export function getStrategyIcon(strategy: string): string {
  const icons = {
    arbitrage: '🔄',
    liquidation: '💎',
    mev_extraction: '⚡',
    yield_farming: '🌾',
  }
  return icons[strategy as keyof typeof icons] || '📊'
}

/**
 * Sleep utility for async operations
 */
export function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}

/**
 * Generate mock data for development
 */
export function generateMockOpportunity() {
  const strategies = ['arbitrage', 'liquidation', 'mev_extraction', 'yield_farming']
  const strategy = strategies[Math.floor(Math.random() * strategies.length)]
  const sources = ['Uniswap V3', 'SushiSwap', 'Curve', 'Balancer', 'Quickswap', '1inch']
  
  const configs = {
    arbitrage: { profit: [0.5, 3.5], gas: [0.02, 0.08], confidence: [70, 95] },
    liquidation: { profit: [2, 15], gas: [0.05, 0.25], confidence: [75, 95] },
    mev_extraction: { profit: [1, 10], gas: [0.03, 0.18], confidence: [60, 90] },
    yield_farming: { profit: [0.1, 1.5], gas: [0.01, 0.05], confidence: [85, 98] }
  }
  
  const config = configs[strategy as keyof typeof configs]
  const profit = config.profit[0] + Math.random() * (config.profit[1] - config.profit[0])
  const gas = config.gas[0] + Math.random() * (config.gas[1] - config.gas[0])
  const confidence = config.confidence[0] + Math.random() * (config.confidence[1] - config.confidence[0])
  const urgencies = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] as const
  
  return {
    id: generateId(),
    strategy,
    profit: parseFloat(profit.toFixed(2)),
    gas: parseFloat(gas.toFixed(3)),
    netProfit: parseFloat((profit - gas).toFixed(2)),
    confidence: Math.round(confidence),
    urgency: urgencies[Math.floor(Math.random() * urgencies.length)],
    timeLeft: Math.floor(Math.random() * 30) + 5, // 5-35 seconds
    timestamp: Date.now(),
    source: sources[Math.floor(Math.random() * sources.length)]
  }
}

/**
 * Generate multiple mock opportunities
 */
export function generateMockOpportunities(count: number) {
  return Array.from({ length: count }, () => generateMockOpportunity())
}

/**
 * Generate mock activity data
 */
export function generateMockActivities(count: number) {
  const activities = []
  const strategies = ['arbitrage', 'liquidation', 'mev_extraction', 'yield_farming']
  const types = ['success', 'failure', 'pending', 'opportunity'] as const
  const sources = ['Uniswap V3', 'SushiSwap', 'Curve', 'Balancer', 'Quickswap', '1inch']
  
  for (let i = 0; i < count; i++) {
    const strategy = strategies[Math.floor(Math.random() * strategies.length)]
    const type = types[Math.floor(Math.random() * types.length)]
    const source = sources[Math.floor(Math.random() * sources.length)]
    
    let amount = 0
    let details = ''
    
    switch (type) {
      case 'success':
        amount = Math.random() * 10 + 0.5
        details = `Successful ${strategy.replace('_', ' ')} execution on ${source}`
        break
      case 'failure':
        amount = Math.random() * 0.5 + 0.01
        details = `Failed ${strategy.replace('_', ' ')} attempt on ${source}`
        break
      case 'pending':
        amount = Math.random() * 5 + 0.2
        details = `Pending ${strategy.replace('_', ' ')} transaction on ${source}`
        break
      case 'opportunity':
        amount = Math.random() * 3 + 0.1
        details = `New ${strategy.replace('_', ' ')} opportunity detected on ${source}`
        break
    }
    
    activities.push({
      id: generateId(),
      type,
      strategy,
      amount: parseFloat(amount.toFixed(3)),
      details,
      timestamp: Date.now() - (i * 30000) - Math.random() * 30000, // Spread over time
      txHash: type !== 'opportunity' ? `0x${Math.random().toString(16).substr(2, 8)}` : undefined
    })
  }
  
  return activities.sort((a, b) => b.timestamp - a.timestamp)
}