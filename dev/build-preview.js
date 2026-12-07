#!/usr/bin/env node
/*
 * Builds a standalone preview of the Apps Script web app (dist/preview.html) by expanding the
 * HtmlService template scriptlets. Opened in a browser, the editor stores files in localStorage
 * instead of Google Drive, so it can be tried and tested without deploying.
 *
 *   node dev/build-preview.js
 */
const fs = require('fs');
const path = require('path');

const src = path.join(__dirname, '..', 'apps-script');
const out = path.join(__dirname, '..', 'dist');
let html = fs.readFileSync(path.join(src, 'Index.html'), 'utf8');
html = html.replace(/<\?!=\s*include\('([^']+)'\);?\s*\?>/g, (_, name) =>
  fs.readFileSync(path.join(src, name + '.html'), 'utf8'));
html = html.replace(/<\?=\s*initialFileId\s*\?>/g, '');
if (/<\?(!?=|\s)/.test(html)) throw new Error('unexpanded scriptlet left in preview');
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'preview.html'), html);
console.log('wrote', path.join(out, 'preview.html'), html.length, 'bytes');
