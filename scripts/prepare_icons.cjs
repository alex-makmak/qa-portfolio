// Inline the used Lucide symbols so the portfolio also works over file://.
const fs = require('node:fs');
const path = require('node:path');
const library = require('../assets/lucide.min.js');
const file = path.join(__dirname, '../index.html');
const html = fs.readFileSync(file, 'utf8');
const app = fs.readFileSync(path.join(__dirname, '../assets/app.js'), 'utf8');
const names = new Set([
  ...Array.from(html.matchAll(/<use href="#glyph-([\w-]+)"/g), m => m[1]),
  ...Array.from(app.matchAll(/\bicon\('([\w-]+)'\)/g), m => m[1])
]);
const symbols = Array.from(names).sort().map(name => {
  const key = name.split('-').map(part => part[0].toUpperCase()+part.slice(1)).join('');
  const paths = library[key].map(([tag, attrs]) =>
    '<'+tag+' '+Object.entries(attrs).map(([k,v])=>k+'="'+v+'"').join(' ')+'/>'
  ).join('');
  return '<symbol id="glyph-'+name+'" viewBox="0 0 24 24">'+paths+'</symbol>';
});
const block = /(<svg id="icon-defs"[^>]*>)[\s\S]*?<\/svg>/;
if (!block.test(html) || !names.size) throw Error('Missing icon definitions or references');
const nl = html.includes('\r\n') ? '\r\n' : '\n';
fs.writeFileSync(file, html.replace(block, (_, start) => [start,...symbols,'</svg>'].join(nl)));
console.log(symbols.length+' inline Lucide symbols');
