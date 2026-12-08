// Lógica de los entrenamientos, sin dependencias de la interfaz.
//
// Dos tipos:
//  - 'objetivo':   { tipo, nombre, objetivo: { metrica: 'kcal'|'distancia'|'paladas', valor } }
//  - 'intervalos': { tipo, nombre, bloques: [{ nombre, fin?, duracion (s), cantidad?, metrica, min, max, nivel? }] }
//    fin: 'tiempo' (por defecto, usa duracion), 'distancia' (cantidad en m) o 'paladas' (cantidad de paladas).
//    metrica: 'watts' (min/max en W), 'ftp' (min/max en % del FTP), 'split' (min/max en s por 500 m),
//    'spm' (golpes/min), 'fc' (pulso en lpm), 'fcpct' (% de la reserva de pulso; sin pulso en reposo, con uno supuesto)
//    o '' (libre).
//    nivel (1-24, opcional): resistencia que se pide a la consola si la resistencia automática está activa.
import { pulsoDePct, usaReserva, REPOSO_SUPUESTO } from './pulso.js';

// Zonas de potencia como % del FTP.
export const ZONAS = [
  { n: 1, nombre: 'Recuperación', simple: 'Muy suave', min: 40, max: 55 },
  { n: 2, nombre: 'Resistencia', simple: 'Suave', min: 56, max: 75 },
  { n: 3, nombre: 'Tempo', simple: 'Moderado', min: 76, max: 90 },
  { n: 4, nombre: 'Umbral', simple: 'Fuerte', min: 91, max: 105 },
  { n: 5, nombre: 'VO2 máx', simple: 'Muy fuerte', min: 106, max: 120 },
  { n: 6, nombre: 'Anaeróbica', simple: 'Máximo', min: 121, max: 150 },
];

export function zonaDe(watts, ftp) {
  if (!ftp || !watts) return null;
  const pct = (100 * watts) / ftp;
  return ZONAS.find((z) => pct <= z.max) || ZONAS.at(-1);
}

// Rango del bloque en watts (convierte % del FTP). null si el bloque no tiene meta de potencia.
export function rangoWatts(b, ftp) {
  if (b.metrica === 'watts') return { min: b.min, max: b.max };
  if (b.metrica === 'ftp' && ftp) return { min: Math.round((b.min * ftp) / 100), max: Math.round((b.max * ftp) / 100) };
  return null;
}

// Watts equivalentes a un split (s/500 m) con la fórmula estándar de remo: W = 2.8 / (s/m)³.
export function wattsDeSplit(split) {
  return split > 0 ? Math.round(2.8 / (split / 500) ** 3) : 0;
}

// Rango de pulso en lpm. null si el bloque no es por pulso. 'fcpct' es % de tu reserva de pulso (fcRef = { max, reposo });
// sin pulso en reposo (fcRef = número) se supone uno típico (ver pulso.js).
export function rangoFc(b, fcRef) {
  if (b.metrica === 'fc') return { min: b.min, max: b.max };
  if (b.metrica === 'fcpct') { const min = pulsoDePct(b.min, fcRef); return min ? { min, max: pulsoDePct(b.max, fcRef) } : null; }
  return null;
}

// Activación al final del calentamiento antes de una sesión intensa: 3 arranques progresivos de 15 s.
// Se llaman «Calentamiento…» para que no cuenten como trabajo (ni en el % en rango ni en el tipo de sesión).
export const ACTIVACION = [1, 2, 3].flatMap((i) => [
  { nombre: `Calentamiento: arranque progresivo ${i}/3`, duracion: 15, metrica: 'ftp', min: 95, max: 115 },
  { nombre: 'Calentamiento suave', duracion: 45, metrica: 'ftp', min: 40, max: 60 },
]);

// La prueba FTP con su consejo de reparto: salir fuerte de más es el error que más la estropea.
export const CONSEJO_FTP = 'Sal un poco por debajo de lo que crees aguantar los 5 primeros minutos, mantén en el centro y vacíate en los 3 últimos';
const PRUEBA_FTP_BLOQUE = { nombre: 'Prueba: máximo sostenido', duracion: 1200, metrica: '', min: 0, max: 0, prueba: true, consejo: CONSEJO_FTP };

