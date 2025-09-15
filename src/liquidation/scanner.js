/**
 * Liquidation Opportunity Scanner
 * Finds profitable liquidation opportunities on Aave V3 (Polygon)
 */

const { ethers } = require('ethers');
const axios = require('axios');

class LiquidationScanner {
  constructor() {
    this.provider = new ethers.JsonRpcProvider(process.env.POLYGON_RPC);
    
    // Aave V3 Polygon contracts
    this.contracts = {
      POOL: '0x794a61358D6845594F94dc1DB02A252b5b4814aD', // Aave V3 Pool
      POOL_DATA_PROVIDER: '0x69FA688f1Dc47d4B5d8029D5a35FB7a548310654',
      PRICE_ORACLE: '0xb023e699F5a33916Ea823A16485e259257cA8Bd1'
    };
    
    // Initialize contract instances
    this.initContracts();
    
    this.liquidationOpportunities = [];
    
    // Micro-capital liquidation parameters
    this.microConfig = {
      minProfit: 0.50,        // $0.50 minimum profit for $12 capital
      maxDebtSize: 100,       // Target positions under $100 debt
      maxGasCost: 0.05,       // Maximum $0.05 gas cost
      profitGasRatio: 10,     // 10x profit to gas ratio
      scanInterval: 30000,    // 30 seconds
      targetHealthFactor: 1.05 // Slightly underwater positions
    };
    
    // Performance tracking
    this.stats = {
      totalScans: 0,
      opportunitiesFound: 0,
      successfulLiquidations: 0,
      totalProfit: 0,
      averageProfit: 0
    };
    
    console.log('🔫 MICRO-CAPITAL LIQUIDATION SCANNER v2025');
    console.log('==========================================');
    console.log(`💰 Target: $${this.microConfig.minProfit}+ profits`);
    console.log(`🎯 Focus: Sub-$100 debt positions`);
    console.log(`⛽ Max Gas: $${this.microConfig.maxGasCost}`);
    console.log(`🔥 Profit Ratio: ${this.microConfig.profitGasRatio}x gas cost`);
  }

  /**
   * Initialize Aave contract instances
   */
  async initContracts() {
    // Aave Pool ABI (simplified - key functions only)
    const poolABI = [
      "function getUserAccountData(address user) view returns (uint256 totalCollateralBase, uint256 totalDebtBase, uint256 availableBorrowsBase, uint256 currentLiquidationThreshold, uint256 ltv, uint256 healthFactor)",
      "function liquidationCall(address collateralAsset, address debtAsset, address user, uint256 debtToCover, bool receiveAToken) external",
      "function getReservesList() view returns (address[])"
    ];

    const dataProviderABI = [
      "function getAllReservesTokens() view returns (tuple(string symbol, address tokenAddress)[])",
      "function getUserReserveData(address asset, address user) view returns (uint256 currentATokenBalance, uint256 currentStableDebt, uint256 currentVariableDebt, uint256 principalStableDebt, uint256 scaledVariableDebt, uint256 stableBorrowRate, uint256 liquidityRate, uint40 stableRateLastUpdated, bool usageAsCollateralEnabled)"
    ];

    this.poolContract = new ethers.Contract(this.contracts.POOL, poolABI, this.provider);
    this.dataProvider = new ethers.Contract(this.contracts.POOL_DATA_PROVIDER, dataProviderABI, this.provider);

    console.log('✅ Liquidation scanner contracts initialized');
  }

