import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const read = (name) => readFileSync(new URL(name, import.meta.url), 'utf8');
const page = read('index.html').replace('/* STYLES */', () => read('style.css'))
  .replace('/* CONTENT */', () => read('content.js')).replace('/* APP */', () => read('app.js').replace('/* CARE MODULE */', () => read('care.js')));
mkdirSync('dist/server', { recursive: true });
writeFileSync('dist/server/index.js', 'const PAGE = ' + JSON.stringify(page) + ';\n' + read('worker.mjs'));
writeFileSync('dist/uri-jip-yangyuk.html', page.replace('<body>', '<body data-storage="local">'));