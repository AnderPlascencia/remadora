// Héroe y tienda: personaje, nivel, atributos, árbol, tienda y paisajes.
import { PAISAJES, VELAS, prepararImagenes, srcRemero, srcRemeroSolo, comprarPaisaje, comprarVelas, paisajeElegido, tienePaisaje, tieneVelas, usarPaisaje, usarEquipo } from '../carrera.js';
import * as CB from '../coleccion-bote.js';
import * as H from '../historial.js';
import * as db from '../db.js';
import { hablar } from '../voz.js';
import { anotar } from '../habito.js';
import { fraseGrabadaAlAzar } from '../voces-clase.js';
import * as J from '../juego.js';
import * as O from '../objetos.js';
import * as V from '../ventajas.js';
import * as B from '../base.js';
import * as C from '../consejos.js';
import * as Cap from '../capacidades.js';
import {
  $, ajustes, cargarVista, citaGuardada, contarHasta, descargar, escaparHtml, fechaCorta, formatoMeta, ftp, ico, miles, perfil, pestanasConTeclado, sinMovimiento, toast, vibrar,
} from '../ui.js';
import * as Ci from '../cita.js';
import { estado } from '../estado.js';
import { irA } from '../navegacion.js';
import { estimarFtp, pintarChips, srcRetratoRango } from './preparar.js';
import { pintarModoEnt, retratoPropio, vistaPrevia } from './vivo.js';
import { corto } from './sesion.js';
import { cerrarHoja, llenarSelectorEntrenamientos, obtenerEnt } from './planes.js';
import { proximo } from '../programa.js';
import * as E from '../estadisticas.js';
import { leerPrograma } from './programa.js';

// ---------- Héroe ----------
export function leerPersonaje() {
  try { return JSON.parse(ajustes.leer('personaje', 'null')) || {}; } catch { return {}; }
}

