'use client'

import { Bell, RefreshCw, User } from 'lucide-react'
import { useState, useEffect } from 'react'

export default function Header() {
  const [currentTime, setCurrentTime] = useState(new Date())

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              Flashloan Arbitrage Dashboard
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              Real-time monitoring and execution system
            </p>
          </div>
          
          <div className="flex items-center space-x-4">
            {/* Current time */}
            <div className="text-sm text-gray-600">
              {currentTime.toLocaleTimeString()}
            </div>
            
            {/* Refresh button */}
            <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
              <RefreshCw className="h-5 w-5" />
            </button>
            
            {/* Notifications */}
            <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors relative">
              <Bell className="h-5 w-5" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-danger-500 rounded-full"></span>
            </button>
            
            {/* User menu */}
            <div className="flex items-center">
              <div className="w-8 h-8 bg-primary-500 rounded-full flex items-center justify-center">
                <User className="h-5 w-5 text-white" />
              </div>
              <div className="ml-3 hidden sm:block">
                <p className="text-sm font-medium text-gray-900">Trader</p>
                <p className="text-xs text-gray-500">
                  0x69...90C0
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}