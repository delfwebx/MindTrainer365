// Renders every graphic in the app to standalone SVG files in art-export/.
import { createServer } from 'vite';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import fs from 'node:fs';
import path from 'node:path';

const out = path.resolve('art-export');
fs.rmSync(out, { recursive: true, force: true });

const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
const art = await server.ssrLoadModule('/src/components/art.jsx');

const index = [];
function save(folder, name, el, note) {
  let svg = renderToStaticMarkup(el);
  svg = svg.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"').replace(/ role="img" aria-label="[^"]*"| aria-hidden="true"/g, '');
  svg = svg.replace(/stroke="currentColor"/g, 'stroke="#1C2420"');
  const dir = path.join(out, folder);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, `${name}.svg`), svg + '\n');
  index.push({ file: `${folder}/${name}.svg`, note });
}
const h = React.createElement;

// Artwork files are copied as they are (src/assets/art is the source of truth).
const NOTES = {
  brand: 'Logo mark', characters: 'Profile character', trees: 'Main tree (stage, health)',
  'trees-by-challenge': 'Fully grown tree for a finished challenge (orchard, certificate)',
  'forest-mini-trees': 'Small tree in the forest views', 'game-matchsticks': 'Matchstick puzzle piece',
  'game-odd-one-out': 'Odd One Out shape (drawn in code from this design so colour and rotation can change)',
};
const artDir = path.resolve('src/assets/art');
for (const folder of fs.readdirSync(artDir).sort()) {
  for (const file of fs.readdirSync(path.join(artDir, folder)).sort()) {
    fs.mkdirSync(path.join(out, folder), { recursive: true });
    fs.copyFileSync(path.join(artDir, folder, file), path.join(out, folder, file));
    index.push({ file: `${folder}/${file}`, note: NOTES[folder] || '' });
  }
}

// Icons
for (const name of ['home', 'progress', 'games', 'forest', 'me', 'back', 'flame', 'clock', 'pause', 'close', 'print', 'chart', 'google', 'facebook']) {
  save('icons', `icon-${name}`, h(art.Icon, { name, size: 48, color: '#1C2420' }), `Icon "${name}" (still the original; drawn in code in components/art.jsx).`);
}

await server.close();

// Index + preview sheet
const md = ['# Mind Trainer 365 graphics', '', 'Every graphic in the app, one SVG each. To swap one, send a replacement with the same file name (SVG preferred, PNG also fine).', '', '| File | Where it is used |', '| --- | --- |', ...index.map((x) => `| ${x.file} | ${x.note} |`), ''].join('\n');
fs.writeFileSync(path.join(out, 'README.md'), md);
const cards = index.map((x) => `<figure><div class="art"><img src="${x.file}" alt=""></div><figcaption><b>${x.file}</b><br>${x.note}</figcaption></figure>`).join('\n');
fs.writeFileSync(path.join(out, 'preview.html'), `<!doctype html><meta charset="utf-8"><title>Mind Trainer 365 graphics</title><style>body{font-family:Arial,sans-serif;background:#F6F4EC;margin:24px;color:#1C2420}h1{color:#1F4D3A}.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:14px}figure{margin:0;background:#fff;border:1px solid #D6D1BF;border-radius:12px;padding:10px}.art{height:120px;display:flex;align-items:center;justify-content:center;background:#FAF9F4;border-radius:8px}.art img{max-height:110px;max-width:100%}figcaption{font-size:11px;line-height:1.4;margin-top:8px;color:#5A655F}figcaption b{color:#1C2420;word-break:break-all}</style><h1>Mind Trainer 365 graphics (${index.length} files)</h1><div class="grid">${cards}</div>`);
console.log(index.length, 'files');
