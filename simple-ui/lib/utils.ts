import { clsx, type ClassValue } from 'clsx'

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs)
}

export function formatCurrency(amount: number, decimals: number = 2): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(amount)
}

export function formatPercentage(value: number, decimals: number = 1): string {
  return `${value.toFixed(decimals)}%`
}

export function formatNumber(value: number, decimals: number = 2): string {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value)
}

export function timeAgo(date: Date): string {
  const now = new Date()
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000)
  
  if (diffInSeconds < 60) {
    return `${diffInSeconds}s ago`
  } else if (diffInSeconds < 3600) {
    const minutes = Math.floor(diffInSeconds / 60)
    return `${minutes}m ago`
  } else if (diffInSeconds < 86400) {
    const hours = Math.floor(diffInSeconds / 3600)
    return `${hours}h ago`
  } else {
    const days = Math.floor(diffInSeconds / 86400)
    return `${days}d ago`
  }
}

export function getStrategyColor(strategy: string): string {
  switch (strategy.toLowerCase()) {
    case 'arbitrage':
      return 'text-profit-cyan'
    case 'liquidation':
      return 'text-danger'
    case 'yield_farming':
    case 'yield farming':
      return 'text-success'
    case 'flashloan':
      return 'text-warning'
    case 'sandwich':
      return 'text-pending'
    default:
      return 'text-text-primary'
  }
}

export function getStrategyIcon(strategy: string): string {
  switch (strategy.toLowerCase()) {
    case 'arbitrage':
      return '⚡'
    case 'liquidation':
      return '🔥'
    case 'yield_farming':
    case 'yield farming':
      return '🌱'
    case 'flashloan':
      return '💰'
    case 'sandwich':
      return '🥪'
    default:
      return '📊'
  }
}