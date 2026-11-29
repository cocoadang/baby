import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
const read = name => readFileSync(new URL(name, import.meta.url), 'utf8').replace(/\r\n?/g, '\n');
const page = read('index.html')
  .replace('/* STYLES */', () => read('style.css'))
  .replace('/* CONTENT */', () => read('content.js'))
  .replace('/* APP */', () => read('app.js'));
mkdirSync(new URL('dist/', import.meta.url), { recursive: true });
writeFileSync(new URL('dist/index.html', import.meta.url), page);