// Texto corto de la meta de un bloque, con la cadencia pedida si la hay (spmMeta: [min, max]).
export function textoMeta(b, ftp, fcMax = 0) {
  const base = textoMetaSolo(b, ftp, fcMax);
  const spm = b.spmMeta || b.spmGuia;
  return spm ? `${base} a ${spm[0]}–${spm[1]} golpes/min` : base;
}
function textoMetaSolo(b, ftp, fcMax) {
  if (b.metrica === 'split') return `${formatoMmss(b.min)}–${formatoMmss(b.max)} /500 m`;
  if (b.metrica === 'fc') return `${b.min}–${b.max} lpm`;
  if (b.metrica === 'fcpct') {
    const r = rangoFc(b, fcMax);
    // Sin pulso en reposo, el % se dice sobre el máximo (60–70 % de la reserva supuesta ≈ 72–79 % del máximo).
    const reserva = usaReserva(fcMax);
    const pm = (x) => Math.round(REPOSO_SUPUESTO * 100 + (1 - REPOSO_SUPUESTO) * x);
    const pct = reserva ? `${b.min}–${b.max}% reserva de pulso` : `${pm(b.min)}–${pm(b.max)}% pulso máx`;
    return r ? `${r.min}–${r.max} lpm (${pct})` : pct;
  }
  const r = rangoWatts(b, ftp);
  if (b.metrica === 'ftp') return r ? `${r.min}–${r.max} W (${b.min}–${b.max}% FTP)` : `${b.min}–${b.max}% FTP`;
  if (r) return `${r.min}–${r.max} W`;
  if (b.metrica === 'spm') return `${b.min}–${b.max} golpes/min`;
  return 'Libre';
}

export const METRICAS_OBJETIVO = {
  distancia: { nombre: 'Distancia', unidad: 'm' },
  kcal: { nombre: 'Calorías', unidad: 'kcal' },
  paladas: { nombre: 'Paladas', unidad: 'paladas' },
};

export function tipoDe(ent) {
  return ent.tipo || (ent.objetivo ? 'objetivo' : 'intervalos');
}

export const finDe = (b) => b.fin || 'tiempo';
export const cantidadDe = (b) => (finDe(b) === 'tiempo' ? b.duracion : b.cantidad);

// Segundos estimados de un bloque. ritmo: { split (s/500 m), spm }; por defecto 2:10 y 24 golpes/min.
export function duracionEstimada(b, ritmo = {}) {
  const fin = finDe(b);
  if (fin === 'distancia') return Math.round((b.cantidad * (ritmo.split || 130)) / 500);
  if (fin === 'paladas') return Math.round((b.cantidad * 60) / (ritmo.spm || 24));
  return b.duracion;
}

export function textoCantidad(b) {
  const fin = finDe(b);
  if (fin === 'distancia') return `${Number(b.cantidad).toLocaleString('es-MX')} m`;
  if (fin === 'paladas') return `${b.cantidad} paladas`;
  return formatoMmss(b.duracion);
}

export function duracionTotal(ent, ritmo) {
  return (ent.bloques || []).reduce((a, b) => a + duracionEstimada(b, ritmo), 0);
}

export const soloTiempo = (ent) => (ent.bloques || []).every((b) => finDe(b) === 'tiempo');

export function describir(ent) {
  if (tipoDe(ent) === 'objetivo') {
    const m = METRICAS_OBJETIVO[ent.objetivo.metrica];
    return `Objetivo: ${ent.objetivo.valor} ${m.unidad}`;
  }
  return `${ent.bloques.length} intervalos · ${soloTiempo(ent) ? '' : '≈ '}${formatoMmss(duracionTotal(ent))}`;
}

// Progreso hacia la meta. avance = { distancia, kcal, paladas } acumulados en la sesión; t en segundos.
export function progresoObjetivo(ent, avance, t) {
  const { metrica, valor } = ent.objetivo;
  const hecho = Math.min(valor, avance[metrica] || 0);
  const fraccion = valor > 0 ? hecho / valor : 0;
  const ritmo = t > 5 && hecho > 0 ? hecho / t : 0;
  return {
    metrica,
    meta: valor,
    hecho,
    falta: valor - hecho,
    fraccion,
    completo: hecho >= valor,
    estimadoSeg: ritmo ? Math.round((valor - hecho) / ritmo) : null,
  };
}

