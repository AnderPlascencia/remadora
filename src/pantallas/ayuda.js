// Guía rápida y consejos de la primera visita a cada pestaña.
import { $, ajustes, ico, toast } from '../ui.js';
import { estado } from '../estado.js';
import { irA } from '../navegacion.js';

// ---------- Guía rápida y consejos de la primera visita a cada pestaña ----------
const NOMBRE_VISTA = { entrenar: 'Entrenar', entrenamientos: 'Planes', heroe: 'Héroe', historial: 'Progreso', ajustes: 'Ajustes' };
// La guía (textos de todas las pestañas) se baja la primera vez que hace falta: no va en la primera carga.
let G = null;
const cargarGuia = async () => (G ??= await import('../guia.js'));
let temaGuia = null;
function pintarGuia() {
  const t = G.tema(temaGuia) || G.TEMAS[0];
  const i = G.TEMAS.indexOf(t);
  const sig = G.TEMAS[i + 1];
  $('#guia-chips').innerHTML = G.TEMAS.map((x) => `<button type="button" class="chip" role="tab" data-tema="${x.clave}" aria-pressed="${x === t}" aria-selected="${x === t}">${x.titulo}</button>`).join('');
  $('#guia-lista').innerHTML = `<article class="guia-tema">
    <div class="guia-cab">${ico(t.icono)}<div><h3>${t.titulo}</h3><p>${t.resumen}</p></div></div>
    <ul>${t.puntos.map((x) => `<li>${x}</li>`).join('')}</ul>
    <div class="fila-botones">
      <button type="button" class="boton" data-ir="${t.vista}">Ir a ${NOMBRE_VISTA[t.vista]}</button>
      ${sig ? `<button type="button" class="boton primario" data-tema="${sig.clave}">Siguiente: ${sig.titulo}</button>` : '<button type="button" class="boton primario" data-fin>Entendido</button>'}
    </div>
    <p class="guia-pie">${i + 1} de ${G.TEMAS.length}</p>
  </article>`;
  $('#guia-chips [aria-pressed="true"]')?.scrollIntoView({ inline: 'center', block: 'nearest' });
}
async function abrirGuia(clave) {
  await cargarGuia();
  temaGuia = clave || G.TEMAS[0].clave;
  pintarGuia();
  $('#guia').hidden = false;
  $('#guia .hoja').focus();
}
export function cerrarGuia() { $('#guia').hidden = true; }

// Al arrancar la app (en orden, desde app.js).
export function arrancarAyuda() {
  $('#guia').addEventListener('click', (e) => {
    if (e.target === $('#guia') || e.target.closest('#guia-cerrar, [data-fin]')) { cerrarGuia(); return; }
    const t = e.target.closest('[data-tema]');
    if (t) { temaGuia = t.dataset.tema; pintarGuia(); $('#guia .hoja').scrollTop = 0; return; }
    const ir = e.target.closest('[data-ir]');
    if (ir) { cerrarGuia(); irA(ir.dataset.ir); }
  });
  $('#btn-guia').addEventListener('click', () => abrirGuia());
  $('#btn-repetir-inicio').addEventListener('click', async () => (await import('./inicio.js')).abrirInicio({ repetir: true }));
  $('#btn-consejos').addEventListener('click', async () => {
    await cargarGuia();
    for (const v of Object.keys(G.CONSEJO_DE_VISTA)) { ajustes.escribir(`consejo-${v}`, '0'); ajustes.escribir(`consejoVisto-${v}`, '0'); }
    ajustes.escribir('ayudaGestos', '0');
    toast('Los consejos vuelven a salir al abrir cada pestaña');
    mostrarConsejo('ajustes');
  });
}
export const CONSEJO_VISITAS = 2;
// Una tarjeta arriba de la pestaña las primeras veces que la abres: qué hay aquí, con un botón a la guía.
let pedidoConsejo = 0;
export async function mostrarConsejo(vista) {
  document.querySelectorAll('.consejo').forEach((x) => x.remove());
  const pedido = ++pedidoConsejo;
  await cargarGuia();
  if (pedido !== pedidoConsejo) return; // entretanto se abrió otra pestaña
  const t = G.consejoDe(vista);
  // Ni a media sesión ni con el teléfono en horizontal: ahí cada línea de alto cuenta.
  // El día de la bienvenida, Entrenar va sin consejo: sale la próxima vez que abras la app.
  if (vista === 'entrenar' && estado.primerDia) return;
  if (!t || ajustes.si(`consejo-${vista}`, false) || !$('#inicio').hidden || estado.sesion || matchMedia('(orientation: landscape) and (max-height: 520px)').matches) return;
  // Ronda 2, UX2-37: sale en las dos primeras visitas y después se oculta solo (sigue en Ajustes › Ayuda).
  const vistas = Number(ajustes.leer(`consejoVisto-${vista}`, '0')) || 0;
  if (vistas >= CONSEJO_VISITAS) { ajustes.escribir(`consejo-${vista}`, '1'); return; }
  ajustes.escribir(`consejoVisto-${vista}`, String(vistas + 1));
  const el = document.createElement('div');
  el.className = 'consejo';
  el.setAttribute('role', 'note');
  // Una línea: el nombre de la pestaña ya está en la barra; «?» abre la guía y la × la oculta para siempre.
  // Sin icono: repetía el de la pestaña abierta (UX4-18).
  el.innerHTML = `<span class="consejo-texto">${t.resumen}</span>
    <button type="button" class="boton icono chico" data-guia="${t.clave}" aria-label="Cómo funciona ${t.titulo}">?</button><button type="button" class="boton icono chico" data-entendido aria-label="Entendido, ocultar">${ico('i-cerrar')}</button>`;
  el.addEventListener('click', (e) => {
    const g = e.target.closest('[data-guia]');
    if (!g && !e.target.closest('[data-entendido]')) return;
    ajustes.escribir(`consejo-${vista}`, '1');
    el.remove();
    if (g) abrirGuia(g.dataset.guia);
  });
  $(`#vista-${vista}`).prepend(el);
}
