// ⚖ Ronda 3 (R3-10): cada senda sube sus propios grados en las mejoras 3, 4 y la maestría. El árbol entero cuesta
// 30 puntos (los del nivel 90) y ya no sobran 12 desde el nivel 54. Lo aprendido antes vale para las dos sendas.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../src/talentos.js';
import * as J from '../src/juego.js';

const ANTES = new Date('2026-11-20T12:00').getTime();
const DESPUES = new Date('2026-12-05T12:00').getTime();

test('los grados de antes valen para las dos sendas; los nuevos, solo para la suya', () => {
  const arbol = { m3: [ANTES, DESPUES], 'b:m3': [DESPUES + 1] };
  assert.equal(T.grado(arbol, 'vikingo', 'm3', Infinity, 'a'), 2);
  assert.equal(T.grado(arbol, 'vikingo', 'm3', Infinity, 'b'), 2, '1 compartido de antes + 1 propio');
  assert.equal(T.grado(arbol, 'vikingo', 'm3', DESPUES, 'b'), 1, 'en una fecha, solo lo aprendido hasta entonces');
  // Las mejoras 1 y 2 son de la clase: las mismas en las dos sendas.
  assert.equal(T.grado({ m1: [DESPUES] }, 'vikingo', 'm1', Infinity, 'b'), 1);
  assert.equal(T.casillaDe('m4', 'b'), 'b:m4');
  assert.equal(T.casillaDe('m1', 'b'), 'm1');
  assert.equal(T.casillaDe('m4', 'a'), 'm4');
});

test('el árbol de las dos sendas cuesta 30 puntos: los del nivel 90', () => {
  const lleno = {};
  for (const s of T.SLOTS) lleno[s] = [DESPUES, DESPUES, DESPUES];
  for (const s of T.SLOTS_SENDA) lleno[`b:${s}`] = [DESPUES, DESPUES, DESPUES];
  assert.equal(T.puntosGastados(lleno), 30);
  assert.equal(T.puntosGastados(lleno), T.puntosDeNivel(J.NIVEL_MAX));
  assert.equal(T.puntosSobrantes(lleno, 2), 2);
  // Con la senda A completa, los 12 de la B ya no sobran.
  const soloA = Object.fromEntries(T.SLOTS.map((s) => [s, [DESPUES, DESPUES, DESPUES]]));
  assert.equal(T.puntosSobrantes(soloA, 12), 0);
  assert.equal(T.puntosSobrantes(soloA, 14), 2);
  // Con la A completa antes del cambio, la B ya tiene esos grados: no hay nada más que comprar.
  const soloAantes = Object.fromEntries(T.SLOTS.map((s) => [s, [ANTES, ANTES, ANTES]]));
  assert.equal(T.puntosSobrantes(soloAantes, 12), 12);
});

test('por repartir cuenta las dos sendas desde el nivel 20', () => {
  const soloA = Object.fromEntries(T.SLOTS.map((s) => [s, [DESPUES, DESPUES, DESPUES]]));
  assert.equal(J.talentosPorRepartir(soloA, 'vikingo', 60, 5), 5);
  assert.equal(T.motivoBloqueo('m3', { nivel: 60, libres: 5 }, soloA, 'vikingo', 'a'), 'Ya está al máximo');
  assert.equal(T.motivoBloqueo('m3', { nivel: 60, libres: 5 }, soloA, 'vikingo', 'b'), null);
  assert.equal(T.motivoBloqueo('maestria', { nivel: 60, libres: 1 }, soloA, 'vikingo', 'b'), 'Necesitas 2 puntos');
  assert.equal(J.talentosPorRepartir({}, 'vikingo', 12, 4), 4);
});

test('la XP de una sesión usa los grados de la senda de ese día', () => {
  const arbol = { m4: [DESPUES, DESPUES, DESPUES] };
  assert.deepEqual(T.gradosEn(arbol, 'vikingo', DESPUES + 1, 'a').m4, 3);
  assert.deepEqual(T.gradosEn(arbol, 'vikingo', DESPUES + 1, 'b').m4, 0);
});
