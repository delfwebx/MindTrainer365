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
const { Shape } = await server.ssrLoadModule('/src/games/patterns.jsx');
const { Digit, Op, Equals } = await server.ssrLoadModule('/src/games/logic.jsx');
const { CHARACTERS, PLANS } = await server.ssrLoadModule('/src/engine/config.js');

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

// Brand
save('brand', 'logo-mark', h(art.Logo, { size: 72 }), 'App logo mark (header, welcome, certificate). Also used as the favicon.');
save('brand', 'logo-mark-light', h(art.Logo, { size: 72, light: true }), 'Logo mark on dark green (organisation dashboard sidebar).');

// Characters
for (const c of CHARACTERS) save('characters', `character-${c.id}`, h(art.Character, { id: c.id, size: 112 }), `Profile character "${c.name}".`);

// Trees: 5 growth stages x 4 health states
const stages = ['0-seed', '1-sprout', '2-sapling', '3-young-tree', '4-tree'];
for (const health of ['thriving', 'wilting', 'drooping', 'revived']) {
  stages.forEach((st, i) => save('trees', `tree-${st}-${health}`, h(art.Tree, { stage: i, health, width: 400, height: 340 }), `Main tree, stage ${st.slice(2)}, ${health}. Home, results, orchard, certificate.`));
}
// Full trees by challenge length (bigger tree for longer plans)
for (const p of PLANS) save('trees-by-challenge', `tree-${p.days}d-${p.tier.toLowerCase()}`, h(art.Tree, { stage: 4, scale: p.treeScale, width: 400, height: 340 }), `Fully grown tree for the ${p.days}-day ${p.tier} challenge (orchard, certificate).`);
// Mini forest trees
for (const health of ['thriving', 'wilting', 'drooping']) {
  save('forest-mini-trees', `mini-tree-${health}`, h(art.MiniTree, { scale: 0.7, health, size: 60 }), `Small tree in the department/organisation forest, ${health}.`);
}
save('forest-mini-trees', 'mini-tree-you', h(art.MiniTree, { scale: 0.7, size: 60, highlight: true }), 'Your own tree in the forest (yellow ring).');

// Icons
for (const name of ['home', 'progress', 'games', 'forest', 'me', 'back', 'flame', 'clock', 'pause', 'close', 'print', 'chart', 'google', 'facebook']) {
  save('icons', `icon-${name}`, h(art.Icon, { name, size: 48, color: '#1C2420' }), `Icon "${name}".`);
}

// Game art
for (const shape of ['circle', 'square', 'triangle', 'diamond']) save('game-odd-one-out', `shape-${shape}`, h(Shape, { shape, color: '#3E8E5E', rotate: 0 }), `Odd One Out shape: ${shape}. Colour and rotation are changed in code.`);
for (let d = 0; d <= 9; d += 1) save('game-matchsticks', `digit-${d}`, h(Digit, { d }), `Matchstick puzzle digit ${d}. Must stay a 7-stick layout so the puzzle logic still works.`);
save('game-matchsticks', 'op-plus', h(Op, { op: '+' }), 'Matchstick plus sign.');
save('game-matchsticks', 'op-minus', h(Op, { op: '-' }), 'Matchstick minus sign.');
save('game-matchsticks', 'equals', h(Equals), 'Fixed equals sign (not movable).');

await server.close();

// Index + preview sheet
const md = ['# Mind Trainer 365 graphics', '', 'Every graphic in the app, one SVG each. To swap one, send a replacement with the same file name (SVG preferred, PNG also fine).', '', '| File | Where it is used |', '| --- | --- |', ...index.map((x) => `| ${x.file} | ${x.note} |`), ''].join('\n');
fs.writeFileSync(path.join(out, 'README.md'), md);
const cards = index.map((x) => `<figure><div class="art"><img src="${x.file}" alt=""></div><figcaption><b>${x.file}</b><br>${x.note}</figcaption></figure>`).join('\n');
fs.writeFileSync(path.join(out, 'preview.html'), `<!doctype html><meta charset="utf-8"><title>Mind Trainer 365 graphics</title><style>body{font-family:Arial,sans-serif;background:#F6F4EC;margin:24px;color:#1C2420}h1{color:#1F4D3A}.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:14px}figure{margin:0;background:#fff;border:1px solid #D6D1BF;border-radius:12px;padding:10px}.art{height:120px;display:flex;align-items:center;justify-content:center;background:#FAF9F4;border-radius:8px}.art img{max-height:110px;max-width:100%}figcaption{font-size:11px;line-height:1.4;margin-top:8px;color:#5A655F}figcaption b{color:#1C2420;word-break:break-all}</style><h1>Mind Trainer 365 graphics (${index.length} files)</h1><div class="grid">${cards}</div>`);
console.log(index.length, 'files');