// Al arrancar la app (en orden, desde app.js).
export function arrancarHeroe() {
  // La ropa dejó de venderse: se retira y se devuelven las monedas gastadas. El bote de la carrera se queda.
  {
    const per = leerPersonaje();
    if (per.clase && !per.tiendaVentajas) {
      const bote = per.equipo?.bote;
      ajustes.escribir('personaje', JSON.stringify({ ...per, compras: [], gastado: 0, inventario: {}, equipo: bote ? { bote } : {}, tiendaVentajas: true }));
    }
  }
  // Paisaje de la carrera: el fiordo es gratis; los demás se compran en la tienda.
  usarPaisaje(paisajeElegido(leerPersonaje()));
  aplicarEquipo();
  $('#vista-heroe').addEventListener('click', async (e) => {
    const b = e.target.closest('[data-preparar]');
    if (!b) return;
    await prepararEntrenamiento(b.dataset.preparar, b.dataset.reto ? J.DIFICULTAD_RETO[b.dataset.reto] : null);
  });
  // Toca a tu héroe para oír una de sus frases con su voz (sirve también para comprobar que los audios están).
  for (const sel of ['#heroe-avatar', '#ficha-figura']) {
    const el = $(sel);
    el.addEventListener('click', oirHeroe);
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); oirHeroe(); } });
  }
  $('#linea-nivel').addEventListener('click', () => {
    if ($('#linea-nivel').dataset.talentos) { vh.seccion = 'camino'; vh.abrirTalentos = true; }
    irA('heroe');
  });
  $('#heroe-avisos').addEventListener('click', (e) => {
    if (e.target.closest('[data-aviso-xp]')) { ajustes.escribir('avisoXpLenta', '1'); pintarHeroe(); }
  });

  $('#clases').addEventListener('click', (e) => {
    const b = e.target.closest('[data-clase]');
    if (!b) return;
    vh.claseElegida = b.dataset.clase;
    for (const x of document.querySelectorAll('#clases [data-clase]')) x.setAttribute('aria-checked', String(x === b));
    $('#btn-crear-heroe').disabled = false;
    $('#heroe-nombre').placeholder = `Ej.: ${J.claseDe(vh.claseElegida)?.ejemplo || 'un apodo que te guste'}`;
  });
  $('#btn-crear-heroe').addEventListener('click', () => {
    if (!vh.claseElegida) return;
    // Maestría (etapa 7): cada cambio de clase queda con su fecha, para que cada una guarde sus sesiones.
    guardarPersonaje({ clase: vh.claseElegida, nombre: $('#heroe-nombre').value.trim(), claseHist: J.conClaseNueva(leerPersonaje(), vh.claseElegida) });
    aplicarEquipo();
    precargarRecursos();
    vibrar(40); // R3-7: crear tu héroe es un hito (nivel 2); el confeti queda para lo épico.
    pintarHeroe();
  });
  $('#btn-cambiar-clase').addEventListener('click', () => {
    const per = leerPersonaje();
    vh.claseElegida = per.clase || null;
    // Sin historial, la clase de ahora cuenta desde siempre: se apunta antes de quitarla.
    const claseHist = per.claseHist?.length || !per.clase ? per.claseHist || [] : [[0, per.clase]];
    guardarPersonaje({ clase: null, claseHist });
    pintarHeroe();
  });
  pestanasConTeclado($('.heroe-tabs'));
  document.querySelector('.heroe-tabs').addEventListener('click', (e) => {
    const b = e.target.closest('[data-hp]');
    if (!b) return;
    vh.seccion = b.dataset.hp;
    pintarHeroe();
  });
  // Camino: la senda se elige en la tarjeta del siguiente hito o en Talentos y senda; los talentos, en su árbol.
  $('#hp-camino').addEventListener('click', async (e) => {
    // Senda (etapa 4): desde el nivel 20, gratis y cuando quieras. Desde R3-10 cada senda sube sus propios grados.
    const se = e.target.closest('[data-senda]');
    if (se) {
      const { per, h } = await estadoHeroe();
      const clave = J.claseDe(per.clase).clave;
      const nueva = se.dataset.senda === 'b' ? 'b' : 'a';
      // La primera vez se puede confirmar la senda de siempre (la A) para dejar de verla como pendiente.
      if (h.nivel < J.NIVEL_SENDA || (J.sendaEn(per, clave) === nueva && per.senda?.[clave]?.length)) return;
      guardarPersonaje({ senda: { ...(per.senda || {}), [clave]: [...(per.senda?.[clave] || []), [Date.now(), nueva]] } });
      toast(`Ahora sigues la senda ${J.SENDAS[clave][nueva].nombre}`);
      vibrar(80);
      pintarHeroe();
      return;
    }
    const ap = e.target.closest('[data-aprender]');
    if (ap) {
      const { per, h } = await estadoHeroe();
      const clave = J.claseDe(per.clase).clave;
      const slot = ap.dataset.aprender;
      const arbolClase = per.arbol?.[clave] || {};
      const senda = J.sendaEn(per, clave);
      if (J.motivoBloqueo(slot, { nivel: h.nivel, libres: h.talentosLibres }, arbolClase, clave, senda)) return;
      // Cada senda guarda sus grados de las mejoras 3, 4 y la maestría (R3-10).
      const casilla = J.casillaDe(slot, senda);
      const nuevo = { ...arbolClase, [casilla]: [...(arbolClase[casilla] || []), Date.now()] };
      guardarPersonaje({ arbol: { ...(per.arbol || {}), [clave]: nuevo } });
      const t = J.talentosDe(clave, senda).find((x) => x.slot === slot);
      toast(`${t.nombre}: grado ${J.grado(nuevo, clave, slot, Infinity, senda)}`);
      vibrar(80);
      pintarHeroe();
    }
  });
  // Tienda por secciones: Tu bote, Ventajas y Paisajes.
  $('#hp-tienda .tienda-seg').addEventListener('click', (e) => {
    const b = e.target.closest('[data-tienda]');
    if (!b || b.dataset.tienda === vh.tienda) return;
    vh.tienda = b.dataset.tienda;
    pintarHeroe();
  });
  $('#tienda').addEventListener('click', async (e) => {
    if (alternarDetalle(e)) return;
    const b = e.target.closest('[data-comprar]');
    if (!b) return;
    const { per, h } = await estadoHeroe();
    const x = J.tiendaSemana(J.lunesDe(Date.now())).find((y) => y.id === b.dataset.comprar);
    // Lote: 3 por el precio de 2,5.
    const lote = b.dataset.lote != null;
    const n = lote ? V.LOTE : 1;
    const precio = lote ? V.precioLote(x) : x.precio;
    if (!x || h.monedas < precio) return;
    const inv = per.inventario || {};
    guardarPersonaje({ inventario: { ...inv, [x.id]: (inv[x.id] || 0) + n }, gastado: (per.gastado || 0) + precio });
    anotar('ventajaCompra', { id: x.id, n });
    vibrar(60);
    toast(`${lote ? `${n} × ` : ''}${x.nombre} a tu bolsa. Elígela en Entrenar antes de la carrera.`);
    pintarHeroe();
    pintarChips();
  });

  $('#tienda-paisajes').addEventListener('click', async (e) => {
    if (alternarDetalle(e) || await previa(e)) return;
    const b = e.target.closest('[data-paisaje]');
    if (!b) return;
    const id = b.dataset.paisaje;
    const { per, h } = await estadoHeroe();
    if (tienePaisaje(per, id)) {
      guardarPersonaje({ paisaje: id });
    } else {
      const cambios = comprarPaisaje(per, id, h.monedas);
      if (!cambios) return;
      guardarPersonaje(cambios);
      precargarRecursos();
      toast(`¡${PAISAJES[id].nombre} es tuyo! Ya lo verás en tu próxima carrera.`);
    }
    usarPaisaje(id);
    vibrar(60);
    pintarHeroe();
  });
  // Colección del bote de tu clase: velas, mascarón y palas; y las velas de color, que valen para cualquier bote.
  $('#tienda-velas').addEventListener('click', async (e) => {
    if (alternarDetalle(e) || await previa(e)) return;
    const b = e.target.closest('[data-pieza]');
    if (!b) return;
    const id = b.dataset.pieza;
    const tipo = b.dataset.tipo;
    const { per, h } = await estadoHeroe();
    const clase = J.claseDe(per.clase)?.clave;
    if (!clase) return;
    const ctx = ctxColeccion(h);
    const x = CB.PIEZAS[id] || VELAS[id];
    if (b.dataset.quitar != null) {
      guardarPersonaje(CB.equipar(per, clase, tipo, null));
    } else if (CB.PIEZAS[id] ? CB.tienePieza(per, id, ctx) : tieneVelas(per, id)) {
      guardarPersonaje(CB.equipar(per, clase, tipo, id));
    } else {
      const cambios = CB.PIEZAS[id] ? CB.comprarPieza(per, id, h.monedas) : comprarVelas(per, id, h.monedas);
      if (!cambios) return;
      // Las velas de color se compran y se estrenan en el bote de tu clase.
      guardarPersonaje(CB.PIEZAS[id] ? cambios : { ...cambios, ...CB.equipar(per, clase, 'vela', id) });
      toast(`¡${x.nombre}: ${CB.PIEZAS[id]?.tipo === 'palas' ? 'son tuyas' : 'ya es tuyo'}! Lo verás en tu próxima carrera.`);
    }
    vibrar(60);
    await aplicarEquipo();
    pintarHeroe();
  });
  // Puntos de talento sobrantes (con el árbol completo): se cambian por monedas.
  $('#vista-heroe').addEventListener('click', async (e) => {
    if (!e.target.closest('[data-canjear-puntos]')) return;
    const { per, h } = await estadoHeroe();
    if (!h.puntosSobrantes) return;
    guardarPersonaje({ puntosCanjeados: (per.puntosCanjeados || 0) + h.puntosSobrantes });
    toast(`Cambiaste ${h.puntosSobrantes} ${h.puntosSobrantes === 1 ? 'punto' : 'puntos'} de talento por ${miles(h.puntosSobrantes * J.MONEDAS_POR_PUNTO)} monedas.`);
    vibrar(60);
    pintarHeroe();
  });
  // Lo próximo y la cita viven en #hoja-proxima (antes iban dentro de #hoja-atr).
  $('#hoja-proxima').addEventListener('click', async (e) => {
    const c = e.target.closest('[data-cita]');
    if (c) { accionCita(c.dataset.cita); return; }
    const b = e.target.closest('[data-prox]');
    if (!b) return;
    cerrarHoja();
    await prepararEntrenamiento(b.dataset.prox, J.DIFICULTAD_RETO[b.dataset.reto] || null);
  });

  $('#hoja-xp').addEventListener('click', (e) => {
    if (e.target.closest('[data-ir-talentos]')) { cerrarHoja(); vh.seccion = 'camino'; vh.abrirTalentos = true; irA('heroe'); return; }
    const b = e.target.closest('[data-clase-rapida]');
    if (!b || leerPersonaje().clase) return;
    const c = J.claseDe(b.dataset.claseRapida);
    guardarPersonaje({ clase: c.clave });
    aplicarEquipo();
    vibrar(40);
    b.closest('.xp-heroe').outerHTML = `<p class="aviso exito">¡Listo! Tu ${c.nombre} ya tiene esta experiencia. Ponle nombre en la pestaña Héroe.</p>`;
    pintarLineaNivel();
  });
}
export function inventario() { return leerPersonaje().inventario || {}; }
export function guardarPersonaje(cambios) {
  ajustes.escribir('personaje', JSON.stringify({ ...leerPersonaje(), ...cambios }));
}
export const emblema = (c) => `<svg viewBox="0 0 24 24" aria-hidden="true">${c.icono}</svg>`;
// Frase de tu héroe con su voz grabada. Suena aunque la voz de la sesión esté apagada: la pediste tú.
let audioHeroe = null;
let ultimaFrase = null;
export function oirHeroe() {
  const per = leerPersonaje();
  if (!per.clase) return;
  const f = fraseGrabadaAlAzar(J.claseDe(per.clase).clave, ultimaFrase);
  if (!f) { toast('Tu héroe todavía no tiene voz propia.'); return; }
  ultimaFrase = f.texto;
  audioHeroe?.pause();
  audioHeroe = new Audio(f.ruta);
  audioHeroe.play().catch(() => toast(`No se pudo reproducir «${f.texto}».`));
}

