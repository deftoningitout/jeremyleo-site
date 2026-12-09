// Run before zipping the site for Netlify:  node check-before-upload.js [folder]
// Stops the upload if a phone number or WhatsApp link has crept back in, or if CSS animates a
// layout property instead of transform (DESIGN.md > Motion).
// Why: the owner removed his personal number on 30 Nov 2026 (see AGENTS.md).
// Default folder is site/: everything written by hand (src, public). Generated and
// third-party code (node_modules, dist, .astro) is skipped: minified libraries are full of
// digit runs that look like phone numbers.
const fs = require('fs');
const path = require('path');

const root = path.resolve(process.argv[2] || path.join(__dirname, 'site'));
const checks = [
  [/wa\.me|api\.whatsapp\.com/i, 'WhatsApp link'],
  [/tel:/i, 'phone link (tel:)'],
  [/\b(?:65[\s-]?)?[689]\d{3}[\s-]?\d{4}\b/, 'Singapore phone number'],
  // A transition on a layout property. Open/close height is allowed: mark that line /* open-close */.
  [/^(?!.*open-close).*?(?<![\w-])transition(?:-property)?\s*:[^;}]*(?<![\w-])(?:(?:max-|min-)?(?:width|height)|left|top|right|bottom|margin(?:-[a-z]+)?)(?![\w-])/i,
    'animates a layout property, use transform (DESIGN.md > Motion)'],
];
const textFile = /\.(html?|astro|css|m?js|jsx|tsx?|txt|xml|json|svg|md)$/i;
// Template tells in demo sites (DESIGN.md > Demo sites). These stop the upload too.
const demoWarnings = [[/★/, 'star rating row'], [/ · /, 'dot-separated tagline'], [/Sound familiar/i, 'stock problem-grid heading']];
let found = 0;

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) { if (!['cv', 'node_modules', 'dist', '.astro'].includes(entry.name)) walk(full); continue; }
    if (!textFile.test(entry.name)) continue;
    fs.readFileSync(full, 'utf8').split(/\r?\n/).forEach((line, i) => {
      for (const [pattern, label] of checks) {
        if (pattern.test(line)) {
          found++;
          console.log(`${path.relative(root, full)}:${i + 1}  ${label}: ${line.trim().slice(0, 100)}`);
        }
      }
      if (full.split(path.sep).includes('demos') || path.basename(root) === 'demos') for (const [pattern, label] of demoWarnings) {
        if (pattern.test(line)) { found++; console.log(`${path.relative(root, full)}:${i + 1}  ${label} (DESIGN.md > Demo sites)`); }
      }
    });
  }
}

if (!fs.existsSync(root)) { console.error(`Folder not found: ${root}`); process.exit(2); }
walk(root);
if (found) { console.log(`\n${found} problem(s). Do not upload until they are removed.`); process.exit(1); }
console.log(`OK: no phone number, WhatsApp link or layout animation in ${root}`);
