// I-6 (QA-C1): tools/cobertura-e2e.mjs pasa la cobertura V8 de las e2e a lcov y la junta con la de las unitarias.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const HERRAMIENTA = resolve('tools/cobertura-e2e.mjs');
const CODIGO = [
  'export function usada(x) {', //   1
  '  if (x) {', //                   2
  '    return 1;', //                3
  '  }', //                          4
  '  return 2;', //                  5
  '}', //                            6
  'export function nunca() {', //    7
  '  return 3;', //                  8
  '}', //                            9
].join('\n');
const pos = (linea, col = 0) => CODIGO.split('\n').slice(0, linea - 1).reduce((a, l) => a + l.length + 1, 0) + col;

function lcovDe(texto) {
  const archivos = {};
  let a = null;
  for (const l of texto.split('\n')) {
    const [k, v] = [l.slice(0, l.indexOf(':')), l.slice(l.indexOf(':') + 1)];
    if (k === 'SF') archivos[v] = a = { da: {}, fnf: 0, fnh: 0 };
    else if (k === 'DA') { const [n, c] = v.split(',').map(Number); a.da[n] = c; }
    else if (k === 'FNF') a.fnf = Number(v);
    else if (k === 'FNH') a.fnh = Number(v);
  }
  return archivos;
}

test('cobertura de las e2e: cada línea cuenta su bloque más interno, y se suma con las unitarias', () => {
  const dir = mkdtempSync(join(tmpdir(), 'cob-'));
  mkdirSync(join(dir, 'src/pantallas'), { recursive: true });
  writeFileSync(join(dir, 'src/pantallas/a.js'), CODIGO);
  writeFileSync(join(dir, 'src/sin-cargar.js'), 'export const x = 1;\n');
  mkdirSync(join(dir, 'cobertura-e2e'));
  // Una página llamó a usada() 2 veces sin entrar nunca al if; nunca() no corrió.
  const fin = CODIGO.length;
  writeFileSync(join(dir, 'cobertura-e2e/p1.json'), JSON.stringify([{
    url: '/src/pantallas/a.js',
    functions: [
      { functionName: '', ranges: [{ startOffset: 0, endOffset: fin, count: 1 }] },
      { functionName: 'usada', ranges: [{ startOffset: 0, endOffset: pos(6, 1), count: 2 }, { startOffset: pos(2, 8), endOffset: pos(4, 3), count: 0 }] },
      { functionName: 'nunca', ranges: [{ startOffset: pos(7), endOffset: pos(9, 1), count: 0 }] },
    ],
  }]));
  // Las unitarias sí entraron al if.
  writeFileSync(join(dir, 'lcov.info'), ['TN:', 'SF:src/pantallas/a.js', 'FN:1,usada', 'FNDA:1,usada', 'FNF:1', 'FNH:1', 'DA:3,1', 'end_of_record', ''].join('\n'));

  execFileSync(process.execPath, [HERRAMIENTA, '--salida', 'e2e.info', 'cobertura-e2e'], { cwd: dir });
  let r = lcovDe(readFileSync(join(dir, 'e2e.info'), 'utf8'));
  const a = r['src/pantallas/a.js'];
  // La línea del if corrió (su bloque empieza a mitad de línea); su cuerpo no.
  assert.deepEqual([1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => a.da[n]), [2, 2, 0, 0, 2, 2, 0, 0, 0]);
  assert.deepEqual([a.fnf, a.fnh], [2, 1]);
  assert.equal(r['src/sin-cargar.js'].da[1], 0, 'lo que nadie cargó sale en 0');

  // Junto con las unitarias (y pasando otra vez por lcov, como en el CI).
  execFileSync(process.execPath, [HERRAMIENTA, '--salida', 'todo.info', 'e2e.info', 'lcov.info'], { cwd: dir });
  r = lcovDe(readFileSync(join(dir, 'todo.info'), 'utf8'));
  assert.equal(r['src/pantallas/a.js'].da[3], 1, 'la línea del if la cubrió la unitaria');
  assert.equal(r['src/pantallas/a.js'].da[8], 0);
  assert.deepEqual([r['src/pantallas/a.js'].fnf, r['src/pantallas/a.js'].fnh], [2, 1]);
});