// Ilustración del personaje según su clase y el rango de su nivel (assets/heroes, generados por tools/build-app-assets.py).
export const srcHeroe = (clave, nivel, retrato = false) => `assets/heroes/${clave}_${J.rangoDe(nivel).id}${retrato ? '_retrato' : ''}.webp`;
// Deja listo en Entrenar un entrenamiento base (o Remo libre contra fantasmas con '') sin agregar copias a tu lista.
// dificultad: la de los rivales (null deja la que tenías).
export async function prepararEntrenamiento(baseId, dificultad = null) {
  const ent = baseId ? await obtenerEnt(baseId) : null;
  ajustes.escribir('ultimoEnt', ent ? ent.id : '');
  ajustes.escribir('modoEnt', ent ? 'objetivo' : 'libre');
  if (!ent) ajustes.escribir('libreFantasmas', '1');
  if (dificultad) ajustes.escribir('dificultad', dificultad);
  await llenarSelectorEntrenamientos();
  $('#sel-entrenamiento').value = ent ? ent.id : '';
  irA('entrenar');
  pintarModoEnt();
  vistaPrevia();
  pintarChips();
  const rivales = !ent?.prueba && !B.NOMBRES_PRUEBA.has(ent?.nombre) ? ` con rivales en ${J.DIFICULTADES[ajustes.leer('dificultad', 'costa')].nombre}` : '';
  toast(`Listo: ${ent ? ent.nombre : 'Remo libre'}${rivales}. Pulsa Empezar cuando quieras.`);
}
export const nombreAtributo = (k) => J.ATRIBUTOS.find((a) => a.clave === k)?.nombre || k;
// Opciones de los consejos de atributos con tu FTP, tu clase, tu contexto de hoy y tu atributo más bajo.
export function opcConsejos(h, sesiones = []) {
  return { ftp: ftp() || estimarFtp(sesiones) || 150, clase: leerPersonaje().clase || null, ctx: h.contexto || {}, debil: J.atributoDeLaSemana(h.atributos, { sinPulso: h.contexto?.sinPulso ?? true }) };
}
// Previsión de un entrenamiento, guardada mientras no cambien tu FTP, tu clase ni tu contexto.
const cachePrevision = new Map();
export function previsionDe(ent, o) {
  const clave = JSON.stringify([ent.id ?? null, ent.nombre, ent.bloques?.length, ent.objetivo, o.ftp, o.clase, o.ctx, o.debil, !!o.libre]);
  if (!cachePrevision.has(clave)) {
    if (cachePrevision.size > 80) cachePrevision.clear();
    cachePrevision.set(clave, C.prevision(ent, o));
  }
  return cachePrevision.get(clave);
}
// Chips de atributos: el destacado primero y en color.
export const chipsAtr = (gan, destacar = null, max = 4) => `<div class="chips-ganancia">${Object.entries(gan)
  .sort((a, b) => (b[0] === destacar) - (a[0] === destacar) || b[1] - a[1]).slice(0, max)
  .map(([k, v]) => `<span${k === destacar ? ' class="top" title="Tu atributo más bajo"' : ''}>${nombreAtributo(k)} +${miles(v)}${k === destacar ? ' · tu más bajo' : ''}</span>`).join('')}</div>`;