  /**
   * Scan for liquidation opportunities
   */
  async scanLiquidationOpportunities() {
    console.log('🔍 Scanning for liquidation opportunities...');
    
    try {
      // Get users with positions from subgraph
      const usersWithPositions = await this.getUsersFromSubgraph();
      
      const opportunities = [];
      
      for (const user of usersWithPositions.slice(0, 50)) { // Limit to 50 users for performance
        try {
          const accountData = await this.poolContract.getUserAccountData(user.id);
          const healthFactor = accountData.healthFactor;
          
          // Enhanced micro-capital liquidation targeting
          const healthFactorFloat = parseFloat(ethers.formatEther(healthFactor));
          
          // Target slightly underwater positions perfect for micro-capital
          if (healthFactorFloat < this.microConfig.targetHealthFactor && healthFactorFloat > 0.95) {
            const opportunity = await this.analyzeUserPosition(user.id, accountData);
            if (opportunity && this.isMicroCapitalSuitable(opportunity)) {
              opportunities.push(opportunity);
            }
          }
        } catch (error) {
          // Skip users with errors (might be inactive)
          continue;
        }
      }

      // Sort by profit potential
      opportunities.sort((a, b) => b.profitUSD - a.profitUSD);
      
      console.log(`💎 Found ${opportunities.length} liquidation opportunities`);
      this.liquidationOpportunities = opportunities;
      
      return opportunities;
      
    } catch (error) {
      console.error('❌ Liquidation scan failed:', error.message);
      return [];
    }
  }

  /**
   * Get users with positions from Aave subgraph
   */
  async getUsersFromSubgraph() {
    try {
      const query = `
        {
          users(
            first: 100,
            where: {
              borrowedReservesCount_gt: 0
            },
            orderBy: id
          ) {
            id
            borrowedReservesCount
            collateralReservesCount
          }
        }
      `;

      const response = await axios.post('https://api.thegraph.com/subgraphs/name/aave/protocol-v3-polygon', {
        query: query
      });

      if (response.data.errors) {
        console.log('⚠️ Subgraph query failed, using fallback method');
        return this.getFallbackUsers();
      }

      return response.data.data.users || [];
    } catch (error) {
      console.log('⚠️ Subgraph unavailable, using fallback method');
      return this.getFallbackUsers();
    }
  }

  /**
   * Fallback method to find users (scan recent transactions)
   */
  async getFallbackUsers() {
    // This would scan recent Aave transactions to find active users
    // For now, return some test addresses
    return [
      { id: '0x1234567890123456789012345678901234567890' },
      { id: '0x2345678901234567890123456789012345678901' },
      { id: '0x3456789012345678901234567890123456789012' }
    ];
  }

  /**
   * Analyze a specific user's position for liquidation
   */
  async analyzeUserPosition(userAddress, accountData) {
    try {
      const healthFactor = parseFloat(ethers.formatEther(accountData.healthFactor));
      
      if (healthFactor >= 1.0) {
        return null; // Not liquidatable yet
      }

      // Get user's reserves
      const reserves = await this.dataProvider.getAllReservesTokens();
      let bestCollateral = null;
      let bestDebt = null;
      let maxProfitUSD = 0;

      // Find best collateral and debt combination
      for (const reserve of reserves.slice(0, 10)) { // Check top 10 tokens
        try {
          const userData = await this.dataProvider.getUserReserveData(reserve.tokenAddress, userAddress);
          
          if (userData.currentATokenBalance > 0) {
            // User has this as collateral
            const collateralAmount = userData.currentATokenBalance;
            
            // Find debt to repay
            for (const debtReserve of reserves.slice(0, 5)) {
              const debtData = await this.dataProvider.getUserReserveData(debtReserve.tokenAddress, userAddress);
              
              if (debtData.currentVariableDebt > 0) {
                // Calculate potential profit
                const profit = await this.calculateLiquidationProfit(
                  reserve.tokenAddress,
                  debtReserve.tokenAddress,
                  collateralAmount,
                  debtData.currentVariableDebt
                );
                
                if (profit.profitUSD > maxProfitUSD) {
                  maxProfitUSD = profit.profitUSD;
                  bestCollateral = {
                    token: reserve.tokenAddress,
                    symbol: reserve.symbol,
                    amount: collateralAmount
                  };
                  bestDebt = {
                    token: debtReserve.tokenAddress,
                    symbol: debtReserve.symbol,
                    amount: debtData.currentVariableDebt
                  };
                }
              }
            }
          }
        } catch (error) {
          continue;
        }
      }

      if (!bestCollateral || !bestDebt || maxProfitUSD < this.microConfig.minProfit) {
        return null;
      }

      return {
        user: userAddress,
        healthFactor: healthFactor,
        collateral: bestCollateral,
        debt: bestDebt,
        profitUSD: maxProfitUSD,
        riskLevel: healthFactor < 0.95 ? 'HIGH' : 'MEDIUM',
        timestamp: Date.now(),
        strategy: 'liquidation'
      };

    } catch (error) {
      console.log(`⚠️ Failed to analyze user ${userAddress}:`, error.message);
      return null;
    }
  }

