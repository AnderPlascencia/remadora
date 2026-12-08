// Cálculos de seguimiento: récords, comparación con la sesión anterior y progreso por periodo.
// Una muestra de sesión es { t, w, spm, split, dist, nivel, fc } con t en segundos activos.
import { DISTANCIAS_PREDICCION, enRango, esBloqueTrabajo, predecir as predecirPaul } from './entrenamientos.js';
import { fcMax5De, pctDePulso, refPulso } from './pulso.js';

// Resúmenes por sesión: récords y curva de potencia se piden muchas veces sobre las mismas muestras.
// Se guardan junto a la lista de muestras (si cambia la lista o crece, la clave ya no coincide); una sesión
// guardada de nuevo llega con otra lista, así que la caché se invalida sola.
const resumenes = new WeakMap();
function recordar(muestras, clave, calc) {
  if (!muestras || typeof muestras !== 'object') return calc();
  let m = resumenes.get(muestras);
  if (!m || m.largo !== muestras.length) { m = { largo: muestras.length, v: new Map() }; resumenes.set(muestras, m); }
  if (!m.v.has(clave)) m.v.set(clave, calc());
  return m.v.get(clave);
}

// Mayor potencia media sostenida durante `segs` segundos.
export function mejorPotencia(muestras, segs) {
  return recordar(muestras, `w${segs}`, () => calcMejorPotencia(muestras, segs));
}
function calcMejorPotencia(muestras, segs) {
  if (muestras.length < segs) return null;
  let suma = 0;
  let mejor = 0;
  for (let i = 0; i < muestras.length; i++) {
    suma += muestras[i].w;
    if (i >= segs) suma -= muestras[i - segs].w;
    if (i >= segs - 1) mejor = Math.max(mejor, suma / segs);
  }
  return Math.round(mejor);
}

// Menor tiempo (s) en el que se recorrieron `metros` dentro de la sesión.
export function mejorTiempo(muestras, metros) {
  return recordar(muestras, `t${metros}`, () => calcMejorTiempo(muestras, metros));
}
function calcMejorTiempo(muestras, metros) {
  let j = 0;
  let mejor = null;
  for (let i = 0; i < muestras.length; i++) {
    while (j < i && muestras[i].dist - muestras[j + 1].dist >= metros) j++;
    if (muestras[i].dist - muestras[j].dist >= metros) {
      const dt = muestras[i].t - muestras[j].t;
      if (mejor == null || dt < mejor) mejor = dt;
    }
  }
  return mejor;
}

// Etapa 23: con las muestras si están y, si no, con el resumen guardado (s.res, ver resumen.js).
const conM = (s) => !!s?.muestras?.length;
export const nMuestras = (s) => s?.muestras?.length || s?.res?.n || 0;
export const mejorTiempoDe = (s, metros) => (conM(s) ? mejorTiempo(s.muestras, metros) : s?.res?.t?.[metros] ?? null);
export const mejorPotenciaDe = (s, segs) => (conM(s) ? mejorPotencia(s.muestras, segs) : s?.res?.w?.[segs] ?? null);
export function segundosCon(s, cond) {
  let n = 0;
  if (conM(s)) { for (const x of s.muestras) if (cond(x.w)) n++; return n; }
  for (const [w, c] of s?.res?.hw || []) if (cond(w)) n += c;
  return n;
}
export const npDe = (s) => (conM(s) ? potenciaNormalizada(s.muestras) : s?.res?.np ?? 0);
export const factorIntensidadDe = (s, ftp) => (conM(s) ? factorIntensidad(s.muestras, ftp) : !ftp || nMuestras(s) < 30 ? null : dosDec(npDe(s) / ftp));

// Definición de récords. tipo 'tiempo': menor es mejor; 'valor': mayor es mejor.
export const RECORDS = [
  { clave: 't500', nombre: 'Mejor 500 m', tipo: 'tiempo', calc: (s) => mejorTiempoDe(s, 500) },
  { clave: 't2000', nombre: 'Mejor 2000 m', tipo: 'tiempo', calc: (s) => mejorTiempoDe(s, 2000) },
  { clave: 't5000', nombre: 'Mejor 5000 m', tipo: 'tiempo', calc: (s) => mejorTiempoDe(s, 5000) },
  { clave: 'w1', nombre: 'Potencia 1 min', tipo: 'valor', unidad: 'W', calc: (s) => mejorPotenciaDe(s, 60) },
  { clave: 'w5', nombre: 'Potencia 5 min', tipo: 'valor', unidad: 'W', calc: (s) => mejorPotenciaDe(s, 300) },
  { clave: 'w20', nombre: 'Potencia 20 min', tipo: 'valor', unidad: 'W', calc: (s) => mejorPotenciaDe(s, 1200) },
  { clave: 'wmax', nombre: 'Potencia máxima', tipo: 'valor', unidad: 'W', calc: (s) => s.wattsMax || null },
  { clave: 'dist', nombre: 'Sesión más larga', tipo: 'valor', unidad: 'm', calc: (s) => s.distancia || null },
];

const mejora = (r, nuevo, viejo) => viejo == null || (r.tipo === 'tiempo' ? nuevo < viejo : nuevo > viejo);

// Mejores marcas de una lista de sesiones: { clave: { valor, fecha, id } }
export function calcularRecords(sesiones) {
  const res = {};
  for (const s of sesiones) {
    for (const r of RECORDS) {
      const v = s.marcas?.[r.clave] ?? r.calc(s);
      if (v == null) continue;
      if (!res[r.clave] || mejora(r, v, res[r.clave].valor)) res[r.clave] = { valor: v, fecha: s.fecha, id: s.id };
    }
  }
  return res;
}

// Marcas de una sesión, para guardarlas con ella y no recalcularlas siempre.
export function marcasDeSesion(s) {
  const m = {};
  for (const r of RECORDS) {
    const v = r.calc(s);
    if (v != null) m[r.clave] = v;
  }
  return m;
}

// Récords que la sesión nueva supera respecto a las anteriores.
export function nuevosRecords(sesion, previas) {
  const antes = calcularRecords(previas);
  const marcas = sesion.marcas || marcasDeSesion(sesion);
  const lista = [];
  for (const r of RECORDS) {
    const v = marcas[r.clave];
    if (v == null) continue;
    const viejo = antes[r.clave]?.valor ?? null;
    if (mejora(r, v, viejo)) lista.push({ ...r, valor: v, anterior: viejo });
  }
  return lista;
}

// D-16: la voz nombra solo el récord principal (la primera vez en una distancia es «primera marca», no récord).
const ORDEN_VOZ = ['t2000', 't5000', 't500', 'w20', 'w5', 'w1', 'dist', 'wmax'];
const NOMBRE_VOZ = { t500: 'en 500 metros', t2000: 'en 2000 metros', t5000: 'en 5000 metros', w1: 'de potencia en 1 minuto', w5: 'de potencia en 5 minutos', w20: 'de potencia en 20 minutos', wmax: 'de potencia máxima', dist: 'de distancia' };
export function recordHablado(recs) {
  const r = ORDEN_VOZ.map((k) => recs.find((x) => x.clave === k && x.anterior != null)).find(Boolean);
  return r ? `Nuevo récord ${NOMBRE_VOZ[r.clave]}` : '';
}

// Diferencias con la última vez que se hizo el mismo entrenamiento (o null si no hay).
export function compararConAnterior(sesion, previas) {
  const anterior = previas
    .filter((p) => p.fecha < sesion.fecha && (p.entrenamiento || null) === (sesion.entrenamiento || null))
    .sort((a, b) => b.fecha - a.fecha)[0];
  if (!anterior) return null;
  const campos = [
    { clave: 'distancia', nombre: 'Distancia', unidad: 'm', mejor: 'mas' },
    { clave: 'wattsProm', nombre: 'Watts promedio', unidad: 'W', mejor: 'mas' },
    { clave: 'splitProm', nombre: 'Split promedio', unidad: 's', mejor: 'menos' },
    { clave: 'spmProm', nombre: 'Golpes/min', unidad: '', mejor: null },
    { clave: 'pctEnRango', nombre: 'En rango', unidad: '%', mejor: 'mas' },
    { clave: 'tiempoMeta', nombre: 'Tiempo a la meta', unidad: 's', mejor: 'menos' },
  ];
  const filas = [];
  for (const c of campos) {
    const a = anterior[c.clave];
    const b = sesion[c.clave];
    if (a == null || b == null || (c.clave === 'splitProm' && (!a || !b))) continue;
    const delta = b - a;
    const mejoro = c.mejor == null || delta === 0 ? null : (c.mejor === 'mas' ? delta > 0 : delta < 0);
    filas.push({ ...c, antes: a, ahora: b, delta, mejoro });
  }
  return { fecha: anterior.fecha, filas };
}

// Inicio de la semana (lunes 00:00) o del mes para una fecha.
export function inicioPeriodo(ms, periodo) {
  const d = new Date(ms);
  d.setHours(0, 0, 0, 0);
  if (periodo === 'mes') d.setDate(1);
  else d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d.getTime();
}

// Totales de los últimos n periodos, del más antiguo al actual.
export function resumenPeriodos(sesiones, periodo, n, ahora = Date.now()) {
  const res = [];
  let inicio = inicioPeriodo(ahora, periodo);
  for (let i = 0; i < n; i++) {
    res.unshift({ inicio, metros: 0, segundos: 0, sesiones: 0 });
    const d = new Date(inicio);
    if (periodo === 'mes') d.setMonth(d.getMonth() - 1);
    else d.setDate(d.getDate() - 7);
    inicio = d.getTime();
  }
  for (const s of sesiones) {
    const k = inicioPeriodo(s.fecha, periodo);
    const p = res.find((x) => x.inicio === k);
    if (!p) continue;
    p.metros += s.distancia || 0;
    p.segundos += s.duracion || 0;
    p.sesiones += 1;
  }
  return res;
}