// Una condición con sus puntos: «Mantén el rango… +6 Técnica».
export const filaCond = (x, clase = '') => `<li class="cond ${clase}">${ico(x.icono || 'i-aviso')}<div><b>${escaparHtml(x.titulo)}</b>${x.detalle ? `<small>${escaparHtml(x.detalle)}</small>` : ''}</div><span class="cond-pts">${C.textoPuntos(x)}</span></li>`;
// Duraciones largas (totales): «174 h 55 min» en vez de «174:55:00».
export const horasYMin = (seg) => { const h = Math.floor(seg / 3600); const m = Math.round((seg % 3600) / 60); return h ? `${miles(h)} h ${m} min` : `${m} min`; };
export const icoMoneda = '<svg class="moneda" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v10M9.5 9.5h4a1.5 1.5 0 0 1 0 3h-3a1.5 1.5 0 0 0 0 3h4"/></svg>';
// Estado de la pantalla, compartido con heroe-vista.js. vh.abrirTalentos: al llegar desde «puntos de talento por
// repartir», Talentos y senda se abre solo.
export const vh = { claseElegida: null, seccion: 'camino', abrirTalentos: false, tienda: 'bote' };

// Línea de nivel en Entrenar y punto en la pestaña Héroe cuando hay talentos por repartir.
export async function pintarLineaNivel() {
  const { per, h } = await estadoHeroe();
  const clase = J.claseDe(per.clase);
  // Los puntos de talento se anuncian solo aquí, y solo si hay algo que subir con ellos.
  const libres = clase ? h.talentosPorRepartir : 0;
  const linea = $('#linea-nivel');
  const ly = h.leyenda;
  const hasta = ly ? ly.hasta : h.hasta;
  const ses = hasta ? enSesiones(hasta - h.xp, h) : '';
  linea.innerHTML = clase
    ? `<img src="${srcHeroe(clase.clave, h.nivel, true)}" width="32" height="32" alt=""><span><b>Nivel ${h.nivel}${ly ? ` · ★ ${ly.estrellas}` : ''}</b>${hasta ? ` · faltan ${miles(hasta - h.xp)} XP${ly ? ' para otra estrella' : ''}${ses ? ` (${ses})` : ''}` : ''}${libres ? `<small class="nuevo">${libres} ${libres === 1 ? 'punto' : 'puntos'} de talento por repartir</small>` : ''}</span><span aria-hidden="true">›</span>`
    : `<span><b>Crea tu héroe</b> para subir de nivel con cada sesión</span><span aria-hidden="true">›</span>`;
  linea.dataset.talentos = libres > 0 ? '1' : '';
  linea.hidden = !!estado.sesion;
}

