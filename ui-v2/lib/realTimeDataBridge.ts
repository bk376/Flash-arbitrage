/**
 * Real-time Data Bridge for MEV Arbitrage Dashboard
 * Connects UI to live backend MEV coordinator and monitoring systems
 */

import { EventEmitter } from 'events'
import { useState, useEffect } from 'react'

export interface MEVOpportunity {
  id: string
  strategy: string
  source: string
  target: string
  tokenA: string
  tokenB: string
  amountIn: number
  expectedOut: number
  netProfit: number
  gasEstimate: number
  confidence: number
  urgency: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
  timeLeft: number
  chain: string
  dexA: string
  dexB: string
  timestamp: number
}

export interface TradeActivity {
  id: string
  type: 'success' | 'failure' | 'pending' | 'cancelled'
  strategy: string
  amount: number
  profit?: number
  gasUsed?: number
  details: string
  timestamp: number
  txHash?: string
  chain: string
  duration?: number
}

export interface SystemMetrics {
  totalProfit: number
  dailyProfit: number
  successRate: number
  averageGasPrice: number
  opportunityCount: number
  activeChains: number
  systemHealth: 'healthy' | 'degraded' | 'critical'
  uptime: number
  lastUpdate: number
}

export interface ChainStatus {
  chainKey: string
  network: string
  status: 'active' | 'inactive' | 'error'
  blockNumber: number
  gasPrice: number
  rpcHealth: number
  opportunityCount: number
  profit24h: number
  lastActivity: number
}

class RealTimeDataBridge extends EventEmitter {
  private ws: WebSocket | null = null
  private reconnectInterval: NodeJS.Timeout | null = null
  private heartbeatInterval: NodeJS.Timeout | null = null
  private isConnected = false
  private reconnectAttempts = 0
  private maxReconnectAttempts = 5

  // Cache for latest data
  private latestOpportunities: MEVOpportunity[] = []
  private latestActivities: TradeActivity[] = []
  private latestMetrics: SystemMetrics | null = null
  private latestChainStatus: ChainStatus[] = []

  constructor(private wsUrl = 'ws://localhost:8080') {
    super()
    this.connect()
  }

  private connect() {
    try {
      this.ws = new WebSocket(this.wsUrl)
      
      this.ws.onopen = () => {
        console.log('🔗 Connected to MEV data stream')
        this.isConnected = true
        this.reconnectAttempts = 0
        this.startHeartbeat()
        this.emit('connected')
      }

      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data)
          this.handleMessage(data)
        } catch (error) {
          console.error('Failed to parse WebSocket message:', error)
        }
      }

      this.ws.onclose = () => {
        console.log('🔌 Disconnected from MEV data stream')
        this.isConnected = false
        this.stopHeartbeat()
        this.emit('disconnected')
        this.scheduleReconnect()
      }

      this.ws.onerror = (error) => {
        console.error('WebSocket error:', error)
        this.emit('error', error)
      }

    } catch (error) {
      console.error('Failed to connect to WebSocket:', error)
      this.scheduleReconnect()
    }
  }

  private handleMessage(data: any) {
    switch (data.type) {
      case 'opportunities':
        this.latestOpportunities = data.payload
        this.emit('opportunities', data.payload)
        break

      case 'new_opportunity':
        this.latestOpportunities.unshift(data.payload)
        this.latestOpportunities = this.latestOpportunities.slice(0, 20) // Keep latest 20
        this.emit('newOpportunity', data.payload)
        break

      case 'opportunity_executed':
        this.latestOpportunities = this.latestOpportunities.filter(
          op => op.id !== data.payload.opportunityId
        )
        this.emit('opportunityExecuted', data.payload)
        break

      case 'trade_activity':
        this.latestActivities.unshift(data.payload)
        this.latestActivities = this.latestActivities.slice(0, 50) // Keep latest 50
        this.emit('tradeActivity', data.payload)
        break

      case 'system_metrics':
        this.latestMetrics = data.payload
        this.emit('systemMetrics', data.payload)
        break

      case 'chain_status':
        this.latestChainStatus = data.payload
        this.emit('chainStatus', data.payload)
        break

      case 'heartbeat':
        // Server heartbeat - respond
        this.send({ type: 'heartbeat_response', timestamp: Date.now() })
        break

      default:
        console.warn('Unknown message type:', data.type)
    }
  }

  private startHeartbeat() {
    this.heartbeatInterval = setInterval(() => {
      this.send({ type: 'heartbeat', timestamp: Date.now() })
    }, 30000) // Every 30 seconds
  }

  private stopHeartbeat() {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval)
      this.heartbeatInterval = null
    }
  }

  private scheduleReconnect() {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error('Max reconnection attempts reached')
      this.emit('maxReconnectAttemptsReached')
      return
    }

    const delay = Math.min(1000 * Math.pow(2, this.reconnectAttempts), 30000) // Exponential backoff, max 30s
    this.reconnectAttempts++

    console.log(`Reconnecting in ${delay}ms (attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts})`)
    
    this.reconnectInterval = setTimeout(() => {
      this.connect()
    }, delay)
  }

  private send(data: any) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(data))
    }
  }

  // Public API methods
  public requestOpportunities() {
    this.send({ type: 'request_opportunities' })
  }

  public requestMetrics() {
    this.send({ type: 'request_metrics' })
  }

  public requestChainStatus() {
    this.send({ type: 'request_chain_status' })
  }

  public executeOpportunity(opportunityId: string) {
    this.send({ 
      type: 'execute_opportunity', 
      payload: { opportunityId, timestamp: Date.now() }
    })
  }

  public cancelOpportunity(opportunityId: string) {
    this.send({ 
      type: 'cancel_opportunity', 
      payload: { opportunityId, timestamp: Date.now() }
    })
  }

  // Getters for cached data
  public getOpportunities(): MEVOpportunity[] {
    return this.latestOpportunities
  }

  public getActivities(): TradeActivity[] {
    return this.latestActivities
  }

  public getMetrics(): SystemMetrics | null {
    return this.latestMetrics
  }

  public getChainStatus(): ChainStatus[] {
    return this.latestChainStatus
  }

  public isConnectionActive(): boolean {
    return this.isConnected
  }

  public disconnect() {
    if (this.reconnectInterval) {
      clearTimeout(this.reconnectInterval)
    }
    this.stopHeartbeat()
    
    if (this.ws) {
      this.ws.close()
    }
  }
}

