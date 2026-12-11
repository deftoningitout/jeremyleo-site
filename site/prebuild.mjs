// Runs before `astro build` on Netlify (see ../netlify.toml). It does what build-and-zip.sh
// does before a zip upload, so a push to GitHub is just as safe as dragging the zip:
// 1. check-before-upload.js on site/ and demos/ (phone number, WhatsApp or phone link,
//    layout animation, demo template tells): stops the deploy if anything is found.
// 2. Reads every published PDF (the CV) for a phone number: stops the deploy if one is found.
// 3. Copies the published demos into public/demos/, so they go live at /demos/<name>/.
import { execFileSync } from 'node:child_process';
import { cpSync, readdirSync, readFileSync } from 'node:fs';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';

execFileSync('node', ['../check-before-upload.js', '.'], { stdio: 'inherit' });
execFileSync('node', ['../check-before-upload.js', '../demos'], { stdio: 'inherit' });

const phone = /(\+65[ -]?)?\b[689]\d{3}[ -]?\d{4}\b/;
for (const name of readdirSync('public').filter((f) => f.toLowerCase().endsWith('.pdf'))) {
  const pdf = await getDocument({ data: new Uint8Array(readFileSync(`public/${name}`)) }).promise;
  for (let n = 1; n <= pdf.numPages; n++) {
    const text = (await (await pdf.getPage(n)).getTextContent()).items.map((i) => i.str).join(' ');
    if (phone.test(text)) {
      console.error(`Phone number in public/${name} (page ${n}): do not deploy.`);
      process.exit(1);
    }
  }
  console.log(`OK: no phone number in public/${name}`);
}

for (const demo of ['cedarline', 'northbreeze']) {
  cpSync(`../demos/${demo}`, `public/demos/${demo}`, { recursive: true });
}
console.log('Demos copied into public/demos/');
