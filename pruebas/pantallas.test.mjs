// QA-1 de la ronda 3: cada localizador de pruebas/e2e/pantallas.mjs apunta a un id que existe en index.html. Si el
// rediseño cambia o quita un id, esta prueba lo dice en un segundo, antes de que fallen decenas de e2e.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SELECTORES } from './e2e/pantallas.mjs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));

test('los localizadores de las e2e apuntan a ids que existen en index.html', () => {
  const faltan = Object.entries(SELECTORES)
    .filter(([, sel]) => sel.startsWith('#') && !ids.has(sel.slice(1)))
    .map(([nombre, sel]) => `${nombre} (${sel})`);
  assert.deepEqual(faltan, []);
});

test('ningún nombre de la capa repite el mismo selector', () => {
  const vistos = new Map();
  for (const [nombre, sel] of Object.entries(SELECTORES)) {
    assert.ok(!vistos.has(sel), `${nombre} y ${vistos.get(sel)} usan ${sel}`);
    vistos.set(sel, nombre);
  }
});