// Días seguidos con al menos una sesión, contando hasta hoy (o ayer si hoy aún no hay).
export function racha(sesiones, ahora = Date.now()) {
  const dias = new Set(sesiones.map((s) => new Date(s.fecha).toDateString()));
  const d = new Date(ahora);
  if (!dias.has(d.toDateString())) d.setDate(d.getDate() - 1);
  let n = 0;
  while (dias.has(d.toDateString())) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

// Semanas seguidas (de lunes a domingo) con al menos una sesión. La semana actual cuenta si ya remaste;
// si aún no, la racha sigue viva desde la semana pasada. Sirve a quien rema en días alternos.
export function rachaSemanas(sesiones, ahora = Date.now()) {
  const semanas = new Set(sesiones.map((s) => inicioPeriodo(s.fecha, 'semana')));
  const d = new Date(inicioPeriodo(ahora, 'semana'));
  if (!semanas.has(d.getTime())) d.setDate(d.getDate() - 7);
  let n = 0;
  while (semanas.has(d.getTime())) {
    n++;
    d.setDate(d.getDate() - 7);
  }
  return n;
}

// ---------- Resumen por intervalo y parciales ----------

// Una fila por intervalo con promedios y % del tiempo en rango. bloques ya con duración real en segundos.
export function resumenIntervalos(sesion) {
  if (!sesion.bloques) return [];
  const filas = [];
  let desde = 0;
  for (const b of sesion.bloques) {
    const hasta = desde + b.duracion;
    const tramo = sesion.muestras.filter((x) => x.t > desde && x.t <= hasta);
    if (tramo.length) {
      const prom = (k) => Math.round(tramo.reduce((a, x) => a + (x[k] || 0), 0) / tramo.length);
      const conSplit = tramo.filter((x) => x.split > 0);
      const juzgados = tramo.map((x) => enRango(b, x.w, x.spm, 0, x.split, x.fc)).filter(Boolean);
      filas.push({
        nombre: b.nombre || 'Intervalo',
        bloque: b,
        segundos: tramo.length,
        metros: tramo.at(-1).dist - (sesion.muestras.find((x) => x.t > desde)?.dist ?? 0),
        w: prom('w'),
        spm: prom('spm'),
        fc: tramo.some((x) => x.fc) ? prom('fc') : 0,
        split: conSplit.length ? Math.round(conSplit.reduce((a, x) => a + x.split, 0) / conSplit.length) : 0,
        pctRango: juzgados.length ? Math.round((100 * juzgados.filter((r) => r === 'dentro').length) / juzgados.length) : null,
      });
    }
    desde = hasta;
  }
  return filas;
}

// Parciales cada `cada` metros: tiempo, split, watts y golpes de cada tramo.
export function parciales(muestras, cada = 500) {
  const res = [];
  let inicio = { t: 0, dist: 0 };
  let tramo = [];
  for (const x of muestras) {
    tramo.push(x);
    if (x.dist - inicio.dist >= cada) {
      const t = x.t - inicio.t;
      res.push({
        n: res.length + 1,
        metros: (res.length + 1) * cada,
        tiempo: t,
        split: Math.round((t * 500) / (x.dist - inicio.dist)),
        w: Math.round(tramo.reduce((a, y) => a + y.w, 0) / tramo.length),
        spm: Math.round(tramo.reduce((a, y) => a + y.spm, 0) / tramo.length),
      });
      inicio = { t: x.t, dist: inicio.dist + cada };
      tramo = [];
    }
  }
  return res;
}

// ---------- Carga y forma ----------

// Potencia normalizada: media móvil de 30 s elevada a la 4, promediada y con raíz cuarta.
export function potenciaNormalizada(muestras) {
  if (muestras.length < 30) return muestras.length ? Math.round(muestras.reduce((a, x) => a + x.w, 0) / muestras.length) : 0;
  let suma = 0;
  let acum = 0;
  let n = 0;
  for (let i = 0; i < muestras.length; i++) {
    suma += muestras[i].w;
    if (i >= 30) suma -= muestras[i - 30].w;
    if (i >= 29) { acum += (suma / 30) ** 4; n++; }
  }
  return Math.round((acum / n) ** 0.25);
}

// Estrés de la sesión (100 = una hora a tu FTP).
export function estres(sesion, ftp) {
  if (!ftp || !nMuestras(sesion)) return null;
  const np = npDe(sesion);
  const intensidad = np / ftp;
  return Math.round(((sesion.duracion * np * intensidad) / (ftp * 3600)) * 100);
}

// ---------- Carga para todos: sRPE ----------
// sRPE = tu esfuerzo (escala CR10, de 1 a 10) × minutos. Una hora a tu FTP se siente como un 7 y vale 100 de carga
// (como el TSS), así que de serie 1 punto de sRPE ≈ 0,24 de carga. Con sesiones que tienen las dos (watts y esfuerzo)
// se calibra a ti: la mediana de carga ÷ sRPE de al menos 3 sesiones.
export const FACTOR_SRPE = 0.24;
export const FACTOR_SRPE_MIN = 0.12;
export const FACTOR_SRPE_MAX = 0.45;
// Watts fiables: hay muestras y al menos la mitad tienen watts (una consola que no los manda deja todo en 0).
export function wattsFiables(s) {
  const n = nMuestras(s);
  if (!n) return false;
  return (conM(s) ? s.muestras.filter((x) => x.w > 0).length : s.res.conW) >= n / 2;
}
export const srpe = (s) => { const r = rpeDe(s); return r ? (r * (s.duracion || 0)) / 60 : null; };
export function factorSrpe(sesiones, ftp) {
  const r = (sesiones || []).map((s) => {
    const e = rpeSentido(s) && wattsFiables(s) ? estres(s, s.ftp || ftp) : null;
    return e > 0 ? e / srpe(s) : null;
  }).filter((x) => x > 0).sort((a, b) => a - b);
  if (r.length < 3) return FACTOR_SRPE;
  return Math.min(FACTOR_SRPE_MAX, Math.max(FACTOR_SRPE_MIN, r[Math.floor(r.length / 2)]));
}
// Carga de una sesión y de dónde sale: 'potencia' (watts y FTP), 'esfuerzo' (sRPE) o null si no se sabe.
// La guardada (s.estres) vale si es mayor que 0 o si no hay muestras para comprobar los watts.
export function cargaDe(s, ftp, factor = FACTOR_SRPE) {
  if (!s) return { valor: null, fuente: null };
  if (s.estres > 0 || (s.estres === 0 && !nMuestras(s) && !rpeDe(s))) return { valor: s.estres, fuente: 'potencia' };
  const f = s.ftp || ftp;
  if (f && wattsFiables(s)) {
    const v = estres(s, f);
    if (v > 0) return { valor: v, fuente: 'potencia' };
  }
  const r = srpe(s);
  if (r) return { valor: Math.round(r * factor), fuente: 'esfuerzo' };
  return { valor: null, fuente: null };
}

export const claveDia = (ms) => {
  const d = new Date(ms);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

// Forma: condición (promedio de 42 días), fatiga (7 días) y frescura (condición − fatiga) de los últimos `dias`.
// La carga de cada día sale de los watts y, si no hay FTP o watts fiables, del esfuerzo que marcaste (sRPE).
export function forma(sesiones, ftp, dias = 60, ahora = Date.now()) {
  const porDia = new Map();
  let primero = ahora;
  const k = factorSrpe(sesiones, ftp);
  for (const s of sesiones) {
    const v = cargaDe(s, ftp, k).valor;
    if (v == null) continue;
    const dia = claveDia(s.fecha);
    porDia.set(dia, (porDia.get(dia) || 0) + v);
    primero = Math.min(primero, s.fecha);
  }
  const res = [];
  let ctl = 0;
  let atl = 0;
  // Ronda 2 (E2): la condición y la fatiga arrancan con tu carga diaria media de las 2 primeras semanas, no en 0.
  // Arrancando en 0, con la misma carga cada semana el ratio salía 1,6 a las 5 semanas y 1,26 a las 8, y la app
  // cambiaba tu dura por un fondo («tu carga se disparó») sin que hubieras subido nada.
  const diaPrimero = porDia.size ? claveDia(primero) : null;
  let sembrado = false;
  const d = new Date(Math.min(primero, ahora - dias * 864e5));
  d.setHours(12, 0, 0, 0);
  const fin = new Date(ahora);
  fin.setHours(12, 0, 0, 0);
  while (d <= fin) {
    const clave = claveDia(d.getTime());
    if (!sembrado && diaPrimero && clave >= diaPrimero) {
      sembrado = true;
      const desde = new Date(d);
      const n = Math.max(1, Math.min(14, Math.round((fin - desde) / 864e5) + 1));
      let suma = 0;
      for (let i = 0; i < n; i++) { suma += porDia.get(claveDia(desde.getTime())) || 0; desde.setDate(desde.getDate() + 1); }
      ctl = atl = suma / n;
    }
    const carga = porDia.get(clave) || 0;
    const tsb = ctl - atl;
    ctl += (carga - ctl) / 42;
    atl += (carga - atl) / 7;
    res.push({ dia: clave, carga, condicion: Math.round(ctl), fatiga: Math.round(atl), frescura: Math.round(tsb) });
    d.setDate(d.getDate() + 1);
  }
  return res.slice(-dias);
}

// ---------- Pulso ----------

export const ZONAS_FC = [
  { n: 1, nombre: 'Muy suave', min: 50, max: 60 },
  { n: 2, nombre: 'Suave', min: 60, max: 70 },
  { n: 3, nombre: 'Moderada', min: 70, max: 80 },
  { n: 4, nombre: 'Intensa', min: 80, max: 90 },
  { n: 5, nombre: 'Máxima', min: 90, max: 100 },
];

// Las zonas son % de tu reserva de pulso (ref = { max, reposo }); sin pulso en reposo, con uno supuesto (pulso.js).
export function zonaFc(fc, ref) {
  const pct = pctDePulso(fc, ref);
  if (pct == null || pct < 50) return null;
  return ZONAS_FC.find((z) => pct < z.max) || ZONAS_FC.at(-1);
}

// Segundos en cada zona de pulso [z1..z5].
export function tiempoEnZonasFc(muestras, ref) {
  const res = [0, 0, 0, 0, 0];
  for (const x of muestras) {
    const z = zonaFc(x.fc, ref);
    if (z) res[z.n - 1] += 1;
  }
  return res;
}

// ---------- Técnica ----------

export function tecnica(s) {
  return {
    metrosPorPalada: s.paladas ? Math.round((100 * s.distancia) / s.paladas) / 100 : null,
    joulesPorPalada: s.spmProm ? Math.round((s.wattsProm * 60) / s.spmProm) : null,
    wattsPorLatido: s.fcProm ? Math.round((100 * s.wattsProm) / s.fcProm) / 100 : null,
  };
}

// Piernas cansadas (etapa 27): dentro de un bloque de trabajo de 4 min o más (o el cuerpo de un remo libre de
// 20 min), el trabajo por palada del último tercio cae un 10 % o más frente al primero mientras los watts se
// sostienen (bajan menos de un 5 %): se mantuvo la potencia subiendo la cadencia porque las piernas empujan menos.
// Devuelve { ini, fin (s), caida (%) } del tramo con más caída, o null.
export function piernasCansadas(s) {
  const m = s?.muestras;
  if (!m?.length) return null;
  const tramos = [];
  if (s.bloques?.length) {
    let t = 0;
    for (const b of s.bloques) { const ini = t; t += b.duracion || 0; if (esBloqueTrabajo(b) && b.metrica && (b.duracion || 0) >= 240) tramos.push([ini, t]); }
  } else if ((s.duracion || 0) >= 1200) tramos.push([300, m.at(-1).t]);
  let peor = null;
  for (const [ini, fin] of tramos) {
    const dentro = m.filter((x) => x.t > ini && x.t <= fin && x.w > 0 && x.spm > 0);
    if (dentro.length < 180) continue;
    const tercio = Math.floor(dentro.length / 3);
    const parte = (l) => ({ w: media(l.map((x) => x.w)), j: media(l.map((x) => (x.w * 60) / x.spm)) });
    const a = parte(dentro.slice(0, tercio));
    const b = parte(dentro.slice(-tercio));
    const caida = Math.round((100 * (a.j - b.j)) / a.j);
    if (caida >= 10 && b.w >= a.w * 0.95 && (!peor || caida > peor.caida)) peor = { ini, fin, caida };
  }
  return peor;
}

// ---------- Fantasma ----------

// Distancia de una sesión guardada en el segundo t (interpolada). Si ya terminó, su distancia final.
export function distanciaEn(muestras, t) {
  if (!muestras?.length) return 0;
  if (t >= muestras.at(-1).t) return muestras.at(-1).dist;
  let lo = 0;
  let hi = muestras.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (muestras[mid].t <= t) lo = mid; else hi = mid;
  }
  const a = muestras[lo];
  const b = muestras[hi];
  if (t <= a.t) return a.dist * (t / (a.t || 1));
  return a.dist + ((b.dist - a.dist) * (t - a.t)) / (b.t - a.t || 1);
}

// Sesión rival para el mismo entrenamiento: la anterior o la mejor.
// 'pasado' (etapa 32): tu misma sesión de hace 6 a 8 semanas, la más cercana a 7, para ver cuánto mejoraste.
export const SEMANAS_PASADO = [6, 8];
export function elegirRival(sesiones, nombre, modo, ahora = Date.now()) {
  const mismas = sesiones.filter((s) => (s.entrenamiento || null) === (nombre || null) && nMuestras(s));
  if (!mismas.length || !modo) return null;
  if (modo === 'anterior') return mismas.sort((a, b) => b.fecha - a.fecha)[0];
  if (modo === 'pasado') {
    const sem = (s) => (ahora - s.fecha) / (7 * 864e5);
    return mismas.filter((s) => sem(s) >= SEMANAS_PASADO[0] && sem(s) <= SEMANAS_PASADO[1]).sort((a, b) => Math.abs(sem(a) - 7) - Math.abs(sem(b) - 7))[0] || null;
  }
  const conMeta = mismas.filter((s) => s.tiempoMeta != null);
  if (conMeta.length) return conMeta.sort((a, b) => a.tiempoMeta - b.tiempoMeta)[0];
  return mismas.sort((a, b) => b.distancia / b.duracion - a.distancia / a.duracion)[0];
}

// ---------- Insignias ----------
// Cada insignia: { clave, nombre, detalle, ganada, fecha? }. Se calcula con todo el historial.
// como: qué hacer, con verbo y meta; unidad: la del avance («3 de 5 km»).
export const INSIGNIAS = [
  { clave: 'primera', nombre: 'Primera palada', detalle: 'Guarda tu primera sesión de remo', meta: 1, unidad: 'sesión' },
  { clave: 'km5', nombre: '5 km de una', detalle: 'Rema 5 km en una sola sesión', meta: 5, unidad: 'km' },
  { clave: 'km10', nombre: '10 km de una', detalle: 'Rema 10 km en una sola sesión', meta: 10, unidad: 'km' },
  { clave: 'min30', nombre: 'Media hora', detalle: 'Rema 30 minutos en una sola sesión', meta: 30, unidad: 'min' },
  { clave: 'ses10', nombre: 'Constancia', detalle: 'Completa 10 sesiones', meta: 10, unidad: 'sesiones' },
  { clave: 'ses50', nombre: 'Veterano', detalle: 'Completa 50 sesiones', meta: 50, unidad: 'sesiones' },
  { clave: 'tot100', nombre: '100 km', detalle: 'Rema 100 km en total', meta: 100, unidad: 'km' },
  { clave: 'racha7', nombre: 'Semana perfecta', detalle: 'Cumple todas las sesiones de una semana de tu plan (cuenta al cerrar la semana)' },
  { clave: 'fantasma', nombre: 'Cazafantasmas', detalle: 'Gana una carrera contra un fantasma', meta: 1, unidad: 'carrera' },
  { clave: 'avanzado', nombre: 'Rival avanzado', detalle: 'Gana una carrera en dificultad Alta mar', meta: 1, unidad: 'carrera' },
  { clave: 'mejor3', nombre: 'Más rápido que al empezar', detalle: 'Rema 2000 m un 3 % más rápido que tu primer 2000 m', meta: 3, unidad: '%' },
  { clave: 'mejor6', nombre: 'Otro remero en 2000 m', detalle: 'Rema 2000 m un 6 % más rápido que tu primer 2000 m', meta: 6, unidad: '%' },
  // Retiradas (etapa 18): eran tiempos fijos de Concept2 y la RW200 mide otros watts. Solo las gana una sesión de antes
  // de SOLO_TU_DESDE y solo se ven si ya las tienes.
  { clave: 'sub8', nombre: 'Bajo 8 minutos', detalle: 'Rema 2000 m en menos de 8:00 (insignia retirada)', retirada: true },
  { clave: 'sub7', nombre: 'Bajo 7 minutos', detalle: 'Rema 2000 m en menos de 7:00 (insignia retirada)', retirada: true },
];
// Desde este día las marcas se miden contra ti mismo (tu primer 2000 m), no contra tiempos de Concept2.
export const SOLO_TU_DESDE = '2026-11-24';
// Cuánto bajaste tu primer 2000 m, en % (0 si aún no hay dos). primero: tu primer 2000 m; mejor: el mejor hasta hoy.
export const mejoraPct = (primero, mejor) => (primero > 0 && mejor > 0 ? Math.max(0, ((primero - mejor) / primero) * 100) : 0);

// «Semana perfecta» era 7 días seguidos remando (empujaba a no descansar); desde UNA_RACHA_DESDE es completar una
// semana entera del plan (primeraSemanaPlan: la fecha en que se cobró la primera, de estadoJuego().racha). Las que
// ya se ganaron con 7 días seguidos se conservan.
const UNA_RACHA_DESDE = '2026-11-22';
export function insignias(sesiones, { primeraSemanaPlan = null } = {}) {
  const orden = [...sesiones].sort((a, b) => a.fecha - b.fecha);
  const ganadas = {};
  let total = 0;
  const dias = new Set();
  let primer2k = null;
  let mejor2k = null;
  let kmMax = 0;
  let minMax = 0;
  const marca = (clave, s) => { if (!ganadas[clave]) ganadas[clave] = s.fecha; };
  orden.forEach((s, i) => {
    total += s.distancia || 0;
    kmMax = Math.max(kmMax, (s.distancia || 0) / 1000);
    minMax = Math.max(minMax, (s.duracion || 0) / 60);
    marca('primera', s);
    if (s.distancia >= 5000) marca('km5', s);
    if (s.distancia >= 10000) marca('km10', s);
    if (s.duracion >= 1800) marca('min30', s);
    if (i + 1 >= 10) marca('ses10', s);
    if (i + 1 >= 50) marca('ses50', s);
    if (total >= 100000) marca('tot100', s);
    const rivales = s.carreraSinTerminar ? [] : s.rivales || (s.rival ? [s.rival] : []);
    if (rivales.some((r) => r.diferencia > 0)) marca('fantasma', s);
    // Los rivales de antes tenían nivel «avanzado»; desde los rivales a la medida, lo difícil es ganar en Alta mar.
    if (rivales.some((r) => (r.nivel === 'avanzado' || r.dificultad === 'altamar') && r.diferencia > 0)) marca('avanzado', s);
    const t2k = nMuestras(s) ? mejorTiempoDe(s, 2000) : null;
    const antes = claveDia(s.fecha) < SOLO_TU_DESDE;
    if (antes && t2k && t2k < 480) marca('sub8', s);
    if (antes && t2k && t2k < 420) marca('sub7', s);
    if (t2k) {
      primer2k ??= t2k;
      mejor2k = Math.min(mejor2k ?? t2k, t2k);
      if (!antes && mejoraPct(primer2k, mejor2k) >= 3) marca('mejor3', s);
      if (!antes && mejoraPct(primer2k, mejor2k) >= 6) marca('mejor6', s);
    }
    dias.add(claveDia(s.fecha));
    let n = 0;
    for (let d = new Date(`${claveDia(s.fecha)}T12:00`); dias.has(claveDia(d.getTime())); d = new Date(d.getTime() - 864e5)) n++;
    if (n >= 7 && claveDia(s.fecha) < UNA_RACHA_DESDE) marca('racha7', s);
  });
  if (primeraSemanaPlan != null && !ganadas.racha7) ganadas.racha7 = primeraSemanaPlan;
  const mejora = (n) => (primer2k && mejor2k && claveDia(Date.now()) >= SOLO_TU_DESDE ? Math.min(n, mejoraPct(primer2k, mejor2k)) : 0);
  const valor = { primera: orden.length, km5: kmMax, km10: kmMax, min30: minMax, ses10: orden.length, ses50: orden.length, tot100: total / 1000, mejor3: mejora(3), mejor6: mejora(6) };
  return INSIGNIAS.filter((x) => !x.retirada || ganadas[x.clave]).map(({ retirada, ...x }) => ({
    ...x, ganada: !!ganadas[x.clave], fecha: ganadas[x.clave] ?? null, ...(x.meta ? { valor: Math.min(x.meta, valor[x.clave] ?? 0) } : {}),
  }));
}

// Recomendación del día según la frescura (condición − fatiga).
export function recomendacion(sesiones, ftp, ahora = Date.now()) {
  if (!ftp || !sesiones.length) return null;
  const hoy = forma(sesiones, ftp, 42, ahora).at(-1);
  if (!hoy || (hoy.condicion === 0 && hoy.fatiga === 0)) return null;
  const f = hoy.frescura;
  if (f < -25) return { tipo: 'descanso', texto: 'Mucha fatiga acumulada: hoy toca descanso o 20 min muy suaves.', frescura: f };
  if (f < -10) return { tipo: 'suave', texto: 'Algo de fatiga: rema suave en zona 2 (Resistencia).', frescura: f };
  if (f > 10) return { tipo: 'fuerte', texto: 'Estás fresco: buen día para una prueba o intervalos fuertes.', frescura: f };
  return { tipo: 'normal', texto: 'Vas equilibrado: cualquier entrenamiento te queda bien.', frescura: f };
}

// FTP sugerido por una sesión sin prueba formal: 95 % de los mejores 20 min (si duró al menos 20 min).
export function ftpSugerido(sesion) {
  const p20 = mejorPotenciaDe(sesion, 1200);
  return p20 ? Math.round(p20 * 0.95) : null;
}

// Metros nuevos según el contador de distancia de la consola, leído una vez por segundo.
// Se protege de lecturas falsas (por ejemplo al pausar, la consola puede mandar 0 y luego volver a su cifra):
//  - si el contador baja a casi 0, la consola se reinició y se cuenta desde ahí;
//  - si baja a otra cifra, o sube más de lo que se puede remar en un segundo, no suma nada y solo se resincroniza.
export const MAX_M_POR_SEGUNDO = 25;
// `seg` son los segundos desde la última lectura que cambió: si la consola se atrasa y luego se pone al día de golpe
// (por ejemplo 24 m tras 7 s casi sin avanzar), se aceptan hasta 25 m por cada uno de esos segundos (máximo 8).
export const MAX_SEG_ATRASO = 8;
export function metrosNuevos(previa, lectura, seg = 1) {
  if (lectura == null) return 0;
  if (previa == null) return 0;
  const d = lectura - previa;
  const max = MAX_M_POR_SEGUNDO * Math.min(MAX_SEG_ATRASO, Math.max(1, seg || 1));
  if (d >= 0) return d <= max ? d : 0;
  return lectura <= MAX_M_POR_SEGUNDO ? lectura : 0;
}

// Instante en que se cruzó la meta entre dos lecturas por segundo (t-1 → t), con una décima:
// sin esto la meta se marcaba hasta el segundo siguiente.
export function instanteMeta(t, previo, actual, meta) {
  if (!(actual > previo) || previo >= meta) return t;
  const f = Math.min(1, Math.max(0, (meta - previo) / (actual - previo)));
  return Math.round((t - 1 + f) * 10) / 10;
}

// Segundos en pausa de una sesión, con la lista de pausas guardada ({ ini, fin } en ms).
export function tiempoParado(pausas) {
  if (!Array.isArray(pausas)) return 0;
  return Math.round(pausas.reduce((a, p) => a + (p.fin > p.ini ? p.fin - p.ini : 0), 0) / 1000);
}

// Repara una sesión guardada con saltos falsos de distancia (la consola llegó a mandar cientos de metros en un segundo).
// Entre dos muestras seguidas no se puede avanzar más de SALTO_MAX m ni retroceder; esos tramos no suman.
// Devuelve la sesión corregida o null si no tenía saltos.
export const SALTO_MAX = 50;
export function repararSaltos(s) {
  const m = s?.muestras || [];
  if (m.length < 2) return null;
  let previa = 0;
  let nueva = 0;
  let primerSalto = null;
  const muestras = m.map((x) => {
    const d = x.dist - previa;
    previa = x.dist;
    if (d < 0 || d > SALTO_MAX) primerSalto ??= x.t;
    else nueva += d;
    return { ...x, dist: Math.round(nueva) };
  });
  const quitado = (m.at(-1).dist || 0) - muestras.at(-1).dist;
  if (primerSalto == null || quitado < 1) return null;
  const ajustar = (r) => (r && r.diferencia != null ? { ...r, diferencia: Math.round(r.diferencia - quitado) } : r);
  const r = {
    ...s,
    muestras,
    distancia: muestras.at(-1).dist,
    distanciaOriginal: s.distanciaOriginal ?? s.distancia,
    reparada: true,
    // Si la meta se "cumplió" con el salto, no cuenta.
    tiempoMeta: s.tiempoMeta != null && primerSalto <= s.tiempoMeta ? null : s.tiempoMeta,
  };
  // Sin meta cumplida, la carrera queda sin terminar: no da victoria ni XP.
  if (debeQuedarSinTerminar(r)) r.carreraSinTerminar = true;
  if (s.rival) r.rival = ajustar(s.rival);
  if (s.rivales) r.rivales = s.rivales.map(ajustar);
  if (s.referencias) r.referencias = s.referencias.map(ajustar);
  r.marcas = marcasDeSesion(r);
  return r;
}

// Una sesión reparada de un entrenamiento que ya no llega a la meta no puede contar la carrera como ganada.
const tieneRivales = (s) => !!(s.rival || s.rivales?.length);
export function debeQuedarSinTerminar(s) {
  return !!(s?.reparada && s.entrenamiento && s.tiempoMeta == null && tieneRivales(s) && !s.carreraSinTerminar);
}

// ---------- Distancia según la potencia ----------
// La consola suma ~20 % más metros de los que dan sus propios watts y su ritmo (W = 2,8 · v³).
// Los fantasmas avanzan con esa fórmula, así que tu distancia también: v = ∛(W / 2,8) m/s por cada segundo remado.
export const metrosPorWatts = (w) => (w > 0 ? Math.cbrt(w / 2.8) : 0);

// Pasa una sesión guardada con la distancia de la consola a la distancia según watts (una sola vez).
// Conserva la de la consola en `distanciaConsola`, recalcula las marcas y corrige la diferencia con
// cada fantasma restando los metros que sobraban en el momento en que se decidió la carrera.
// El tiempo de meta no cambia: la sesión se cumplió con las reglas de entonces. Devuelve null si no hay nada que pasar.
export function distanciaPorWatts(s) {
  const m = s?.muestras;
  if (!m?.length || s.distFuente === 'watts') return null;
  let d = 0;
  const muestras = m.map((x) => {
    d += metrosPorWatts(x.w);
    return { ...x, dist: Math.round(d) };
  });
  const T = s.tiempoMeta ?? m.at(-1).t;
  const sobra = distanciaEn(m, T) - distanciaEn(muestras, T);
  const ajustar = (x) => (x && x.diferencia != null ? { ...x, diferencia: Math.round(x.diferencia - sobra) } : x);
  const r = {
    ...s,
    muestras,
    distancia: muestras.at(-1).dist,
    distanciaConsola: s.distanciaConsola ?? s.distancia,
    distFuente: 'watts',
  };
  if (s.rival) r.rival = ajustar(s.rival);
  if (s.rivales) r.rivales = s.rivales.map(ajustar);
  if (s.referencias) r.referencias = s.referencias.map(ajustar);
  r.marcas = marcasDeSesion(r);
  return r;
}

// Esfuerzo (1–10) a partir del pulso, con el TRIMP de Edwards: el tiempo en cada zona pesa de 1 a 5, así que la
// media de esos pesos da la base (zona 2 → 4, zona 3 → 6, zona 4 → 8). Las series no se diluyen con sus descansos:
// 5 min en zona 5 ya son un 8, 10 min en zona 4 o más un 7 y 20 min un 8. Una sesión larga a buen pulso suma 1.
// ref: pulso máximo o { max, reposo } (con reposo, por reserva de pulso). Hace falta pulso en al menos el 60 % de
// la sesión y 5 minutos con dato; si no, null. pct: pulso medio como % del máximo (para el texto).
export function esfuerzoPorPulso(muestras, ref, { corta = false } = {}) {
  const r = refPulso(ref);
  if (!r.max || !muestras?.length) return null;
  const con = muestras.filter((x) => x.fc > 0);
  if (con.length < muestras.length * 0.6) return null;
  if (con.length < 300) return corta ? esfuerzoCorto(con, r) : null;
  const z = tiempoEnZonasFc(con, r);
  const fuera = con.length - z.reduce((a, x) => a + x, 0); // por debajo de la zona 1: pesa 0,5
  const trimp = z.reduce((a, x, i) => a + x * (i + 1), 0) + fuera * 0.5;
  let rpe = Math.round((2 * trimp) / con.length);
  const fuerte = z[3] + z[4];
  if (z[4] >= 300 || fuerte >= 1200) rpe = Math.max(rpe, 8);
  else if (fuerte >= 600) rpe = Math.max(rpe, 7);
  else if (fuerte >= 300) rpe = Math.max(rpe, 6);
  if (muestras.length > 2700 && trimp / con.length >= 2) rpe += 1;
  const pct = (100 * con.reduce((a, x) => a + x.fc, 0)) / con.length / r.max;
  return { rpe: Math.max(1, Math.min(10, rpe)), pct: Math.round(pct), trimp: Math.round(trimp / 60) };
}
// F9: meta corta a tope: esfuerzo por el pico de pulso (desde el 85 % del máximo, con 1 min de pulso).
function esfuerzoCorto(con, r) {
  if (con.length < 60) return null;
  const pico = Math.max(...con.map((x) => x.fc));
  const pctPico = (100 * pico) / r.max;
  if (pctPico < 85) return null;
  const rpe = pctPico >= 95 ? 10 : pctPico >= 92 ? 9 : pctPico >= 88 ? 8 : 7;
  const pct = (100 * con.reduce((a, x) => a + x.fc, 0)) / con.length / r.max;
  const trimp = tiempoEnZonasFc(con, r).reduce((a, x, i) => a + x * (i + 1), 0);
  return { rpe, pct: Math.round(pct), trimp: Math.round(trimp / 60) };
}
// E-5 (E17): pulso medio de los bloques de trabajo, en % de tu máximo (null sin bloques, sin pulso o con menos de
// 1 min con pulso). Con él los rangos pueden subir aunque no marques tu esfuerzo.
export function pulsoTrabajoPct(muestras, bloques, max) {
  if (!max || !bloques?.length || !muestras?.length) return null;
  const tramos = [];
  let t = 0;
  for (const b of bloques) { const ini = t; t += b.duracion || 0; if (esBloqueTrabajo(b) && b.duracion) tramos.push([ini, t]); }
  const fc = muestras.filter((x) => x.fc > 0 && tramos.some(([a, z]) => x.t > a && x.t <= z)).map((x) => x.fc);
  return fc.length >= 60 ? Math.round((100 * media(fc)) / max) : null;
}
// El RPE que diste tú (null si no lo marcaste): es el que deciden la adaptación y las reglas de fatiga.
// Las sesiones de antes de la 0.77 guardaban el del pulso en `rpe` con rpeFuente 'pulso'; ahora va en `rpePulso`.
export const rpeSentido = (s) => (s?.rpe > 0 && s.rpeFuente !== 'pulso' ? s.rpe : null);
export const rpePulsoDe = (s) => s?.rpePulso ?? (s?.rpeFuente === 'pulso' && s.rpe > 0 ? s.rpe : null);
// Para mostrar: el tuyo y, si no lo diste, el del pulso.
export const rpeDe = (s) => rpeSentido(s) ?? rpePulsoDe(s);

// ---------- Métricas avanzadas: potencia ----------
// Muestras a 1 Hz. Las funciones devuelven null cuando no hay datos suficientes para que la cifra signifique algo.

const media = (xs) => (xs.length ? xs.reduce((a, x) => a + x, 0) / xs.length : 0);
const dosDec = (x) => Math.round(x * 100) / 100;

// Índice de variabilidad: potencia normalizada / media. 1,00–1,05 = esfuerzo parejo; más alto = tirones.
export function variabilidadPotencia(muestras) {
  if (!muestras || muestras.length < 30) return null;
  const prom = media(muestras.map((x) => x.w));
  return prom ? dosDec(potenciaNormalizada(muestras) / prom) : null;
}

// Factor de intensidad: potencia normalizada / FTP (0,75 suave, 1,0 una prueba de una hora).
export function factorIntensidad(muestras, ftp) {
  if (!ftp || !muestras || muestras.length < 30) return null;
  return dosDec(potenciaNormalizada(muestras) / ftp);
}

// Trabajo mecánico entregado al volante, en kJ.
export function trabajoKj(muestras) {
  return Math.round((muestras || []).reduce((a, x) => a + (x.w || 0), 0) / 1000);
}
// Calorías que cuesta ese trabajo: el cuerpo rinde un 20 % más o menos, así que 1 kJ en el volante ≈ 1,2 kcal.
export const KCAL_POR_KJ = 1.2;
export const kcalDeKj = (kj) => Math.round((kj || 0) * KCAL_POR_KJ);

// Bandas clásicas del remo, en % del FTP, con su split en la RW200 (W = 2,8 / (s/m)³).
// Sirven de guía: los watts y el split de la RW200 no se comparan con los de un Concept2.
export const BANDAS_REMO = [
  { clave: 'UT2', nombre: 'Fondo suave', min: 56, max: 75 },
  { clave: 'UT1', nombre: 'Fondo firme', min: 76, max: 87 },
  { clave: 'AT', nombre: 'Umbral', min: 88, max: 100 },
  { clave: 'TR', nombre: 'Transporte de oxígeno (VO₂)', min: 101, max: 115 },
  { clave: 'AN', nombre: 'Anaeróbico', min: 116, max: 150 },
];
const splitDeW = (w) => Math.round(500 * (2.8 / w) ** (1 / 3));
// Cada banda con sus watts y su split (el split rápido va con los watts altos).
export const bandasRemo = (ftp) => BANDAS_REMO.map((b) => ({
  ...b,
  ...(ftp > 0 ? { wMin: Math.round((ftp * b.min) / 100), wMax: Math.round((ftp * b.max) / 100), splitRapido: splitDeW((ftp * b.max) / 100), splitLento: splitDeW((ftp * b.min) / 100) } : {}),
}));

// FTP que da una sesión sin ser una prueba: el 95 % de tu mejor tramo de 20 min o, si no llega, el 90 % del de 10 min
// (la media de toda la sesión lo hundía con el calentamiento y los descansos). Sin muestras, con su media.
// Las de menos de 10 min no cuentan: un 500 m va al 140 % del FTP o más y lo inflaba.
export function ftpDeSesion(s) {
  if (!s || (s.duracion || 0) < 600) return 0;
  const n = nMuestras(s);
  const p20 = n ? mejorPotenciaDe(s, 1200) : null;
  if (p20) return p20 * 0.95;
  const p10 = n ? mejorPotenciaDe(s, 600) : null;
  if (p10) return p10 * 0.9;
  return s.wattsProm > 0 ? s.wattsProm * ((s.duracion || 0) >= 1200 ? 0.95 : 0.9) : 0;
}
// FTP aproximado sin prueba, con tus últimas 20 sesiones (por fecha, sin importar el orden de la lista): la mediana
// de las 3 mejores, así un día bueno (o un dato raro de la consola) no lo infla.
export function ftpEstimadoDe(sesiones) {
  const w = [...(sesiones || [])].sort((a, b) => a.fecha - b.fecha).slice(-20).map(ftpDeSesion).filter((x) => x > 0);
  if (!w.length) return 0;
  const tres = w.sort((a, b) => b - a).slice(0, 3);
  return Math.round(tres[Math.floor(tres.length / 2)]);
}

// Calibración honesta (E-1, E4): ¿la sesión tuvo un tramo exigente? Esfuerzo sentido o por pulso de 7 o más, pulso
// medio ≥ 85 % del máximo, o watts que no bajan del FTP que tienes. Un fondo suave no lo es.
export function esExigente(s, ftp) {
  if (!s) return false;
  if ((s.rpe || 0) >= 7 || (s.rpePulso || 0) >= 7 || (s.rpePct || 0) >= 85) return true;
  return !(ftp > 0) || ftpDeSesion(s) >= ftp;
}
// El FTP que deja una sesión de 10 min o más cuando no tienes uno de prueba (o null si no cambia).
//  · Sin FTP: el de tus sesiones (mediana de las 3 mejores, ftpEstimadoDe).
//  · FTP del perfil (la bienvenida): lo reemplaza solo una sesión exigente; un fondo suave nunca lo baja.
//  · FTP estimado: sube cuando la mediana de tus 3 mejores pasa del actual, no con un solo día bueno.
export function ftpAutomaticoDe(s, previas = [], { ftp = 0, estimado = false, dePerfil = false } = {}) {
  if (!s || s.pruebaWatts || (s.duracion || 0) < 600) return null;
  if (ftp > 0 && !estimado && !dePerfil) return null;
  // C-16: con un FTP (de perfil o estimado) solo lo recalcula una prueba a tope de 2000 m o 20 min; un fondo no.
  // Sin FTP, la primera sesión lo fija (sin él no hay rangos). Subirlo con lo remado se propone en Hoy (revisarFtp).
  if (ftp > 0 && !/^Prueba (2000 m|20 min)/.test(s.entrenamiento || '')) return null;
  if (ftp > 0 && dePerfil) {
    if (!esExigente(s, ftp)) return null;
    const nuevo = Math.round(ftpDeSesion(s));
    return nuevo > 0 && nuevo !== ftp ? nuevo : null;
  }
  const nuevo = ftpEstimadoDe([...(previas || []).filter((x) => x.id !== s.id), s]);
  return nuevo > (ftp || 0) ? nuevo : null;
}

// ¿Toca revisar el FTP? Repetir la prueba cada 6–8 semanas, y bajarlo si varias sesiones duras se quedan cortas.
// sesiones: con pruebaFtp/pruebaWatts para saber la última prueba, y pctEnRango/pctBajo/bloques para las duras.
// Devuelve { repetir: días desde la última prueba (si pasan de 42), bajar: { ftp, cortas } } o null si nada.
// Además, el FTP vivo (eFTP), que solo se propone y nunca se cambia solo:
//   subir: { ftp }        tu FTP estimado de los últimos 90 días (mediana de las 3 mejores) pasa del actual;
//   bajarCp: { ftp, caida } tu potencia crítica de las últimas 6 semanas, con alguna dura, cae más de un 5 %;
//   bajarSinDuras: { ftp, dias } 21 días sin una sesión dura (ni prueba): un 5 % menos.
// `revisado`: cuándo aceptaste o descartaste la última propuesta; durante 14 días no se propone otra.
export const DIAS_REPETIR_FTP = 42;
export const DIAS_SIN_DURAS = 21;
export const DIAS_PAUSA_PROPUESTA = 14;
// Una sesión dura por potencia: 4 min a tu FTP o más, o 20 min al 88 % (sweet spot) o más.
export function esDuraPorPotencia(s, ftp) {
  if (!(ftp > 0) || !nMuestras(s)) return false;
  return (mejorPotenciaDe(s, 240) || 0) >= ftp || (mejorPotenciaDe(s, 1200) || 0) >= ftp * 0.88;
}
// Segundos y suma de vatios de las muestras con t en [ini, fin): [n, suma].
export function sumaEn(muestras, ini, fin) {
  let n = 0;
  let suma = 0;
  for (const x of muestras) if (x.t >= ini && x.t < fin) { n++; suma += x.w; }
  return [n, suma];
}
export function revisarFtp(sesiones, ftp, ahora = Date.now(), { revisado = 0 } = {}) {
  if (!(ftp > 0)) return null;
  const orden = [...(sesiones || [])].filter((s) => s.fecha <= ahora).sort((a, b) => a.fecha - b.fecha);
  const prueba = orden.filter((s) => s.pruebaFtp || s.pruebaWatts).at(-1);
  const desde = prueba ? Math.floor((ahora - prueba.fecha) / 864e5) : null;
  const res = {};
  if (desde != null && desde >= DIAS_REPETIR_FTP) res.repetir = desde;
  // Duras de los últimos 21 días después de la última prueba, con metas en watts por encima del 88 % del FTP.
  const duras = orden.filter((s) => s.fecha > ahora - 21 * 864e5 && (!prueba || s.fecha > prueba.fecha) && s.pctEnRango != null && s.bloques?.some((b) => b.metrica === 'watts' && b.min >= ftp * 0.88));
  const cortas = duras.slice(-4).filter((s) => s.pctEnRango < 60 && (s.pctBajo ?? 100) > (s.pctAlto ?? 0));
  if (cortas.length >= 3) {
    // Cuánto diste de verdad en sus bloques de trabajo duros respecto a lo pedido, y el FTP que eso supone.
    const ratios = cortas.map((s) => {
      let t = 0;
      const r = [];
      for (const [i, b] of s.bloques.entries()) {
        const ini = t;
        t += b.duracion || 0;
        if (b.metrica !== 'watts' || b.min < ftp * 0.88 || !nMuestras(s)) continue;
        const [n, suma] = s.muestras?.length ? sumaEn(s.muestras, ini, t) : s.res.bw[i] || [0, 0];
        if (n >= 20) r.push(suma / n / ((b.min + b.max) / 2));
      }
      return r.length ? media(r) : null;
    }).filter((x) => x != null).sort((a, b) => a - b);
    const ratio = ratios.length ? ratios[Math.floor(ratios.length / 2)] : 0.95;
    const nuevo = Math.round(ftp * Math.min(0.97, Math.max(0.85, ratio)));
    if (nuevo < ftp) res.bajar = { ftp: nuevo, cortas: cortas.length };
  }
  const DIA = 864e5;
  if (!res.bajar && !(revisado && ahora - revisado < DIAS_PAUSA_PROPUESTA * DIA)) {
    const eftp = ftpEstimadoDe(orden.filter((s) => s.fecha > ahora - 90 * DIA));
    const recientes = orden.filter((s) => s.fecha > ahora - 42 * DIA);
    const cpAhora = recientes.some((s) => esDuraPorPotencia(s, ftp)) ? potenciaCritica(curvaHistorial(recientes)) : null;
    const cpAntes = cpAhora ? potenciaCritica(curvaHistorial(orden.filter((s) => s.fecha <= ahora - 42 * DIA && s.fecha > ahora - 132 * DIA))) : null;
    const ultimaDura = orden.filter((s) => s.pruebaFtp || esDuraPorPotencia(s, ftp)).at(-1);
    if (eftp >= ftp + 3 && eftp >= ftp * 1.02) res.subir = { ftp: eftp };
    else if (cpAhora && cpAntes && cpAhora.cp < cpAntes.cp * 0.95) {
      const r = cpAhora.cp / cpAntes.cp;
      res.bajarCp = { ftp: Math.round(ftp * r), caida: Math.round(100 * (1 - r)) };
    } else if (ultimaDura && ahora - ultimaDura.fecha > DIAS_SIN_DURAS * DIA && (!prueba || ahora - prueba.fecha > DIAS_SIN_DURAS * DIA)) {
      res.bajarSinDuras = { ftp: Math.round(ftp * 0.95), dias: Math.floor((ahora - ultimaDura.fecha) / DIA) };
    }
  }
  return res.repetir || res.bajar || res.subir || res.bajarCp || res.bajarSinDuras ? res : null;
}

// Curva de potencia: mejor media para cada duración (s) que quepa en la sesión.
export const DURACIONES_CURVA = [5, 10, 30, 60, 120, 180, 300, 600, 720, 1200, 1800, 3600];
export function curvaPotencia(muestras) {
  return DURACIONES_CURVA.map((segs) => ({ segs, w: mejorPotencia(muestras || [], segs) })).filter((p) => p.w);
}

export const curvaDe = (s) => (conM(s) || !s?.res?.n ? curvaPotencia(s?.muestras)
  : DURACIONES_CURVA.map((segs) => ({ segs, w: s.res.w[segs] ?? null })).filter((p) => p.w));

// Curva con lo mejor de varias sesiones: { segs, w, fecha }.
export function curvaHistorial(sesiones) {
  const mejor = new Map();
  for (const s of sesiones) {
    for (const p of curvaDe(s)) {
      if (!mejor.has(p.segs) || p.w > mejor.get(p.segs).w) mejor.set(p.segs, { ...p, fecha: s.fecha });
    }
  }
  return DURACIONES_CURVA.filter((d) => mejor.has(d)).map((d) => mejor.get(d));
}

// Potencia crítica (W) y W′ (J) con el modelo trabajo = CP × t + W′, ajustado por mínimos cuadrados
// con los puntos de la curva entre 2 y 20 min (fuera de ese rango el modelo se desvía).
export function potenciaCritica(curva) {
  const pts = (curva || []).filter((p) => p.segs >= 120 && p.segs <= 1200 && p.w > 0);
  if (pts.length < 2) return null;
  const xs = pts.map((p) => p.segs);
  const ys = pts.map((p) => p.w * p.segs);
  const mx = media(xs);
  const my = media(ys);
  const sxx = xs.reduce((a, x) => a + (x - mx) ** 2, 0);
  if (!sxx) return null;
  const cp = xs.reduce((a, x, i) => a + (x - mx) * (ys[i] - my), 0) / sxx;
  const wPrima = my - cp * mx;
  if (cp <= 0 || wPrima <= 0) return null;
  return { cp: Math.round(cp), wPrima: Math.round(wPrima) };
}

// ---------- CP y W′ solo con esfuerzos máximos (etapa 17, REN-P5) ----------
// La mejor media de 3 min suele ser un trozo de un esfuerzo de 20 min: no fue a tope y hunde la W′ (hasta −48 %).
// Un punto de la curva cuenta como máximo si ningún tramo más largo de la misma sesión va casi igual de fuerte.
export const CASI_IGUAL = 0.97;
export const W_PRIMA_JKG = 200; // W′ por defecto si solo hay un esfuerzo largo: ≈ 15 kJ para 75 kg
export const W_PRIMA_DEFECTO = 15000;
// Además, el tramo tiene que ser parejo (sus cuatro cuartos a menos de un 15 %): si no, es un esfuerzo corto diluido con
// el calentamiento o la vuelta a la calma, o unas series, y tampoco mide lo que aguantas en esa duración.
export function esfuerzosMaximos(muestras) {
  const curva = curvaPotencia(muestras);
  return curva.filter((p) => !curva.some((q) => q.segs > p.segs && q.w >= p.w * CASI_IGUAL) && tramoParejo(muestras, p.segs));
}
function tramoParejo(muestras, segs) {
  let suma = 0;
  let mejor = -1;
  let ini = 0;
  for (let i = 0; i < muestras.length; i++) {
    suma += muestras[i].w;
    if (i >= segs) suma -= muestras[i - segs].w;
    if (i >= segs - 1 && suma > mejor) { mejor = suma; ini = i - segs + 1; }
  }
  if (mejor < 0) return false;
  const prom = (a, b) => { let x = 0; for (let i = a; i < b; i++) x += muestras[i].w; return x / Math.max(1, b - a); };
  const cuartos = [0, 1, 2, 3].map((k) => prom(ini + Math.floor((k * segs) / 4), ini + Math.floor(((k + 1) * segs) / 4)));
  return Math.min(...cuartos) >= Math.max(...cuartos) * 0.85;
}
export const maximosDe = (s) => (conM(s) || !s?.res?.n ? esfuerzosMaximos(s?.muestras || []) : s.res.em);
// Lo mejor de cada duración entre los esfuerzos máximos de varias sesiones: { segs, w, fecha }.
export function curvaMaximos(sesiones) {
  const mejor = new Map();
  for (const s of sesiones || []) {
    for (const p of maximosDe(s)) {
      if (!mejor.has(p.segs) || p.w > mejor.get(p.segs).w) mejor.set(p.segs, { ...p, fecha: s.fecha });
    }
  }
  return DURACIONES_CURVA.filter((d) => mejor.has(d)).map((d) => mejor.get(d));
}
// CP y W′ con esfuerzos máximos de 2 a 20 min que abarquen al menos el triple de duración (p. ej. 3 y 12 min).
// Con un solo esfuerzo largo (10–20 min), la W′ va por defecto y la CP sale de ella: { cp, wPrima, estimada }.
export function potenciaCriticaMax(sesiones, { peso = 0 } = {}) {
  const pts = curvaMaximos(sesiones).filter((p) => p.segs >= 120 && p.segs <= 1200);
  if (pts.length >= 2 && pts.at(-1).segs >= pts[0].segs * 3) {
    const pc = potenciaCritica(pts);
    if (pc) return { ...pc, estimada: false };
  }
  const largo = pts.filter((p) => p.segs >= 600).at(-1);
  if (!largo) return null;
  const wPrima = peso > 0 ? Math.round(peso * W_PRIMA_JKG) : W_PRIMA_DEFECTO;
  const cp = Math.round(largo.w - wPrima / largo.segs);
  return cp > 0 ? { cp, wPrima, estimada: true } : null;
}

// Saldo de W′ segundo a segundo (modelo diferencial de Skiba): se gasta por encima de CP
// y se recarga por debajo, más rápido cuanto más lejos de CP.
export function saldoWPrima(muestras, cp, wPrima) {
  if (!cp || !wPrima) return [];
  let saldo = wPrima;
  return (muestras || []).map((x) => {
    const w = x.w || 0;
    if (w > cp) saldo -= w - cp;
    else saldo += ((wPrima - saldo) * (cp - w)) / wPrima;
    saldo = Math.min(wPrima, saldo);
    return Math.round(saldo);
  });
}

// Índice de VO₂ (ml/kg/min) desde la potencia de 5 min, con la ecuación de ergómetro del ACSM.
// No es tu VO₂máx de laboratorio (la ecuación es de bicicleta y los watts dependen de la máquina):
// sirve para compararte contigo mismo, no con otros.
export function vo2maxEstimado(w5, peso) {
  if (!w5 || !peso) return null;
  return Math.round(((10.8 * w5) / peso + 7) * 10) / 10;
}

// ---------- Métricas avanzadas: potencia + pulso ----------
// Los primeros 5 min se descartan: el pulso todavía está subiendo y falsearía la comparación.
const CALENTAMIENTO = 300;
const conPulso = (muestras) => (muestras || []).filter((x) => x.t > CALENTAMIENTO && x.fc > 0 && x.w > 0);

// Tramo principal estable de una sesión, el único donde tiene sentido comparar watts y pulso:
//  - con bloques (guardados con su duración): el bloque de trabajo más largo, sin sus 3 primeros minutos
//    (el pulso aún sube); si es el primero de la sesión, también sin los 5 primeros de la sesión;
//  - sin bloques (remo libre): sin los 5 primeros minutos ni los 2 últimos (enfriamiento).
// En los dos casos solo quedan los segundos a potencia estable (±15 % de la mediana del tramo).
export function tramoPrincipal(muestras, bloques = null) {
  let m = conPulso(muestras);
  if (bloques?.length) {
    let ini = 0;
    let mejor = null;
    for (const b of bloques) {
      const d = b.duracion || 0;
      if (esBloqueTrabajo(b) && d >= 600 && (!mejor || d > mejor.d)) mejor = { ini, d };
      ini += d;
    }
    if (!mejor) return [];
    m = m.filter((x) => x.t >= mejor.ini + 180 && x.t < mejor.ini + mejor.d);
  } else {
    const fin = (muestras?.at(-1)?.t ?? 0) - 120;
    m = m.filter((x) => x.t < fin);
  }
  if (!m.length) return [];
  const orden = m.map((x) => x.w).sort((a, b) => a - b);
  const med = orden[Math.floor(orden.length / 2)];
  return m.filter((x) => Math.abs(x.w - med) <= med * 0.15);
}

// Desacople aeróbico (%): cuánto cae la relación watts/pulso de la primera a la segunda mitad del tramo principal.
// Hace falta un tramo estable de 20 min; para alargar el fondo (adaptación) se piden 40 (DESACOPLE_FONDO_LARGO).
export const DESACOPLE_FONDO_LARGO = 2400;
export function desacopleDe(muestras, bloques = null, minSeg = 1200) {
  const m = tramoPrincipal(muestras, bloques);
  if (m.length < minSeg) return null;
  const mitad = Math.floor(m.length / 2);
  const ef = (xs) => media(xs.map((x) => x.w)) / media(xs.map((x) => x.fc));
  const a = ef(m.slice(0, mitad));
  const b = ef(m.slice(mitad));
  return { pct: Math.round(((a - b) / a) * 1000) / 10, seg: m.length };
}
export const desacople = (muestras, minSeg = 1200, bloques = null) => desacopleDe(muestras, bloques, minSeg)?.pct ?? null;

// Deriva cardíaca (lpm/min): pendiente del pulso en los tramos a potencia estable (±10 % de la mediana).
export function derivaCardiaca(muestras) {
  const m = conPulso(muestras);
  if (m.length < 600) return null;
  const orden = m.map((x) => x.w).sort((a, b) => a - b);
  const med = orden[Math.floor(orden.length / 2)];
  const estables = m.filter((x) => Math.abs(x.w - med) <= med * 0.1);
  if (estables.length < 600) return null;
  const mt = media(estables.map((x) => x.t));
  const mf = media(estables.map((x) => x.fc));
  const sxx = estables.reduce((a, x) => a + (x.t - mt) ** 2, 0);
  const pend = estables.reduce((a, x) => a + (x.t - mt) * (x.fc - mf), 0) / sxx;
  return dosDec(pend * 60);
}

// Pulso medio a una potencia dada (±margen W). Si baja semana a semana, el motor mejora.
export function pulsoAWatts(muestras, watts, margen = 10) {
  const m = conPulso(muestras).filter((x) => Math.abs(x.w - watts) <= margen);
  return m.length >= 120 ? Math.round(media(m.map((x) => x.fc))) : null;
}

// Watts medios a un pulso dado (±margen lpm). Lo mismo al revés: si sube, el motor mejora.
export function wattsAPulso(muestras, fc, margen = 3) {
  const m = conPulso(muestras).filter((x) => Math.abs(x.fc - fc) <= margen);
  return m.length >= 120 ? Math.round(media(m.map((x) => x.w))) : null;
}
// Lo que mira wattsAPulso, por pulso: [[lpm, segundos, suma de vatios]] (va en el resumen de la sesión).
export function pulsoW(muestras) {
  const h = new Map();
  for (const x of conPulso(muestras)) { const a = h.get(x.fc) || [x.fc, 0, 0]; a[1]++; a[2] += x.w; h.set(x.fc, a); }
  return [...h.values()];
}
// wattsAPulso de varias sesiones juntas, con sus muestras o con su resumen.
export function wattsAPulsoDe(sesiones, fc, margen = 3) {
  let n = 0;
  let suma = 0;
  for (const s of sesiones) {
    for (const [f, c, w] of conM(s) ? pulsoW(s.muestras) : s?.res?.pf || []) if (Math.abs(f - fc) <= margen) { n += c; suma += w; }
  }
  return n >= 120 ? Math.round(suma / n) : null;
}

// Índice de eficiencia: potencia normalizada / pulso medio.
export function indiceEficiencia(muestras) {
  const m = conPulso(muestras);
  if (m.length < 300) return null;
  return dosDec(potenciaNormalizada(m) / media(m.map((x) => x.fc)));
}

// Recuperación de pulso: lo que baja en el minuto siguiente a terminar (>12 lpm normal, >30 muy bueno).
export function recuperacionPulso(fcFin, fc60) {
  if (!(fcFin >= 30 && fc60 >= 30)) return null;
  return fcFin - fc60;
}

// Recuperación a 60 s tras el último bloque de trabajo (no tras el enfriamiento, cuando el pulso ya bajó):
// pulso medio de los 5 últimos segundos del bloque contra el de los segundos 58 a 62 después.
// null si no hay bloques, o si la sesión acabó antes de ese minuto (entonces se mide al terminar, como antes).
export function recuperacionTrasTrabajo(muestras, bloques) {
  if (!bloques?.length || !muestras?.length) return null;
  let t = 0;
  let fin = null;
  for (const b of bloques) { t += b.duracion || 0; if (esBloqueTrabajo(b)) fin = t; }
  if (fin == null) return null;
  const fcEn = (a, b) => { const v = muestras.filter((x) => x.t >= a && x.t <= b && x.fc > 0).map((x) => x.fc); return v.length >= 3 ? media(v) : null; };
  const a = fcEn(fin - 5, fin);
  const b = fcEn(fin + 58, fin + 62);
  return a && b ? recuperacionPulso(Math.round(a), Math.round(b)) : null;
}

// Pulso máximo observado: el mejor promedio de 5 s de todo el historial, para no fiarse de un pico suelto.
export function fcMaxObservada(sesiones) {
  const mejor = Math.max(0, ...(sesiones || []).map(fcMax5De));
  return mejor || null;
}

// RMSSD del calentamiento de una sesión: los primeros 180 latidos, a esfuerzo bajo (más tarde, el ejercicio la aplasta).
export const rmssdSesion = (s) => s.rmssd ?? (s.rr?.length ? rmssd(s.rr.slice(0, 180)) : null);
// Variabilidad del pulso baja: la de tu última sesión (de las últimas 36 h) por debajo del 80 % de tu mediana
// de las 10 anteriores. Hacen falta 4 anteriores con RR; si no, null.
export function variabilidadBaja(sesiones, ahora = Date.now()) {
  const con = [...(sesiones || [])].filter((s) => s.fecha <= ahora).sort((a, b) => a.fecha - b.fecha)
    .map((s) => ({ fecha: s.fecha, v: rmssdSesion(s) })).filter((x) => x.v > 0);
  const hoy = con.at(-1);
  if (!hoy || hoy.fecha < ahora - 36 * 36e5) return null;
  const antes = con.slice(-11, -1).map((x) => x.v).sort((a, b) => a - b);
  if (antes.length < 4) return null;
  const base = antes[Math.floor(antes.length / 2)];
  return { hoy: hoy.v, base, baja: hoy.v < base * 0.8 };
}

// RMSSD (ms) de una lista de intervalos RR en ms. Se descartan los RR imposibles (< 300 o > 2000 ms)
// y los saltos de más del 20 % respecto al anterior (latidos perdidos o dobles).
export function rmssd(rr) {
  const v = (rr || []).filter((x) => x >= 300 && x <= 2000);
  const difs = [];
  for (let i = 1; i < v.length; i++) {
    if (Math.abs(v[i] - v[i - 1]) <= v[i - 1] * 0.2) difs.push((v[i] - v[i - 1]) ** 2);
  }
  return difs.length >= 30 ? Math.round(Math.sqrt(media(difs))) : null;
}

// ---------- Métricas avanzadas: carga ----------

// Días desde la primera sesión con carga hasta `ahora` (0 sin historial).
export function diasDeHistorial(sesiones, ahora = Date.now()) {
  const fechas = (sesiones || []).filter((s) => s.fecha <= ahora && (s.estres > 0 || nMuestras(s) || rpeDe(s))).map((s) => s.fecha);
  return fechas.length ? Math.floor((ahora - Math.min(...fechas)) / 864e5) : 0;
}
// La condición (42 días) arranca en 0: en las primeras semanas cualquier carga parece «disparada» frente a ella
// (3 sesiones iguales por semana daban un ratio de 2,7 en la semana 3). Hasta tener 4 semanas de historial
// el ratio no se calcula y las decisiones de fatiga se toman solo con la frescura.
export const DIAS_PARA_RATIO = 28;

// Ratio agudo:crónico (fatiga / condición). 0,8–1,3 = progreso seguro; más de 1,5 = riesgo.
// null sin 4 semanas de historial o con la condición todavía muy baja.
export function ratioCarga(sesiones, ftp, ahora = Date.now()) {
  if (diasDeHistorial(sesiones, ahora) < DIAS_PARA_RATIO) return null;
  const hoy = forma(sesiones, ftp, 1, ahora).at(-1);
  if (!hoy || hoy.condicion < 5) return null;
  return dosDec(hoy.fatiga / hoy.condicion);
}

// Monotonía de Foster en los últimos 7 días (media diaria / desviación) y tensión (carga semanal × monotonía).
// Monotonía > 2 con mucha carga = riesgo de sobrecarga.
export function monotonia(sesiones, ftp, ahora = Date.now()) {
  const dias = forma(sesiones, ftp, 7, ahora).map((d) => d.carga);
  const v = monotoniaCargas(dias);
  if (v == null || !Number.isFinite(v)) return null;
  const mono = dosDec(v);
  return { monotonia: mono, tension: Math.round(media(dias) * 7 * mono) };
}
// El cálculo de Foster sobre cargas diarias: media / desviación. null sin carga; Infinity si todos los días son iguales.
export function monotoniaCargas(cargas) {
  const m = media(cargas);
  if (!m) return null;
  const sd = Math.sqrt(media(cargas.map((x) => (x - m) ** 2)));
  return sd ? m / sd : Infinity;
}

// Reparto de la intensidad en los últimos `dias`: % del tiempo suave (≤ 75 % FTP), medio (76–90 %) y fuerte (> 90 %).
// Lo recomendado para progresar es cerca de 80 / 5 / 15.
export function distribucionIntensidad(sesiones, ftp, dias = 7, ahora = Date.now()) {
  const desde = ahora - dias * 864e5;
  const seg = [0, 0, 0];
  for (const s of sesiones) {
    const f = s.ftp || ftp;
    if (!f || s.fecha < desde || s.fecha > ahora) continue;
    seg[0] += segundosCon(s, (w) => w > 0 && w / f <= 0.75);
    seg[1] += segundosCon(s, (w) => w > 0 && w / f > 0.75 && w / f <= 0.9);
    seg[2] += segundosCon(s, (w) => w > 0 && w / f > 0.9);
  }
  const total = seg[0] + seg[1] + seg[2];
  if (!total) return null;
  return { suave: Math.round((100 * seg[0]) / total), medio: Math.round((100 * seg[1]) / total), fuerte: Math.round((100 * seg[2]) / total), segundos: total };
}

// ---------- Un solo motor de predicción (etapa 18, REN-P8 y REN-P10) ----------
// Tu curva potencia–duración (CP y W′ con esfuerzos máximos, etapa 17) y la fórmula de la distancia dan el tiempo en
// cualquier distancia, con un rango honesto. Lo usan Detalle, el asistente de metas, Hoy y el registro de
// predicciones; la ley de Paul queda de respaldo. (Vive aquí y no en un módulo propio para no sumar otro archivo a
// la primera carga.)
export const VENTANA_DIAS = 90;
// Omni-PD: por encima de 30 min la potencia cae un poco más de lo que dice CP + W′/t (fatiga, combustible).
export const T_LARGO = 1800;
export const CAIDA = 0.06; // A = 6 % de la CP por cada e-veces que se alarga el tiempo
// Ancho del rango (±) según de dónde sale el tiempo: una marca tuya reciente, el modelo o la ley de Paul.
export const MARGEN = { marca: 0.01, modelo: 0.025, estimada: 0.04, paul: 0.05 };

export function potenciaEn(t, pc) {
  const p = pc.cp + pc.wPrima / t;
  return t > T_LARGO ? p - CAIDA * pc.cp * Math.log(t / T_LARGO) : p;
}
// Tiempo (s) para recorrer `metros` a la mejor potencia que aguantas ese tiempo: la distancia crece con t, así que
// basta una bisección.
export function tiempoPara(metros, pc) {
  if (!pc?.cp || !(metros > 0)) return null;
  let lo = 10;
  let hi = 6 * 3600;
  if (metrosPorWatts(potenciaEn(hi, pc)) * hi < metros) return null;
  for (let i = 0; i < 60; i++) {
    const m = (lo + hi) / 2;
    if (metrosPorWatts(potenciaEn(m, pc)) * m >= metros) hi = m; else lo = m;
  }
  return Math.round(hi);
}

// Marcas solo a tope (E-1, E5): el tramo de `metros` cuenta como marca si es parejo (no la mitad fuerte y el resto
// calentamiento), no es un trozo de algo más largo igual de fuerte (un 2000 m dentro de un fondo) y, fuera de las
// pruebas y si ya hay modelo, llega al 95 % de lo que aguantas en ese tiempo según tu CP y W′. La misma regla para Detalle, Hoy, el
// asistente de metas y el registro de predicciones.
// formaTope: los watts del tramo si tiene forma de esfuerzo a tope, o 0. El resumen la guarda en res.tp.
export function formaTope(muestras, metros) {
  const t = mejorTiempo(muestras, metros);
  if (!t) return 0;
  const w = mejorPotencia(muestras, t);
  if (!w) return 0;
  const largo = mejorPotencia(muestras, Math.round(t * 1.5));
  const parejo = w >= 0.93 * (mejorPotencia(muestras, Math.round(t / 2)) || w);
  return parejo && !(largo != null && largo >= w * 0.97) ? w : 0;
}
// Tiempo de la marca a tope de `s` en `metros`, o null. `pc`: tu potencia crítica ({ cp, wPrima }). `sinModelo`:
// si sin pc basta la forma (para predecir algo); el registro de predicciones no lo acepta.
export function marcaATope(s, metros, pc, { sinModelo = true } = {}) {
  const t = mejorTiempoDe(s, metros);
  if (!(t > 0)) return null;
  const w = conM(s) ? formaTope(s.muestras, metros) : s?.res?.tp?.[metros] || 0;
  if (!w) return null;
  if (s.tipoPlan === 'prueba') return t;
  // Sin modelo todavía no hay con qué medirlo: basta la forma (un 2000 m suelto y parejo cuenta).
  if (!pc?.cp) return sinModelo ? t : null;
  return w >= 0.95 * (pc.cp + pc.wPrima / t) ? t : null;
}

const recientesMotor = (sesiones, ahora) => (sesiones || []).filter((s) => s.fecha < ahora && s.fecha > ahora - VENTANA_DIAS * 864e5 && nMuestras(s));
export const perfilDe = (sesiones, { peso = 0, ahora = Date.now() } = {}) => potenciaCriticaMax(recientesMotor(sesiones, ahora), { peso });

// Tu tiempo estimado en `metros`: { t, bajo, alto, fuente, desde }. Manda tu marca real de los últimos 90 días
// (nunca más optimista que lo que ya remaste); si no la hay, el modelo; sin modelo, la ley de Paul desde la distancia
// más cercana que hayas remado. `error` (MAPE de tus predicciones registradas) ensancha el rango si el modelo falla.
export function estimar(sesiones, metros, { peso = 0, ahora = Date.now(), error = null, pc = undefined } = {}) {
  const lista = recientesMotor(sesiones, ahora);
  const perfil = pc === undefined ? potenciaCriticaMax(lista, { peso }) : pc;
  const marcas = (d) => lista.map((s) => marcaATope(s, d, perfil)).filter((x) => x > 0);
  const real = marcas(metros);
  let res = null;
  if (real.length) res = { t: Math.min(...real), fuente: 'marca', desde: metros };
  else if (perfil) {
    const t = tiempoPara(metros, perfil);
    if (t) res = { t, fuente: perfil.estimada ? 'estimada' : 'modelo', desde: null };
  }
  if (!res) {
    // Ni marca ni modelo: la ley de Paul desde una marca a tope o, si no hay ninguna, desde lo mejor que remaste
    // (con el rango más ancho).
    const crudas = (d) => lista.map((s) => mejorTiempoDe(s, d)).filter((x) => x > 0);
    const de = DISTANCIAS_PREDICCION.some((d) => d !== metros && marcas(d).length) ? marcas : crudas;
    const otras = DISTANCIAS_PREDICCION.filter((d) => d !== metros).map((d) => ({ d, m: de(d) })).filter((x) => x.m.length)
      .sort((a, b) => Math.abs(Math.log2(a.d / metros)) - Math.abs(Math.log2(b.d / metros)));
    if (!otras.length) return null;
    const { d, m } = otras[0];
    res = { t: predecirPaul(d, Math.min(...m), metros), fuente: 'paul', desde: d };
  }
  const margen = Math.max(MARGEN[res.fuente], error ? (error * 1.3) / 100 : 0);
  return { ...res, bajo: Math.round(res.t * (1 - margen)), alto: Math.round(res.t * (1 + margen)) };
}

// ---------- Registro de predicciones (lo que pintan el detalle y Progreso; el resto, en prediccion.js) ----------
// Error del modelo en lo registrado: MAPE (%), sesgo medio (%) y la última predicción.
export function resumenPredicciones(sesiones) {
  const todas = [...(sesiones || [])].sort((a, b) => a.fecha - b.fecha).flatMap((s) => (s.predicciones || []).map((p) => ({ ...p, fecha: s.fecha })));
  if (!todas.length) return null;
  const media = (xs) => xs.reduce((a, x) => a + x, 0) / xs.length;
  return {
    n: todas.length,
    mape: Math.round(10 * media(todas.map((p) => Math.abs(p.error)))) / 10,
    sesgo: Math.round(10 * media(todas.map((p) => p.error))) / 10,
    ultima: todas.at(-1),
  };
}

// «Tu 2000 m: la app predecía 7:45 y remaste 7:37 (1,7 % de error)».
export function textoPrediccion(p, formato) {
  const dist = p.d >= 1000 ? `${p.d / 1000} km` : `${p.d} m`;
  const err = Math.abs(p.error).toLocaleString('es-MX', { maximumFractionDigits: 1 });
  return `Tus ${dist}: la app predecía ${formato(p.pred)} y remaste ${formato(p.real)} (${err} % de error).`;
}
