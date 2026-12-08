// Navegación entre pestañas y ayudas emergentes.
import { $, marcarPestanas, pestanasConTeclado, toast } from './ui.js';
import { pintarClasificacion, pintarPerfil } from './pantallas/ajustes.js';
import { dibujarVivo, vistaPrevia } from './pantallas/vivo.js';
import { lineasLog, pintarDiagnostico } from './registro.js';
import { pintarEntrenamientos } from './pantallas/planes.js';
import { pintarHistorial } from './pantallas/progreso.js';
import { pintarHeroe } from './pantallas/heroe.js';
import { mostrarConsejo } from './pantallas/ayuda.js';

// ---------- Navegación ----------
export const vistaActiva = (v) => $(`#vista-${v}`).classList.contains('activa');
export function irA(vista) {
  // Una vista que no existe dejaría el menú sin ninguna pestaña marcada y la pantalla en blanco: se va a Entrenar.
  if (!document.getElementById(`vista-${vista}`)) vista = 'entrenar';
  document.querySelectorAll('.nav-inferior button').forEach((b) => {
    const activa = b.dataset.vista === vista;
    b.classList.toggle('activa', activa);
    b.setAttribute('aria-selected', String(activa));
  });
  marcarPestanas($('.nav-pestanas'));
  document.querySelectorAll('.vista').forEach((v) => v.classList.toggle('activa', v.id === `vista-${vista}`));
  window.scrollTo(0, 0);
  if (vista === 'historial') pintarHistorial();
  if (vista === 'heroe') pintarHeroe();
  if (vista === 'entrenamientos') pintarEntrenamientos();
  if (vista === 'entrenar') { dibujarVivo(); vistaPrevia(); }
  if (vista === 'ajustes') pintarClasificacion();
  if (vista === 'ajustes') { $('#log').textContent = lineasLog.slice(-300).join('\n'); pintarDiagnostico(); pintarPerfil(); }
  mostrarConsejo(vista);
}

// Al arrancar la app (en orden, desde app.js).
export function arrancarNavegacion() {
  document.querySelectorAll('.nav-inferior button').forEach((b) => b.addEventListener('click', () => irA(b.dataset.vista)));
  pestanasConTeclado($('.nav-pestanas'));
  marcarPestanas($('.nav-pestanas'));
  vigilarEtiquetas();
  document.addEventListener('click', (e) => {
    const q = e.target.closest('.ayuda-q');
    if (!q) return;
    e.preventDefault();
    e.stopPropagation();
    toast(AYUDAS[q.dataset.ayuda], 7000);
  }, true);
}

// Si alguna palabra del menú no cabe en su pestaña (letra del sistema muy grande, o el riel lateral en horizontal), el
// menú se queda solo con los iconos (clase .solo-iconos; las palabras siguen para el lector de pantalla). Se mide de
// verdad cada palabra al cambiar el tamaño de la pantalla o de la letra: una consulta @container en «em» no servía.
export function ajustarEtiquetas() {
  const nav = $('.nav-inferior');
  nav.classList.remove('solo-iconos');
  const noCabe = [...nav.querySelectorAll('[role="tab"]')].some((b) => {
    const palabra = b.querySelector('span');
    return palabra && b.clientWidth > 0 && palabra.scrollWidth > b.clientWidth - 8;
  });
  nav.classList.toggle('solo-iconos', noCabe);
}
function vigilarEtiquetas() {
  ajustarEtiquetas();
  if (typeof ResizeObserver !== 'function') { window.addEventListener('resize', ajustarEtiquetas); return; }
  // El menú cambia de ancho al girar el teléfono; el documento, al cambiar la letra del sistema.
  // Solo se vuelve a medir si cambió el ancho del menú, la letra o el estilo (Saga usa otra fuente): la página cambia de alto a menudo mientras remas.
  let pendiente = 0;
  let clave = '';
  const revisar = () => {
    const raiz = document.documentElement;
    const nueva = `${$('.nav-inferior').clientWidth}|${getComputedStyle(raiz).fontSize}|${raiz.dataset.estilo}`;
    if (nueva !== clave) { clave = nueva; ajustarEtiquetas(); }
  };
  const ro = new ResizeObserver(() => { cancelAnimationFrame(pendiente); pendiente = requestAnimationFrame(revisar); });
  ro.observe($('.nav-inferior'));
  ro.observe(document.documentElement);
  // Una fuente que llega tarde (Saga, red lenta) cambia el ancho de las palabras sin cambiar el del menú: se vuelve a medir.
  document.fonts?.ready.then(ajustarEtiquetas);
  document.fonts?.addEventListener?.('loadingdone', ajustarEtiquetas);
}

// Ayudas de un toque («?»): explican un término sin llenar la pantalla de párrafos.
const AYUDAS = {
  xp: 'Cada sesión da XP por metros (1 XP cada 10 m), entrenamientos completos, récords, fantasmas vencidos, misiones y logros. Desde el 29 de octubre todo da la mitad de XP. Cada 3 niveles ganas un punto de talento.',
  dificultad: 'Bahía, Costa y Alta mar cambian qué tan fuerte reman los fantasmas. Cuanto más difícil, más XP por cada uno que venzas.',
  referencia: 'Una línea amarilla en tu carril con tu sesión anterior, tu mejor marca o tu misma sesión de hace 6 a 8 semanas de este entrenamiento: así ves si vas por delante y cuánto mejoraste.',
  ventaja: 'Objetos de la tienda que te dan metros extra en la carrera. Solo cuentan contra los fantasmas, nunca en tus estadísticas.',
  ftp: 'La potencia que aguantas cerca de una hora. La app la calcula sola con tus sesiones, y la Prueba FTP 20 min la afina: repítela cada 6 a 8 semanas. Los watts de la RW200 salen de su propia calibración: compáralos contigo, no con un Concept2 ni con otra máquina.',
};
