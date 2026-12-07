// Utilidades de pantalla compartidas por toda la app: selector, iconos, ajustes guardados, avisos y sonidos.
import { formatoTiempo } from './protocolo.js';
import { token } from './grafica.js';
import { defectoTexto } from './ajustes-guardados.js';
import { fcMaxDeEdad } from './pulso.js';

export const $ = (sel) => document.querySelector(sel);
// Color de una variable CSS del tema, leído una vez (ver grafica.js); al cambiar de tema se llama olvidarTokens.
export const color = (v) => token(v);
export const ico = (id) => `<svg class="ico" aria-hidden="true"><use href="#${id}"/></svg>`;
export const COLOR_ZONA = ['#94A3B8', '#38BDF8', '#22C55E', '#FACC15', '#F97316', '#EF4444'];

// Ajustes guardados en localStorage. Cada clave está en ajustes-guardados.js, con su valor por defecto: si no
// se pasa uno, se usa el del registro.
export const ajustes = {
  leer(clave, defecto = defectoTexto(clave)) {
    try { return localStorage.getItem(clave) ?? defecto; } catch { return defecto; }
  },
  escribir(clave, valor) {
    try { localStorage.setItem(clave, valor); } catch { /* sin almacenamiento */ }
  },
  num(clave, defecto) { return Number(this.leer(clave, defecto)) || defecto; },
  si(clave, defecto) { return this.leer(clave, defecto ? '1' : '0') === '1'; },
};
export const ftp = () => ajustes.num('ftp', 0);
export const fcMaxima = () => ajustes.num('fcMax', 0);
// El pulso máximo para el esfuerzo según el pulso: el tuyo, el de tu edad o 190.
export const fcParaEsfuerzo = () => fcMaxima() || fcMaxDeEdad(ajustes.num('edad', 0)) || 190;
// Referencia de pulso para las zonas: el máximo y, si lo diste, el pulso en reposo (zonas con reserva de pulso).
export const fcRef = () => ({ max: fcMaxima(), reposo: ajustes.num('fcReposo', 0) });
// Lo que respondiste hoy antes de remar ({ sueno, dolor, zona }), o null si no es de hoy. Si hubo molestias en los
// últimos 14 días, también trae dolores ([{ dia, dolor, zona }], etapa 27) aunque hoy no hayas respondido (14 para
// la espalda repetida de E-4: sus 7 días cuentan desde la última molestia).
export function previoHoy(ahora = new Date()) {
  const hoy = `${ahora.getFullYear()}-${String(ahora.getMonth() + 1).padStart(2, '0')}-${String(ahora.getDate()).padStart(2, '0')}`;
  let r = null;
  try { r = JSON.parse(ajustes.leer('antesDeRemar', 'null')); } catch { /* sin respuesta */ }
  const deHoy = r && r.dia === hoy ? r : null;
  let dolores = [];
  try { dolores = JSON.parse(ajustes.leer('dolores', '[]')) || []; } catch { /* sin registro */ }
  const desde = ahora.getTime() - 14 * 864e5;
  const recientes = dolores.filter((d) => d.dolor !== 'no' && new Date(`${d.dia}T12:00`).getTime() > desde);
  if (!recientes.length) return deHoy;
  return { ...(deHoy || {}), dolores: recientes };
}
// Tu perfil (Ajustes › Tu perfil y la bienvenida). minutos: null si no lo has elegido, 0 = sin límite.
export function perfil() {
  const min = ajustes.leer('minutosSesion', '');
  return {
    edad: ajustes.num('edad', 0), sexo: ajustes.leer('sexo', ''), peso: Number(ajustes.leer('peso', '')) || 0,
    altura: ajustes.num('altura', 0), experiencia: ajustes.leer('experiencia', ''),
    dias: Math.min(5, Math.max(1, ajustes.num('diasSemana', 3))), minutos: min === '' ? null : Number(min) || 0,
  };
}
// Tu cita guardada: los días tal cual (pueden no estar o no cuadrar: cita.diasDeCita decide), la hora y la próxima movida.
const jsonDe = (clave) => { try { return JSON.parse(ajustes.leer(clave, 'null')); } catch { return null; } };
export const citaGuardada = () => ({ dias: jsonDe('diasRemo'), hora: ajustes.leer('horaRemo', '19:00'), movida: jsonDe('citaMovida') });

