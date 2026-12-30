import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const srcDir = path.join(dir, 'src');
const outFile = path.join(dir, 'facebook-advanced.user.js');

const PARTS = [
  '00-meta.js',
  '01b-logos.js',
  '01-core.js',
  '02-page-css.js',
  '03-feed-filter.js',
  '04-media.js',
  '05-comments-links.js',
  '06-ui-css.js',
  '07-ui.js',
  '08-boot.js'
];

const bundle = PARTS.map((file) => fs.readFileSync(path.join(srcDir, file), 'utf8')).join('\n');
fs.writeFileSync(outFile, bundle, 'utf8');
execFileSync(process.execPath, ['--check', outFile], { stdio: 'inherit' });
console.log(`Built ${path.basename(outFile)} (${PARTS.length} modules, ${bundle.split('\n').length} lines)`);
