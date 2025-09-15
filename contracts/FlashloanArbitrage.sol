// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

// Aave V3 interfaces for Polygon
interface IPoolAddressesProvider {
    function getPool() external view returns (address);
}

interface IPool {
    function flashLoan(
        address receiverAddress,
        address[] calldata assets,
        uint256[] calldata amounts,
        uint256[] calldata modes,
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
 * @title FlashloanArbitrage
 * @dev Simple flashloan arbitrage contract for cross-DEX trading
 */
contract FlashloanArbitrage is IFlashLoanReceiver, ReentrancyGuard, Ownable {
    IPool public immutable LENDING_POOL;
    
    struct ArbitrageParams {
        address tokenA;
        address tokenB;
        address buyDEX;
        address sellDEX;
        uint256 flashloanAmount;
        uint256 minProfit;
    }
    
    uint256 public totalProfit;
    uint256 public totalTrades;
    uint256 public successfulTrades;
    
    event ArbitrageExecuted(
        address asset,
        uint256 amount,
        uint256 profit,
        bool success
    );
    
    event ProfitWithdrawn(address token, uint256 amount);
    
    constructor() {
        IPoolAddressesProvider provider = IPoolAddressesProvider(0xa97684ead0e402dC232d5A977953DF7ECBaB3CDb);
        LENDING_POOL = IPool(provider.getPool());
    }
    
    /**
     * @dev Execute flashloan arbitrage
     */
    function executeArbitrage(ArbitrageParams memory params) 
        external 
        onlyOwner 
        nonReentrant 
    {
        require(params.flashloanAmount > 0, "Invalid amount");
        require(params.minProfit > 0, "Invalid profit");
        
        address[] memory assets = new address[](1);
        assets[0] = params.tokenB;
        
        uint256[] memory amounts = new uint256[](1);
        amounts[0] = params.flashloanAmount;
        
        uint256[] memory modes = new uint256[](1);
        modes[0] = 0;
        
        bytes memory paramsData = abi.encode(params);
        
        totalTrades++;
        
        LENDING_POOL.flashLoan(
            address(this),
            assets,
            amounts,
            modes,
            address(this),
            paramsData,
            0
        );
    }
    
    /**
     * @dev Flashloan callback
     */
    function executeOperation(
        address[] calldata assets,
        uint256[] calldata amounts,
        uint256[] calldata premiums,
        address initiator,
        bytes calldata params
    ) external override returns (bool) {
        require(msg.sender == address(LENDING_POOL), "Invalid caller");
        require(initiator == address(this), "Invalid initiator");
        
        ArbitrageParams memory arbParams = abi.decode(params, (ArbitrageParams));
        
        uint256 amountOwed = amounts[0] + premiums[0];
        bool success = _performArbitrage(arbParams, amounts[0]);
        
        if (success) {
            successfulTrades++;
            uint256 balance = IERC20(assets[0]).balanceOf(address(this));
            if (balance > amountOwed) {
                totalProfit += (balance - amountOwed);
            }
        }
        
        // Approve repayment
        IERC20(assets[0]).approve(address(LENDING_POOL), amountOwed);
        
        emit ArbitrageExecuted(assets[0], amounts[0], 0, success);
        
        return true;
    }
    
    /**
     * @dev Perform the arbitrage trade
     */
    function _performArbitrage(ArbitrageParams memory params, uint256 amount) 
        internal 
        returns (bool) 
    {
        try this.doArbitrage(params, amount) {
            return true;
        } catch {
            return false;
        }
    }
    
    /**
     * @dev Execute arbitrage steps
     */
    function doArbitrage(ArbitrageParams memory params, uint256 amount) external {
        require(msg.sender == address(this), "Internal only");
        
        // Step 1: Buy tokenA with tokenB
        IERC20(params.tokenB).approve(params.buyDEX, amount);
        
        address[] memory buyPath = new address[](2);
        buyPath[0] = params.tokenB;
        buyPath[1] = params.tokenA;
        
        uint256[] memory buyAmounts = IDEXRouter(params.buyDEX).swapExactTokensForTokens(
            amount,
            0,
            buyPath,
            address(this),
            block.timestamp + 300
        );
        
        // Step 2: Sell tokenA for tokenB
        uint256 tokenAAmount = buyAmounts[1];
        IERC20(params.tokenA).approve(params.sellDEX, tokenAAmount);
        
        address[] memory sellPath = new address[](2);
        sellPath[0] = params.tokenA;
        sellPath[1] = params.tokenB;
        
        IDEXRouter(params.sellDEX).swapExactTokensForTokens(
            tokenAAmount,
            amount, // Must get at least what we borrowed
            sellPath,
            address(this),
            block.timestamp + 300
        );
    }
    
    /**
     * @dev Estimate profit for arbitrage
     */
    function estimateProfit(ArbitrageParams memory params) 
        external 
        view 
        returns (uint256) 
    {
        try this.calculateProfit(params) returns (uint256 profit) {
            return profit;
        } catch {
            return 0;
        }
    }
    
    /**
     * @dev Calculate expected profit
     */
    function calculateProfit(ArbitrageParams memory params) 
        external 
        view 
        returns (uint256) 
    {
        require(msg.sender == address(this), "Internal only");
        
        // Get buy price
        address[] memory buyPath = new address[](2);
        buyPath[0] = params.tokenB;
        buyPath[1] = params.tokenA;
        
        uint256[] memory buyAmounts = IDEXRouter(params.buyDEX).getAmountsOut(
            params.flashloanAmount, 
            buyPath
        );
        
        // Get sell price
        address[] memory sellPath = new address[](2);
        sellPath[0] = params.tokenA;
        sellPath[1] = params.tokenB;
        
        uint256[] memory sellAmounts = IDEXRouter(params.sellDEX).getAmountsOut(
            buyAmounts[1], 
            sellPath
        );
        
        uint256 received = sellAmounts[1];
        uint256 flashloanFee = (params.flashloanAmount * 9) / 10000; // 0.09%
        uint256 totalCost = params.flashloanAmount + flashloanFee;
        
        return received > totalCost ? received - totalCost : 0;
    }
    
    /**
     * @dev Withdraw profits
     */
    function withdrawProfit(address token) external onlyOwner {
        uint256 balance = IERC20(token).balanceOf(address(this));
        require(balance > 0, "No balance");
        
        IERC20(token).transfer(owner(), balance);
        emit ProfitWithdrawn(token, balance);
    }
    
    /**
     * @dev Emergency withdraw
     */
    function emergencyWithdraw(address token) external onlyOwner {
        uint256 balance = IERC20(token).balanceOf(address(this));
        if (balance > 0) {
            IERC20(token).transfer(owner(), balance);
        }
    }
    
    /**
     * @dev Get contract stats
     */
    function getStats() external view returns (
        uint256 _totalProfit,
        uint256 _totalTrades, 
        uint256 _successfulTrades,
        uint256 _successRate
    ) {
        _totalProfit = totalProfit;
        _totalTrades = totalTrades;
        _successfulTrades = successfulTrades;
        _successRate = totalTrades > 0 ? (successfulTrades * 100) / totalTrades : 0;
    }
}