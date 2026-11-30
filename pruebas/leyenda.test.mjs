// ⚖ Ronda 3 (R3-1 y R3-13): estrellas de leyenda después del nivel 90. Quien rema 4 o 6 días llega al máximo en el
// primer año y antes no le quedaba nada que subir; ahora cada ~6 sesiones gana una estrella y cada 5, un premio.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as J from '../src/juego.js';
import { simular } from './sim-curva.mjs';

const D = 864e5;
const BASE = new Date('2026-12-07T19:00').getTime(); // un lunes después de LEYENDA_DESDE
const sem = (f) => Math.floor((f - BASE) / (7 * D)) + 1;

test('estrellasDe: 0 hasta el nivel 90 y una cada XP_ESTRELLA después', () => {
  const tope = J.xpParaNivel(J.NIVEL_MAX);
  assert.equal(J.estrellasDe(0), 0);
  assert.equal(J.estrellasDe(tope - 1), 0);
  assert.equal(J.estrellasDe(tope + J.XP_ESTRELLA - 1), 0);
  assert.equal(J.estrellasDe(tope + J.XP_ESTRELLA), 1);
  assert.equal(J.estrellasDe(tope + 12 * J.XP_ESTRELLA + 5), 12);
  assert.equal(J.textoEstrella(3), 'Estrella de leyenda 3');
  assert.equal(J.textoEstrella(10), 'Leyenda: 10 estrellas');
});

test('plan de 6 días: tras el 90 sigue subiendo algo y cada 5 estrellas hay premio', () => {
  const { h, legendario } = simular('plan6', { base: BASE });
  assert.ok(legendario, 'llega al nivel 90');
  const estrellas = h.logros.filter((l) => l.tipo === 'estrella' || l.tipo === 'leyenda');
  const n = J.estrellasDe(h.xp);
  assert.ok(n >= 15, `estrellas en 2 años: ${n}`);
  assert.equal(estrellas.length, n, 'una línea por estrella');
  const premios = h.logros.filter((l) => l.tipo === 'leyenda');
  assert.equal(premios.length, Math.floor(n / J.ESTRELLAS_PREMIO));
  assert.ok(premios.every((l) => l.monedas === J.MONEDAS_LEYENDA && l.xp === 0));
  assert.ok(h.logros.filter((l) => l.tipo === 'estrella').every((l) => l.monedas === 0 && l.xp === 0), 'las estrellas sueltas no pagan');
  // La vista: estrellas y la XP hacia la siguiente.
  assert.equal(h.leyenda.estrellas, n);
  assert.ok(h.xp >= h.leyenda.desde && h.xp < h.leyenda.hasta);
  assert.equal(h.leyenda.hasta - h.leyenda.desde, J.XP_ESTRELLA);
  assert.equal(h.hasta, null, 'el nivel sigue en el máximo');
});

// R3-13: la CI vigila el segundo año. Con plan de 4 días, al menos un 15 % de las sesiones de las semanas 53–104
// suben algo (nivel o estrella), y una estrella llega cada 4–9 sesiones.
test('plan de 4 días: el segundo año sigue subiendo', () => {
  const { h, ses } = simular('plan4', { base: BASE });
  const segundo = ses.filter((s) => sem(s.fecha) >= 53);
  const sube = segundo.filter((s) => {
    const p = h.porSesion.get(s.fecha);
    return p.nivelDespues > p.nivelAntes || h.logros.some((l) => l.fecha === s.fecha && (l.tipo === 'estrella' || l.tipo === 'leyenda'));
  });
  assert.ok(sube.length / segundo.length >= 0.15, `suben ${sube.length} de ${segundo.length}`);
  const n = J.estrellasDe(h.xp);
  const tras90 = ses.filter((s) => h.porSesion.get(s.fecha).nivelAntes >= J.NIVEL_MAX).length;
  assert.ok(n > 0 && tras90 / n >= 4 && tras90 / n <= 9, `${tras90} sesiones por ${n} estrellas`);
});

test('antes de LEYENDA_DESDE no hay estrellas ni vista de leyenda', () => {
  const { h } = simular('plan6', { base: new Date('2024-11-25T19:00').getTime(), semanas: 70 });
  assert.equal(h.logros.filter((l) => l.tipo === 'estrella' || l.tipo === 'leyenda').length, 0);
});
