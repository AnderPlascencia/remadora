// Guardar la sesión que terminó (historial, XP, récords, misiones y la tarjeta del fin) y el pulso de recuperación a
// los 60 s. I-4: se carga al terminar la primera sesión, no en la primera carga (lo llama sesion-guardar.js).
import { formatoTiempo } from '../protocolo.js';
import * as F from '../fantasma.js';
import * as db from '../db.js';
import * as H from '../historial.js';
import * as Ent from '../entrenamientos.js';
import * as E from '../estadisticas.js';
import { hablar } from '../voz.js';
import { anotar } from '../habito.js';
import * as P from '../programa.js';
import * as V from '../ventajas.js';
import { VERSION } from '../version.js';
import { fcParaEsfuerzo, fcRef, ftp, pitido, toast } from '../ui.js';
import { estado } from '../estado.js';
import { actualizarFcMax } from './ajustes.js';
import { fcMax5s } from '../pulso.js';
import { ftpAutomatico } from './preparar.js';
import { agregarLog, guardarRegistroSesion } from '../registro.js';
import { resumenDiagnostico } from '../diagnostico.js';
import { pintarLineaNivel } from './heroe.js';
import { delProgramaHoy, pintarHoy, revisarPlanAuto } from './programa.js';
import { decirResumenJuego, SUAVES_SIN_CARRERA } from './sesion-voz.js';
import * as XC from '../xp-carga.js';
import { actual, fcFresca, remadora } from './sesion.js';
import { borrarSesionEnCurso, ofrecerRecuperar } from './sesion-guardar.js';

