// Niveles de celebración (R3-7 de la ronda 3, decisión de Ander). Cuando todo se celebra igual, nada se siente grande:
// cada premio de una sesión tiene un nivel fijo, y la pantalla lo presenta según ese nivel.
//   1 · Constante: XP, monedas, misiones, descansos, constancia, estrella suelta. Una línea, sin confeti.
//   2 · Hito: subir de nivel, punto de talento, cofre, logro, maestría, escalera de fuerza, tu yo pasado, cada 5
//       estrellas. Tarjeta propia con una animación corta y vibración corta.
//   3 · Momento: subir de rango, hazaña de clase, mejora real. Tarjeta grande arriba del resumen, con el retrato o la
//       pieza.
//   4 · Épico: jefe vencido, Legendario (nivel 80), nivel 90. Pantalla encima del resumen, con voz y confeti. El
//       confeti solo sale aquí.
// Este módulo solo decide; no pinta nada (lo pinta resumen-xp.js).
import * as J from './juego.js';

export const CONSTANTE = 1;
export const HITO = 2;
export const MOMENTO = 3;
export const EPICO = 4;

const NIVEL_LEGENDARIO = (J.RANGOS.find((r) => r.id === 'legendario') || { nivel: 80 }).nivel;
const HAZANAS_DE_CLASE = new Set(J.HAZANAS_CLASE.map((h) => `Logro: ${h.nombre}`));

// Nivel de un logro del juego ({ tipo, texto }).
export function nivelDeLogro(l) {
  switch (l.tipo) {
    case 'jefe': return EPICO;
    case 'mejora': return /^Escalera de fuerza/.test(l.texto) ? HITO : MOMENTO;
    case 'hazana': return HAZANAS_DE_CLASE.has(l.texto) ? MOMENTO : HITO;
    case 'hito': case 'leyenda': case 'maestria': case 'yo': return HITO;
    default: return CONSTANTE;
  }
}

// Lo que se celebra en una sesión, del más grande al más chico. g: el resultado de la sesión en estadoJuego
// (porSesion), logros: los de esa sesión, clase: la clave de la clase (para el nombre del rango).
// Cada entrada: { nivel, clave, titulo, texto, pieza? }. Lo de nivel 1 no se lista: ya va en la línea de XP.
export function celebracionesDeSesion(g, logros = [], clase = null) {
  if (!g) return [];
  const lista = [];
  const antes = g.nivelAntes;
  const despues = g.nivelDespues;
  if (g.jefe) {
    lista.push({ nivel: EPICO, clave: 'jefe', titulo: '¡Jefe vencido!', texto: `${g.jefe.nombre} cae y terminas el capítulo ${g.jefe.capitulo} de ${J.CAPITULOS.length}.`, pieza: g.jefe.pieza || null });
  }
  if (antes < J.NIVEL_MAX && despues >= J.NIVEL_MAX) {
    lista.push({ nivel: EPICO, clave: 'nivel-max', titulo: `Nivel ${J.NIVEL_MAX}`, texto: 'Llegaste al final del camino. Desde aquí, cada 5 o 6 sesiones, una estrella de leyenda.' });
  } else if (antes < NIVEL_LEGENDARIO && despues >= NIVEL_LEGENDARIO) {
    lista.push({ nivel: EPICO, clave: 'legendario', titulo: J.nombreRango(despues, clase), texto: `Nivel ${despues}: el rango más alto de tu cultura.` });
  } else if (despues > antes && J.rangoDe(despues).id !== J.rangoDe(antes).id) {
    lista.push({ nivel: MOMENTO, clave: 'rango', titulo: J.nombreRango(despues, clase), texto: `Nivel ${despues}: subes de rango.` });
  } else if (despues > antes) {
    lista.push({ nivel: HITO, clave: 'nivel', titulo: `Nivel ${despues}`, texto: despues - antes > 1 ? `Subes ${despues - antes} niveles.` : 'Subes de nivel.' });
  }
  for (const l of logros) {
    const nivel = nivelDeLogro(l);
    if (nivel < HITO || l.tipo === 'jefe') continue;
    lista.push({ nivel, clave: l.tipo, titulo: tituloDeLogro(l), texto: l.texto.replace(/^(Logro|Mejora real|Escalera de fuerza): /, ''), monedas: l.monedas || 0, xp: l.xp || 0 });
  }
  return lista.sort((a, b) => b.nivel - a.nivel);
}

function tituloDeLogro(l) {
  if (l.tipo === 'mejora') return /^Escalera de fuerza/.test(l.texto) ? 'Escalera de fuerza' : 'Mejora real';
  if (l.tipo === 'hazana') return HAZANAS_DE_CLASE.has(l.texto) ? 'Hazaña de tu clase' : 'Logro';
  return { hito: 'Cofre', leyenda: 'Leyenda', maestria: 'Maestría', yo: 'Le ganaste a tu yo pasado' }[l.tipo] || 'Logro';
}

// El nivel más alto de una lista (1 si no hay nada).
export const nivelMaximo = (lista) => lista.reduce((a, c) => Math.max(a, c.nivel), CONSTANTE);
// Vibración de cada nivel (en ms, o patrón). El épico vibra con la pantalla.
export const VIBRACION = { [HITO]: 40, [MOMENTO]: [60, 40, 60], [EPICO]: [80, 60, 80, 60, 160] };
