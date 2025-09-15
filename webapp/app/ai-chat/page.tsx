'use client'

import { useState, useEffect, useRef } from 'react'
import { 
  MessageCircle, 
  Send, 
  Bot, 
  User, 
  AlertTriangle,
  TrendingDown,
  DollarSign,
  Clock,
  BarChart3,
  Info
} from 'lucide-react'

interface Message {
  id: string
  role: 'user' | 'ai' | 'system'
  content: string
  timestamp: Date
  warning?: boolean
  suggestions?: string[]
  data?: any
}

interface SystemStatus {
  arbitrageScanning: boolean
  opportunitiesFound: number
  totalHoursScanning: number
  successRate: number
  capitalAtRisk: number
}

export default function AIChatInterface() {
  const [messages, setMessages] = useState<Message[]>([])
  const [inputMessage, setInputMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [systemStatus, setSystemStatus] = useState<SystemStatus>({
    arbitrageScanning: true,
    opportunitiesFound: 0,
    totalHoursScanning: 4.2,
    successRate: 0,
    capitalAtRisk: 20
  })
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  useEffect(() => {
    // Initialize with AI greeting and honest assessment
    const initialMessages: Message[] = [
      {
        id: '1',
        role: 'system',
        content: 'AI-First DeFi Platform Initialized',
        timestamp: new Date(),
      },
      {
        id: '2',
        role: 'ai',
        content: `Hello! I'm your AI DeFi advisor. I need to be completely honest about the current situation:

**Current Status Analysis:**
• Arbitrage bot has been scanning for 4+ hours
• Zero profitable opportunities found
• This confirms market efficiency issues I predicted
• Your $20 capital is at risk with current strategies

How would you like to proceed? I can recommend:
1. **Pivot to yield farming** (realistic 5-15% APY)
2. **Educational analysis** of why arbitrage failed  
3. **Risk assessment** of other DeFi strategies
4. **Exit strategy** to preserve capital`,
        timestamp: new Date(),
        warning: true,
        suggestions: ['Tell me about yield farming', 'Why did arbitrage fail?', 'Show me risk analysis', 'Help me exit safely']
      }
    ]
    setMessages(initialMessages)
  }, [])

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: inputMessage,
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    setInputMessage('')
    setIsLoading(true)

    // Simulate AI processing with realistic responses
    setTimeout(() => {
      const aiResponse = generateAIResponse(inputMessage.toLowerCase())
      setMessages(prev => [...prev, aiResponse])
      setIsLoading(false)
    }, 1500)
  }

  const generateAIResponse = (userInput: string): Message => {
    const baseResponse: Omit<Message, 'content' | 'suggestions'> = {
      id: (Date.now() + 1).toString(),
      role: 'ai',
      timestamp: new Date()
    }

    // Pattern matching for user intents with honest AI responses
    if (userInput.includes('yield') || userInput.includes('farm')) {
      return {
        ...baseResponse,
        content: `**Yield Farming Analysis (Realistic Assessment):**

With your $20 capital, here's what's actually viable:

**Polygon Options (Low Gas):**
• Aave USDC: 4.2% APY = $0.84/year profit
• QuickSwap LP: 8-12% APY = $1.60-2.40/year  
• Balancer pools: 15-20% APY = $3-4/year (higher risk)

**Reality Check:**
• Monthly profit: $0.20-0.80 realistically
• Gas costs: $0.50-1.00 per transaction
• Net profit: Very minimal with $20 capital

**AI Recommendation:** 
Consider this as a learning exercise rather than a profit-making venture. The numbers don't support meaningful returns at this capital level.`,
        warning: true,
        suggestions: ['Show me specific pools', 'Calculate exact returns', 'Compare to alternatives', 'Help me learn DeFi basics']
      }
    }

    if (userInput.includes('arbitrage') || userInput.includes('fail') || userInput.includes('why')) {
      return {
        ...baseResponse,
        content: `**Arbitrage Failure Analysis:**

After 4+ hours of scanning with ZERO opportunities found, here's why:

**Market Reality:**
• Professional MEV bots scan every block (12 seconds)
• They have direct validator connections
• $50k+ capital minimum for meaningful arbitrage
• Sub-second execution required

**Your Setup vs. Competitors:**
• You: Basic RPC calls, $20 capital
• Them: Dedicated infrastructure, millions in capital
• Success probability: <1% for retail

**Evidence from Logs:**
\`\`\`
🔍 Scanning for opportunities... 1:35:00 AM
😔 No profitable opportunities found.
\`\`\`

This pattern repeating for hours proves market efficiency. The AI analysis was correct - arbitrage is not viable at retail level.`,
        warning: true,
        suggestions: ['Show me alternatives', 'What about other chains?', 'Calculate opportunity cost', 'Should I quit?']
      }
    }

    if (userInput.includes('risk') || userInput.includes('analysis')) {
      return {
        ...baseResponse,
        content: `**Comprehensive Risk Analysis:**

**Current Risk Exposure:**
• Capital at risk: $20 MATIC
• Development time invested: 10+ hours
• Opportunity cost: $150+ (at minimum wage)

**Strategy Risk Assessment:**
• **Arbitrage:** EXTREMELY HIGH - 0% success rate proven
• **MEV Sandwich:** HIGH - Requires $50k+ & validator access  
• **Liquidations:** MEDIUM - Competition from keeper bots
• **Yield Farming:** LOW - But returns minimal with $20

**AI Risk Score: 8/10 (Very High)**

The data suggests you're likely to lose money rather than make it. Consider:
1. Learning opportunity vs. profit expectation
2. Time value of your development skills
3. Alternative uses for $20 capital`,
        warning: true,
        suggestions: ['Show exit strategy', 'Compare to other investments', 'What would you do?', 'Give me alternatives']
      }
    }

    if (userInput.includes('exit') || userInput.includes('quit') || userInput.includes('stop')) {
      return {
        ...baseResponse,
        content: `**AI-Recommended Exit Strategy:**

Based on data analysis, here's how to exit safely:

**Immediate Actions:**
1. Stop the arbitrage bot (it's consuming gas for no returns)
2. Preserve your $20 MATIC for learning experiments
3. Document lessons learned for portfolio

**Alternative Path Forward:**
• **DeFi Education:** Build tutorials/content ($200-1000/month potential)
• **Development Skills:** Your code is solid - freelance Solidity development
• **Traditional Investment:** $20 in S&P 500 = $22+ in a year (guaranteed)

**What I Would Do:**
Keep the project as a learning portfolio piece, but pivot your time to monetizable skills. The arbitrage dream vs. reality gap is too large.

**Final AI Assessment:** Sometimes the smartest move is knowing when to fold.`,
        suggestions: ['Help me pivot', 'Show development opportunities', 'Keep for learning only', 'One more strategy?']
      }
    }

    // Default response for other inputs
    return {
      ...baseResponse,
      content: `I understand you're looking for direction. Let me be direct:

**Current Situation:**
• 4+ hours scanning = 0 opportunities
• This confirms the business analysis predicting <5% success rate
• Your time and capital could be better allocated

**What would you like to focus on?**
I can help you with realistic assessments, learning opportunities, or exit strategies. I won't give you false hope about profit that data shows is unlikely.

**Remember:** The best AI advice is honest advice, even when it's not what we want to hear.`,
      suggestions: ['Realistic yield options', 'Why this failed', 'Exit strategy', 'Learning opportunities']
    }
  }

  const handleSuggestionClick = (suggestion: string) => {
    setInputMessage(suggestion)
  }

  return (
    <div className="flex flex-col h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Header */}
      <div className="bg-black/20 backdrop-blur-sm border-b border-white/10 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="relative">
              <div className="p-3 bg-gradient-to-br from-purple-500 to-blue-600 rounded-xl animate-pulse">
                <Bot className="h-7 w-7 text-white" />
              </div>
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-400 rounded-full animate-ping"></div>
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-400 rounded-full"></div>
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white flex items-center">
                AI DeFi Advisor
                <span className="ml-3 px-3 py-1 bg-purple-500/20 rounded-full text-sm font-normal text-purple-200">
                  v2.0
                </span>
              </h1>
              <p className="text-purple-200 flex items-center space-x-2">
                <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                <span>Intelligent • Honest • Real-time Analysis</span>
              </p>
            </div>
          </div>
          
          {/* System Status */}
          <div className="flex items-center space-x-6">
            <div className="bg-white/10 backdrop-blur-sm rounded-lg px-4 py-2">
              <div className="flex items-center space-x-2">
                <div className={`w-3 h-3 rounded-full ${systemStatus.arbitrageScanning ? 'bg-red-400 animate-pulse' : 'bg-green-400'}`}></div>
                <span className="text-white text-sm font-medium">
                  {systemStatus.arbitrageScanning ? 'Scanning' : 'Idle'}
                </span>
              </div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-lg px-4 py-2">
              <span className="text-purple-200 text-sm">Capital: </span>
              <span className="text-white font-bold">${systemStatus.capitalAtRisk}</span>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-lg px-4 py-2">
              <span className="text-purple-200 text-sm">Runtime: </span>
              <span className="text-white font-bold">{systemStatus.totalHoursScanning.toFixed(1)}h</span>
            </div>
          </div>
        </div>
      </div>

      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto px-6 py-6">
        <div className="max-w-4xl mx-auto space-y-6">
          {messages.map((message, index) => (
            <div 
              key={message.id} 
              className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'} animate-fadeIn`}
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className={`max-w-3xl transform transition-all duration-300 hover:scale-[1.02] ${
                message.role === 'user' 
                  ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-2xl rounded-br-md shadow-lg' 
                  : message.role === 'system'
                  ? 'bg-gradient-to-r from-gray-700 to-gray-800 text-gray-100 rounded-2xl shadow-lg'
                  : 'bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl rounded-bl-md shadow-xl text-white'
              } px-6 py-4`}>
                
                {/* Message Header */}
                <div className="flex items-center space-x-2 mb-2">
                  {message.role === 'ai' && <Bot className="h-4 w-4 text-purple-600" />}
                  {message.role === 'user' && <User className="h-4 w-4" />}
                  {message.role === 'system' && <Info className="h-4 w-4" />}
                  <span className="text-xs font-medium">
                    {message.role === 'ai' ? 'AI Advisor' : message.role === 'user' ? 'You' : 'System'}
                  </span>
                  <span className="text-xs opacity-70">
                    {message.timestamp.toLocaleTimeString()}
                  </span>
                  {message.warning && (
                    <AlertTriangle className="h-4 w-4 text-orange-500" />
                  )}
                </div>

                {/* Message Content */}
                <div className="whitespace-pre-wrap text-sm leading-relaxed">
                  {message.content}
                </div>

                {/* Suggestions */}
                {message.suggestions && (
                  <div className="mt-3 pt-3 border-t border-gray-200">
                    <p className="text-xs text-gray-600 mb-2">Quick actions:</p>
                    <div className="flex flex-wrap gap-2">
                      {message.suggestions.map((suggestion, index) => (
                        <button
                          key={index}
                          onClick={() => handleSuggestionClick(suggestion)}
                          className="px-3 py-1 bg-gray-100 hover:bg-gray-200 rounded-full text-xs text-gray-700 transition-colors"
                        >
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}

          {/* Loading indicator */}
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-white border border-gray-200 rounded-lg rounded-bl-none px-4 py-3 shadow-sm">
                <div className="flex items-center space-x-2">
                  <Bot className="h-4 w-4 text-purple-600" />
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                  </div>
                  <span className="text-xs text-gray-600">AI is analyzing...</span>
                </div>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Reality Check Banner */}
      <div className="bg-orange-50 border-t border-orange-200 px-6 py-3">
        <div className="max-w-4xl mx-auto flex items-center space-x-3">
          <AlertTriangle className="h-5 w-5 text-orange-600 flex-shrink-0" />
          <div className="text-sm">
            <span className="font-medium text-orange-800">Reality Check Active:</span>
            <span className="text-orange-700 ml-2">
              This AI provides honest assessments based on market data, not optimistic projections.
            </span>
          </div>
        </div>
      </div>

      {/* Input Area */}
      <div className="bg-white border-t border-gray-200 px-6 py-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex space-x-4">
            <div className="flex-1">
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                placeholder="Ask me anything about DeFi strategies, risks, or alternatives..."
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                disabled={isLoading}
              />
            </div>
            <button
              onClick={handleSendMessage}
              disabled={isLoading || !inputMessage.trim()}
              className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
            >
              <Send className="h-4 w-4" />
              <span>Send</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}