// «≈ 3 sesiones»: cuántas sesiones como tus últimas 5 hacen falta para juntar esa XP.
export function enSesiones(xp, h) {
  if (!(h.xpPorSesion > 0) || xp <= 0) return '';
  const n = Math.max(1, Math.ceil(xp / h.xpPorSesion));
  return `≈ ${n} ${n === 1 ? 'sesión' : 'sesiones'}`;
}
// La pantalla del héroe (ficha, camino, misiones, tienda) vive en heroe-vista.js y se baja al abrirla.
export async function pintarHeroe() {
  const v = await cargarVista(() => import('./heroe-vista.js'), 'tu héroe', () => !!estado.sesion);
  return v?.pintarHeroe();
}
export async function estadoHeroe() {
  const per = leerPersonaje();
  return { per, h: H.estadoJuegoDe(await H.sinMuestras(), { ftp: ftp(), per }) };
}

// Lo que la colección necesita del estado del juego: tu nivel, las hazañas cumplidas y las piezas ganadas a los jefes.
export const ctxColeccion = (h) => ({ nivel: h.nivel, hazanas: new Set(h.hazanas.filter((x) => x.hecha).map((x) => x.id)), jefes: new Set(h.piezasJefe || []) });
export const equipoActual = (per, h) => {
  const clase = J.claseDe(per.clase)?.clave;
  return clase ? CB.equipoDe(per, clase, ctxColeccion(h), { velaDeColor: (id) => tieneVelas(per, id) }) : null;
};
// Pone en la carrera el equipo del bote de tu clase.
export async function aplicarEquipo() {
  const { per, h } = await estadoHeroe();
  usarEquipo(equipoActual(per, h));
}

// Ficha de una insignia (Héroe › Ficha y Progreso): nombre, «Cómo» se gana, y el avance o la fecha en que la ganaste.
export function fichaInsignia({ nombre, como, ganada, fecha, avance, premio, pasado = false }) {
  const barra = avance?.pct != null ? `<div class="progreso" aria-hidden="true"><div style="width:${Math.min(100, avance.pct)}%"></div></div>` : '';
  const estado = ganada ? (fecha ? `Ganada el ${fechaCorta(fecha)}` : 'Ganada') : avance?.texto || '';
  return `<div class="insignia${ganada ? '' : ' bloqueada'}"><span class="medalla">${ico(ganada ? 'i-trofeo' : 'i-diana')}</span><div class="insignia-texto">
    <b>${nombre}</b><small class="insignia-como">${pasado ? como : `Cómo: ${como.charAt(0).toLowerCase()}${como.slice(1)}`}</small>${barra}<small>${estado}${premio ? ` · premio: ${premio}` : ''}</small></div></div>`;
}

// Tarjetas de la tienda: tocar la muestra o el nombre abre su detalle (solo una abierta por sección).
function alternarDetalle(e) {
  const b = e.target.closest('[data-detalle]');
  if (!b) return false;
  const abrir = b.getAttribute('aria-expanded') !== 'true';
  for (const o of e.currentTarget.querySelectorAll('[data-detalle][aria-expanded="true"]')) {
    o.setAttribute('aria-expanded', 'false');
    o.parentElement.classList.remove('abierto');
    o.parentElement.querySelector('.objeto-detalle').hidden = true;
  }
  b.setAttribute('aria-expanded', String(abrir));
  b.parentElement.classList.toggle('abierto', abrir);
  b.parentElement.querySelector('.objeto-detalle').hidden = !abrir;
  return true;
}

// «Vista previa» de un paisaje o una pieza: su código se baja solo al tocarla.
export async function previa(e) {
  const b = e.target.closest('[data-previa]');
  if (b) (await import('./previa.js')).desdeTienda(b, await estadoHeroe(), equipoActual);
  return !!b;
}
// Imágenes de los paisajes de pago que tienes (panorama, orilla, costa y texturas). Las variantes usan las de su paisaje base.
export function archivosDePaisajes(per) {
  const ids = Object.keys(PAISAJES).filter((id) => PAISAJES[id].precio > 0 && tienePaisaje(per, id));
  return [...new Set(ids.flatMap((id) => [PAISAJES[id].panorama?.src, PAISAJES[id].costa, PAISAJES[id].orilla?.src, PAISAJES[id].agua?.src, PAISAJES[id].espuma, PAISAJES[id].suelo3d?.src, PAISAJES[id].aguaTextura3d?.src]).filter(Boolean))];
}

