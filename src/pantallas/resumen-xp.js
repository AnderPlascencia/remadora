// XP, monedas y logros de la sesión en la hoja de resumen. Sale de heroe.js (ronda 2, etapa 7) para que no vaya en la
// primera carga: solo lo usa el detalle de la sesión, que ya se carga al abrirlo.
import * as J from '../juego.js';
import * as GA from '../ganarte.js';
import * as O from '../objetos.js';
import * as CB from '../coleccion-bote.js';
import * as C from '../celebracion.js';
import { confeti } from '../efectos.js';
import { $, contarHasta, escaparHtml, ico, miles, sinMovimiento, vibrar } from '../ui.js';
import { enSesiones, icoMoneda, juegoConSesion, leerPersonaje, nombreAtributo, srcHeroe } from './heroe.js';

// ⚖ Ganarte a ti mismo: tu yo pasado y el reto tienen su propia línea en el resumen, fuera de «Cómo la ganaste».
function lineasGanarte(s, logros) {
  if (!GA.esGanarte(s.fecha)) return '';
  const filas = [];
  const yo = GA.yoPasadoGanado(s);
  if (yo) {
    const l = logros.find((x) => x.tipo === 'yo');
    filas.push(`${escaparHtml(GA.textoYoPasado(yo))}${l ? ` <span class="xp">+${miles(l.xp)} XP</span>` : ' <small>(el premio ya salió esta semana)</small>'}`);
  }
  const reto = GA.retoRemado(s);
  if (reto) {
    const quien = GA.nombreReto(reto.ref);
    filas.push(reto.gano ? `Le ganaste${quien ? ` a ${escaparHtml(quien)}` : ' al reto'} por ${GA.margen(reto.ref)}. Devuélvele el reto con tu sesión desde Compartir.`
      : `Remaste el reto${quien ? ` de ${escaparHtml(quien)}` : ''} hasta el final. ${reto.ref.segundos != null ? `Te faltaron ${Math.abs(reto.ref.segundos)} s` : `Te faltaron ${GA.margen(reto.ref)}`}: mándale el tuyo desde Compartir.`);
  }
  return filas.map((f) => `<p class="xp-ganarte">${ico('i-trofeo')}<span>${f}</span></p>`).join('');
}

// R3-7: imagen de una celebración grande. La pieza ganada si la hay; si no, el retrato del rango nuevo.
function imagenCelebracion(c, clase, nivel) {
  const pieza = c.pieza && CB.PIEZAS[c.pieza];
  if (pieza?.imagen) return `<img src="${pieza.imagen}" alt="${escaparHtml(pieza.nombre)}" width="96" height="96">`;
  if (clase && ['rango', 'legendario', 'nivel-max'].includes(c.clave)) return `<img src="${srcHeroe(clase.clave, nivel, true)}" alt="" width="96" height="96">`;
  return ico('i-trofeo');
}
// Nivel 4 (épico): una pantalla encima del resumen, con confeti, que se cierra con «Seguir». Una por sesión.
export function mostrarEpica(c, clase, nivel) {
  document.querySelector('.celebra-epica')?.remove();
  const capa = document.createElement('div');
  capa.className = 'celebra-epica';
  capa.setAttribute('role', 'dialog');
  capa.setAttribute('aria-modal', 'true');
  capa.setAttribute('aria-labelledby', 'celebra-epica-titulo');
  capa.innerHTML = `<div class="celebra-epica-caja"><div class="celebra-imagen">${imagenCelebracion(c, clase, nivel)}</div>
    <p class="celebra-eti">${c.clave === 'jefe' ? 'Capítulo cerrado' : 'Hazaña épica'}</p>
    <h2 id="celebra-epica-titulo">${escaparHtml(c.titulo)}</h2><p>${escaparHtml(c.texto)}</p>
    ${c.pieza && CB.PIEZAS[c.pieza] ? `<p class="celebra-premio">${escaparHtml(CB.PIEZAS[c.pieza].nombre)} para tu bote</p>` : ''}
    <button type="button" class="boton primario" data-celebra-compartir>${ico('i-descarga')}<span>Compartir</span></button>
    <button type="button" class="boton" data-celebra-seguir>Seguir</button></div>`;
  const cerrar = () => { capa.remove(); document.removeEventListener('keydown', tecla); };
  const tecla = (e) => { if (e.key === 'Escape') cerrar(); };
  // D-13: Compartir vive aquí; el resumen ya no lleva su tarjeta aparte.
  capa.addEventListener('click', (e) => {
    if (e.target.closest('[data-celebra-compartir]')) { cerrar(); $('#btn-compartir-img').click(); return; }
    if (e.target === capa || e.target.closest('[data-celebra-seguir]')) cerrar();
  });
  document.addEventListener('keydown', tecla);
  document.body.append(capa);
  capa.querySelector('[data-celebra-seguir]').focus();
  vibrar(C.VIBRACION[C.EPICO]);
  confeti();
}