// Cómo acabaría la sesión si sigues al ritmo medio que llevas. hecho = { t, dist, kcal, distFinal? };
// tFinal = segundos totales estimados. Antes de 30 s o sin metros todavía no hay ritmo fiable.
export function estimarFin(hecho, tFinal) {
  const { t, dist, kcal = 0 } = hecho;
  if (!(t >= 30) || !(dist > 0) || !(tFinal > t)) return null;
  const f = tFinal / t;
  const d = hecho.distFinal ?? dist * f;
  return { tiempo: Math.round(tFinal), dist: Math.round(d), kcal: Math.round(kcal * f), split: Math.round((500 * tFinal) / d) };
}

// Bloque que toca en el segundo t. Devuelve null cuando ya terminaron todos.
export function bloqueEn(ent, t) {
  let desde = 0;
  for (let i = 0; i < ent.bloques.length; i++) {
    const b = ent.bloques[i];
    const hasta = desde + b.duracion;
    if (t < hasta) return { i, bloque: b, desde, hasta, resta: hasta - t, siguiente: ent.bloques[i + 1] || null };
    desde = hasta;
  }
  return null;
}

// Rangos de potencia de todos los bloques, en segundos desde el inicio, para dibujarlos en la gráfica.
export function bandasPotencia(ent, ftp) {
  const bandas = [];
  let desde = 0;
  for (const b of ent.bloques || []) {
    const r = rangoWatts(b, ftp);
    if (r) bandas.push({ desde, hasta: desde + b.duracion, min: r.min, max: r.max });
    desde += b.duracion;
  }
  return bandas;
}

// Bloques con el % de FTP convertido a watts (lo que se guarda con la sesión).
// Sin pulso de referencia (sin edad ni pulso máximo), un bloque en % de la reserva de pulso se rema en watts
// (decisión de Ander, 23 nov): antes quedaba «Libre» y nada frenaba un fondo remado fuerte. Equivalencia por zonas:
// 60–70 % de la reserva (zona 2) ≈ 56–75 % del FTP; 80 % ≈ 90 %; 90 % ≈ 105 %. Con tu edad vuelve al pulso.
const FCPCT_A_FTP = [[50, 50], [60, 56], [70, 75], [80, 90], [90, 105], [100, 120]];
export function pctFtpDeFcpct(x) {
  const t = FCPCT_A_FTP;
  if (x <= t[0][0]) return t[0][1];
  for (let i = 1; i < t.length; i++) {
    const [a, fa] = t[i - 1];
    const [b, fb] = t[i];
    if (x <= b) return Math.round(fa + ((x - a) * (fb - fa)) / (b - a));
  }
  return t.at(-1)[1];
}
// wattsSinFc: false deja el bloque sin meta, como antes (para dibujar sin inventar una banda).
// factorSplit (E7): el ajuste de rangos del plan en los bloques en split (split / factor^⅓).
export function normalizarBloques(bloques, ftp, fcMax = 0, { wattsSinFc = true, factorSplit = 1 } = {}) {
  return bloques.map((b) => {
    if (b.metrica === 'split' && b.min > 0 && factorSplit > 0 && factorSplit !== 1) {
      const k = factorSplit ** (1 / 3);
      return { ...b, min: Math.round(b.min / k), max: Math.round(b.max / k) };
    }
    if (b.metrica === 'fcpct') {
      const r = rangoFc(b, fcMax);
      if (r) return { ...b, metrica: 'fc', min: r.min, max: r.max };
      const w = wattsSinFc && rangoWatts({ metrica: 'ftp', min: pctFtpDeFcpct(b.min), max: pctFtpDeFcpct(b.max) }, ftp);
      return w ? { ...b, metrica: 'watts', min: w.min, max: w.max, deFc: true } : { ...b, metrica: '' };
    }
    if (b.metrica !== 'ftp') return { ...b };
    const r = rangoWatts(b, ftp);
    return r ? { ...b, metrica: 'watts', min: r.min, max: r.max } : { ...b, metrica: '' };
  });
}

// Bloques para dibujar el perfil: todo con meta de potencia queda en watts (el split se convierte).
export function bloquesEnWatts(bloques, ftp) {
  return normalizarBloques(bloques, ftp, 0, { wattsSinFc: false }).map((b) => {
    if (b.metrica === 'watts') return b;
    if (b.metrica === 'split') return { ...b, metrica: 'watts', min: wattsDeSplit(b.max), max: wattsDeSplit(b.min) };
    return { ...b, metrica: b.metrica === 'spm' || b.metrica === 'fc' ? b.metrica : '' };
  });
}

