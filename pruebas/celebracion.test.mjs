// R3-7: cada premio tiene su nivel de celebración, y el confeti queda solo para lo épico.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../src/celebracion.js';
import * as J from '../src/juego.js';

const hazanaClase = `Logro: ${J.HAZANAS_CLASE[0].nombre}`;

test('nivel de cada logro', () => {
  assert.equal(C.nivelDeLogro({ tipo: 'jefe', texto: '' }), C.EPICO);
  assert.equal(C.nivelDeLogro({ tipo: 'mejora', texto: 'Mejora real: tu 2000 m baja un 2 %' }), C.MOMENTO);
  assert.equal(C.nivelDeLogro({ tipo: 'mejora', texto: 'Escalera de fuerza: tu FTP sube 5 W desde tu primera sesión con FTP' }), C.HITO);
  assert.equal(C.nivelDeLogro({ tipo: 'hazana', texto: hazanaClase }), C.MOMENTO);
  assert.equal(C.nivelDeLogro({ tipo: 'hazana', texto: 'Logro: Cien kilómetros' }), C.HITO);
  for (const tipo of ['hito', 'leyenda', 'maestria', 'yo']) assert.equal(C.nivelDeLogro({ tipo, texto: '' }), C.HITO, tipo);
  for (const tipo of ['diaria', 'semanal', 'constancia', 'estrella']) assert.equal(C.nivelDeLogro({ tipo, texto: '' }), C.CONSTANTE, tipo);
});

test('una sesión normal no celebra nada; subir de nivel es un hito', () => {
  assert.deepEqual(C.celebracionesDeSesion({ nivelAntes: 12, nivelDespues: 12 }, [{ tipo: 'diaria', texto: 'x' }]), []);
  const sube = C.celebracionesDeSesion({ nivelAntes: 12, nivelDespues: 13 }, []);
  assert.equal(sube.length, 1);
  assert.equal(sube[0].nivel, C.HITO);
  assert.equal(C.nivelMaximo(sube), C.HITO);
  assert.equal(C.nivelMaximo([]), C.CONSTANTE);
});

test('subir de rango es un momento; Legendario, el 90 y el jefe son épicos y van primero', () => {
  const rango = C.celebracionesDeSesion({ nivelAntes: 19, nivelDespues: 20 }, [], 'vikingo');
  assert.equal(rango[0].nivel, C.MOMENTO);
  assert.equal(rango[0].titulo, J.nombreRango(20, 'vikingo'));
  assert.equal(C.celebracionesDeSesion({ nivelAntes: 79, nivelDespues: 80 }, [])[0].clave, 'legendario');
  assert.equal(C.celebracionesDeSesion({ nivelAntes: 89, nivelDespues: 90 }, [])[0].clave, 'nivel-max');
  const jefe = C.celebracionesDeSesion({ nivelAntes: 30, nivelDespues: 31, jefe: { nombre: 'La hafgufa', capitulo: 3, pieza: 'vikingo-jefe3' } },
    [{ tipo: 'jefe', texto: 'Jefe vencido' }, { tipo: 'hito', texto: 'Cofre', monedas: 100 }]);
  assert.deepEqual(jefe.map((c) => c.nivel), [C.EPICO, C.HITO, C.HITO]);
  assert.equal(jefe[0].pieza, 'vikingo-jefe3');
  assert.equal(jefe.filter((c) => c.clave === 'jefe').length, 1, 'el jefe no sale dos veces');
});
