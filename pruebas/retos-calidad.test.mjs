// C-10/C-11: en los días intensos los retos son de calidad (series parejas), nunca de sumar carga.
import assert from 'node:assert/strict';
import * as C from '../src/consejos.js';
import * as J from '../src/juego.js';
import * as B from '../src/base.js';

const bases = B.entrenamientosBase(10, 180);
const porId = (id) => bases.find((x) => x.id === id);
const opc = { ftp: 180, clase: 'samurai', ctx: { pctMedio: 80, mppPromedio: 9.5, racha: 1 } };

// Antes de remar: en VO2 y umbral se ofrecen series parejas, ni sprints ni minutos extra en zona 4.
for (const [id, at] of [['base:pot-mejora', 'agilidad'], ['base:pot-mant', 'fuerza']]) {
  const ent = porId(id);
  const p = C.prevision(ent, opc);
  const claves = p.extras.map((x) => x.clave);
  assert.ok(!claves.includes('sprint') && !claves.includes('zona4'), `${id}: ${claves}`);
  const par = p.extras.find((x) => x.clave === 'parejas');
  assert.ok(par, `${id}: reto de series parejas (${claves})`);
  assert.equal(par.atributo, at);
  assert.doesNotMatch(`${par.titulo} ${par.detalle}`, /sprint|más series|por encima de \d+ W/i);
}

// Una sesión de 4 series de 3 min con descansos: la última serie a `ultima` W, las demás a 200 W.
const FECHA = new Date(`${J.CALIDAD_DESDE}T18:00`).getTime();
function sesion({ ultima = 196, fecha = FECHA, completa = true, tipoPlan = 'vo2', pct = 85 } = {}) {
  const bloques = [{ nombre: 'Calentamiento', duracion: 300, metrica: 'watts', min: 100, max: 130 }];
  for (let i = 1; i <= 4; i++) {
    bloques.push({ nombre: `Trabajo ${i}/4`, duracion: 180, metrica: 'watts', min: 190, max: 216 });
    if (i < 4) bloques.push({ nombre: 'Descanso', duracion: 120, metrica: 'watts', min: 70, max: 100 });
  }
  const muestras = [];
  let t = 0;
  let dist = 0;
  bloques.forEach((b, i) => {
    const w = b.nombre === 'Trabajo 4/4' ? ultima : /Trabajo/.test(b.nombre) ? 200 : b.min + 10;
    for (let k = 0; k < b.duracion; k++) { t++; dist += w / 50; muestras.push({ t, w, spm: 26, dist }); }
  });
  return { fecha, duracion: t, distancia: Math.round(dist), muestras, bloques, tipoPlan, delPrograma: true, pctEnRango: pct, tiempoMeta: completa ? t : null, entrenamiento: 'VO2 4 × 3 min', ftp: 180 };
}
const A = (s) => J.atributosDeSesion(s, { ftp: 180 });

// Series parejas (2 % de caída): +5 Agilidad en un VO2, +5 Fuerza en un umbral.
{
  assert.deepEqual(J.seriesDeTrabajo(sesion().bloques), [1, 3, 5, 7]);
  assert.ok(Math.abs(J.seriesParejas(sesion()).caida - 0.02) < 0.01);
  const sin = A({ ...sesion(), fecha: FECHA - 86_400_000 });
  const con = A(sesion());
  assert.ok(Math.abs(con.agilidad - sin.agilidad - J.PUNTOS_PAREJAS) < 1e-9, `+5 Agilidad: ${sin.agilidad} → ${con.agilidad}`);
  const umbral = A(sesion({ tipoPlan: 'umbral' }));
  const umbralAntes = A({ ...sesion({ tipoPlan: 'umbral' }), fecha: FECHA - 86_400_000 });
  assert.ok(Math.abs(umbral.fuerza - umbralAntes.fuerza - J.PUNTOS_PAREJAS) < 1e-9);
}
// Sin premio si la última serie cae un 10 % o más, si no la terminas, si vas fuera de rango o si es un día suave.
for (const s of [sesion({ ultima: 180 }), sesion({ completa: false }), sesion({ pct: 60 }), sesion({ tipoPlan: 'fondo' })]) {
  assert.equal(J.medidas(s, 180).parejas, 0);
}
assert.equal(J.medidas(sesion(), 180).parejas, 1);
// Sin muestras (sesión resumida) da lo mismo, con los vatios de cada bloque del resumen.
{
  const s = sesion();
  let t = 0;
  const bw = s.bloques.map((b) => { const ini = t; t += b.duracion; const v = s.muestras.filter((x) => x.t >= ini && x.t < t); return [v.length, v.reduce((a, x) => a + x.w, 0)]; });
  assert.equal(J.medidas({ ...s, muestras: undefined, res: { v: 3, n: s.muestras.length, bw, hw: [], act: s.muestras.length } }, 180).parejas, 1);
}

// Al terminar: el logro se dice en claro; si la última cayó, «sal más contenido», nunca «un sprint de 20 s».
{
  const bien = C.analisis(sesion(), { ftp: 180 });
  assert.ok(bien.logros.some((x) => /Series parejas/.test(x.titulo) && x.atributo === 'agilidad'), JSON.stringify(bien.logros.map((x) => x.titulo)));
  const cae = C.analisis(sesion({ ultima: 170 }), { ftp: 180 });
  const c = cae.cerca.find((x) => /última serie bajó un 15 %/.test(x.titulo));
  assert.ok(c && /contenido/.test(c.detalle), JSON.stringify(cae.cerca.map((x) => x.titulo)));
  // Sin nada por encima de 191 W: antes salía «Un sprint de 20 s al final ya cuenta».
  const s = sesion();
  const flojo = C.analisis({ ...s, muestras: s.muestras.map((x) => ({ ...x, w: Math.min(x.w, 150) })) }, { ftp: 180 });
  assert.ok(!flojo.cerca.some((x) => /sprint/i.test(`${x.titulo} ${x.detalle}`)), 'nunca pide un sprint extra');
}