// 'dentro' | 'bajo' | 'alto' | null (sin meta)
export function enRango(bloque, watts, spm, ftp, split = 0, fc = 0) {
  if (!bloque || !bloque.metrica) return null;
  if (bloque.metrica === 'fc') {
    if (!fc) return null;
    if (fc < bloque.min) return 'bajo';
    if (fc > bloque.max) return 'alto';
    return 'dentro';
  }
  if (bloque.metrica === 'split') {
    if (!split || split > bloque.max) return 'bajo';
    if (split < bloque.min) return 'alto';
    return 'dentro';
  }
  const r = rangoWatts(bloque, ftp);
  let min = bloque.min;
  let max = bloque.max;
  let v = spm;
  if (r) { min = r.min; max = r.max; v = watts; } else if (bloque.metrica !== 'spm') return null;
  if (v < min) return 'bajo';
  if (max && v > max) return 'alto';
  return 'dentro';
}

// C-20: indicador con histéresis: cambia si sales con margen (3 % o 5 W) o tras 3 s al otro lado.
export const HISTERESIS_S = 3;
function conMargen(b, watts, spm, ftp, split, fc, k) {
  return enRango(b, watts + k * Math.max(5, watts * 0.03), spm + k, ftp, split - k * split * 0.03, fc + 2 * k);
}
export function crearIndicadorRango() {
  let bloque;
  let mostrado = null;
  let cand = null;
  let desde = 0;
  return (b, watts, spm, ftp, split = 0, fc = 0, t = Date.now() / 1000) => {
    const crudo = enRango(b, watts, spm, ftp, split, fc);
    if (b !== bloque || crudo == null || mostrado == null) { bloque = b; mostrado = crudo; cand = null; return mostrado; }
    if (crudo === mostrado) { cand = null; return mostrado; }
    const claro = crudo === 'dentro'
      ? conMargen(b, watts, spm, ftp, split, fc, 1) === 'dentro' && conMargen(b, watts, spm, ftp, split, fc, -1) === 'dentro'
      : conMargen(b, watts, spm, ftp, split, fc, crudo === 'alto' ? -1 : 1) === crudo;
    if (cand !== crudo) { cand = crudo; desde = t; }
    if (claro || t - desde >= HISTERESIS_S) { mostrado = crudo; cand = null; }
    return mostrado;
  };
}

// ---------- % del tiempo en rango ----------
// Solo cuentan los bloques de trabajo: el calentamiento, los descansos y el enfriamiento tienen un rango de guía,
// pero quedarse fuera ahí no dice nada de cómo hiciste la sesión (en un descanso de 15 s el volante ni siquiera
// tiene tiempo de bajar). Los primeros segundos de cada bloque tampoco: es lo que tardan los watts en llegar.
export const GRACIA_RANGO = 12;
export const esBloqueTrabajo = (b) => !!b && !b.guiado && !/^(calentamiento|enfriamiento|descanso|suave)\b/i.test(b.nombre || '');
// Segundos de gracia de un bloque: 12, o una cuarta parte si es más corto (un sprint de 15 s cuenta desde el 4.º).
export const graciaDe = (b) => (finDe(b) === 'tiempo' && b.duracion > 0 ? Math.min(GRACIA_RANGO, Math.floor(b.duracion / 4)) : GRACIA_RANGO);

// Suma un segundo al recuento { con, dentro, bajo, alto }. rango: lo que da enRango; seg: segundos dentro del bloque.
export function contarRango(cuenta, b, rango, seg) {
  if (!rango || !esBloqueTrabajo(b) || seg < graciaDe(b)) return cuenta;
  cuenta.con += 1;
  if (rango === 'dentro') cuenta.dentro += 1;
  else if (rango === 'bajo') cuenta.bajo += 1;
  else cuenta.alto += 1;
  return cuenta;
}

// % en rango, por debajo y por encima (null si nada se pudo juzgar).
export function porcentajesRango({ con = 0, dentro = 0, bajo = 0, alto = 0 } = {}) {
  if (!con) return { enRango: null, bajo: null, alto: null };
  const pct = (x) => Math.round((100 * x) / con);
  return { enRango: pct(dentro), bajo: pct(bajo), alto: pct(alto) };
}

// Seguimiento de un entrenamiento por intervalos que pueden terminar por tiempo, distancia o paladas.
// m = { t, dist, paladas, split, spm } acumulados de la sesión (t en segundos activos).
export function crearAvance() {
  return { i: 0, inicio: { t: 0, dist: 0, paladas: 0 }, duraciones: [] };
}

