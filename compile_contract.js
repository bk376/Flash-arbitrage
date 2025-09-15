const solc = require('solc');
const fs = require('fs');

// Contract source code
const contractSource = `
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract TestnetArbitrage {
    address public owner;
    uint256 public trades;
    uint256 public totalVolume;
    
    event ArbitrageExecuted(
        address indexed executor,
        address tokenA,
        address tokenB,
        uint256 amountIn,
        uint256 profit,
        uint256 timestamp
    );
    
    event LiquidationExecuted(
        address indexed executor,
        address protocol,
        address user,
        uint256 collateralAmount,
        uint256 bonus,
        uint256 timestamp
    );
    
    modifier onlyOwner() {
        require(msg.sender == owner, "Not owner");
        _;
    }
    
    constructor() {
        owner = msg.sender;
    }
    
    function executeArbitrage(
        address tokenA,
        address tokenB,
        uint256 amountIn,
        uint256 minAmountOut
    ) external onlyOwner {
        require(amountIn > 0, "Amount must be > 0");
        require(tokenA != tokenB, "Tokens must be different");
        
        uint256 mockProfit = amountIn / 200;
        trades++;
        totalVolume += amountIn;
        
        emit ArbitrageExecuted(
            msg.sender,
            tokenA,
            tokenB,
            amountIn,
            mockProfit,
            block.timestamp
        );
    }
    
    function executeLiquidation(
        address protocol,
        address user,
        uint256 collateralAmount
    ) external onlyOwner {
        require(collateralAmount > 0, "Amount must be > 0");
        require(user != address(0), "Invalid user");
        
        uint256 mockBonus = collateralAmount / 10;
        trades++;
        totalVolume += collateralAmount;
        
        emit LiquidationExecuted(
            msg.sender,
            protocol,
            user,
            collateralAmount,
            mockBonus,
            block.timestamp
        );
    }
    
    function getStats() external view returns (
        uint256 totalTrades,
        uint256 volume,
        address contractOwner
    ) {
        return (trades, totalVolume, owner);
    }
    
    function emergencyWithdraw() external onlyOwner {
        payable(owner).transfer(address(this).balance);
    }
    
    function transferOwnership(address newOwner) external onlyOwner {
        require(newOwner != address(0), "Invalid address");
        owner = newOwner;
    }
    
    receive() external payable {}
}
`;

// Compilation input
const input = {
    language: 'Solidity',
    sources: {
        'TestnetArbitrage.sol': {
            content: contractSource
        }
    },
    settings: {
        outputSelection: {
            '*': {
                '*': ['*']
            }
        }
    }
};

console.log('Compiling contract...');
const output = JSON.parse(solc.compile(JSON.stringify(input)));

if (output.errors) {
    output.errors.forEach(err => {
        console.log('Error:', err.message);
    });
}

const contract = output.contracts['TestnetArbitrage.sol']['TestnetArbitrage'];
const bytecode = contract.evm.bytecode.object;
const abi = contract.abi;

console.log('Compilation successful!');
console.log('Bytecode length:', bytecode.length);
console.log('ABI functions:', abi.length);

// Save to file
const compiledData = {
    bytecode: '0x' + bytecode,
    abi: abi
};

fs.writeFileSync('compiled-contract.json', JSON.stringify(compiledData, null, 2));
console.log('Saved to compiled-contract.json');