// UX4-9: el nombre de cada serie junto al último punto de su línea, en su color, en vez de una leyenda aparte.
// Se pasa a dibujar() como `encima: rotularFinales` desde Progreso y la hoja de la sesión (no van en la primera carga).
import { conHalo } from './grafica.js';

// Alturas de los rótulos: los que chocan se separan 14 px; si el último se sale por abajo, el grupo sube.
export function posicionesRotulos(ys, arr, aba) {
  const o = ys.map((y, i) => ({ y, i })).sort((p, q) => p.y - q.y);
  o.forEach((p, k) => { p.y = Math.max(p.y, arr + 12, k ? o[k - 1].y + 14 : 0); });
  const d = Math.max(0, (o.at(-1)?.y ?? 0) - aba);
  const r = [];
  for (const p of o) r[p.i] = p.y - d;
  return r;
}

export function rotularFinales(ctx, series, g) {
  const f = series.map((s) => {
    const u = s.nombre && s.puntos.filter(([t]) => t >= g.tMin).at(-1);
    return u && { s, x: g.X(u[0]), y: g.Y(u[1], s.eje) - 6 };
  }).filter(Boolean);
  const ys = posicionesRotulos(f.map((x) => x.y), g.arr, g.aba);
  ctx.font = '600 12px system-ui, sans-serif';
  f.forEach(({ s, x }, k) => {
    // Hacia dentro: a la izquierda del punto si el nombre se saldría por la derecha.
    const der = x + 6 + ctx.measureText(s.nombre).width > g.der;
    ctx.textAlign = der ? 'right' : 'left';
    conHalo(ctx, s.nombre, der ? Math.max(g.izq + 2, x - 6) : x + 6, ys[k], s.color);
  });
}
