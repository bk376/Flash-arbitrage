const solc = require('solc');
const fs = require('fs');

const contractSource = fs.readFileSync('ultra_simple.sol', 'utf8');

const input = {
    language: 'Solidity',
    sources: {
        'UltraSimple.sol': {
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

console.log('Compiling ultra-simple contract...');
const output = JSON.parse(solc.compile(JSON.stringify(input)));

if (output.errors) {
    output.errors.forEach(err => {
        console.log('Error:', err.message);
    });
}

const contract = output.contracts['UltraSimple.sol']['UltraSimple'];
const bytecode = contract.evm.bytecode.object;
const abi = contract.abi;

console.log('Compilation successful!');
console.log('Bytecode length:', bytecode.length);
console.log('ABI functions:', abi.length);

const compiledData = {
    bytecode: '0x' + bytecode,
    abi: abi
};

fs.writeFileSync('ultra-compiled.json', JSON.stringify(compiledData, null, 2));
console.log('Saved to ultra-compiled.json');