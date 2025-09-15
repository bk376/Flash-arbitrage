# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a realistic flashloan arbitrage system targeting $500-2000/month profits through cross-DEX arbitrage on Polygon. Built with practical expectations, focusing on smaller token pairs and realistic profit margins.

## Project Status

**Current State**: Fully implemented and ready for deployment
- Complete smart contract implementation (`FlashloanArbitrage.sol`)
- Opportunity scanner for cross-DEX price differences
- Automated monitoring and execution bot
- Deployment scripts for Polygon network

## Key Documentation Files

- `docs/TECHNICAL_ARCHITECTURE.md` - Complete system architecture and AI components
- `docs/MASTER_PLAN.md` - Business plan from $200 to $100k+ profits
- `docs/DEPLOYMENT_CHECKLIST.md` - Step-by-step deployment guide

## Architecture Overview

The implemented system has three main components:
1. **Smart Contract** (`contracts/FlashloanArbitrage.sol`) - Aave flashloan execution with cross-DEX arbitrage
2. **Opportunity Scanner** (`src/scanner.js`) - Real-time price comparison across QuickSwap, SushiSwap
3. **Monitoring Bot** (`src/monitor.js`) - Automated opportunity detection and execution

## Core Strategy

- Uses Aave flashloans to eliminate capital requirements
- Scans QuickSwap, SushiSwap for price differences on smaller tokens
- Targets $10-50 profit per trade with 50-70% success rate
- Gas-optimized execution with realistic profit expectations

## Network Strategy

**Primary Networks:**
- **Polygon** - Ultra-low fees ($0.01-0.10/tx), recommended for starting
- **Arbitrum** - Low fees, good liquidity
- **Ethereum** - Highest liquidity, highest fees

**Deployment Requirements:**
- Polygon: $5 MATIC minimum
- Arbitrum: $10 ETH minimum  
- Ethereum: $50 ETH minimum

## Smart Contract Architecture

**FlashloanArbitrage.sol** - Production-ready contract:
- Aave V3 flashloan integration on Polygon
- Multi-DEX support (QuickSwap, SushiSwap routers)
- Owner-only execution with ReentrancyGuard
- Built-in profit estimation and validation
- Emergency withdrawal functions

## Key Components

**OpportunityScanner** (`src/scanner.js`):
- Real-time price comparison across DEXes
- Gas cost estimation and profit calculation
- Support for WETH, WMATIC, DAI, WBTC token pairs
- Configurable profit thresholds and flashloan amounts

**ArbitrageMonitor** (`src/monitor.js`):
- Automated scanning every 30 seconds
- Smart execution with gas price limits
- Performance tracking and statistics
- Error handling and recovery

## Development Commands

```bash
npm install                    # Install dependencies
npm run compile               # Compile smart contracts
npm run deploy:polygon        # Deploy to Polygon
npm start scan               # Scan for opportunities
npm start monitor            # Start automated bot
npm start balance            # Check wallet balances
npm run test                 # Run contract tests
```

## Security Considerations

- Private key management and secure storage required
- Owner-only contract execution
- Emergency stop mechanisms planned
- Separate trading wallet recommended (never use main wallet)
- Position sizing limits (max 10% risk per trade)

## Business Model

- Phase 1: Personal trading with small amounts
- Phase 2: Scale with flashloans ($50k-100k trades)
- Phase 3: SaaS platform for other traders
- Phase 4: Institutional partnerships

## Configuration

**Environment Setup**:
```bash
cp .env.example .env
# Configure PRIVATE_KEY, POLYGON_RPC, MIN_PROFIT_USD
```

**Key Settings** (`src/config.js`):
- `MIN_PROFIT_USD`: Minimum profit threshold (start with $10)
- `FLASHLOAN_AMOUNTS`: Trade sizes to attempt [100, 500, 1000, 2000, 5000]
- `SCAN_INTERVAL_MS`: How often to scan (30000 = 30 seconds)
- `MAX_GAS_PRICE_GWEI`: Maximum gas price to pay (100 gwei)

## Realistic Expectations

- **Monthly target**: $500-2000 (not the $100k+ in old docs)
- **Success rate**: 50-70% of executed trades profitable
- **Trade frequency**: 2-5 trades per day when opportunities exist
- **Capital requirement**: $25 sufficient for deployment and testing

## Dependency Management Protocol

**ALWAYS use latest stable versions of libraries (July 2025):**
- Next.js: 15.x (not 14.x)
- React: 19.x (not 18.x)  
- TypeScript: 5.7.x (not 5.0.x)
- Tailwind CSS: 4.x (not 3.x)
- Framer Motion: 12.x (not 10.x)
- Node.js: >=20.0.0 (not 18.x)

**When creating new projects:**
1. Research latest versions on npm/GitHub first
2. Use exact versions (no ^ or ~) for reproducible builds
3. Check compatibility between major version updates
4. For existing projects, provide upgrade paths to latest versions

**Package Management Commands:**
```bash
npm outdated                  # Check for outdated packages
npm install package@latest   # Install latest version
npm update                   # Update to latest compatible versions
```

## Important Notes

- This is a **fully implemented** flashloan arbitrage system
- Built with realistic profit expectations and risk management
- Focuses on Polygon network for low fees and testing
- Ready for deployment with proper configuration
- **UI uses outdated dependencies** - upgrade to latest versions first