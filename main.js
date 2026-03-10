const fs = require('fs');
const { Command } = require('commander');

const program = new Command();

program
  .requiredOption('-i, --input <path>', 'input json file path')
  .option('-o, --output <path>', 'output file path')
  .option('-d, --display', 'display result in console')
  .option('-m, --mfo', 'display MFO before bank name')
  .option('-n, --normal', 'display only normal banks');

program.parse(process.argv);
const options = program.opts();

if (!options.input) {
  console.error('Please, specify input file');
  process.exit(1);
}

if (!fs.existsSync(options.input)) {
  console.error('Cannot find input file');
  process.exit(1);
}

let data;

try {
  const fileContent = fs.readFileSync(options.input, 'utf-8');
  data = JSON.parse(fileContent);
} catch (error) {
  console.error('Error reading or parsing JSON file');
  process.exit(1);
}

if (!Array.isArray(data)) {
  console.error('JSON data must be an array');
  process.exit(1);
}

let filteredData = data;

if (options.normal) {
  filteredData = filteredData.filter(item => Number(item.COD_STATE) === 1);
}

const resultLines = filteredData.map(item => {
  const bankName = item.SHORTNAME || item.FULLNAME || 'Unknown bank';

  if (options.mfo) {
    return `${item.MFO} ${bankName}`;
  }

  return bankName;
});

const result = resultLines.join('\n');

if (options.output) {
  fs.writeFileSync(options.output, result, 'utf-8');
}

if (options.display) {
  console.log(result);
}