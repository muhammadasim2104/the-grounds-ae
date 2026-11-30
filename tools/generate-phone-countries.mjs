import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
const require = createRequire('/Users/muhammadasim/Sites/the-upsides/package.json');
const metadata = require('libphonenumber-js/metadata.min.json');
const countries = Object.entries(metadata.countries).map(([iso, values]) => ({iso, code: '+' + values[0]}));
writeFileSync('js/phone-countries.json', JSON.stringify(countries));