function hechoEn(b, inicio, m) {
  const fin = finDe(b);
  if (fin === 'distancia') return m.dist - inicio.dist;
  if (fin === 'paladas') return m.paladas - inicio.paladas;
  return m.t - inicio.t;
}

export function avanzar(estado, bloques, m) {
  while (estado.i < bloques.length) {
    const b = bloques[estado.i];
    if (hechoEn(b, estado.inicio, m) < cantidadDe(b)) break;
    const tFin = finDe(b) === 'tiempo' ? estado.inicio.t + b.duracion : m.t;
    estado.duraciones.push(tFin - estado.inicio.t);
    estado.inicio = { t: tFin, dist: m.dist, paladas: m.paladas };
    estado.i += 1;
  }
  const est = bloques.map((b) => duracionEstimada(b, m));
  const total = est.reduce((a, x) => a + x, 0) || 1;
  if (estado.i >= bloques.length) {
    return { terminado: true, i: bloques.length, fraccion: 1, desde: estado.inicio.t };
  }
  const b = bloques[estado.i];
  const cantidad = cantidadDe(b);
  const hecho = Math.max(0, hechoEn(b, estado.inicio, m));
  const resta = cantidad - hecho;
  const fin = finDe(b);
  let restaSeg = resta;
  if (fin === 'distancia') restaSeg = (resta * (m.split || 130)) / 500;
  if (fin === 'paladas') restaSeg = (resta * 60) / (m.spm || 24);
  const previo = est.slice(0, estado.i).reduce((a, x) => a + x, 0);
  return {
    terminado: false,
    i: estado.i,
    bloque: b,
    siguiente: bloques[estado.i + 1] || null,
    desde: estado.inicio.t,
    hecho,
    resta,
    restaSeg: Math.max(0, Math.round(restaSeg)),
    fraccion: Math.min(1, (previo + (est[estado.i] * hecho) / (cantidad || 1)) / total),
  };
}

// Bloques con duración en segundos: real si ya terminaron, estimada si no (para gráficas y para guardar).
export function bloquesConDuracion(estado, bloques, m) {
  return bloques.map((b, i) => {
    if (i < estado.duraciones.length) return { ...b, duracion: estado.duraciones[i] };
    if (i === estado.i) {
      const info = avanzar({ ...estado, duraciones: [...estado.duraciones] }, bloques, m);
      const pasado = m.t - estado.inicio.t;
      return { ...b, duracion: Math.max(1, pasado + (info.restaSeg || 0)) };
    }
    return { ...b, duracion: duracionEstimada(b, m) };
  });
}

// Texto de lo que falta en el bloque, en su unidad.
export function textoResta(info) {
  const fin = finDe(info.bloque);
  if (fin === 'distancia') return `${Math.ceil(info.resta).toLocaleString('es-MX')} m`;
  if (fin === 'paladas') return `${Math.ceil(info.resta)} pal.`;
  return formatoMmss(info.resta);
}

// FTP estimado a partir de una prueba de 20 min: 95 % de la potencia media.
export function ftpDesdePrueba(wattsPromedio20min) {
  return Math.round(wattsPromedio20min * 0.95);
}

// Serie de intervalos: reps × (trabajo con rango + descanso con rango opcional).
export function serie({ reps, trabajo, wMin, wMax, descanso, dMin, dMax }) {
  const bloques = [];
  for (let i = 0; i < reps; i++) {
    bloques.push({ nombre: `Trabajo ${i + 1}/${reps}`, duracion: trabajo, metrica: wMin || wMax ? 'watts' : '', min: wMin || 0, max: wMax || 0 });
    if (descanso > 0 && i < reps - 1) {
      bloques.push({ nombre: 'Descanso', duracion: descanso, metrica: dMin || dMax ? 'watts' : '', min: dMin || 0, max: dMax || 0 });
    }
  }
  return bloques;
}

// Calentamiento y enfriamiento guiados alrededor de un plan de intervalos (minutos; 0 = sin él).
// Si el plan ya los trae (por nombre), no se duplican.
export function conCalentamiento(bloques, calMin, enfMin) {
  const tiene = (txt) => bloques.some((b) => (b.nombre || '').toLowerCase().includes(txt));
  const res = [...bloques];
  if (calMin > 0 && !tiene('calentamiento')) res.unshift({ nombre: 'Calentamiento guiado', duracion: calMin * 60, metrica: 'ftp', min: 50, max: 65, guiado: true });
  if (enfMin > 0 && !tiene('enfriamiento')) res.push({ nombre: 'Enfriamiento guiado', duracion: enfMin * 60, metrica: 'ftp', min: 40, max: 55, guiado: true });
  return res;
}