// R3-8: un cofre dibujado con la tapa aparte, para que se abra. Mismo trazo que los iconos.
const SVG_COFRE = `<svg class="cofre-dibujo" viewBox="0 0 64 56" aria-hidden="true">
  <g class="cofre-caja"><rect x="8" y="24" width="48" height="28" rx="3"/><path d="M8 34h48M28 34v7h8v-7"/></g>
  <g class="cofre-tapa"><path d="M8 24v-6a14 10 0 0 1 14-10h20a14 10 0 0 1 14 10v6Z"/><path d="M22 8v16M42 8v16"/></g></svg>`;

function tarjetaCofre(c) {
  const dos = c.texto.indexOf(':');
  const detalle = dos >= 0 ? c.texto.slice(dos + 1).trim() : c.texto;
  return `<div class="celebra-cofre" data-cofre data-monedas="${c.monedas || 0}">
    <button type="button" class="cofre-boton" aria-expanded="false">${SVG_COFRE}<span class="cofre-texto"><b>Cofre de medio rango</b><span>${escaparHtml(detalle.charAt(0).toUpperCase() + detalle.slice(1))}.</span><span class="cofre-pide">Tócalo para abrirlo</span></span></button>
    <p class="cofre-premio" role="status" hidden><span class="monedas grande">${icoMoneda}<span class="cofre-cifra">+${miles(c.monedas || 0)}</span></span> monedas para tu bolsa</p></div>`;
}

function prepararCofre(caja) {
  const boton = caja.querySelector('.cofre-boton');
  boton.addEventListener('click', () => {
    if (caja.classList.contains('abierto')) return;
    caja.classList.add('abierto');
    boton.setAttribute('aria-expanded', 'true');
    boton.querySelector('.cofre-pide').textContent = 'Abierto';
    const premio = caja.querySelector('.cofre-premio');
    premio.hidden = false;
    const n = Number(caja.dataset.monedas) || 0;
    if (!sinMovimiento()) contarHasta(premio.querySelector('.cofre-cifra'), n, (v) => `+${miles(v)}`);
    vibrar(C.VIBRACION[C.HITO]);
  }, { once: true });
}