  /**
   * Calculate potential liquidation profit
   */
  async calculateLiquidationProfit(collateralAsset, debtAsset, collateralAmount, debtAmount) {
    try {
      // Simplified profit calculation
      // In reality, would use price oracle and liquidation bonus
      
      // Assume 5% liquidation bonus (typical for Aave)
      const liquidationBonus = 0.05;
      
      // Max liquidation amount (typically 50% of debt)
      const maxLiquidationAmount = debtAmount / 2n;
      
      // Collateral to receive (with bonus)
      const collateralValue = maxLiquidationAmount * BigInt(Math.floor((1 + liquidationBonus) * 1000)) / 1000n;
      
      // Simplified USD calculation (would use real prices)
      const profitUSD = parseFloat(ethers.formatEther(collateralValue)) * liquidationBonus * 1000; // Assume $1000 token price
      
      return {
        profitUSD: Math.min(profitUSD, 100), // Cap at $100 for safety
        liquidationAmount: maxLiquidationAmount,
        collateralReceived: collateralValue,
        gasEstimateUSD: 5 // Estimate $5 gas cost
      };
      
    } catch (error) {
      return { profitUSD: 0 };
    }
  }

  /**
   * Get best liquidation opportunities
   */
  getBestLiquidationOpportunities(limit = 5) {
    return this.liquidationOpportunities
      .filter(opp => opp.profitUSD > 2)
      .slice(0, limit);
  }

  /**
   * Validate if liquidation opportunity is still valid
   */
  async validateLiquidationOpportunity(opportunity) {
    try {
      const accountData = await this.poolContract.getUserAccountData(opportunity.user);
      const currentHealthFactor = parseFloat(ethers.formatEther(accountData.healthFactor));
      
      // Still liquidatable and similar health factor
      return currentHealthFactor < 1.0 && Math.abs(currentHealthFactor - opportunity.healthFactor) < 0.1;
    } catch (error) {
      return false;
    }
  }

  /**
   * Get summary statistics
   */
  getStats() {
    const opportunities = this.liquidationOpportunities;
    
    return {
      totalOpportunities: opportunities.length,
      totalPotentialProfit: opportunities.reduce((sum, opp) => sum + opp.profitUSD, 0),
      averageProfit: opportunities.length > 0 ? 
        opportunities.reduce((sum, opp) => sum + opp.profitUSD, 0) / opportunities.length : 0,
      highRiskCount: opportunities.filter(opp => opp.riskLevel === 'HIGH').length,
      mediumRiskCount: opportunities.filter(opp => opp.riskLevel === 'MEDIUM').length
    };
  }
}

module.exports = LiquidationScanner;

// CLI usage
if (require.main === module) {
  require('dotenv').config();
  
  const scanner = new LiquidationScanner();
  
  async function test() {
    await scanner.scanLiquidationOpportunities();
    const opportunities = scanner.getBestLiquidationOpportunities();
    
    console.log('\n💎 Best Liquidation Opportunities:');
    opportunities.forEach((opp, index) => {
      console.log(`${index + 1}. User: ${opp.user.substring(0, 10)}...`);
      console.log(`   Health Factor: ${opp.healthFactor.toFixed(3)}`);
      console.log(`   Profit: $${opp.profitUSD.toFixed(2)} (${opp.riskLevel} risk)`);
      console.log(`   Collateral: ${opp.collateral.symbol}`);
      console.log(`   Debt: ${opp.debt.symbol}`);
      console.log('');
    });
    
    const stats = scanner.getStats();
    console.log('📊 Liquidation Stats:', stats);
  }
  
  test().catch(console.error);
}