// Antes de una sesión dura o de una prueba van al menos 5 min de calentamiento (como para las habilidades del juego).
// Si el entrenamiento no los trae, o los trae más cortos, se añade al principio un calentamiento progresivo hasta
// completarlos, y la voz explica por qué. Los bloques por distancia no cuentan (no se sabe cuánto duran).
export const CALENTAMIENTO_MIN = 300;
export const CONSEJO_CALENTAMIENTO = 'Antes de lo fuerte, 5 minutos subiendo poco a poco: la primera serie sale mejor y sin tirones';
export function conCalentamientoMinimo(bloques, dura) {
  if (!dura || !bloques?.length) return bloques;
  const i = bloques.findIndex(esBloqueTrabajo);
  if (i < 0) return bloques;
  const antes = bloques.slice(0, i).reduce((a, b) => a + (finDe(b) === 'tiempo' ? b.duracion || 0 : 0), 0);
  if (antes >= CALENTAMIENTO_MIN) return bloques;
  const falta = Math.ceil((CALENTAMIENTO_MIN - antes) / 60) * 60;
  return [{ nombre: 'Calentamiento progresivo', duracion: falta, metrica: 'ftp', min: 50, max: 65, guiado: true, consejo: CONSEJO_CALENTAMIENTO }, ...bloques];
}

// Predicción de tiempos con la ley de Paul: el split sube 5 s cada vez que la distancia se duplica.
export const DISTANCIAS_PREDICCION = [500, 1000, 2000, 5000, 6000, 10000, 21097];
export function predecir(metros, segundos, destino) {
  const split = (segundos * 500) / metros + 5 * Math.log2(destino / metros);
  return Math.round((split * destino) / 500);
}

export function formatoMmss(seg) {
  seg = Math.max(0, Math.round(seg));
  return `${Math.floor(seg / 60)}:${String(seg % 60).padStart(2, '0')}`;
}

export function deMmss(txt) {
  const p = String(txt).split(':').map((x) => parseInt(x, 10) || 0);
  return p.length > 1 ? p[0] * 60 + p[1] : p[0];
}

