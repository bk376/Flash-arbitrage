/**
 * Free AI Provider Integrations
 * Multiple alternatives to expensive API subscriptions
 */

const axios = require('axios');

class FreeAIProviders {
  constructor() {
    this.providers = {
      huggingface: new HuggingFaceProvider(),
      groq: new GroqProvider(),
      together: new TogetherProvider(),
      ollama: new OllamaProvider(),
      localLLM: new LocalLLMProvider()
    };
    
    // Try providers in order of preference
    this.providerOrder = ['groq', 'huggingface', 'together', 'ollama', 'localLLM'];
  }

  /**
   * Get AI analysis using the first available free provider
   */
  async analyzeMarket(marketData) {
    const prompt = this.buildMarketAnalysisPrompt(marketData);
    
    for (const providerName of this.providerOrder) {
      try {
        const provider = this.providers[providerName];
        if (await provider.isAvailable()) {
          console.log(`🤖 Using ${providerName} for AI analysis`);
          const response = await provider.analyze(prompt);
          return this.parseResponse(response);
        }
      } catch (error) {
        console.log(`⚠️ ${providerName} failed:`, error.message);
        continue;
      }
    }
    
    // Fallback to rule-based logic
    console.log('🧠 Using fallback rule-based analysis');
    return this.fallbackAnalysis(marketData);
  }

  /**
   * Score opportunities using free AI
   */
  async scoreOpportunity(opportunity, marketContext) {
    const prompt = this.buildOpportunityPrompt(opportunity, marketContext);
    
    for (const providerName of this.providerOrder) {
      try {
        const provider = this.providers[providerName];
        if (await provider.isAvailable()) {
          const response = await provider.analyze(prompt);
          return this.parseOpportunityScore(response);
        }
      } catch (error) {
        continue;
      }
    }
    
    // Fallback scoring
    return {
      score: Math.min(100, opportunity.profitPercent * 20 + 40),
      action: opportunity.profitPercent > 1.5 ? 'execute' : 'wait',
      confidence: 0.6,
      reasoning: 'Rule-based scoring'
    };
  }

  buildMarketAnalysisPrompt(marketData) {
    return `
Analyze crypto arbitrage market conditions and provide brief recommendations:

Current Conditions:
- Gas Price: ${marketData.gasPrice} gwei
- Hour: ${new Date().getUTCHours()}:00 UTC
- Recent Failures: ${marketData.recentFailures}
- Success Rate: ${marketData.successRate}%

Respond with JSON:
{
  "marketTiming": (1-10 score),
  "recommendedThreshold": (USD amount),
  "bestChains": ["chain1", "chain2"],
  "reasoning": "brief explanation"
}`;
  }

  buildOpportunityPrompt(opportunity, context) {
    return `
Score this arbitrage opportunity (1-100):

Opportunity:
- Profit: $${opportunity.profitUSD}
- Pair: ${opportunity.pair}
- Gas Cost: $${opportunity.gasEstimate}
- Profit %: ${opportunity.profitPercent}%

Context:
- Gas Price: ${context.gasPrice} gwei
- Hour: ${new Date().getUTCHours()}:00 UTC

Respond with JSON:
{
  "score": (1-100),
  "action": "execute|wait|skip",
  "reasoning": "brief explanation"
}`;
  }

  parseResponse(response) {
    try {
      // Extract JSON from response
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      throw new Error('No JSON found');
    } catch (error) {
      return this.fallbackAnalysis();
    }
  }

  parseOpportunityScore(response) {
    try {
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return {
          score: parsed.score || 50,
          action: parsed.action || 'wait',
          confidence: 0.7,
          reasoning: parsed.reasoning || 'AI analysis'
        };
      }
    } catch (error) {
      return {
        score: 50,
        action: 'wait',
        confidence: 0.5,
        reasoning: 'Parsing failed'
      };
    }
  }

  fallbackAnalysis(marketData = {}) {
    const hour = new Date().getUTCHours();
    const isBusinessHours = hour >= 9 && hour <= 16;
    
    return {
      marketTiming: isBusinessHours ? 7 : 4,
      recommendedThreshold: marketData.gasPrice > 50 ? 15 : 8,
      bestChains: ['polygon', 'base'],
      reasoning: 'Rule-based analysis during AI unavailability'
    };
  }
}

