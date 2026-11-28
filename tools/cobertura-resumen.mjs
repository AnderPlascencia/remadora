// Resumen de cobertura en Markdown, a partir de un lcov: el de las unitarias (lcov.info, npm run test:cobertura) o,
// con --combinada, el de unitarias y e2e juntas (tools/cobertura-e2e.mjs, I-6). En el CI va al resumen del trabajo
// (GITHUB_STEP_SUMMARY); en local se imprime.
import { readFileSync, appendFileSync } from 'node:fs';

const combinada = process.argv.includes('--combinada');
const lcov = readFileSync(process.argv.slice(2).find((x) => !x.startsWith('--')) || 'lcov.info', 'utf8');
const archivos = [];
let a = null;
for (const linea of lcov.split('\n')) {
  const [k, v] = linea.split(':');
  if (k === 'SF') a = { nombre: v.replace(/^.*\/src\//, 'src/'), LF: 0, LH: 0, BRF: 0, BRH: 0, FNF: 0, FNH: 0 };
  else if (a && k in a) a[k] = Number(v);
  else if (linea === 'end_of_record' && a) { archivos.push(a); a = null; }
}
const pct = (h, f) => (f ? `${((100 * h) / f).toFixed(1)} %` : '—');
const suma = (k) => archivos.reduce((s, x) => s + x[k], 0);
const filas = archivos.sort((x, y) => x.LH / (x.LF || 1) - y.LH / (y.LF || 1))
  .map((x) => `| ${x.nombre} | ${pct(x.LH, x.LF)} | ${pct(x.BRH, x.BRF)} | ${pct(x.FNH, x.FNF)} |`);
const md = [
  combinada ? '## Cobertura de las unitarias y las e2e juntas' : '## Cobertura de las pruebas unitarias',
  '',
  `**Total: ${pct(suma('LH'), suma('LF'))} de las líneas, ${pct(suma('BRH'), suma('BRF'))} de las ramas y ${pct(suma('FNH'), suma('FNF'))} de las funciones** (${combinada ? `\`src/\` con \`pantallas/\`, ${archivos.length} archivos; las ramas, solo de las unitarias` : 'solo `src/`; las pantallas se prueban en las e2e'}).`,
  '',
  '<details><summary>Por archivo, de menos a más cubierto</summary>',
  '',
  '| Archivo | Líneas | Ramas | Funciones |',
  '| --- | ---: | ---: | ---: |',
  ...filas,
  '',
  '</details>',
  '',
].join('\n');
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, md);
else console.log(md);

// Pisos de cobertura de funciones (I-1, ronda 2): la capa de datos no puede volver a quedar sin pruebas.
const PISOS = { 'src/db.js': 80, 'src/historial.js': 80 };
const bajos = Object.entries(PISOS).filter(([n, min]) => {
  const x = archivos.find((f) => f.nombre === n);
  return !x || (100 * x.FNH) / (x.FNF || 1) < min;
});
if (bajos.length) {
  console.error(`Cobertura de funciones bajo el piso: ${bajos.map(([n, min]) => `${n} (< ${min} %)`).join(', ')}`);
  process.exitCode = 1;
}