export const EJEMPLOS = [
  {
    tipo: 'intervalos',
    nombre: 'Prueba FTP 20 min',
    pruebaFtp: true,
    bloques: [
      { nombre: 'Calentamiento', duracion: 600, metrica: 'ftp', min: 56, max: 75 },
      ...ACTIVACION,
      PRUEBA_FTP_BLOQUE,
      { nombre: 'Enfriamiento', duracion: 300, metrica: '', min: 0, max: 0 },
    ],
  },
  {
    tipo: 'intervalos',
    nombre: 'Umbral 3 × 8 min (zona 4)',
    bloques: [
      { nombre: 'Calentamiento', duracion: 600, metrica: 'ftp', min: 56, max: 75 },
      ...serie({ reps: 3, trabajo: 480, wMin: 0, wMax: 0, descanso: 180 }).map((b) => (b.nombre.startsWith('Trabajo')
        ? { ...b, metrica: 'ftp', min: 91, max: 105 } : { ...b, metrica: 'ftp', min: 40, max: 55 })),
      { nombre: 'Enfriamiento', duracion: 300, metrica: '', min: 0, max: 0 },
    ],
  },
  {
    tipo: 'intervalos',
    nombre: '4 × 500 m',
    bloques: [
      { nombre: 'Calentamiento', duracion: 480, metrica: 'ftp', min: 56, max: 75 },
      ...[1, 2, 3, 4].flatMap((n) => [
        { nombre: `500 m fuerte ${n}/4`, fin: 'distancia', cantidad: 500, duracion: 0, metrica: 'ftp', min: 106, max: 120 },
        ...(n < 4 ? [{ nombre: 'Descanso', duracion: 120, metrica: 'ftp', min: 40, max: 55 }] : []),
      ]),
      { nombre: 'Enfriamiento', duracion: 300, metrica: '', min: 0, max: 0 },
    ],
  },
  {
    tipo: 'intervalos',
    nombre: 'Ritmo constante 20 min',
    bloques: [
      { nombre: 'Calentamiento', duracion: 300, metrica: 'ftp', min: 56, max: 70 },
      { nombre: 'Ritmo constante', duracion: 1200, metrica: 'ftp', min: 80, max: 88 },
      { nombre: 'Enfriamiento', duracion: 300, metrica: '', min: 0, max: 0 },
    ],
  },
  {
    tipo: 'intervalos',
    nombre: 'Pirámide de paladas',
    bloques: [
      { nombre: 'Calentamiento', duracion: 300, metrica: 'spm', min: 18, max: 22 },
      ...[50, 100, 150, 100, 50].flatMap((n, i, arr) => [
        { nombre: `${n} paladas`, fin: 'paladas', cantidad: n, duracion: 0, metrica: 'spm', min: 26, max: 30 },
        ...(i < arr.length - 1 ? [{ nombre: 'Suave', duracion: 60, metrica: 'spm', min: 18, max: 22 }] : []),
      ]),
      { nombre: 'Enfriamiento', duracion: 240, metrica: '', min: 0, max: 0 },
    ],
  },
  { tipo: 'objetivo', nombre: '2000 m', objetivo: { metrica: 'distancia', valor: 2000 } },
  { tipo: 'objetivo', nombre: '150 kcal', objetivo: { metrica: 'kcal', valor: 150 } },
  { tipo: 'objetivo', nombre: '500 paladas', objetivo: { metrica: 'paladas', valor: 500 } },
  {
    tipo: 'intervalos',
    nombre: 'Potencia 5 × 3 min',
    bloques: [
      { nombre: 'Calentamiento', duracion: 300, metrica: 'ftp', min: 56, max: 75 },
      ...ACTIVACION,
      ...serie({ reps: 5, trabajo: 180, descanso: 90 }).map((b) => (b.nombre.startsWith('Trabajo')
        ? { ...b, metrica: 'ftp', min: 106, max: 115 } : { ...b, metrica: 'ftp', min: 40, max: 55 })),
      { nombre: 'Enfriamiento', duracion: 180, metrica: '', min: 0, max: 0 },
    ],
  },
  { tipo: 'objetivo', nombre: 'Prueba 500 m', prueba: true, objetivo: { metrica: 'distancia', valor: 500 } },
  { tipo: 'objetivo', nombre: 'Prueba 2000 m', prueba: true, objetivo: { metrica: 'distancia', valor: 2000 } },
  { tipo: 'objetivo', nombre: '5000 m', objetivo: { metrica: 'distancia', valor: 5000 } },
  {
    tipo: 'intervalos',
    nombre: 'Pirámide 1-2-3-4-3-2-1 min',
    bloques: [
      { nombre: 'Calentamiento', duracion: 300, metrica: 'ftp', min: 56, max: 75 },
      ...[1, 2, 3, 4, 3, 2, 1].flatMap((m, i, arr) => [
        { nombre: `${m} min fuerte`, duracion: m * 60, metrica: 'ftp', min: 100, max: 115 },
        ...(i < arr.length - 1 ? [{ nombre: 'Suave', duracion: Math.max(60, m * 30), metrica: 'ftp', min: 40, max: 55 }] : []),
      ]),
      { nombre: 'Enfriamiento', duracion: 300, metrica: '', min: 0, max: 0 },
    ],
  },
  {
    tipo: 'intervalos',
    nombre: '30 min a 20 golpes (30r20)',
    bloques: [
      { nombre: 'Calentamiento', duracion: 300, metrica: 'spm', min: 18, max: 22 },
      { nombre: '30 min a 20 golpes', duracion: 1800, metrica: 'spm', min: 19, max: 21 },
      { nombre: 'Enfriamiento', duracion: 180, metrica: '', min: 0, max: 0 },
    ],
  },
  {
    tipo: 'intervalos',
    nombre: '4 × 2000 m',
    bloques: [
      { nombre: 'Calentamiento', duracion: 480, metrica: 'ftp', min: 56, max: 75 },
      ...[1, 2, 3, 4].flatMap((n) => [
        { nombre: `2000 m ${n}/4`, fin: 'distancia', cantidad: 2000, duracion: 0, metrica: 'ftp', min: 85, max: 95 },
        ...(n < 4 ? [{ nombre: 'Descanso', duracion: 300, metrica: 'ftp', min: 40, max: 55 }] : []),
      ]),
      { nombre: 'Enfriamiento', duracion: 300, metrica: '', min: 0, max: 0 },
    ],
  },
  {
    tipo: 'intervalos',
    nombre: 'Tabata 8 × 20 s',
    bloques: [
      { nombre: 'Calentamiento', duracion: 480, metrica: 'ftp', min: 56, max: 75 },
      ...Array.from({ length: 8 }, (_, i) => [
        { nombre: `Sprint ${i + 1}/8`, duracion: 20, metrica: 'ftp', min: 140, max: 200 },
        ...(i < 7 ? [{ nombre: 'Descanso', duracion: 10, metrica: '', min: 0, max: 0 }] : []),
      ]).flat(),
      { nombre: 'Enfriamiento', duracion: 300, metrica: '', min: 0, max: 0 },
    ],
  },
  {
    tipo: 'intervalos',
    nombre: '8 × 500 m',
    bloques: [
      { nombre: 'Calentamiento', duracion: 480, metrica: 'ftp', min: 56, max: 75 },
      ...Array.from({ length: 8 }, (_, i) => [
        { nombre: `500 m ${i + 1}/8`, fin: 'distancia', cantidad: 500, duracion: 0, metrica: 'ftp', min: 100, max: 112 },
        ...(i < 7 ? [{ nombre: 'Descanso', duracion: 90, metrica: 'ftp', min: 40, max: 55 }] : []),
      ]).flat(),
      { nombre: 'Enfriamiento', duracion: 300, metrica: '', min: 0, max: 0 },
    ],
  },
  {
    tipo: 'intervalos',
    nombre: 'Zona 2 por pulso 30 min',
    bloques: [
      { nombre: 'Calentamiento', duracion: 300, metrica: 'fcpct', min: 55, max: 65 },
      { nombre: 'Zona 2', duracion: 1800, metrica: 'fcpct', min: 60, max: 70 },
      { nombre: 'Enfriamiento', duracion: 180, metrica: '', min: 0, max: 0 },
    ],
  },
  {
    tipo: 'intervalos',
    nombre: 'Escalera de potencia',
    bloques: [
      { nombre: 'Calentamiento', duracion: 240, metrica: 'ftp', min: 56, max: 70 },
      { nombre: 'Escalón 1', duracion: 120, metrica: 'ftp', min: 70, max: 80 },
      { nombre: 'Escalón 2', duracion: 120, metrica: 'ftp', min: 80, max: 90 },
      { nombre: 'Escalón 3', duracion: 120, metrica: 'ftp', min: 90, max: 100 },
      { nombre: 'Escalón 4', duracion: 120, metrica: 'ftp', min: 100, max: 110 },
      { nombre: 'Enfriamiento', duracion: 180, metrica: '', min: 0, max: 0 },
    ],
  },
];

