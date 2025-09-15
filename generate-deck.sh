# Generate investor deck after 24 hours of data collection
node -e "
const InvestorDeckGenerator = require('./src/reports/investorDeckGenerator');
const generator = new InvestorDeckGenerator();
generator.generateDeck().then(result => {
  console.log('✅ Investor deck generated\!');
  console.log('📄 Location:', result.deckPath);
}).catch(console.error);
"
