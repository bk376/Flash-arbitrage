// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";

// Aave V3 interfaces
interface IPool {
    function liquidationCall(
        address collateralAsset,
        address debtAsset,
        address user,
        uint256 debtToCover,
        bool receiveAToken
    ) external;
    
    function flashLoan(
        address receiverAddress,
        address[] calldata assets,
        uint256[] calldata amounts,
        uint256[] calldata interestRateModes,
        address onBehalfOf,
        bytes calldata params,
        uint16 referralCode
    ) external;
    
    function getUserAccountData(address user)
        external
        view
        returns (
            uint256 totalCollateralBase,
            uint256 totalDebtBase,
            uint256 availableBorrowsBase,
            uint256 currentLiquidationThreshold,
            uint256 ltv,
            uint256 healthFactor
        );
}

interface IPoolAddressesProvider {
    function getPool() external view returns (address);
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

/**
 * @title LiquidationBot
 * @dev Automated liquidation bot for Aave V3 with flashloan support
 */
contract LiquidationBot is ReentrancyGuard, Ownable, IFlashLoanReceiver {
    using SafeERC20 for IERC20;

    // Aave V3 contracts (Polygon)
    IPoolAddressesProvider public constant ADDRESSES_PROVIDER = 
        IPoolAddressesProvider(0xa97684ead0e402dC232d5A977953DF7ECBaB3CDb);
    
    IPool public immutable POOL;

    // Events
    event LiquidationExecuted(
        address indexed user,
        address indexed collateralAsset,
        address indexed debtAsset,
        uint256 debtToCover,
        uint256 liquidatedCollateralAmount,
        uint256 profit
    );
    
    event FlashLoanLiquidation(
        address indexed user,
        uint256 flashloanAmount,
        uint256 profit
    );

    // Statistics
    struct Stats {
        uint256 totalLiquidations;
        uint256 totalProfit;
        uint256 successfulLiquidations;
        uint256 failedLiquidations;
    }
    
    Stats public stats;

    // Emergency controls
    bool public emergencyStop = false;
    
    constructor(address poolAddressesProvider) {
        POOL = IPool(IPoolAddressesProvider(poolAddressesProvider).getPool());
    }

    modifier notInEmergency() {
        require(!emergencyStop, "Contract is in emergency stop");
        _;
    }

    /**
     * @dev Execute liquidation without flashloan (using existing funds)
     * @param collateralAsset The address of the underlying asset used as collateral
     * @param debtAsset The address of the underlying borrowed asset to be repaid
     * @param user The address of the borrower getting liquidated
     * @param debtToCover The debt amount of borrowed asset the liquidator wants to cover
     */
    function executeLiquidation(
        address collateralAsset,
        address debtAsset,
        address user,
        uint256 debtToCover
    ) external onlyOwner nonReentrant notInEmergency {
        
        // Validate user is liquidatable
        require(_isLiquidatable(user), "User is not liquidatable");
        
        // Check we have enough debt asset
        require(
            IERC20(debtAsset).balanceOf(address(this)) >= debtToCover,
            "Insufficient debt asset balance"
        );
        
        uint256 initialCollateralBalance = IERC20(collateralAsset).balanceOf(address(this));
        
        // Approve debt asset for Aave
        IERC20(debtAsset).safeApprove(address(POOL), debtToCover);
        
        try POOL.liquidationCall(
            collateralAsset,
            debtAsset,
            user,
            debtToCover,
            false // Receive underlying asset, not aToken
        ) {
            uint256 finalCollateralBalance = IERC20(collateralAsset).balanceOf(address(this));
            uint256 collateralReceived = finalCollateralBalance - initialCollateralBalance;
            
            // Calculate profit (simplified - would use price oracle in production)
            uint256 profit = collateralReceived; // Simplified profit calculation
            
            // Update statistics
            stats.totalLiquidations++;
            stats.successfulLiquidations++;
            stats.totalProfit += profit;
            
            emit LiquidationExecuted(
                user,
                collateralAsset,
                debtAsset,
                debtToCover,
                collateralReceived,
                profit
            );
            
        } catch Error(string memory reason) {
            stats.failedLiquidations++;
            revert(string(abi.encodePacked("Liquidation failed: ", reason)));
        }
    }

    /**
     * @dev Execute liquidation using flashloan
     * @param collateralAsset The collateral asset to liquidate
     * @param debtAsset The debt asset to repay
     * @param user The user to liquidate
     * @param debtToCover The amount of debt to cover
     */
    function executeLiquidationWithFlashloan(
        address collateralAsset,
        address debtAsset,
        address user,
        uint256 debtToCover
    ) external onlyOwner nonReentrant notInEmergency {
        
        require(_isLiquidatable(user), "User is not liquidatable");
        
        // Prepare flashloan parameters
        address[] memory assets = new address[](1);
        assets[0] = debtAsset;
        
        uint256[] memory amounts = new uint256[](1);
        amounts[0] = debtToCover;
        
        uint256[] memory modes = new uint256[](1);
        modes[0] = 0; // No debt mode, pay back in same transaction
        
        bytes memory params = abi.encode(collateralAsset, debtAsset, user, debtToCover);
        
        // Execute flashloan
        POOL.flashLoan(
            address(this),
            assets,
            amounts,
            modes,
            address(this),
            params,
            0
        );
    }

    /**
     * @dev Called by Aave during flashloan execution
     */
    function executeOperation(
        address[] calldata assets,
        uint256[] calldata amounts,
        uint256[] calldata premiums,
        address initiator,
        bytes calldata params
    ) external override returns (bool) {
        require(msg.sender == address(POOL), "Caller must be POOL");
        require(initiator == address(this), "Initiator must be this contract");
        
        // Decode parameters
        (address collateralAsset, address debtAsset, address user, uint256 debtToCover) = 
            abi.decode(params, (address, address, address, uint256));
        
        uint256 flashloanAmount = amounts[0];
        uint256 premium = premiums[0];
        uint256 totalOwed = flashloanAmount + premium;
        
        uint256 initialCollateralBalance = IERC20(collateralAsset).balanceOf(address(this));
        
        // Approve debt asset for liquidation
        IERC20(debtAsset).safeApprove(address(POOL), debtToCover);
        
        // Execute liquidation
        POOL.liquidationCall(
            collateralAsset,
            debtAsset,
            user,
            debtToCover,
            false
        );
        
        uint256 finalCollateralBalance = IERC20(collateralAsset).balanceOf(address(this));
        uint256 collateralReceived = finalCollateralBalance - initialCollateralBalance;
        
        // TODO: Swap collateral to debt asset to repay flashloan
        // For now, assume we have sufficient debt asset
        require(
            IERC20(debtAsset).balanceOf(address(this)) >= totalOwed,
            "Insufficient funds to repay flashloan"
        );
        
        // Approve repayment
        IERC20(debtAsset).safeApprove(address(POOL), totalOwed);
        
        // Calculate and emit profit
        uint256 profit = collateralReceived; // Simplified
        
        stats.totalLiquidations++;
        stats.successfulLiquidations++;
        stats.totalProfit += profit;
        
        emit FlashLoanLiquidation(user, flashloanAmount, profit);
        
        return true;
    }

    /**
     * @dev Check if a user is liquidatable
     */
    function _isLiquidatable(address user) internal view returns (bool) {
        (, , , , , uint256 healthFactor) = POOL.getUserAccountData(user);
        return healthFactor < 1e18; // Health factor < 1.0
    }

    /**
     * @dev Get user's health factor
     */
    function getUserHealthFactor(address user) external view returns (uint256) {
        (, , , , , uint256 healthFactor) = POOL.getUserAccountData(user);
        return healthFactor;
    }

    /**
     * @dev Check if user is liquidatable (external)
     */
    function isLiquidatable(address user) external view returns (bool) {
        return _isLiquidatable(user);
    }

    /**
     * @dev Calculate maximum liquidation amount
     */
    function getMaxLiquidationAmount(address user, address debtAsset) 
        external view returns (uint256) {
        // This would calculate the maximum amount that can be liquidated
        // Typically 50% of the user's debt
        // Simplified implementation
        return 1000e6; // Return 1000 USDC as example
    }

    /**
     * @dev Emergency stop function
     */
    function setEmergencyStop(bool _stop) external onlyOwner {
        emergencyStop = _stop;
    }

    /**
     * @dev Withdraw tokens from contract
     */
    function withdrawToken(address token, uint256 amount) external onlyOwner {
        IERC20(token).safeTransfer(owner(), amount);
    }

    /**
     * @dev Withdraw ETH from contract
     */
    function withdrawETH(uint256 amount) external onlyOwner {
        payable(owner()).transfer(amount);
    }

    /**
     * @dev Get contract statistics
     */
    function getStats() external view returns (Stats memory) {
        return stats;
    }

    /**
     * @dev Reset statistics (for testing)
     */
    function resetStats() external onlyOwner {
        delete stats;
    }

    // Allow contract to receive ETH
    receive() external payable {}
}