// Pide al service worker que guarde para usarlos sin conexión los vídeos de tu clase (la vista realista) y los
// paisajes que compraste. Los de otras clases y los paisajes que no tienes no se descargan.
export function precargarRecursos() {
  const per = leerPersonaje();
  const archivos = archivosDePaisajes(per);
  // Tu remero realista en la carrera 2D y 3D (los de los rivales se descargan cuando salen)
  const clave = per.clase ? J.claseDe(per.clase)?.clave : null;
  if (clave) archivos.push(srcRemero('3d', clave), srcRemeroSolo(clave), srcRemero('2d', clave));
  // I-4: las imágenes de la carrera se decodifican con la app quieta, no al pulsar Empezar.
  if (ajustes.si('inicioHecho', false)) (window.requestIdleCallback || setTimeout)(() => prepararImagenes(clave ? [clave] : []));
  if ((!per.clase && !archivos.length) || !('serviceWorker' in navigator)) return;
  navigator.serviceWorker.ready.then((r) => r.active?.postMessage({ tipo: 'precargar', clase: per.clase || null, archivos })).catch(() => {});
}

// El juego con la sesión recién terminada: la hoja de resumen lo usa dos veces y se calcula una.
let juegoResumen = null;
export function juegoConSesion(previas, s, per) {
  const clave = `${ftp()}|${JSON.stringify(per)}`;
  if (juegoResumen?.previas === previas && juegoResumen.s === s && juegoResumen.clave === clave) return juegoResumen.h;
  const h = J.estadoJuego([...previas.filter((x) => x.fecha !== s.fecha), s], { ftp: ftp(), per });
  juegoResumen = { previas, s, clave, h };
  return h;
}

// El hito de la sesión (etapa 21): jefe, plan o semana completos, rango, récord o fantasma por poco; null si no hubo.
// hitos.js se carga aquí, al terminar una sesión, y no al arrancar la app.
export async function hitoSesion(s, previas = []) {
  const Hi = await import('../hitos.js');
  const per = leerPersonaje();
  const g = juegoConSesion(previas, s, per).porSesion.get(s.fecha);
  const premio = g?.jefe ? (g.jefe.pieza ? `${CB.PIEZAS[g.jefe.pieza].nombre} para su bote` : O.objeto(g.jefe.objeto)?.nombre ? `insignia ${O.objeto(g.jefe.objeto).nombre}` : '') : '';
  const sube = g && per.clase && J.rangoDe(g.nivelDespues).id !== J.rangoDe(g.nivelAntes).id;
  const prog = leerPrograma();
  const { plan, semana } = Hi.hitosDelPlan(prog, previas, s);
  return Hi.hitoDe({
    jefe: g?.jefe ? { nombre: g.jefe.nombre, premio } : null,
    rango: sube ? { nombre: J.nombreRango(g.nivelDespues, per.clase) } : null,
    plan: plan ? { ...plan, nombre: prog.nombre || '' } : null,
    semana,
    records: E.nuevosRecords(s, previas),
    rivales: s.rivales || (s.rival ? [s.rival] : []),
    sesion: s,
  });
}

// Al terminar: lo que lograste, lo que te quedó cerca (con sus puntos) y qué entrenar la próxima vez.
// Próxima sesión del plan después de la de hoy: { ent, fecha, cuando: 'mañana' | 'el jueves' | 'el 3 de diciembre' }.
const DIAS_SEMANA = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
export function proximaDelPlan(programa, ahora = Date.now()) {
  const d = programa && proximo(programa, ahora);
  if (!d) return null;
  const f = new Date(`${d.fecha}T12:00`);
  const dias = Math.round((f.getTime() - new Date(`${claveDiaLocal(ahora)}T12:00`).getTime()) / 864e5);
  const cuando = dias === 1 ? 'mañana' : dias < 7 ? `el ${DIAS_SEMANA[f.getDay()]}` : `el ${f.toLocaleDateString('es-MX', { day: 'numeric', month: 'long' })}`;
  return { ent: d.ent, fecha: d.fecha, cuando };
}
const claveDiaLocal = (t) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const programaGuardado = () => { try { return JSON.parse(ajustes.leer('programa', 'null')); } catch { return null; } };

