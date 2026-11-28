// I-5: cuando una captura de referencia no coincide en el CI, dice dónde están los píxeles distintos (el informe con
// las imágenes queda en el artefacto, pero así se ve en el resumen sin bajarlo). Marca en una rejilla de 24 px cada
// celda con píxeles rojos en la imagen de diferencias de Playwright.
//
//   node tools/diferencias-capturas.mjs [test-results]
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from '@playwright/test';

const raiz = process.argv[2] || 'test-results';
const todos = (d) => readdirSync(d, { withFileTypes: true }).flatMap((x) => (x.isDirectory() ? todos(join(d, x.name)) : x.name.endsWith('-diff.png') ? [join(d, x.name)] : []));
const difs = existsSync(raiz) ? todos(raiz) : [];
if (!difs.length) { console.log('Sin diferencias de capturas.'); process.exit(0); }
const nav = await chromium.launch();
const page = await nav.newPage();
const lineas = ['### Capturas distintas', ''];
for (const dif of difs) {
  const url = `data:image/png;base64,${readFileSync(dif).toString('base64')}`;
  const r = await page.evaluate(async (src) => {
    const im = new Image();
    im.src = src;
    await im.decode();
    const c = document.createElement('canvas');
    c.width = im.naturalWidth;
    c.height = im.naturalHeight;
    const x = c.getContext('2d');
    x.drawImage(im, 0, 0);
    const d = x.getImageData(0, 0, c.width, c.height).data;
    const T = 24;
    const cols = Math.ceil(c.width / T);
    const filas = Math.ceil(c.height / T);
    const n = new Array(cols * filas).fill(0);
    let total = 0;
    for (let y = 0; y < c.height; y++) for (let i = 0; i < c.width; i++) {
      const k = (y * c.width + i) * 4;
      if (d[k] > 200 && d[k + 1] < 80 && d[k + 2] < 80) { n[Math.floor(y / T) * cols + Math.floor(i / T)]++; total++; }
    }
    const mapa = [];
    for (let f = 0; f < filas; f++) mapa.push(`${String(f * T).padStart(5)} ${n.slice(f * cols, f * cols + cols).map((v) => (v === 0 ? '.' : v < 20 ? '-' : v < 100 ? '+' : '#')).join('')}`);
    return { w: c.width, h: c.height, total, mapa };
  }, url);
  lineas.push(`**${dif}**: ${r.w}×${r.h}, ${r.total} píxeles distintos (celdas de 24 px: . nada, - <20, + <100, # más)`, '', '```', ...r.mapa, '```', '');
}
await nav.close();
console.log(lineas.join('\n'));
