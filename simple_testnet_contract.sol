// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * Ultra-simple testnet contract for multi-chain deployment
 * Minimal gas usage, maximum compatibility
 */
contract SimpleTestnetArbitrage {
    address public owner;
    uint256 public trades;
    
    event TradeExecuted(address indexed user, uint256 amount, uint256 timestamp);
    
    modifier onlyOwner() {
        require(msg.sender == owner, "Not owner");
        _;
    }
    
    constructor() {
        owner = msg.sender;
    }
    
    function executeTrade(uint256 amount) external onlyOwner {
        require(amount > 0, "Amount must be > 0");
        trades++;
        emit TradeExecuted(msg.sender, amount, block.timestamp);
    }
    
    function getStats() external view returns (uint256, address) {
        return (trades, owner);
    }
    
    receive() external payable {}
}