// ---------- Cierre con cita (etapa 13): «¿Cuándo remas la próxima?» ----------
function citaDeAhora() {
  const cg = citaGuardada();
  return Ci.proximaCita({ programa: programaGuardado(), dias: Ci.diasDeCita(cg.dias, perfil().dias), hora: cg.hora, movida: cg.movida, hechoHoy: true });
}
function citaResumen() {
  const c = citaDeAhora();
  if (!c) return '';
  // D-5b: una fila (antes, el texto y dos botones debajo): «Cambiar» va junto a la hora y el calendario es un icono.
  return `<div class="cita-resumen" id="cita-resumen"><div class="cita-fila"><p>¿Cuándo remas la próxima? <b id="cita-texto">${escaparHtml(Ci.textoCita(c))}</b>
    <button type="button" class="enlace-boton" data-cita="mover">Cambiar</button></p>
    <button type="button" class="boton icono" data-cita="ics" aria-label="Añadir a mi calendario" title="Añadir a mi calendario">${ico('i-calendario')}</button></div>
    <div class="cita-mover" id="cita-mover" hidden></div></div>`;
}
function accionCita(accion) {
  const c = citaDeAhora();
  if (!c) return;
  if (accion === 'ics') { descargar(`rower-cita-${c.fecha}.ics`, Ci.ics([c]), 'text/calendar'); toast(`Cita ${Ci.textoCita(c)}: tu calendario te avisa 30 min antes`); return; }
  const caja = $('#cita-mover');
  if (accion === 'mover') {
    const opciones = Array.from({ length: 7 }, (_, i) => claveDiaLocal(Date.now() + (i + 1) * 864e5))
      .map((k) => `<option value="${k}"${k === c.fecha ? ' selected' : ''}>${escaparHtml(Ci.textoCita({ fecha: k, hora: '' }).replace(/, $/, ''))}</option>`).join('');
    caja.innerHTML = `<label class="campo">Día <select id="cita-dia">${opciones}</select></label><label class="campo">Hora <input type="time" id="cita-hora" value="${c.hora}"></label>
      <button type="button" class="boton chico" data-cita="guardar">Guardar</button>`;
    caja.hidden = false;
    $('#cita-dia').focus();
    return;
  }
  if (accion === 'guardar') {
    const nueva = { fecha: $('#cita-dia').value, hora: Ci.horaValida($('#cita-hora').value), ent: c.ent || null };
    ajustes.escribir('citaMovida', JSON.stringify(nueva));
    caja.hidden = true;
    $('#cita-texto').textContent = Ci.textoCita(nueva);
    toast(`Quedaste ${Ci.textoCita(nueva)}`);
  }
}

// Esconde y vacía las cajas de la hoja antes de pintar otra sesión en ellas.
const vaciar = (...cajas) => { for (const c of cajas) { c.hidden = true; c.replaceChildren(); } };

export async function pintarAtrSesion(s, previas, resumen) {
  const caja = $('#hoja-atr');
  estado.atrAbierta = { s, previas, resumen };
  vaciar(caja, $('#hoja-proxima'));
  const mia = (caja.dataset.para = String(s.fecha));
  const per = leerPersonaje();
  const ant = previas.filter((x) => x.fecha < s.fecha && x.paladas > 0 && x.distancia > 0);
  const mpp = ant.length ? ant.reduce((a, x) => a + x.distancia / x.paladas, 0) / ant.length : 0;
  const f = ftp() || estimarFtp(previas) || 150;
  const r = C.analisis(s, { ftp: f, clase: per.clase || null, ctx: { mppPromedio: mpp } });
  let prox = '';
  // Un solo «qué toca»: con plan, la próxima sesión del plan y su día (y qué atributo sube, como dato aparte);
  // sin plan, el entrenamiento que sube tu atributo más bajo.
  const sig = resumen ? proximaDelPlan(programaGuardado(), s.fecha) : null;
  if (sig) {
    const h = juegoConSesion(previas, s, per);
    const ent = (await db.listar('entrenamientos').catch(() => [])).find((e) => e.nombre === sig.ent) || estado.baseActual.find((e) => e.nombre === sig.ent) || null;
    const p = ent && previsionDe(ent, opcConsejos(h, previas));
    const top = p && Object.entries(p.seguro).sort((a, b) => b[1] - a[1])[0];
    prox = `<div class="proxima"><span class="etq">Para la próxima</span><p>Próxima de tu plan: <b>${escaparHtml(sig.ent)}</b>, ${sig.cuando}.${top ? ` Además sube tu ${nombreAtributo(top[0])}.` : ''}</p>
      ${p ? chipsAtr(p.seguro, null, 3) : ''}</div>`;
  } else if (resumen) {
    const h = juegoConSesion(previas, s, per);
    const rec = J.recomendarPorAtributos(h.atributos, { sinPulso: h.contexto.sinPulso });
    const bases = estado.baseActual.length ? estado.baseActual : B.basesPara(h.nivel, ftp(), previas);
    const ent = rec && bases.find((x) => x.id === (rec.base || J.PREPARAR_ATRIBUTO[rec.atributo.clave]));
    const p = ent && previsionDe(ent, opcConsejos(h, previas));
    if (p) {
      prox = `<div class="proxima"><span class="etq">Para la próxima</span><p><b>${escaparHtml(ent.nombre)}</b> sube tu ${rec.atributo.nombre}, tu atributo más bajo.</p>
        ${chipsAtr(p.seguro, rec.atributo.clave, 3)}<button type="button" class="boton chico" data-prox="${ent.id}" data-reto="${rec.reto}">Dejarlo listo para la próxima</button></div>`;
    }
  }
  const cita = resumen ? citaResumen() : '';
  if (caja.dataset.para !== mia) return; // entretanto se abrió otra sesión
  // Lo próximo va justo después del esfuerzo, antes del juego (etapa 6); los logros se quedan con la XP.
  if (r.fuera && s.muestras?.length && Cap.avisoIntensidad(s, Cap.tipoSesion(s, ftp()))) r.fuera = null;
  // D-4: el aviso de día suave remado fuerte y lo que quedó cerca van a «Para la próxima»; los retos cumplidos, a
  // «Retos de hoy», dentro del detalle plegado (D-5).
  const fuera = r.fuera ? `<p class="aviso fuera-plan">${ico(r.fuera.icono)}<span><b>${escaparHtml(r.fuera.titulo)}</b> ${escaparHtml(r.fuera.detalle)}</span></p>` : '';
  const cerca = r.cerca.length ? `<details class="mas-detalle"><summary>${r.cerca.length === 1 ? `Te quedó cerca: <b>${escaparHtml(r.cerca[0].titulo)}</b>` : `${r.cerca.length} cosas te quedaron cerca`}</summary><ul class="lista-cond">${r.cerca.map((x) => filaCond(x, 'cerca')).join('')}</ul></details>` : '';
  if (fuera || cerca) prox += `<div class="proxima-cerca">${prox ? '' : '<span class="etq">Para la próxima</span>'}${fuera}${cerca}</div>`;
  prox += cita;
  $('#hoja-proxima').hidden = !prox;
  $('#hoja-proxima').innerHTML = prox;
  caja.hidden = !r.logros.length;
  caja.innerHTML = r.logros.length ? `<h3>Retos de hoy</h3><ul class="lista-cond">${r.logros.map((x) => filaCond(x, 'hecho')).join('')}</ul>` : '';
}

