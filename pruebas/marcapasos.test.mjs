import assert from 'node:assert/strict';
import * as J from '../src/juego.js';
import * as XC from '../src/xp-carga.js';

// Etapa 1 de diálogos (C-2, D-9): en un día suave el fantasma es un marcapasos. Ganarle no paga; ir en tu rango sí,
// con +2 de Agilidad, lo mismo que un fantasma vencido.
const FTP = 200;
const ses = (k, extra = {}) => ({
  fecha: new Date(`${k}T18:00`).getTime(), duracion: 1800, distancia: 7200, ftp: FTP, wattsProm: 130, reglasXp: XC.REGLAS_XP_CARGA, tipoPlan: 'fondo',
  muestras: Array.from({ length: 1800 }, (_, t) => ({ t: t + 1, w: 130, spm: 20, split: 125, dist: (t + 1) * 4 })),
  rival: { nombre: 'Fantasma', diferencia: 60, clase: 'vikingo', dificultad: 'normal' }, ...extra,
});
const agilidad = (s) => J.atributosDeSesion(s, { ftp: FTP }).agilidad;

const carrera = agilidad(ses('2026-12-09'));
const enRango = agilidad(ses('2026-12-09', { marcapasos: true, pctEnRango: 85 }));
const fuera = agilidad(ses('2026-12-09', { marcapasos: true, pctEnRango: 60 }));
assert.equal(enRango, carrera, 'cumplir el marcapasos da lo mismo que vencer al fantasma');
assert.equal(carrera - fuera, 2, 'sin cumplirlo, ganarle al fantasma no da Agilidad en un día suave');
// Sin rangos: llegar a ±3 % de lo que remó el fantasma.
assert.equal(J.marcapasosCumplido(ses('2026-12-09', { marcapasos: true, rival: { diferencia: 150 } })), true);
assert.equal(J.marcapasosCumplido(ses('2026-12-09', { marcapasos: true, rival: { diferencia: 400 } })), false);
// Antes de MARCAPASOS_DESDE no cambia nada (nadie pierde lo ganado).
assert.equal(agilidad(ses('2026-12-01', { marcapasos: true, pctEnRango: 60 })), agilidad(ses('2026-12-01')));
// El fantasma vencido de un día suave no da XP ni cuenta para «Caza de fantasmas».
{
  const s = ses('2026-12-09', { marcapasos: true, pctEnRango: 85, tiempoMeta: 1800 });
  const h = J.estadoJuego([s], { ftp: FTP, per: {}, ahora: s.fecha + 3600e3 });
  assert.ok(!h.porSesion.get(s.fecha).detalle.some(([k]) => /[Ff]antasma/.test(k)));
}