// Arma el registro de una sesión terminada (o recuperada tras cerrar la app), lo guarda y abre su resumen.
export async function guardarSesionTerminada(s, ent, { recuperada = false } = {}) {
  const m = s.muestras;
  const prom = (k) => Math.round(m.reduce((a, x) => a + x[k], 0) / m.length);
  const conSplit = m.filter((x) => x.split > 0);
  s.uid ??= db.nuevoUid();
  const registro = {
    fecha: s.inicio,
    uid: s.uid,
    duracion: m.at(-1).t,
    distancia: m.at(-1).dist,
    // Sin distFuente (una sesión a medias de una versión anterior) se pasa a watts al reparar sesiones.
    ...(s.distFuente === 'watts' ? { distFuente: 'watts', distanciaConsola: Math.round(s.distConsola || 0) } : {}),
    kcal: Math.round(s.kcal),
    paladas: Math.round(s.paladas),
    // Hora real de fin y pausas (una sesión recuperada cierra la última pausa a la hora en que se copió).
    horaFin: s.fin || s.guardada || null,
    pausas: (s.pausas || []).map((p) => ({ t: p.t, ini: p.ini, fin: Math.max(p.ini, p.fin ?? s.fin ?? s.guardada ?? p.ini), motivo: p.motivo })),
    version: VERSION,
    wattsProm: prom('w'),
    wattsMax: m.reduce((a, x) => Math.max(a, x.w), 0),
    spmProm: prom('spm'),
    splitProm: conSplit.length ? Math.round(conSplit.reduce((a, x) => a + x.split, 0) / conSplit.length) : 0,
    fcProm: m.some((x) => x.fc) ? Math.round(m.filter((x) => x.fc).reduce((a, x) => a + x.fc, 0) / m.filter((x) => x.fc).length) : 0,
    fcMax: m.reduce((a, x) => Math.max(a, x.fc || 0), 0),
    entrenamiento: s.entrenamiento,
    enfoque: ent ? P.enfoqueDe(ent) : null,
    tipoPlan: s.tipoPlan ?? null,
    tiempoMeta: s.tiempoMeta,
    ...(s.versionCorta ? { versionCorta: s.versionCorta } : {}),
    delPrograma: delProgramaHoy(s),
    // Para el juego (xp-carga.js): reglas de XP por carga, si era la sesión del día y qué tocaba en el plan.
    ...(s.xpCtx || { reglasXp: XC.REGLAS_XP_CARGA }),
    ...(s.atento ? { atento: s.atento } : {}),
    pctEnRango: s.segConMeta ? Math.round((100 * s.segEnRango) / s.segConMeta) : null,
    // Lo que quedó fuera, separado: por debajo (te costó) o por encima (te sobró). La adaptación del plan lo usa.
    pctBajo: s.segConMeta ? Math.round((100 * (s.segBajo || 0)) / s.segConMeta) : null,
    pctAlto: s.segConMeta ? Math.round((100 * (s.segAlto || 0)) / s.segConMeta) : null,
    bloques: s.plan ? Ent.bloquesConDuracion(s.estadoAv, s.plan, { t: s.t, dist: s.dist, paladas: s.paladas }) : null,
    muestras: m,
    ftp: ftp() || null,
    rpe: null,
    notas: '',
  };
  // Cómo fue la app en esta sesión (latencia del dato, cuadros por segundo, Bluetooth): una recuperada no lo tiene.
  const diagnostico = recuperada ? null : resumenDiagnostico(remadora.estadisticas);
  if (diagnostico) registro.diagnostico = diagnostico;
  registro.estres = E.estres(registro, registro.ftp);
  Object.assign(registro, {
    kj: E.trabajoKj(m),
    vi: E.variabilidadPotencia(m),
    intensidad: E.factorIntensidad(m, registro.ftp),
    derivaFc: E.derivaCardiaca(m),
  });
  // Desacople solo en el tramo principal estable (el bloque de trabajo más largo, o el remo libre sin sus extremos).
  const dsc = E.desacopleDe(m, registro.bloques);
  Object.assign(registro, { desacople: dsc?.pct ?? null, desacopleSeg: dsc?.seg ?? null });
  // E-4 (E14): piernas cansadas (el empuje por palada cayó un 10 % o más): decide el estado del cuerpo de mañana.
  const pc = E.piernasCansadas({ ...registro, muestras: m });
  if (pc) registro.piernas = pc.caida;
  const fc5 = fcMax5s(m);
  if (fc5) registro.fcMax5 = fc5;
  // Recuperación de pulso a 60 s tras el último bloque de trabajo, si la sesión siguió un minuto más.
  const recTrabajo = E.recuperacionTrasTrabajo(m, registro.bloques);
  if (recTrabajo != null) Object.assign(registro, { fcRec60: recTrabajo, fcRecDe: 'trabajo' });
  if (s.rr?.length) { registro.rr = s.rr; registro.rmssd = E.rmssd(s.rr.slice(0, 180)); }
  if (s.ajusteCalentamiento) registro.ajusteCalentamiento = s.ajusteCalentamiento;
  if (s.pruebaFtp && ent) {
    let desde = 0;
    for (const b of ent.bloques) {
      if (b.prueba) {
        const tramo = m.filter((x) => x.t >= desde && x.t < desde + b.duracion);
        if (tramo.length >= b.duracion * 0.95) registro.pruebaWatts = Math.round(tramo.reduce((a, x) => a + x.w, 0) / tramo.length);
      }
      desde += b.duracion;
    }
  }
  if (s.rival) {
    const metaCarrera = ent?.objetivo?.metrica === 'distancia' ? ent.objetivo.valor : null;
    // En una carrera a distancia manda quién cruzó primero: lo remado después de la meta («Seguir remando»)
    // no adelanta a fantasmas que ya llegaron y se detuvieron.
    // Sin meta de distancia (intervalos o tiempo), la carrera se cierra al completar el plan: los fantasmas
    // se detienen ahí, así que los metros de «Seguir remando» tampoco cuentan.
    const metrosVs = (r) => {
      if (metaCarrera == null && s.tiempoMeta != null) return E.distanciaEn(m, s.tiempoMeta) - E.distanciaEn(r.muestras, s.tiempoMeta);
      if (metaCarrera == null || s.tiempoMeta == null) return s.dist - E.distanciaEn(r.muestras, s.t);
      const tr = F.tiempoA(r, metaCarrera);
      if (tr != null && tr < s.tiempoMeta) return E.distanciaEn(m, tr) - metaCarrera;
      return metaCarrera - E.distanciaEn(r.muestras, s.tiempoMeta);
    };
    const resumen = (r) => ({
      fecha: r.fecha ?? null, nivel: r.nivel ?? null, nombre: r.nombre, clase: r.clase ?? null, rango: r.rango ?? null, dificultad: r.dificultad ?? null,
      diferencia: V.diferenciaFinal(metrosVs(r), s.ventaja),
      tiempo: metaCarrera ? F.tiempoA(r, metaCarrera) : null,
    });
    if (s.ventaja && (V.metrosVentaja(s.ventaja) >= 0.5 || s.ventaja.objeto)) {
      registro.ventaja = { metros: Math.round(V.metrosVentaja(s.ventaja)), talentos: Math.round(s.ventaja.talentos), objeto: s.ventaja.objeto };
    }
    if (s.ventaja?.objeto) registro.ventajaUsada = s.ventaja.objeto;
    // Para el límite semanal de intensidad (2 sesiones duras o con intensidad por semana).
    // Campo propio (ronda 2, E1): antes pisaba `intensidad`, que es el factor de intensidad (IF) de la sesión.
    if (V.usoIntensidad(s.ventaja)) registro.usoIntensidad = true;
    registro.rival = resumen(s.rival);
    if (SUAVES_SIN_CARRERA.has(s.guion)) registro.marcapasos = true;
    if (s.rivales.length > 1) registro.rivales = s.rivales.map(resumen);
    // Terminar antes de completar el entrenamiento no gana la carrera: se guarda la diferencia, pero no cuenta como victoria.
    // En Remo libre no hay meta: cuenta si remaste al menos 5 minutos.
    if (ent ? s.tiempoMeta == null : s.t < 300) registro.carreraSinTerminar = true;
  }
  if (s.referencias?.length) {
    // clave (ronda 2, R2-6): qué referencia era, para premiar ganarle a tu yo pasado y al reto. En un reto a distancia
    // completo también se guarda por cuántos segundos llegaste antes (negativo: después).
    const metaDist = ent?.objetivo?.metrica === 'distancia' && s.tiempoMeta != null ? ent.objetivo.valor : null;
    registro.referencias = s.referencias.map((r) => {
      const ref = { nombre: r.nombre, clave: r.clave ?? null, fecha: r.fecha ?? null, diferencia: Math.round(s.dist - E.distanciaEn(r.muestras, s.t)) };
      const tr = r.clave === 'reto' && metaDist ? F.tiempoA(r, metaDist) : null;
      if (tr != null) ref.segundos = Math.round(tr - s.tiempoMeta);
      return ref;
    });
  }
  registro.marcas = E.marcasDeSesion(registro);
  // I-3 (N5): con pulso, el esfuerzo según el pulso (rpePulso) va en el mismo registro, no en una escritura aparte
  // después de guardar. Es una sugerencia: el tuyo (rpe) lo marcas en el resumen, y es el que usa la adaptación.
  const fcEsf = fcParaEsfuerzo();
  const porPulso = E.esfuerzoPorPulso(m, { ...fcRef(), max: fcEsf }, { corta: s.tiempoMeta != null && ent?.objetivo?.metrica === 'distancia' });
  const fcTrabajo = E.pulsoTrabajoPct(m, registro.bloques, fcEsf);
  if (fcTrabajo != null) registro.fcPctTrabajo = fcTrabajo;
  if (porPulso) Object.assign(registro, { rpePulso: porPulso.rpe, rpePct: porPulso.pct, trimp: porPulso.trimp });
  // El gasto del objeto queda marcado en la sesión: si la app se cierra antes de descontarlo, se descuenta al abrirla.
  if (registro.ventajaUsada) registro.gasto = 1;
  // Primero se guarda, y solo después se lee el historial (récords, resumen, héroe): si leer cientos de sesiones con
  // sus muestras falla o se queda sin memoria, la sesión ya está a salvo.
  try {
    const id = await H.guardar(registro);
    if (registro.id == null && id != null) registro.id = id;
  } catch (e) {
    // La copia de la sesión en curso se queda: se puede volver a intentar ahora o al abrir la app.
    agregarLog(`no se pudo guardar la sesión: ${e?.name || ''} ${e?.message || e}`);
    toast('No se pudo guardar la sesión. Sigue a salvo: vuelve a intentarlo.', 6000, 'seguridad');
    ofrecerRecuperar();
    return false;
  }
  await borrarSesionEnCurso();
  if (!recuperada) guardarRegistroSesion(registro.fecha, registro.diagnostico);
  // Ronda 2 (QA-F4): el detalle de la sesión se carga aquí, con la sesión ya guardada (no va en la primera
  // carga). Sin conexión sale de la caché del service worker, como el resto.
  const { abrirSesion } = await import('./detalle.js');
  let previas = null;
  try {
    // Sin muestras: el resumen, los récords y el juego leen el resumen guardado de cada sesión (etapa 23).
    previas = (await H.sinMuestras()).filter((x) => x.id !== registro.id);
  } catch (e) {
    agregarLog(`sesión guardada, pero no se pudo leer el historial: ${e?.name || ''} ${e?.message || e}`);
  }
  if (registro.ventajaUsada) {
    import('./gasto-objeto.js').then((g) => g.gastarObjeto(registro)).catch(() => {});
    anotar('ventajaUso', { id: registro.ventajaUsada });
  }
  pitido(660, 0.2);
  agregarLog(`sesión guardada: ${formatoTiempo(registro.duracion)}, ${registro.distancia} m`);
  // El FTP automático va después del esfuerzo según el pulso: un pulso alto cuenta como exigente.
  const ftpAuto = ftpAutomatico(registro, previas || []);
  if (!previas) {
    // Sin historial no se puede calcular el resumen (récords, juego): la sesión está guardada y su detalle se abre igual.
    toast('Sesión guardada. El resumen completo estará en tu historial.', 6000);
    abrirSesion(registro, { ftpAuto });
    pintarHoy();
    return true;
  }
  const recs = E.nuevosRecords(registro, previas);
  // Lo que la app predecía antes de esta marca a tope (etapa 17): se guarda para medir el error del modelo.
  try {
    const Pr = await import('../prediccion.js');
    const pred = Pr.registrarPredicciones(registro, previas);
    if (pred.length) { registro.predicciones = pred; await H.actualizar(registro.id, { predicciones: pred }); }
  } catch (e) { agregarLog(`predicciones: ${e?.message || e}`); }
  // Cierre en 3 frases: lo hecho, el juego y, al final, el esfuerzo.
  if (!recuperada) hablar(`Sesión terminada. ${(registro.distancia / 1000).toFixed(1).replace('.', ' punto ')} kilómetros${recs.length ? `. ${recs.length === 1 ? 'Nuevo récord' : `${recs.length} récords nuevos`}` : ''}`);
  abrirSesion(registro, { resumen: true, previas, ftpAuto });
  if (!recuperada) {
    const esfuerzo = porPulso ? `Según tu pulso, un esfuerzo de ${porPulso.rpe} de 10. ¿Cómo lo sentiste tú?` : '¿Qué tan duro se sintió?';
    setTimeout(() => { decirResumenJuego(registro, previas); hablar(esfuerzo, { clave: 'esfuerzo-fin' }); }, 0);
  }
  await revisarPlanAuto();
  pintarHoy();
  pintarLineaNivel();
  if (!recuperada && registro.fcRec60 == null) medirRecuperacionPulso(registro);
  actualizarFcMax(previas.concat(registro));
  return true;
}

// Sigue leyendo el pulso un minuto después de terminar y guarda cuánto bajó (recuperación de pulso a 60 s).
function medirRecuperacionPulso(registro) {
  const fcFin = registro.muestras.at(-1)?.fc;
  if (!fcFin || registro.id == null) return;
  setTimeout(async () => {
    const fresco = fcFresca();
    const rec = fresco ? E.recuperacionPulso(fcFin, actual.fc) : null;
    if (rec == null) return;
    registro.fcRec60 = rec;
    await H.actualizar(registro.id, { fcRec60: rec });
    agregarLog(`recuperación de pulso: ${rec} lpm en 60 s`);
  }, 60000);
}