// Podio de la carrera contra fantasmas: puesto, tiempo (o diferencia) y XP de cada fantasma vencido.
export async function pintarPodio(s) {
  const caja = $('#hoja-podio');
  vaciar(caja);
  const mia = (caja.dataset.para = String(s.fecha));
  const rivales = s.rivales || (s.rival ? [s.rival] : []);
  // Una carrera que no llegó a contar (menos de 5 min) no ocupa el resumen con un podio.
  if (!rivales.length || (s.carreraSinTerminar && (s.duracion || 0) < 300)) return;
  const filas = [
    { nombre: 'Tú', yo: true, pos: 0, tiempo: s.tiempoMeta, img: await retratoPropio() },
    ...rivales.map((r) => ({
      nombre: corto(r.nombre), pos: -r.diferencia, tiempo: r.tiempo, dif: r.diferencia,
      img: r.clase && r.rango ? srcRetratoRango(r.clase, r.rango) : null,
    })),
  ].sort((a, b) => b.pos - a.pos || (a.yo ? -1 : 1));
  const xp = s.carreraSinTerminar ? 0 : rivales.filter((r) => r.diferencia > 0 && r.clase).slice(0, 3).reduce((a, r) => a + J.xpPorFantasma(r.dificultad), 0);
  const lugar = filas.findIndex((f) => f.yo) + 1;
  // Sin tiempo, bajo tu nombre va tu clase (antes decía «Tú» dos veces); bajo los fantasmas, la diferencia.
  const tuClase = J.claseDe(leerPersonaje().clase)?.nombre || '';
  const dato = (f) => (f.tiempo != null ? formatoMeta(f.tiempo) : f.yo ? tuClase : `${f.dif > 0 ? '−' : '+'}${miles(Math.abs(f.dif))} m`);
  const bloque = (f, i) => `<div class="podio-puesto p${i + 1}${f.yo ? ' yo' : ''}">
      ${f.img ? `<img src="${f.img}" width="48" height="48" alt="">` : `<span class="podio-ico">${ico('i-fantasma')}</span>`}
      <b>${escaparHtml(f.nombre)}</b><small>${dato(f)}</small>
      <div class="podio-escalon">${i + 1}º</div></div>`;
  const top = filas.slice(0, 3);
  const orden = [top[1], top[0], top[2]].map((f) => (f ? bloque(f, filas.indexOf(f)) : '<div></div>')).join('');
  const titulo = s.carreraSinTerminar ? `Carrera sin terminar: ibas ${lugar}º de ${filas.length}` : lugar === 1 ? '¡Ganaste la carrera!' : `Llegaste ${lugar}º de ${filas.length}`;
  if (caja.dataset.para !== mia) return; // entretanto se abrió otra sesión
  caja.hidden = false;
  caja.innerHTML = `<h2>${titulo}</h2>
    <div class="podio-escena">${orden}</div>
    ${filas.slice(3).map((f, i) => `<p class="podio-resto">${i + 4}º ${escaparHtml(f.nombre)} · ${dato(f)}</p>`).join('')}
    ${xp ? `<p class="podio-xp">+${xp} XP por fantasmas vencidos</p>` : ''}`;
}