// Pruebas que usan los planes para medir tu avance: siempre iguales, para poder compararlas.
const ENF_P = { nombre: 'Enfriamiento', duracion: 300, metrica: '', min: 0, max: 0 };
const CAL_P = { nombre: 'Calentamiento', duracion: 600, metrica: 'ftp', min: 56, max: 75 };
export const PRUEBAS = {
  'Prueba FTP 20 min': { tipo: 'intervalos', nombre: 'Prueba FTP 20 min', pruebaFtp: true, bloques: [
    CAL_P, ...ACTIVACION, PRUEBA_FTP_BLOQUE, ENF_P] },
  'Prueba 5 min': { tipo: 'intervalos', nombre: 'Prueba 5 min', prueba: true, bloques: [
    CAL_P, { nombre: 'Prueba: 5 min a tope', duracion: 300, metrica: '', min: 0, max: 0, prueba: true }, ENF_P] },
  'Prueba de potencia': { tipo: 'intervalos', nombre: 'Prueba de potencia', prueba: true, bloques: [
    CAL_P,
    { nombre: 'Prueba: 10 paladas a tope', duracion: 20, metrica: '', min: 0, max: 0, prueba: true, nivel: 18 },
    { nombre: 'Descanso', duracion: 240, metrica: 'ftp', min: 40, max: 55 },
    { nombre: 'Prueba: 1 min a tope', duracion: 60, metrica: '', min: 0, max: 0, prueba: true }, ENF_P] },
  'Prueba de pulso fijo 30 min': { tipo: 'intervalos', nombre: 'Prueba de pulso fijo 30 min', prueba: true, bloques: [
    { ...CAL_P, max: 70 },
    { nombre: 'Prueba: 30 min a pulso fijo (techo de tu zona 2)', duracion: 1800, metrica: 'fcpct', min: 68, max: 72, prueba: true }, ENF_P] },
};
