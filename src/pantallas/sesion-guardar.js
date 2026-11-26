// Guardar la sesión: la copia de la sesión en curso (para recuperarla si Android cierra la app) y ofrecer guardarla
// al volver. Guardar la que terminó (historial, XP, récords, misiones, la tarjeta del fin) vive en sesion-fin.js.
import { formatoTiempo } from '../protocolo.js';
import * as db from '../db.js';
import * as H from '../historial.js';
import { $, miles, toast } from '../ui.js';
import { estado } from '../estado.js';
import { agregarLog } from '../registro.js';
import { sesionEnOtraPestana } from './sesion.js';

// ---------- Sesión en curso a salvo ----------
// Android puede cerrar la app en segundo plano o con el gesto de atrás: cada 10 s remados (y al ocultarse)
// se copia lo remado para ofrecer guardarlo al volver a abrir. La copia vive en IndexedDB (sin el límite de
// ~5 MB de localStorage ni el JSON.stringify en el hilo principal); si IndexedDB falla, se intenta en
// localStorage. La copia solo se borra cuando la sesión quedó guardada de verdad.
const CLAVE_EN_CURSO = 'sesionEnCurso';
function copiaEnCurso(s, ent) {
  return {
    inicio: s.inicio, t: s.t, dist: s.dist, distConsola: s.distConsola, distFuente: s.distFuente, kcal: s.kcal, paladas: s.paladas, muestras: s.muestras,
    segConMeta: s.segConMeta, segEnRango: s.segEnRango, segBajo: s.segBajo, segAlto: s.segAlto, tiempoMeta: s.tiempoMeta, entrenamiento: s.entrenamiento,
    rr: s.rr || [], uid: s.uid, pruebaFtp: s.pruebaFtp, versionCorta: s.versionCorta || null, plan: s.plan, estadoAv: s.estadoAv, pausas: s.pausas, fin: s.fin ?? null, guardada: Date.now(), xpCtx: s.xpCtx ?? null,
    ent: ent ? { nombre: ent.nombre, bloques: ent.bloques, objetivo: ent.objetivo, ...(ent.versionCorta ? { versionCorta: ent.versionCorta } : {}) } : null,
  };
}
export async function guardarSesionEnCurso(s = estado.sesion, ent = estado.entrenamientoActivo) {
  if (!s || s.muestras.length < 10) return;
  s.uid ??= db.nuevoUid();
  const copia = copiaEnCurso(s, ent);
  try {
    await db.guardarEstado('enCurso', copia);
    try { localStorage.removeItem(CLAVE_EN_CURSO); } catch { /* nada */ }
  } catch (e) {
    agregarLog(`copia de la sesión en IndexedDB falló: ${e?.name || e}`);
    try { localStorage.setItem(CLAVE_EN_CURSO, JSON.stringify(copia)); } catch { /* sin espacio: se reintenta en 10 s */ }
  }
}
export async function borrarSesionEnCurso() {
  try { localStorage.removeItem(CLAVE_EN_CURSO); } catch { /* nada */ }
  try { await db.borrarEstado('enCurso'); } catch (e) { agregarLog(`no se pudo borrar la copia de la sesión: ${e?.name || e}`); }
}
export async function leerSesionEnCurso() {
  let s = null;
  try { s = await db.leerEstado('enCurso'); } catch { /* se mira en localStorage */ }
  if (s) return s;
  // Copias de versiones anteriores (o de cuando IndexedDB falló).
  try { return JSON.parse(localStorage.getItem(CLAVE_EN_CURSO) || 'null'); } catch { return null; }
}

// Al abrir la app con una sesión que quedó a medias, se ofrece guardarla (sin carrera: los fantasmas no se guardan).
export async function ofrecerRecuperar() {
  import('./gasto-objeto.js').then((g) => g.descontarPendientes()).catch(() => {});
  const s = await leerSesionEnCurso();
  if (!s || estado.sesion) return;
  if (await sesionEnOtraPestana()) { toast('Hay una sesión en curso en otra pestaña de la app'); return; }
  if (!Array.isArray(s.muestras) || s.muestras.length < 10) { await borrarSesionEnCurso(); return; }
  // Ya está guardada (se guardó pero no se alcanzó a borrar la copia): no se ofrece dos veces.
  if (await yaGuardada(s)) { await borrarSesionEnCurso(); return; }
  const fin = s.muestras.at(-1);
  const f = new Date(s.inicio);
  const cuando = `${f.toLocaleDateString('es-MX', { weekday: 'long' })} a las ${f.toLocaleTimeString('es-MX', { hour: 'numeric', minute: '2-digit' })}`;
  $('#recuperar-texto').textContent = `${s.entrenamiento || 'Remo libre'} del ${cuando}: ${formatoTiempo(fin.t)} y ${miles(fin.dist)} m. La app se cerró antes de terminarla.`;
  $('#recuperar-dialogo').hidden = false;
  $('#recuperar-guardar').focus();
}
export async function yaGuardada(s) {
  try { return (await H.sinMuestras()).some((x) => x.fecha === s.inicio || (s.uid && x.uid === s.uid)); } catch { return false; }
}
// Lo que ya se había remado, para seguir en la misma sesión. El tiempo con la app cerrada queda como pausa:
// la que estaba abierta sigue abierta, o se abre una desde la última copia, y se cierra al volver a remar.
export function estadoReanudado(c) {
  const m = c.muestras;
  const pausas = (c.pausas || []).map((p) => ({ ...p }));
  if (pausas.at(-1)?.fin !== null || !pausas.length) pausas.push({ t: c.t, ini: c.guardada || Date.now(), fin: null, motivo: 'cierre' });
  const n500 = Math.floor(c.dist / 500);
  const cruce = n500 ? m.find((x) => x.dist >= n500 * 500) : null;
  return {
    inicio: c.inicio, uid: c.uid, rr: c.rr || [], t: c.t, dist: c.dist, distConsola: c.distConsola || 0, kcal: c.kcal, paladas: c.paladas, muestras: m,
    segConMeta: c.segConMeta || 0, segEnRango: c.segEnRango || 0, segBajo: c.segBajo || 0, segAlto: c.segAlto || 0, tiempoMeta: c.tiempoMeta ?? null,
    estadoAv: c.estadoAv ?? estado.sesion.estadoAv, pruebaFtp: !!c.pruebaFtp, pausas, pausaPrevia: 'auto', reanudada: true, xpCtx: c.xpCtx ?? null,
    avance: estado.entrenamientoActivo?.objetivo?.metrica === 'distancia' ? m.map((x) => [x.t, x.dist]) : [],
    n500, t500: cruce ? cruce.t : 0, ultimaSpm: m.at(-1)?.spm || 0,
  };
}

// Arma el registro de una sesión terminada (o recuperada tras cerrar la app), lo guarda y abre su resumen. Vive en
// sesion-fin.js, que se baja al terminar (I-4: fuera de la primera carga).
export const guardarSesionTerminada = async (...a) => (await import('./sesion-fin.js')).guardarSesionTerminada(...a);