/**
 * Groq Provider (FREE, very fast)
 * Get free API key at: https://console.groq.com/
 */
class GroqProvider {
  constructor() {
    this.apiKey = process.env.GROQ_API_KEY;
    this.baseURL = 'https://api.groq.com/openai/v1/chat/completions';
    this.model = 'llama3-8b-8192'; // Free model
  }

  async isAvailable() {
    return !!this.apiKey && !this.apiKey.includes('your_');
  }

  async analyze(prompt) {
    const response = await axios.post(this.baseURL, {
      messages: [{ role: 'user', content: prompt }],
      model: this.model,
      max_tokens: 500,
      temperature: 0.1
    }, {
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json'
      }
    });

    return response.data.choices[0].message.content;
  }
}

/**
 * Hugging Face Provider (FREE)
 * Get free API key at: https://huggingface.co/settings/tokens
 */
class HuggingFaceProvider {
  constructor() {
    this.apiKey = process.env.HUGGINGFACE_API_KEY;
    this.model = 'microsoft/DialoGPT-medium';
  }

  async isAvailable() {
    return !!this.apiKey && !this.apiKey.includes('your_');
  }

  async analyze(prompt) {
    const response = await axios.post(
      `https://api-inference.huggingface.co/models/${this.model}`,
      { inputs: prompt },
      {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        }
      }
    );

    return response.data[0]?.generated_text || 'Analysis unavailable';
  }
}

/**
 * Together AI Provider (FREE tier)
 * Get free API key at: https://api.together.xyz/
 */
class TogetherProvider {
  constructor() {
    this.apiKey = process.env.TOGETHER_API_KEY;
    this.baseURL = 'https://api.together.xyz/inference';
    this.model = 'togethercomputer/llama-2-7b-chat';
  }

  async isAvailable() {
    return !!this.apiKey && !this.apiKey.includes('your_');
  }

  async analyze(prompt) {
    const response = await axios.post(this.baseURL, {
      model: this.model,
      prompt: prompt,
      max_tokens: 500,
      temperature: 0.1
    }, {
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json'
      }
    });

    return response.data.output.choices[0].text;
  }
}

/**
 * Ollama Provider (100% FREE, runs locally)
 * Install: curl -fsSL https://ollama.com/install.sh | sh
 * Then: ollama run llama2
 */
class OllamaProvider {
  constructor() {
    this.baseURL = 'http://localhost:11434/api/generate';
    this.model = 'llama2'; // Free local model
  }

  async isAvailable() {
    try {
      const response = await axios.get('http://localhost:11434/api/tags', { timeout: 2000 });
      return response.status === 200;
    } catch (error) {
      return false;
    }
  }

  async analyze(prompt) {
    const response = await axios.post(this.baseURL, {
      model: this.model,
      prompt: prompt,
      stream: false
    });

    return response.data.response;
  }
}

/**
 * Local LLM Provider (Completely offline)
 * Uses simple pattern matching and rules
 */
class LocalLLMProvider {
  async isAvailable() {
    return true; // Always available
  }

  async analyze(prompt) {
    // Simple pattern-based analysis
    const hour = new Date().getUTCHours();
    
    if (prompt.includes('market conditions')) {
      return JSON.stringify({
        marketTiming: hour >= 14 && hour <= 16 ? 8 : 5,
        recommendedThreshold: hour >= 20 ? 12 : 8,
        bestChains: ['base', 'arbitrumNova'],
        reasoning: 'Pattern-based analysis'
      });
    }
    
    if (prompt.includes('Score this arbitrage')) {
      const profitMatch = prompt.match(/Profit: \$(\d+\.?\d*)/);
      const profit = profitMatch ? parseFloat(profitMatch[1]) : 10;
      
      return JSON.stringify({
        score: Math.min(100, profit * 5 + 30),
        action: profit > 15 ? 'execute' : 'wait',
        reasoning: 'Local pattern matching'
      });
    }
    
    return 'Analysis complete using local intelligence';
  }
}

module.exports = FreeAIProviders;