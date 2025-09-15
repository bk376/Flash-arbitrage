// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

// Minimal interfaces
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
}

/**
 * @title MinimalArbitrage
 * @dev Ultra-minimal arbitrage contract for ~$5 deployment
 */
contract MinimalArbitrage is ReentrancyGuard, Ownable, IFlashLoanReceiver {
    
    // Aave V3 Pool
    IPool public constant POOL = IPool(0x794a61358D6845594F94dc1DB02A252b5b4814aD);
    
    // Core DEXes
    address public constant QUICKSWAP = 0xa5E0829CaCEd8fFDD4De3c43696c57F7D7A678ff;
    address public constant SUSHISWAP = 0x1b02dA8Cb0d097eB8D57A175b88c7D8b47997506;
    
    uint256 public totalTrades;
    uint256 public totalProfit;
    
    event ArbitrageExecuted(address token, uint256 profit);
    
    /**
     * Flash loan arbitrage
     */
    function flashArbitrage(
        address asset,
        uint256 amount,
        address tokenOut
    ) external onlyOwner nonReentrant {
        address[] memory assets = new address[](1);
        uint256[] memory amounts = new uint256[](1);
        uint256[] memory modes = new uint256[](1);
        
        assets[0] = asset;
        amounts[0] = amount;
        modes[0] = 0;
        
        bytes memory params = abi.encode(tokenOut);
        
        POOL.flashLoan(address(this), assets, amounts, modes, address(this), params, 0);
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
        require(msg.sender == address(POOL) && initiator == address(this), "Invalid");
        
        address tokenOut = abi.decode(params, (address));
        address tokenIn = assets[0];
        uint256 amount = amounts[0];
        
        // Execute arbitrage: tokenIn -> tokenOut -> tokenIn
        uint256 finalAmount = _executeArbitrage(tokenIn, tokenOut, amount);
        
        uint256 owed = amount + premiums[0];
        require(finalAmount > owed, "Not profitable");
        
        // Repay
        IERC20(tokenIn).transfer(address(POOL), owed);
        
        totalTrades++;
        totalProfit += (finalAmount - owed);
        
        emit ArbitrageExecuted(tokenIn, finalAmount - owed);
        
        return true;
    }
    
    /**
     * Simple arbitrage execution
     */
    function _executeArbitrage(
        address tokenA,
        address tokenB,
        uint256 amount
    ) internal returns (uint256) {
        // Step 1: A -> B on QuickSwap
        IERC20(tokenA).approve(QUICKSWAP, amount);
        
        address[] memory path1 = new address[](2);
        path1[0] = tokenA;
        path1[1] = tokenB;
        
        uint256[] memory amounts1 = IDEXRouter(QUICKSWAP).swapExactTokensForTokens(
            amount, 0, path1, address(this), block.timestamp + 300
        );
        
        uint256 amountB = amounts1[1];
        
        // Step 2: B -> A on SushiSwap
        IERC20(tokenB).approve(SUSHISWAP, amountB);
        
        address[] memory path2 = new address[](2);
        path2[0] = tokenB;
        path2[1] = tokenA;
        
        uint256[] memory amounts2 = IDEXRouter(SUSHISWAP).swapExactTokensForTokens(
            amountB, 0, path2, address(this), block.timestamp + 300
        );
        
        return amounts2[1];
    }
    
    /**
     * Simple arbitrage with own capital
     */
    function simpleArbitrage(
        address tokenA,
        address tokenB,
        uint256 amount
    ) external onlyOwner nonReentrant {
        require(IERC20(tokenA).balanceOf(address(this)) >= amount, "Insufficient");
        
        uint256 finalAmount = _executeArbitrage(tokenA, tokenB, amount);
        require(finalAmount > amount, "Not profitable");
        
        totalTrades++;
        totalProfit += (finalAmount - amount);
        
        emit ArbitrageExecuted(tokenA, finalAmount - amount);
    }
    
    /**
     * Emergency withdraw
     */
    function withdraw(address token, uint256 amount) external onlyOwner {
        if (token == address(0)) {
            payable(owner()).transfer(amount);
        } else {
            IERC20(token).transfer(owner(), amount);
        }
    }
    
    function getStats() external view returns (uint256, uint256) {
        return (totalTrades, totalProfit);
    }
    
    receive() external payable {}
}