import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const esmDir = path.join(rootDir, 'dist', 'esm');
const docsLibDir = path.join(rootDir, 'docs', 'lib');

function copyDir(src, dest, excludeDirs = new Set()) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    if (entry.isDirectory() && excludeDirs.has(entry.name)) {
      continue;
    }
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDir(srcPath, destPath, excludeDirs);
    } else if (entry.isFile() && entry.name.endsWith('.js')) {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function buildDocs() {
  if (!fs.existsSync(esmDir)) {
    throw new Error('dist/esm not found. Run `npm run build` first.');
  }
  fs.rmSync(docsLibDir, { recursive: true, force: true });
  // Copy browser-compatible core ESM modules (excluding react/ which imports 'react')
  copyDir(esmDir, docsLibDir, new Set(['react']));
  console.log('Synced browser ESM library into docs/lib/ for live playground.');
}

buildDocs();
