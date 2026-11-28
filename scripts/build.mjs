import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const srcDir = path.join(rootDir, 'src');
const typesFile = path.join(rootDir, 'types', 'index.d.ts');
const reactTypesFile = path.join(rootDir, 'types', 'react.d.ts');
const distDir = path.join(rootDir, 'dist');
const esmDir = path.join(distDir, 'esm');
const cjsDir = path.join(distDir, 'cjs');

/**
 * Recursively collects all .js files in a directory.
 * @param {string} dir
 * @returns {string[]}
 */
function getJsFiles(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...getJsFiles(fullPath));
    } else if (entry.isFile() && entry.name.endsWith('.js')) {
      results.push(fullPath);
    }
  }
  return results;
}

/**
 * Converts our clean ESM source module into a CommonJS module.
 * @param {string} source
 * @returns {string}
 */
function transformEsmToCjs(source) {
  const exportedNames = new Set();
  const reExportStatements = [];
  let defaultExportExpr = null;
  let reExportCounter = 0;

  let code = source;

  // Transform default + named imports: import Default, { a, b } from './path.js';
  code = code.replace(
    /import\s+([A-Za-z0-9_$]+)\s*,\s*\{([\s\S]*?)\}\s*from\s*(['"])([^'"]+)\3\s*;/g,
    (_, defaultName, specifiers, quote, modulePath) => {
      const cleaned = specifiers
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .map((s) => s.replace(/\s+as\s+/g, ': '))
        .join(', ');
      const tempVar = `__mod_${reExportCounter++}`;
      return `const ${tempVar} = require(${quote}${modulePath}${quote});\nconst ${defaultName} = ${tempVar}.default || ${tempVar};\nconst { ${cleaned} } = ${tempVar};`;
    }
  );

  // Transform named imports: import { a, b } from './path.js';
  code = code.replace(
    /import\s*\{([\s\S]*?)\}\s*from\s*(['"])([^'"]+)\2\s*;/g,
    (_, specifiers, quote, modulePath) => {
      const cleaned = specifiers
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .map((s) => s.replace(/\s+as\s+/g, ': '))
        .join(', ');
      return `const { ${cleaned} } = require(${quote}${modulePath}${quote});`;
    }
  );

  // Transform default imports: import DefaultName from './path.js';
  code = code.replace(
    /import\s+([A-Za-z0-9_$]+)\s+from\s*(['"])([^'"]+)\2\s*;/g,
    (_, defaultName, quote, modulePath) => {
      const tempVar = `__mod_${reExportCounter++}`;
      return `const ${tempVar} = require(${quote}${modulePath}${quote});\nconst ${defaultName} = ${tempVar}.default || ${tempVar};`;
    }
  );

  // Transform re-exports: export { a, b as c } from './path.js';
  code = code.replace(
    /export\s*\{([\s\S]*?)\}\s*from\s*(['"])([^'"]+)\2\s*;/g,
    (_, specifiers, quote, modulePath) => {
      const tempVar = `__reexport_${reExportCounter++}`;
      const lines = specifiers
        .replace(/\/\/[^\n]*/g, '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const assignments = [`const ${tempVar} = require(${quote}${modulePath}${quote});`];
      for (const item of lines) {
        const parts = item.split(/\s+as\s+/);
        if (parts.length === 2) {
          reExportStatements.push(`exports.${parts[1].trim()} = ${tempVar}.${parts[0].trim()};`);
        } else {
          reExportStatements.push(`exports.${item} = ${tempVar}.${item};`);
        }
      }
      return assignments.join('\n');
    }
  );

  // Transform `export class Name`
  code = code.replace(/export\s+class\s+([A-Za-z0-9_$]+)/g, (_, name) => {
    exportedNames.add(name);
    return `class ${name}`;
  });

  // Transform `export async function name(`
  code = code.replace(/export\s+async\s+function\s+([A-Za-z0-9_$]+)\s*\(/g, (_, name) => {
    exportedNames.add(name);
    return `async function ${name}(`;
  });

  // Transform `export function name(`
  code = code.replace(/export\s+function\s+([A-Za-z0-9_$]+)\s*\(/g, (_, name) => {
    exportedNames.add(name);
    return `function ${name}(`;
  });

  // Transform `export const name =`
  code = code.replace(/export\s+const\s+([A-Za-z0-9_$]+)\s*=/g, (_, name) => {
    exportedNames.add(name);
    return `const ${name} =`;
  });

  // Transform `export { a, b, ... };`
  code = code.replace(/export\s*\{([\s\S]*?)\}\s*;/g, (_, specifiers) => {
    const lines = specifiers
      .replace(/\/\/[^\n]*/g, '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    for (const item of lines) {
      const parts = item.split(/\s+as\s+/);
      if (parts.length === 2) {
        exportedNames.add(`${parts[1].trim()}:${parts[0].trim()}`);
      } else {
        exportedNames.add(item);
      }
    }
    return '';
  });

  // Transform `export default expr;`
  code = code.replace(/export\s+default\s+([^;]+);/g, (_, expr) => {
    defaultExportExpr = expr.trim();
    return '';
  });

  const footer = ["'use strict';", '', code.trim(), ''];

  for (const stmt of reExportStatements) {
    footer.push(stmt);
  }

  for (const entry of exportedNames) {
    if (entry.includes(':')) {
      const [exportKey, localName] = entry.split(':');
      footer.push(`exports.${exportKey} = ${localName};`);
    } else {
      footer.push(`exports.${entry} = ${entry};`);
    }
  }

  if (defaultExportExpr) {
    footer.push(`exports.default = ${defaultExportExpr};`);
  }

  return footer.join('\n') + '\n';
}

function build() {
  // Clean dist directory
  fs.rmSync(distDir, { recursive: true, force: true });
  fs.mkdirSync(esmDir, { recursive: true });
  fs.mkdirSync(cjsDir, { recursive: true });

  const files = getJsFiles(srcDir);

  for (const file of files) {
    const relPath = path.relative(srcDir, file);
    const source = fs.readFileSync(file, 'utf8');

    // Write ESM output
    const esmTarget = path.join(esmDir, relPath);
    fs.mkdirSync(path.dirname(esmTarget), { recursive: true });
    fs.writeFileSync(esmTarget, source, 'utf8');

    // Write CJS output
    const cjsTarget = path.join(cjsDir, relPath);
    fs.mkdirSync(path.dirname(cjsTarget), { recursive: true });
    fs.writeFileSync(cjsTarget, transformEsmToCjs(source), 'utf8');
  }

  // Write module type markers for Node.js dual-package resolution
  fs.writeFileSync(
    path.join(esmDir, 'package.json'),
    JSON.stringify({ type: 'module' }, null, 2) + '\n',
    'utf8'
  );
  fs.writeFileSync(
    path.join(cjsDir, 'package.json'),
    JSON.stringify({ type: 'commonjs' }, null, 2) + '\n',
    'utf8'
  );

  // Copy TypeScript definitions for root, ESM, CJS, and React subpath entry points
  fs.copyFileSync(typesFile, path.join(distDir, 'index.d.ts'));
  fs.copyFileSync(typesFile, path.join(esmDir, 'index.d.ts'));
  fs.copyFileSync(typesFile, path.join(cjsDir, 'index.d.ts'));

  fs.mkdirSync(path.join(distDir, 'react'), { recursive: true });
  fs.copyFileSync(reactTypesFile, path.join(distDir, 'react', 'index.d.ts'));
  fs.copyFileSync(reactTypesFile, path.join(esmDir, 'react', 'index.d.ts'));
  fs.copyFileSync(reactTypesFile, path.join(cjsDir, 'react', 'index.d.ts'));

  console.log(`Built ${files.length} modules for ESM, CJS, and TypeScript definitions in dist/`);
}

build();
