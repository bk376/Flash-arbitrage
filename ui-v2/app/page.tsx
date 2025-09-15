'use client'

import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Header } from '@/components/layout/Header'
import { Sidebar } from '@/components/layout/Sidebar'
import { MetricsPanel } from '@/components/dashboard/MetricsPanel'
import { OpportunityCard } from '@/components/opportunities/OpportunityCard'
import { LiveActivityFeed } from '@/components/dashboard/LiveActivityFeed'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { generateMockOpportunities, generateMockActivities } from '@/lib/utils'
import { TrendingUp, Zap, RefreshCw } from 'lucide-react'
import { SimpleProfitChart } from '@/components/charts/SimpleProfitChart'
import { OpportunityHeatmap } from '@/components/charts/OpportunityHeatmap'

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [isScanning, setIsScanning] = useState(true)
  const [opportunities, setOpportunities] = useState(generateMockOpportunities(8))
  const [activities, setActivities] = useState(generateMockActivities(25))
  const [totalProfit, setTotalProfit] = useState(634.82)
  const [refreshKey, setRefreshKey] = useState(0)
  const [timeframe, setTimeframe] = useState<'1H' | '4H' | '24H' | '7D' | '30D'>('24H')

  // Mock data for metrics
  const metricsData = {
    totalProfit: totalProfit,
    previousProfit: 512.34,
    successRate: 87.5,
    previousSuccessRate: 82.1,
    hourlyRate: 45.67,
    previousHourlyRate: 38.92,
    opportunityCount: opportunities.length
  }

  // Simulate live updates
  useEffect(() => {
    const interval = setInterval(() => {
      // Randomly update some opportunities
      setOpportunities(prev => prev.map(opp => ({
        ...opp,
        timeLeft: Math.max(0, opp.timeLeft - 1)
      })).filter(opp => opp.timeLeft > 0))

      // Add new opportunities occasionally
      if (Math.random() < 0.3) {
        setOpportunities(prev => [
          ...generateMockOpportunities(1),
          ...prev.slice(0, 7)
        ])
      }

      // Update profit occasionally
      if (Math.random() < 0.1) {
        setTotalProfit(prev => prev + Math.random() * 50)
      }
    }, 2000)

    return () => clearInterval(interval)
  }, [])

  const handleExecuteOpportunity = async (id: string) => {
    // Simulate execution
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    const opportunity = opportunities.find(opp => opp.id === id)
    if (opportunity) {
      // Add to activities
      const newActivity = {
        id: Date.now().toString(),
        type: (Math.random() > 0.2 ? 'success' : 'failure') as 'success' | 'failure',
        strategy: opportunity.strategy,
        amount: opportunity.netProfit,
        details: `${opportunity.strategy.replace('_', ' ')} execution on ${opportunity.source}`,
        timestamp: Date.now(),
        txHash: `0x${Math.random().toString(16).substr(2, 8)}`
      }
      
      setActivities(prev => [newActivity, ...prev.slice(0, 24)])
      
      if (newActivity.type === 'success') {
        setTotalProfit(prev => prev + opportunity.netProfit)
      }
    }

    // Remove executed opportunity
    setOpportunities(prev => prev.filter(opp => opp.id !== id))
  }

  const handleRefreshOpportunities = () => {
    setOpportunities(generateMockOpportunities(8))
    setRefreshKey(prev => prev + 1)
  }

  const renderDashboardContent = () => {
    switch (activeTab) {
      case 'opportunities':
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-text-primary">Live MEV Opportunities</h2>
              <Button 
                variant="ghost" 
                icon={<RefreshCw className="w-4 h-4" />}
                onClick={handleRefreshOpportunities}
              >
                Refresh
              </Button>
            </div>
            
            {opportunities.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {opportunities.map((opportunity, index) => (
                  <motion.div
                    key={`${opportunity.id}-${refreshKey}`}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.1 }}
                  >
                    <OpportunityCard
                      opportunity={opportunity}
                      onExecute={handleExecuteOpportunity}
                    />
                  </motion.div>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="text-center py-12">
                  <Zap className="w-12 h-12 mx-auto mb-4 text-text-muted opacity-50" />
                  <h3 className="text-lg font-medium text-text-primary mb-2">
                    No opportunities available
                  </h3>
                  <p className="text-text-muted">
                    New MEV opportunities will appear here as they're discovered
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        )

      case 'performance':
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-text-primary">Performance Analytics</h2>
            
            {/* Profit Chart */}
            <SimpleProfitChart 
              height={400}
              timeframe={timeframe}
              onTimeframeChange={setTimeframe}
            />
            
            {/* Opportunity Heatmap */}
            <OpportunityHeatmap />
          </div>
        )

      case 'strategies':
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-text-primary">Strategy Manager</h2>
            <Card>
              <CardContent className="text-center py-12">
                <p className="text-text-muted">Strategy management interface coming soon</p>
              </CardContent>
            </Card>
          </div>
        )

      case 'contracts':
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-text-primary">Contract Manager</h2>
            <Card>
              <CardContent className="text-center py-12">
                <p className="text-text-muted">Contract management interface coming soon</p>
              </CardContent>
            </Card>
          </div>
        )

      case 'settings':
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-text-primary">Settings</h2>
            <Card>
              <CardContent className="text-center py-12">
                <p className="text-text-muted">Settings interface coming soon</p>
              </CardContent>
            </Card>
          </div>
        )

      default:
        return (
          <div className="space-y-6">
            {/* Main Metrics */}
            <MetricsPanel {...metricsData} />

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              {/* Opportunities Section */}
              <div className="xl:col-span-2 space-y-6">
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="flex items-center space-x-2">
                        <Zap className="w-5 h-5 text-profit-cyan" />
                        <span>Active Opportunities</span>
                      </CardTitle>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        icon={<RefreshCw className="w-4 h-4" />}
                        onClick={handleRefreshOpportunities}
                      >
                        Refresh
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {opportunities.length > 0 ? (
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        {opportunities.slice(0, 4).map((opportunity, index) => (
                          <motion.div
                            key={`${opportunity.id}-${refreshKey}`}
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.3, delay: index * 0.1 }}
                          >
                            <OpportunityCard
                              opportunity={opportunity}
                              onExecute={handleExecuteOpportunity}
                            />
                          </motion.div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <Zap className="w-8 h-8 mx-auto mb-2 text-text-muted opacity-50" />
                        <p className="text-text-muted">No active opportunities</p>
                      </div>
                    )}
                    
                    {opportunities.length > 4 && (
                      <div className="mt-4 text-center">
                        <Button 
                          variant="ghost" 
                          onClick={() => setActiveTab('opportunities')}
                        >
                          View all {opportunities.length} opportunities
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Activity Feed */}
              <div>
                <LiveActivityFeed activities={activities} maxItems={10} />
              </div>
            </div>
          </div>
        )
    }
  }

  return (
    <div className="min-h-screen bg-bg-primary">
      {/* Header */}
      <Header
        totalProfit={totalProfit}
        isLive={isScanning}
        activeChain="Polygon"
      />

      {/* Sidebar */}
      <Sidebar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        opportunityCount={opportunities.length}
      />

      {/* Main Content */}
      <main className="ml-0 lg:ml-80 pt-16 p-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            {renderDashboardContent()}
          </motion.div>
        </div>
      </main>

      {/* Background Effects */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-profit-cyan/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-action-blue/5 rounded-full blur-3xl" />
      </div>
    </div>
  )
}