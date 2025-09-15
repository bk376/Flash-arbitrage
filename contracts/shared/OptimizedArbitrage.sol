// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";

// Minimal interfaces for gas optimization
interface IPool {
    function flashLoan(
        address receiverAddress,
        address[] calldata assets,
        uint256[] calldata amounts,
        uint256[] calldata interestRateModes,
        address onBehalfOf,
        bytes calldata params,
        uint16 referralCode
    ) external;
}

interface IFlashLoanReceiver {
    function executeOperation(
        address[] calldata assets,
        uint256[] calldata amounts,
        uint256[] calldata premiums,
        address initiator,
        bytes calldata params
    ) external returns (bool);
}

interface IDEXRouter {
    function swapExactTokensForTokens(
        uint amountIn,
        uint amountOutMin,
        address[] calldata path,
        address to,
        uint deadline
    ) external returns (uint[] memory amounts);
    
    function getAmountsOut(uint amountIn, address[] calldata path)
        external view returns (uint[] memory amounts);
}

/**
 * @title OptimizedArbitrage
 * @dev Gas-optimized arbitrage contract with core Phase 2 features
 * Designed for ~$20 deployment budget
 */
contract OptimizedArbitrage is ReentrancyGuard, Ownable, IFlashLoanReceiver {
    using SafeERC20 for IERC20;

    // Aave V3 Pool (Polygon)
    IPool public constant POOL = IPool(0x794a61358D6845594F94dc1DB02A252b5b4814aD);
    
    // Core DEX routers (5 major ones to save gas)
    address public constant QUICKSWAP = 0xa5E0829CaCEd8fFDD4De3c43696c57F7D7A678ff;
    address public constant SUSHISWAP = 0x1b02dA8Cb0d097eB8D57A175b88c7D8b47997506;
    address public constant UNISWAPV3 = 0xE592427A0AEce92De3Edee1F18E0157C05861564;
    address public constant APESWAP = 0xC0788A3aD43d79aa53B09c2EaCc313A787d1d607;
    address public constant DFYN = 0xA102072A4C07F06EC3B4900FDC4C7B80b6c57429;
    
    // Compact stats for gas efficiency
    struct Stats {
        uint128 totalTrades;
        uint128 successfulTrades;
        uint256 totalProfit;
    }
    
    Stats public stats;
    
    // Slippage protection (basis points)
    uint256 public maxSlippage = 100; // 1%
    uint256 public emergencyStop = 500; // 5%
    
    // MEV protection
    uint256 public maxGasPrice = 150 gwei;
    mapping(address => uint256) public lastExecutionBlock;
    
    // Events
    event ArbitrageExecuted(
        address indexed tokenIn,
        address indexed tokenOut,
        uint256 amountIn,
        uint256 profit
    );
    
    event SlippageProtectionTriggered(uint256 expectedSlippage, uint256 actualSlippage);
    
    /**
     * Flash loan arbitrage - core functionality
     */
    function executeFlashArbitrage(
        address asset,
        uint256 amount,
        address tokenOut,
        address dex1,
        address dex2,
        uint256 minProfit
    ) external onlyOwner nonReentrant {
        // MEV protection
        require(tx.gasprice <= maxGasPrice, "Gas too high");
        require(block.number > lastExecutionBlock[msg.sender], "Cooldown active");
        
        address[] memory assets = new address[](1);
        uint256[] memory amounts = new uint256[](1);
        uint256[] memory modes = new uint256[](1);
        
        assets[0] = asset;
        amounts[0] = amount;
        modes[0] = 0;
        
        bytes memory params = abi.encode(tokenOut, dex1, dex2, minProfit);
        
        POOL.flashLoan(address(this), assets, amounts, modes, address(this), params, 0);
        
        lastExecutionBlock[msg.sender] = block.number;
    }
    
    /**
     * Flash loan callback
     */
    function executeOperation(
        address[] calldata assets,
        uint256[] calldata amounts,
        uint256[] calldata premiums,
        address initiator,
        bytes calldata params
    ) external override returns (bool) {
        require(msg.sender == address(POOL), "Invalid caller");
        require(initiator == address(this), "Invalid initiator");
        
        (address tokenOut, address dex1, address dex2, uint256 minProfit) = 
            abi.decode(params, (address, address, address, uint256));
        
        address tokenIn = assets[0];
        uint256 amount = amounts[0];
        uint256 premium = premiums[0];
        
        // Execute arbitrage
        uint256 finalAmount = _executeSimpleArbitrage(tokenIn, tokenOut, amount, dex1, dex2);
        
        uint256 totalOwed = amount + premium;
        require(finalAmount >= totalOwed + minProfit, "Not profitable");
        
        // Repay flash loan
        IERC20(tokenIn).safeApprove(address(POOL), totalOwed);
        
        // Update stats
        stats.totalTrades++;
        stats.successfulTrades++;
        stats.totalProfit += (finalAmount - totalOwed);
        
        emit ArbitrageExecuted(tokenIn, tokenOut, amount, finalAmount - totalOwed);
        
        return true;
    }
    
    /**
     * Simple arbitrage A->B->A
     */
    function _executeSimpleArbitrage(
        address tokenA,
        address tokenB,
        uint256 amount,
        address dex1,
        address dex2
    ) internal returns (uint256) {
        // Step 1: A -> B on dex1
        uint256 amountB = _swap(tokenA, tokenB, amount, dex1);
        
        // Slippage check
        uint256 expectedB = _getAmountOut(tokenA, tokenB, amount, dex1);
        if (expectedB > 0) {
            uint256 slippage = ((expectedB - amountB) * 10000) / expectedB;
            if (slippage > maxSlippage) {
                emit SlippageProtectionTriggered(maxSlippage, slippage);
                require(slippage <= emergencyStop, "Emergency stop");
            }
        }
        
        // Step 2: B -> A on dex2
        return _swap(tokenB, tokenA, amountB, dex2);
    }
    
    /**
     * Execute swap on DEX
     */
    function _swap(
        address tokenIn,
        address tokenOut,
        uint256 amountIn,
        address router
    ) internal returns (uint256) {
        IERC20(tokenIn).safeApprove(router, amountIn);
        
        address[] memory path = new address[](2);
        path[0] = tokenIn;
        path[1] = tokenOut;
        
        uint256[] memory amounts = IDEXRouter(router).swapExactTokensForTokens(
            amountIn,
            0,
            path,
            address(this),
            block.timestamp + 300
        );
        
        return amounts[1];
    }
    
    /**
     * Get expected amount out
     */
    function _getAmountOut(
        address tokenIn,
        address tokenOut,
        uint256 amountIn,
        address router
    ) internal view returns (uint256) {
        address[] memory path = new address[](2);
        path[0] = tokenIn;
        path[1] = tokenOut;
        
        try IDEXRouter(router).getAmountsOut(amountIn, path) returns (uint256[] memory amounts) {
            return amounts[1];
        } catch {
            return 0;
        }
    }
    
    /**
     * Triangular arbitrage A->B->C->A
     */
    function executeTriangularArbitrage(
        address[3] calldata tokens,
        uint256 amount,
        address[3] calldata routers,
        uint256 minProfit
    ) external onlyOwner nonReentrant {
        require(tx.gasprice <= maxGasPrice, "Gas too high");
        require(IERC20(tokens[0]).balanceOf(address(this)) >= amount, "Insufficient balance");
        
        uint256 startBalance = IERC20(tokens[0]).balanceOf(address(this));
        
        // A -> B -> C -> A
        uint256 amountB = _swap(tokens[0], tokens[1], amount, routers[0]);
        uint256 amountC = _swap(tokens[1], tokens[2], amountB, routers[1]);
        uint256 finalA = _swap(tokens[2], tokens[0], amountC, routers[2]);
        
        uint256 profit = finalA > amount ? finalA - amount : 0;
        require(profit >= minProfit, "Not profitable");
        
        stats.totalTrades++;
        stats.successfulTrades++;
        stats.totalProfit += profit;
        
        emit ArbitrageExecuted(tokens[0], tokens[2], amount, profit);
    }
    
    /**
     * Cross-DEX arbitrage with own capital
     */
    function executeCrossDEXArbitrage(
        address tokenA,
        address tokenB,
        uint256 amount,
        address buyDEX,
        address sellDEX,
        uint256 minProfit
    ) external onlyOwner nonReentrant {
        require(IERC20(tokenA).balanceOf(address(this)) >= amount, "Insufficient balance");
        
        uint256 finalAmount = _executeSimpleArbitrage(tokenA, tokenB, amount, buyDEX, sellDEX);
        uint256 profit = finalAmount > amount ? finalAmount - amount : 0;
        
        require(profit >= minProfit, "Not profitable");
        
        stats.totalTrades++;
        stats.successfulTrades++;
        stats.totalProfit += profit;
        
        emit ArbitrageExecuted(tokenA, tokenB, amount, profit);
    }
    
    /**
     * Check arbitrage opportunity
     */
    function checkArbitrageOpportunity(
        address tokenA,
        address tokenB,
        uint256 amount,
        address dex1,
        address dex2
    ) external view returns (uint256 profit, bool profitable) {
        uint256 amountB = _getAmountOut(tokenA, tokenB, amount, dex1);
        if (amountB == 0) return (0, false);
        
        uint256 finalA = _getAmountOut(tokenB, tokenA, amountB, dex2);
        if (finalA == 0) return (0, false);
        
        if (finalA > amount) {
            profit = finalA - amount;
            profitable = true;
        }
    }
    
    /**
     * Get DEX router by name (gas efficient)
     */
    function getDEXRouter(uint8 dexId) external pure returns (address) {
        if (dexId == 0) return QUICKSWAP;
        if (dexId == 1) return SUSHISWAP;
        if (dexId == 2) return UNISWAPV3;
        if (dexId == 3) return APESWAP;
        if (dexId == 4) return DFYN;
        return address(0);
    }
    
    /**
     * Admin functions
     */
    function setSlippageConfig(uint256 _maxSlippage, uint256 _emergencyStop) external onlyOwner {
        maxSlippage = _maxSlippage;
        emergencyStop = _emergencyStop;
    }
    
    function setMEVConfig(uint256 _maxGasPrice) external onlyOwner {
        maxGasPrice = _maxGasPrice;
    }
    
    function emergencyWithdraw(address token, uint256 amount) external onlyOwner {
        if (token == address(0)) {
            payable(owner()).transfer(amount);
        } else {
            IERC20(token).safeTransfer(owner(), amount);
        }
    }
    
    function getStats() external view returns (Stats memory) {
        return stats;
    }
    
    // Accept ETH
    receive() external payable {}
}