// Singleton instance
let dataBridge: RealTimeDataBridge | null = null

export function useRealTimeDataBridge(): RealTimeDataBridge {
  if (!dataBridge) {
    dataBridge = new RealTimeDataBridge()
  }
  return dataBridge
}

// React hook for opportunities
export function useOpportunities() {
  const [opportunities, setOpportunities] = useState<MEVOpportunity[]>([])
  const bridge = useRealTimeDataBridge()

  useEffect(() => {
    // Initial data
    setOpportunities(bridge.getOpportunities())

    // Live updates
    const handleOpportunities = (ops: MEVOpportunity[]) => setOpportunities(ops)
    const handleNewOpportunity = (op: MEVOpportunity) => {
      setOpportunities(prev => [op, ...prev.slice(0, 19)])
    }
    const handleOpportunityExecuted = (data: any) => {
      setOpportunities(prev => prev.filter(op => op.id !== data.opportunityId))
    }

    bridge.on('opportunities', handleOpportunities)
    bridge.on('newOpportunity', handleNewOpportunity)
    bridge.on('opportunityExecuted', handleOpportunityExecuted)

    // Request fresh data
    bridge.requestOpportunities()

    return () => {
      bridge.off('opportunities', handleOpportunities)
      bridge.off('newOpportunity', handleNewOpportunity)
      bridge.off('opportunityExecuted', handleOpportunityExecuted)
    }
  }, [bridge])

  return opportunities
}

// React hook for activities
export function useTradeActivities() {
  const [activities, setActivities] = useState<TradeActivity[]>([])
  const bridge = useRealTimeDataBridge()

  useEffect(() => {
    // Initial data
    setActivities(bridge.getActivities())

    // Live updates
    const handleActivity = (activity: TradeActivity) => {
      setActivities(prev => [activity, ...prev.slice(0, 49)])
    }

    bridge.on('tradeActivity', handleActivity)

    return () => {
      bridge.off('tradeActivity', handleActivity)
    }
  }, [bridge])

  return activities
}

// React hook for system metrics
export function useSystemMetrics() {
  const [metrics, setMetrics] = useState<SystemMetrics | null>(null)
  const bridge = useRealTimeDataBridge()

  useEffect(() => {
    // Initial data
    setMetrics(bridge.getMetrics())

    // Live updates
    const handleMetrics = (newMetrics: SystemMetrics) => setMetrics(newMetrics)

    bridge.on('systemMetrics', handleMetrics)
    bridge.requestMetrics()

    return () => {
      bridge.off('systemMetrics', handleMetrics)
    }
  }, [bridge])

  return metrics
}

export default RealTimeDataBridge