export interface Opportunity {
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

export interface ActivityItem {
  id: string
  type: 'success' | 'failure' | 'pending' | 'opportunity'
  strategy: string
  amount: number
  details: string
  timestamp: number
  txHash?: string
}

export interface MetricData {
  current: number
  previous: number
  label: string
  format: 'currency' | 'percentage' | 'number'
  icon: React.ComponentType<any>
  color?: 'profit' | 'warning' | 'danger' | 'primary'
}

export interface MetricsPanelProps {
  totalProfit: number
  previousProfit: number
  successRate: number
  previousSuccessRate: number
  hourlyRate: number
  previousHourlyRate: number
  opportunityCount: number
  className?: string
}