// XP, monedas y logros que dio la sesión, en la hoja de resumen. Devuelve el nivel de celebración más alto de la sesión
// (1 a 4, R3-7); 0 si la sesión no tiene XP.
export function pintarXpSesion(s, previas, resumen) {
  const caja = $('#hoja-xp');
  const per = leerPersonaje();
  const clase = J.claseDe(per.clase);
  const h = juegoConSesion(previas, s, per);
  const g = h.porSesion.get(s.fecha);
  caja.hidden = !g;
  $('#hoja-celebra').hidden = true;
  $('#hoja-celebra').innerHTML = '';
  if (!g) return 0;
  const logros = h.logros.filter((l) => l.fecha === s.fecha);
  const monedas = g.monedas + logros.reduce((a, l) => a + l.monedas, 0);
  const subio = resumen && g.nivelDespues > g.nivelAntes;
  const ascenso = subio && J.rangoDe(g.nivelDespues).id !== J.rangoDe(g.nivelAntes).id;
  const puntos = subio ? J.puntosDeNivel(g.nivelDespues) - J.puntosDeNivel(g.nivelAntes) : 0;
  // Tras el nivel máximo, la barra y el texto van hacia la siguiente estrella de leyenda (R3-1).
  const ly = h.leyenda;
  const desde = ly ? ly.desde : h.desde;
  const hasta = ly ? ly.hasta : h.hasta;
  const ses = hasta ? enSesiones(hasta - h.xp, h) : '';
  const estrellas = logros.filter((l) => l.tipo === 'estrella' || l.tipo === 'leyenda').length;
  // R3-7: lo que se celebra en esta sesión, por niveles. Arriba, lo más grande (momento o épico) en una tarjeta con su
  // imagen; debajo de la XP, los hitos en tarjetas. Lo de nivel 1 sigue en la línea de XP y en «Cómo la ganaste».
  const cel = resumen ? C.celebracionesDeSesion(g, logros, per.clase) : [];
  const grande = cel.find((c) => c.nivel >= C.MOMENTO);
  // R3-8: el cofre de medio rango no es una fila más: es un cofre cerrado arriba del resumen que se abre con un toque.
  const cofres = cel.filter((c) => c.clave === 'hito');
  const hitos = cel.filter((c) => c !== grande && c.nivel >= C.HITO && c.clave !== 'hito');
  // D-6: lo épico ya tuvo su pantalla: arriba queda una línea con lo ganado.
  const linea = grande?.nivel === C.EPICO ? `<p class="celebra-linea" role="status">${ico('i-trofeo')}<span><b>${escaparHtml(grande.titulo)}</b> ${escaparHtml(grande.pieza && CB.PIEZAS[grande.pieza] ? `${CB.PIEZAS[grande.pieza].nombre} para tu bote` : grande.texto)}</span></p>` : '';
  const tarjetaGrande = linea || grande ? linea || `<div class="celebra-momento nivel-${grande.nivel}" role="status"><div class="celebra-imagen">${imagenCelebracion(grande, clase, g.nivelDespues)}</div>
    <div><p class="celebra-eti">${grande.nivel === C.EPICO ? 'Épico' : 'Momento'}</p><b>${escaparHtml(grande.titulo)}</b><span>${escaparHtml(grande.texto)}</span>${grande.clave === 'jefe' ? `<small>Insignia ${escaparHtml(O.objeto(g.jefe.objeto)?.nombre || '')}${g.jefe.pieza ? ` y ${escaparHtml(CB.PIEZAS[g.jefe.pieza].nombre)} para tu bote` : ''}</small>` : ''}</div></div>` : '';
  const tarjetasHito = hitos.length ? `<ul class="celebra-hitos" aria-label="Hitos de esta sesión">${hitos.map((c, i) => `<li style="--i:${i}">${ico(c.clave === 'nivel' ? 'i-check' : 'i-trofeo')}<span><b>${escaparHtml(c.titulo)}</b> ${escaparHtml(c.texto)}</span>${c.monedas ? `<span class="monedas">${icoMoneda}${c.monedas}</span>` : ''}</li>`).join('')}</ul>` : '';
  // Vencer a un jefe es un hito: tarjeta propia con su insignia, antes que todo lo demás (fuera del resumen recién remado).
  const jefe = g.jefe && !grande ? `<div class="jefe-vencido" role="status">${ico('i-trofeo')}<div><b>¡Jefe vencido!</b><span>${escaparHtml(g.jefe.nombre)} cae y terminas el capítulo ${g.jefe.capitulo} de ${J.CAPITULOS.length}.</span><small>Insignia ${escaparHtml(O.objeto(g.jefe.objeto)?.nombre || '')}${g.jefe.pieza ? ` y ${escaparHtml(CB.PIEZAS[g.jefe.pieza].nombre)} para tu bote` : ''}</small></div></div>` : '';
  // Sin héroe (la bienvenida ya no lo pide, etapa 20): elegirlo es lo primero del resumen, con la XP ya ganada.
  const eleccion = clase ? '' : `<div class="xp-heroe"><p><b>Elige tu héroe</b> y se queda con esta experiencia:</p><div class="clases-mini">${J.CLASES.map((c) => `<button type="button" data-clase-rapida="${c.clave}"><img src="${srcHeroe(c.clave, 1, true)}" width="48" height="48" alt=""><span>${c.nombre}</span></button>`).join('')}</div></div>`;
  // Lo grande (momento o épico) y los cofres van arriba de todo el resumen, no debajo del esfuerzo (R3-7, etapa 2).
  const arriba = $('#hoja-celebra');
  arriba.innerHTML = `${tarjetaGrande}${cofres.map(tarjetaCofre).join('')}`;
  arriba.hidden = !arriba.innerHTML;
  arriba.querySelectorAll('[data-cofre]').forEach(prepararCofre);
  // D-5: la XP en una línea (con el nivel y su barra); lo demás, en «Cómo la ganaste».
  caja.innerHTML = `${eleccion}<p class="xp-linea"><span class="xp-total">+${miles(g.xp + g.xpExtra)} XP</span> <span class="monedas grande">${icoMoneda}+${miles(monedas)}</span>
    <span class="xp-nivel-chip">Nivel ${h.nivel}${subio ? ' ↑' : ''}</span></p>
    <div class="progreso heroe-xp" role="progressbar" aria-label="${ly ? 'Experiencia hacia la siguiente estrella' : 'Experiencia hacia el siguiente nivel'}"><div style="width:${hasta ? (100 * (h.xp - desde)) / (hasta - desde) : 100}%"></div></div>
    <small class="xp-nivel">${ly ? `★ ${ly.estrellas} · faltan ${miles(hasta - h.xp)} XP para otra estrella${ses ? ` (${ses})` : ''}` : h.hasta ? `Faltan ${miles(h.hasta - h.xp)} XP para el nivel ${h.nivel + 1}${ses ? ` (${ses})` : ''}` : ''}</small>
    ${puntos > 0 && clase && h.talentosPorRepartir > 0 ? `<span class="subio-talento">+${puntos} ${puntos === 1 ? 'punto' : 'puntos'} de talento <button type="button" class="boton chico primario" data-ir-talentos>Repartir</button></span>` : ''}
    ${g.avisoDescanso ? '<p class="aviso-descanso suave">Hoy tocaba descanso: mañana tu sesión dura puede costarte más.</p>' : ''}
    <details class="xp-desglose"${resumen ? '' : ' open'}><summary>Cómo la ganaste${logros.length ? ` · ${logros.length} ${logros.length === 1 ? 'logro' : 'logros'}` : ''}</summary>
    ${jefe}${tarjetasHito}
    ${subio && !cel.length ? `<span class="subio">¡${clase ? clase.nombre : 'Tu héroe'} sube a nivel ${g.nivelDespues}!${ascenso ? ` Ahora es ${J.nombreRango(g.nivelDespues, per.clase)}.` : ''}</span>` : ''}
    ${estrellas ? `<span class="subio">★ ${estrellas === 1 ? 'Nueva estrella de leyenda' : `${estrellas} estrellas de leyenda`}: llevas ${ly?.estrellas ?? estrellas}.</span>` : ''}
    ${lineasGanarte(s, logros)}
    ${logros.map((l) => `<div class="logro ${l.tipo}">${ico(['jefe', 'hazana', 'mejora', 'hito', 'leyenda'].includes(l.tipo) ? 'i-trofeo' : 'i-check')}<span>${l.texto}${l.objeto ? ` · insignia <b>${O.objeto(l.objeto).nombre}</b>` : ''}</span><span class="recompensa">${l.xp ? `<span class="xp">+${miles(l.xp)} XP</span>` : ''}${l.monedas ? `<span class="monedas">${icoMoneda}${l.monedas}</span>` : ''}</span></div>`).join('')}
    <div class="chips-ganancia">${Object.entries(g.ganancias).map(([k, v]) => `<span>${nombreAtributo(k)} +${v}</span>`).join('')}</div>
    <ul>${g.detalle.map(([t, v]) => `<li><span>${t}</span><span>+${miles(v)}</span></li>`).join('')}</ul>
    ${J.usaCarga(s) ? `<p class="suave xp-mitad">La XP sale de la carga del entrenamiento (con tope diario) y de cumplir tu plan. ${J.esUnaRacha(s.fecha) ? 'Fantasmas y talentos' : 'Fantasmas, racha y talentos'} siguen a la mitad.</p>` : J.factorXp(s.fecha) < 1 ? '<p class="suave xp-mitad">Desde el 29 de octubre todo da la mitad de XP: estas cifras ya lo incluyen.</p>' : ''}</details>`;
  if (resumen) {
    const total = g.xp + g.xpExtra;
    contarHasta(caja.querySelector('.xp-total'), total, (v) => `+${miles(v)} XP`);
    const barra = caja.querySelector('.heroe-xp > div');
    const final = barra.style.width;
    const antes = subio || estrellas || !hasta ? 0 : Math.max(0, (100 * (h.xp - total - desde)) / (hasta - desde));
    if (!sinMovimiento()) { barra.style.transition = 'none'; barra.style.width = `${antes}%`; void barra.offsetWidth; barra.style.transition = 'width 1.1s cubic-bezier(.2, .8, .2, 1)'; requestAnimationFrame(() => { barra.style.width = final; }); }
  }
  const nivel = C.nivelMaximo(cel);
  if (resumen && nivel === C.EPICO) setTimeout(() => mostrarEpica(cel[0], clase, g.nivelDespues), 300);
  else if (resumen && nivel >= C.HITO) vibrar(C.VIBRACION[nivel]);
  return nivel;
}

