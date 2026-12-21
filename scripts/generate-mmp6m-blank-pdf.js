const fs = require('fs');
const path = require('path');
const { buildMmp6mContractPdf, pdfFilename } = require('../api/lib/mmp6m-contract-pdf');

async function main() {
  const outDir = path.join(__dirname, '..', 'contracts');
  fs.mkdirSync(outDir, { recursive: true });
  const pdf = await buildMmp6mContractPdf({ copy: 'blank' });
  const outPath = path.join(outDir, pdfFilename('blank'));
  fs.writeFileSync(outPath, pdf);
  console.log(`wrote ${outPath} (${pdf.length} bytes)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