// Los nombres los escribe el usuario: siempre escapados al meterlos en HTML.
export function escaparHtml(t) { return String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

// Animaciones cortas; con «reducir animaciones» del teléfono todo queda en su estado final.
export const sinMovimiento = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export function contarHasta(el, total, formato = (v) => v, ms = 1100) {
  if (sinMovimiento()) { el.textContent = formato(total); return; }
  // El lector de pantalla solo oye el valor final.
  el.setAttribute('aria-label', String(formato(total)));
  el.setAttribute('aria-busy', 'true');
  const t0 = performance.now();
  const paso = (t) => {
    const k = Math.min(1, (t - t0) / ms);
    el.textContent = formato(Math.round(total * (1 - (1 - k) ** 3)));
    if (k < 1) requestAnimationFrame(paso);
    else el.removeAttribute('aria-busy');
  };
  requestAnimationFrame(paso);
}
// Cambia el texto con un desvanecido breve, solo si cambió (para el split, que se lee en movimiento).
export function cambiarTexto(el, texto) {
  if (el.textContent === texto) return;
  el.textContent = texto;
  el.classList.remove('cambia');
  void el.offsetWidth;
  el.classList.add('cambia');
}

// Cola de avisos: se ve uno a la vez y ninguno se pierde. El que llega espera a que el actual lleve al menos
// TOAST_MIN en pantalla (antes lo pisaba al instante) y la cola va por prioridad: seguridad (conexión, guardar),
// sesión, normal y juego. Un aviso de seguridad no espera. El mismo texto no se repite mientras está o espera.
export const PRIORIDAD_AVISO = { seguridad: 0, sesion: 1, normal: 2, juego: 3 };
export const TOAST_MIN = 1500;
const colaAvisos = [];
let avisoActual = null;
let toastTimer = null;
let siguienteTimer = null;
function mostrarAviso(a) {
  const t = $('#toast');
  t.textContent = a.texto;
  t.hidden = false;
  avisoActual = { ...a, desde: Date.now() };
  clearTimeout(toastTimer);
  clearTimeout(siguienteTimer);
  toastTimer = setTimeout(() => {
    t.hidden = true;
    avisoActual = null;
    if (colaAvisos.length) mostrarAviso(colaAvisos.shift());
  }, a.ms);
  if (colaAvisos.length) programarSiguiente();
}
function programarSiguiente() {
  clearTimeout(siguienteTimer);
  const espera = Math.max(0, avisoActual.desde + TOAST_MIN - Date.now());
  siguienteTimer = setTimeout(() => { if (colaAvisos.length) mostrarAviso(colaAvisos.shift()); }, espera);
}
// Pantallas que se bajan al abrirlas (Héroe, Progreso). Si mientras tanto se activó una versión nueva de la app,
// su código ya es de otra versión que el de esta página: sin una sesión en curso se recarga para no mezclarlas.
// Si no se puede bajar (sin conexión antes de quedar guardada), lo dice en vez de dejar la pantalla en blanco.
let versionNueva = false;
export const marcarVersionNueva = () => { versionNueva = true; };
export async function cargarVista(cargar, nombre, enSesion = () => false) {
  if (versionNueva && !enSesion()) { location.reload(); return null; }
  try {
    return await cargar();
  } catch {
    toast(`No se pudo abrir ${nombre}. Revisa tu conexión y vuelve a intentarlo.`, 5000);
    return null;
  }
}
export function toast(texto, ms = 3000, prioridad = 'normal') {
  if (avisoActual?.texto === texto || colaAvisos.some((a) => a.texto === texto)) return;
  const a = { texto, ms, p: PRIORIDAD_AVISO[prioridad] ?? PRIORIDAD_AVISO.normal };
  if (!avisoActual || a.p === 0) { mostrarAviso(a); return; }
  const i = colaAvisos.findIndex((x) => x.p > a.p);
  colaAvisos.splice(i < 0 ? colaAvisos.length : i, 0, a);
  programarSiguiente();
}

// Pestañas: ←/→/Inicio/Fin mueven el foco y eligen; solo la elegida entra en el orden de tabulación.
export function pestanasConTeclado(lista) {
  lista.addEventListener('keydown', (e) => {
    const tabs = [...lista.querySelectorAll('[role="tab"]')].filter((t) => !t.hidden);
    const i = tabs.indexOf(/** @type {HTMLElement} */ (document.activeElement));
    const j = i < 0 ? null : { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
    if (j == null) return;
    e.preventDefault();
    const t = tabs[(j + tabs.length) % tabs.length];
    t.focus();
    t.click();
  });
}
export function marcarPestanas(lista) {
  for (const t of lista.querySelectorAll('[role="tab"]')) t.tabIndex = t.getAttribute('aria-selected') === 'true' ? 0 : -1;
}

export const fechaCorta = (ms) => new Date(ms).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' });

export const miles = (n) => Math.round(n).toLocaleString('es-MX');

export function descargar(nombre, contenido, tipo) {
  const url = URL.createObjectURL(new Blob([contenido], { type: tipo }));
  const a = Object.assign(document.createElement('a'), { href: url, download: nombre });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function marcaFecha(ms = Date.now()) {
  return new Date(ms).toISOString().slice(0, 16).replace(/[:T]/g, '-');
}

let audio = null;
export function pitido(frecuencia, segundos) {
  try {
    audio = audio || new AudioContext();
    const o = audio.createOscillator();
    const g = audio.createGain();
    o.frequency.value = frecuencia;
    g.gain.setValueAtTime(0.2, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + segundos);
    o.connect(g).connect(audio.destination);
    o.start();
    o.stop(audio.currentTime + segundos);
  } catch { /* sin audio */ }
}

// Patrones distintos para saber qué pasa sin mirar (etapa 16): sube son tres toques cortos, baja uno largo.
export const VIBRA = Object.freeze({ gesto: 25, pausa: 60, bloque: 250, sube: [70, 60, 70, 60, 70], baja: [400], ultimos30: [40, 40, 40, 40, 40, 40] });
export function vibrar(patron) {
  try { navigator.vibrate?.(patron); } catch { /* sin vibración */ }
}

// Tiempo de meta: desde v0.42.1 se guarda con décimas (1:32.8), como en las remadoras de competición.
// Los tiempos enteros (sesiones anteriores, fantasmas) se ven igual que siempre.
export function formatoMeta(seg) {
  if (seg == null || !Number.isFinite(seg)) return '-';
  const d = Math.round(seg * 10) / 10;
  if (Number.isInteger(d)) return formatoTiempo(d);
  return `${formatoTiempo(Math.floor(d))}.${Math.round((d % 1) * 10)}`;
}

// Números que crecen (2:03:45, 42195 m, 12345 paladas): si el texto ya no cabe en su casilla se achica la
// letra en vez de salirse. Solo se mide cuando cambia el largo del texto o la pantalla (rotar, cambiar de vista).
let generacionAjuste = 0;
export function reajustarTextos() { generacionAjuste++; }
export function ajustarTexto(el, minimo = 0.55) {
  if (!el) return;
  const firma = `${generacionAjuste}|${el.textContent.length}`;
  if (el.dataset.ajuste === firma) return;
  el.style.fontSize = '';
  const ancho = el.clientWidth;
  if (!ancho) return; // oculto: se ajusta cuando se vea
  el.dataset.ajuste = firma;
  if (el.scrollWidth <= ancho + 1) return;
  const base = parseFloat(getComputedStyle(el).fontSize);
  el.style.fontSize = `${Math.max(base * minimo, Math.floor((base * ancho * 10) / el.scrollWidth) / 10)}px`;
}

// ---------- Capas modales ----------
// Con una hoja, un diálogo, la bienvenida o el modo remo abiertos, lo de detrás queda «inert» (ni se toca ni lo
// lee el lector de pantalla), el foco entra en la capa y al cerrarla vuelve a donde estaba. Los avisos (toast)
// quedan fuera para que se sigan anunciando.
export const CAPAS = ['modo-remo', 'hoja', 'inicio', 'hoja-trip', 'guia', 'hoja-ent', 'fin-dialogo', 'recuperar-dialogo', 'compartir-dialogo'];
const FONDO = ['header.barra', 'main', 'nav.nav-inferior'];
export function vigilarCapas(ids = CAPAS) {
  const capas = ids.map((id) => document.getElementById(id)).filter(Boolean);
  const abiertas = []; // en el orden en que se abrieron: la última es la de arriba
  const focoAntes = new Map();
  // Lo último enfocado fuera de las capas: algunas capas mueven el foco al abrirse (p. ej. a «Cerrar»),
  // antes de que llegue el aviso de que se abrieron.
  let ultimoFoco = document.activeElement;
  document.addEventListener('focusin', (e) => { if (!capas.some((c) => c.contains(e.target))) ultimoFoco = e.target; });
  const aplicar = () => {
    const arriba = abiertas.at(-1) || null;
    for (const sel of FONDO) { const el = document.querySelector(sel); if (el) el.inert = !!arriba; }
    for (const c of capas) c.inert = !!arriba && c !== arriba && !c.hidden;
  };
  const enfocar = (c) => {
    if (c.contains(document.activeElement)) return;
    const destino = c.querySelector('[role="dialog"], [role="alertdialog"]') || c;
    if (!destino.hasAttribute('tabindex')) destino.setAttribute('tabindex', '-1');
    destino.focus({ preventScroll: true });
  };
  const cambio = (c) => {
    const i = abiertas.indexOf(c);
    if (!c.hidden && i < 0) {
      focoAntes.set(c, c.contains(document.activeElement) ? ultimoFoco : document.activeElement);
      abiertas.push(c);
      aplicar();
      enfocar(c);
    } else if (c.hidden && i >= 0) {
      abiertas.splice(i, 1);
      aplicar();
      const antes = focoAntes.get(c);
      focoAntes.delete(c);
      if (antes?.isConnected && !antes.closest('[inert]') && typeof antes.focus === 'function') antes.focus({ preventScroll: true });
      else if (abiertas.length) enfocar(abiertas.at(-1));
    }
  };
  const obs = new MutationObserver((cambios) => { for (const m of cambios) cambio(m.target); });
  for (const c of capas) { obs.observe(c, { attributes: true, attributeFilter: ['hidden'] }); if (!c.hidden) cambio(c); }
  return obs;
}
