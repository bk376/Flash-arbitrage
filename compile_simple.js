const solc = require('solc');
const fs = require('fs');

// Read the simple contract
const contractSource = fs.readFileSync('simple_testnet_contract.sol', 'utf8');

// Compilation input
const input = {
    language: 'Solidity',
    sources: {
        'SimpleTestnetArbitrage.sol': {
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

console.log('Compiling simple testnet contract...');
const output = JSON.parse(solc.compile(JSON.stringify(input)));

if (output.errors) {
    output.errors.forEach(err => {
        console.log('Error:', err.message);
    });
}

const contract = output.contracts['SimpleTestnetArbitrage.sol']['SimpleTestnetArbitrage'];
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

fs.writeFileSync('simple-compiled.json', JSON.stringify(compiledData, null, 2));
console.log('Saved to simple-compiled.json');