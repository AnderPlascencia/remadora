// Gráfica de líneas en canvas, sin dependencias. Hasta dos ejes: izquierdo y derecho.
// series: [{ nombre, color, eje: 'izq'|'der', puntos: [[t, v], ...] }]

// El lienzo solo se redimensiona si cambió su tamaño en píxeles. canvas.width guarda un entero: con densidades
// fraccionarias (Android 2.625) comparar contra ancho * dpr sin redondear lo recreaba en cada dibujo.
// Paso de la rejilla (4 divisiones) con números redondos: 0, 10, 20, 30… y no 0, 8, 15, 23.
const PASOS = [1, 2, 5, 10, 15, 20, 25, 50, 75, 100, 150, 200, 250, 500, 750, 1000];
export function pasoRedondo(v) {
  return PASOS.find((p) => p >= v) ?? Math.ceil(v / 1000) * 1000;
}

// Colores del tema (variables CSS): getComputedStyle obliga al navegador a recalcular estilos, así que se leen
// una vez y se guardan hasta que cambia el tema (olvidarTokens).
const tokens = new Map();
export function token(nombre, defecto = '') {
  if (!tokens.has(nombre)) {
    const v = typeof getComputedStyle === 'function' ? getComputedStyle(document.documentElement).getPropertyValue(nombre).trim() : '';
    tokens.set(nombre, v);
  }
  return tokens.get(nombre) || defecto;
}
export function olvidarTokens() { tokens.clear(); }

// Densidad de píxeles de las gráficas: como mucho 2. En un teléfono de densidad 4 (1440 px de ancho) pintar a 4×
// cuesta el cuádruple que a 2× y a la distancia de la remadora no se nota la diferencia.
export const DPR_MAX_GRAFICA = 2;
export const densidad = () => Math.min((typeof window !== 'undefined' && window.devicePixelRatio) || 1, DPR_MAX_GRAFICA);

export function ajustarLienzo(canvas, ancho, alto, dpr = densidad()) {
  const w = Math.round(ancho * dpr);
  const h = Math.round(alto * dpr);
  if (canvas.width === w && canvas.height === h) return false;
  canvas.width = w;
  canvas.height = h;
  return true;
}

// Rango de tiempo y escala de cada eje. opciones.rango = [tMin, tMax] fija el eje X.
export function marco(series, opciones = {}) {
  let tMin = Infinity;
  let tMax = -Infinity;
  if (opciones.rango) [tMin, tMax] = opciones.rango;
  else {
    for (const s of series) for (const [t] of s.puntos) { tMin = Math.min(tMin, t); tMax = Math.max(tMax, t); }
    if (!isFinite(tMin)) { tMin = 0; tMax = 60; }
    if (opciones.ventana) tMin = Math.max(tMin, tMax - opciones.ventana);
    if (tMax - tMin < 10) tMax = tMin + 10;
  }

  const escalas = {};
  for (const eje of ['izq', 'der']) {
    let max = 0;
    for (const s of series) if (s.eje === eje) for (const [t, v] of s.puntos) if (t >= tMin) max = Math.max(max, v);
    for (const b of opciones.metas || []) if (b.eje === eje && b.hasta >= tMin && b.desde <= tMax) max = Math.max(max, b.max);
    if (opciones.decimales && max > 0 && max < 20) escalas[eje] = Math.ceil(max * 1.15 * 2) / 2;
    else escalas[eje] = max > 0 ? 4 * pasoRedondo((max * 1.15) / 4) : 40;
  }
  return { tMin, tMax, escalas };
}

const MARGEN = { izq: 40, der: 40, arr: 10, aba: 22 };
// UX4-9: con `rotulos`, el nombre de cada serie va encima de su eje, en su color, en vez de en una leyenda aparte.
const margenDe = (opciones) => (opciones.rotulos === true ? { ...MARGEN, arr: 24 } : MARGEN);

export function dibujar(canvas, series, opciones = {}) {
  const dpr = densidad();
  const ancho = canvas.clientWidth;
  const alto = canvas.clientHeight;
  ajustarLienzo(canvas, ancho, alto, dpr);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, ancho, alto);

  const colorTexto = token('--texto-suave', '#888');
  const colorRejilla = token('--rejilla', '#333');

  const m = margenDe(opciones);
  const w = ancho - m.izq - m.der;
  const h = alto - m.arr - m.aba;

  const { tMin, tMax, escalas } = marco(series, opciones);
  const X = (t) => m.izq + ((t - tMin) / (tMax - tMin)) * w;
  const Y = (v, eje) => m.arr + h - (v / escalas[eje]) * h;

  ctx.font = '11px system-ui, sans-serif';
  ctx.strokeStyle = colorRejilla;
  ctx.fillStyle = colorTexto;
  ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    const y = m.arr + (h * i) / 4;
    ctx.beginPath(); ctx.moveTo(m.izq, y); ctx.lineTo(m.izq + w, y); ctx.stroke();
    const frac = 1 - i / 4;
    ctx.textAlign = 'right';
    const num = (v) => (escalas.izq < 20 && opciones.decimales ? v.toFixed(1) : Math.round(v));
    const numD = (v) => (escalas.der < 20 && opciones.decimales ? v.toFixed(1) : Math.round(v));
    if (series.some((s) => s.eje === 'izq')) ctx.fillText(num(escalas.izq * frac), m.izq - 6, y + 4);
    ctx.textAlign = 'left';
    if (series.some((s) => s.eje === 'der')) ctx.fillText(numD(escalas.der * frac), m.izq + w + 6, y + 4);
  }

  if (opciones.rotulos === true) {
    ctx.font = '600 12px system-ui, sans-serif';
    for (const eje of ['izq', 'der']) {
      const s = series.find((x) => x.eje === eje && x.nombre);
      if (!s) continue;
      ctx.fillStyle = s.color;
      ctx.textAlign = eje === 'izq' ? 'left' : 'right';
      ctx.fillText(s.nombre, eje === 'izq' ? 4 : ancho - 4, 14);
    }
    ctx.font = '11px system-ui, sans-serif';
    ctx.fillStyle = colorTexto;
  }

  ctx.textAlign = 'center';
  const pasos = opciones.sinEjeX ? -1 : 4;
  for (let i = 0; i <= pasos; i++) {
    const t = tMin + ((tMax - tMin) * i) / pasos;
    const seg = Math.round(t);
    const hh = Math.floor(seg / 3600);
    const mmss = `${Math.floor((seg % 3600) / 60)}:${String(seg % 60).padStart(2, '0')}`;
    ctx.fillText(opciones.formatoX ? opciones.formatoX(t) : hh ? `${hh}:${mmss.padStart(5, '0')}` : mmss, X(t), alto - 6);
  }

  // Zonas de fondo en el eje izquierdo (opcional): [{ min, max, color, etiqueta }]
  for (const z of opciones.zonas || []) {
    const y0 = Math.max(m.arr, Y(Math.min(z.max, escalas.izq), 'izq'));
    const y1 = Math.min(m.arr + h, Y(z.min, 'izq'));
    if (y1 <= y0) continue;
    ctx.globalAlpha = 0.13;
    ctx.fillStyle = z.color;
    ctx.fillRect(m.izq, y0, w, y1 - y0);
    ctx.globalAlpha = 0.85;
    if (z.etiqueta && y1 - y0 >= 11) {
      ctx.font = '600 10px system-ui, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(z.etiqueta, m.izq + w - 4, y0 + Math.min(12, (y1 - y0) / 2 + 4));
    }
    ctx.globalAlpha = 1;
  }
  ctx.font = '11px system-ui, sans-serif';

  // Divisiones verticales (opcional): [{ t, etiqueta }] — p. ej. el inicio de cada intervalo.
  if (opciones.divisiones?.length) {
    ctx.save();
    ctx.setLineDash([3, 4]);
    ctx.strokeStyle = colorTexto;
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 1;
    for (const d of opciones.divisiones) {
      if (d.t <= tMin || d.t >= tMax) continue;
      ctx.beginPath(); ctx.moveTo(X(d.t), m.arr); ctx.lineTo(X(d.t), m.arr + h); ctx.stroke();
    }
    ctx.restore();
  }

  // Bandas de meta del entrenamiento (opcional): [{ desde, hasta, min, max, eje }]
  for (const b of opciones.metas || []) {
    if (b.hasta < tMin) continue;
    ctx.fillStyle = 'rgba(34, 197, 94, 0.16)';
    const x0 = Math.max(X(b.desde), m.izq);
    const x1 = Math.min(X(b.hasta), m.izq + w);
    if (x1 <= x0) continue;
    ctx.fillRect(x0, Y(b.max, b.eje), x1 - x0, Y(b.min, b.eje) - Y(b.max, b.eje));
  }

  for (const s of series) {
    ctx.strokeStyle = s.color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    let primero = true;
    for (const [t, v] of s.puntos) {
      if (t < tMin) continue;
      if (primero) { ctx.moveTo(X(t), Y(v, s.eje)); primero = false; } else ctx.lineTo(X(t), Y(v, s.eje));
    }
    ctx.stroke();
    if (opciones.marcas) {
      ctx.fillStyle = s.color;
      for (const [t, v] of s.puntos) {
        if (t < tMin) continue;
        ctx.beginPath(); ctx.arc(X(t), Y(v, s.eje), 3.5, 0, Math.PI * 2); ctx.fill();
      }
    }
  }

  if (opciones.rotulos === 'final') rotularFinales(ctx, series, { X, Y, tMin, izq: m.izq, der: m.izq + w, arr: m.arr, aba: m.arr + h });
}

// Con `rotulos: 'final'`, cada serie con nombre lleva su nombre junto al último punto, en su color, en vez de una
// leyenda aparte. Si dos rótulos chocan, se separan en vertical; el contorno del panel los hace legibles sobre las líneas.
const ALTO_ROTULO = 14;
export function posicionesRotulos(ys, arr, aba) {
  const orden = ys.map((y, i) => ({ y, i })).sort((a, b) => a.y - b.y);
  for (let k = 0; k < orden.length; k++) {
    orden[k].y = Math.max(orden[k].y, arr + ALTO_ROTULO - 2, k ? orden[k - 1].y + ALTO_ROTULO : -Infinity);
  }
  // Si el último se sale por abajo, todo el grupo sube.
  const exceso = orden.length ? orden.at(-1).y - aba : 0;
  if (exceso > 0) for (const o of orden) o.y -= exceso;
  const res = [];
  for (const o of orden) res[o.i] = o.y;
  return res;
}
function rotularFinales(ctx, series, g) {
  const finales = series.map((s) => {
    if (!s.nombre) return null;
    const vis = s.puntos.filter(([t]) => t >= g.tMin);
    const ult = vis.at(-1);
    return ult ? { s, x: g.X(ult[0]), y: g.Y(ult[1], s.eje) - 6 } : null;
  }).filter(Boolean);
  if (!finales.length) return;
  const ys = posicionesRotulos(finales.map((f) => f.y), g.arr, g.aba);
  ctx.font = '600 12px system-ui, sans-serif';
  finales.forEach((f, k) => {
    const ancho = ctx.measureText(f.s.nombre).width;
    // Junto al último punto, hacia dentro: a la izquierda si la línea llega al borde derecho.
    const derecha = f.x + 6 + ancho > g.der;
    const x = derecha ? Math.max(g.izq + 2, f.x - 6) : f.x + 6;
    ctx.textAlign = derecha ? 'right' : 'left';
    conHalo(ctx, f.s.nombre, x, ys[k], f.s.color);
  });
  ctx.font = '11px system-ui, sans-serif';
}

// Eje de la gráfica en vivo: una ventana fija que avanza a saltos de `paso` segundos. Mientras la ventana no
// salta, el eje no cambia y cada segundo solo se dibuja el tramo nuevo.
export function ventanaVivo(tUltimo, ventana = 300, paso = 60) {
  const ini = Math.max(0, Math.ceil((tUltimo - ventana) / paso) * paso);
  return [ini, ini + ventana];
}

// Qué hay que dibujar: 'nada' (no cambió), 'nuevo' (mismo marco, solo puntos nuevos) o 'todo'.
export function planVivo(previo, firma, ultimos) {
  if (!previo || previo.firma !== firma) return 'todo';
  if (ultimos.every((t, i) => t === previo.ultimos[i])) return 'nada';
  if (ultimos.some((t, i) => t == null || previo.ultimos[i] == null || t < previo.ultimos[i])) return 'todo';
  return 'nuevo';
}

// Gráfica en vivo de un lienzo: repinta todo solo si cambian el tamaño, la escala, el tema, las metas o la
// ventana; si no, añade los tramos nuevos. Devuelve lo que hizo ('todo', 'nuevo' o 'nada').
export function crearGraficaVivo() {
  let previo = null;
  const pintar = (canvas, series, opciones = {}) => {
    const ultimo = Math.max(0, ...series.map((s) => s.puntos.at(-1)?.[0] ?? 0));
    const rango = ventanaVivo(ultimo, opciones.ventana || 300);
    const op = { ...opciones, rango };
    const dpr = densidad();
    const { escalas } = marco(series, op);
    const firma = JSON.stringify([canvas.clientWidth, canvas.clientHeight, dpr, rango, escalas, op.metas || [],
      series.map((s) => [s.color, s.eje]), token('--texto-suave'), token('--rejilla')]);
    const ultimos = series.map((s) => s.puntos.at(-1)?.[0] ?? null);
    const plan = planVivo(previo?.canvas === canvas ? previo : null, firma, ultimos);
    if (plan === 'todo') dibujar(canvas, series, op);
    else if (plan === 'nuevo') {
      const ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const m = margenDe(op);
      const w = canvas.clientWidth - m.izq - m.der;
      const h = canvas.clientHeight - m.arr - m.aba;
      const X = (t) => m.izq + ((t - rango[0]) / (rango[1] - rango[0])) * w;
      const Y = (v, eje) => m.arr + h - (v / escalas[eje]) * h;
      series.forEach((s, i) => {
        // Desde el último punto ya dibujado, para que el tramo nuevo quede unido.
        const nuevos = s.puntos.filter(([t]) => t >= rango[0] && t >= previo.ultimos[i]);
        if (nuevos.length < 2) return;
        ctx.strokeStyle = s.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        nuevos.forEach(([t, v], j) => (j ? ctx.lineTo(X(t), Y(v, s.eje)) : ctx.moveTo(X(t), Y(v, s.eje))));
        ctx.stroke();
      });
    }
    if (plan !== 'nada') previo = { canvas, firma, ultimos };
    return plan;
  };
  // Para cuando el mismo lienzo se usó para otra cosa: el próximo dibujo es completo.
  pintar.reiniciar = () => { previo = null; };
  return pintar;
}

// Perfil completo de un entrenamiento por intervalos: eje X = tiempo del entrenamiento,
// eje Y = watts. Cada intervalo con meta de potencia pinta su rango en verde y el resto en rojo.
// puntos: [[t, watts], ...] de la sesión (opcional); ahora: segundo actual (opcional).
// ventana (s): en vivo, en vez de la sesión entera se ve un tramo de ese largo que sigue a «ahora» (un tercio ya
// remado, el resto por venir), con el plan completo en una tira fina arriba (UX2-8).
export function dibujarPerfil(canvas, bloques, puntos = [], ahora = null, { ventana = null } = {}) {
  const dpr = densidad();
  const ancho = canvas.clientWidth;
  const alto = canvas.clientHeight;
  if (!ancho || !alto) return;
  ajustarLienzo(canvas, ancho, alto, dpr);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, ancho, alto);

  const colorTexto = token('--texto-suave', '#888');
  const colorRejilla = token('--rejilla', '#333');

  const total = bloques.reduce((a, b) => a + b.duracion, 0) || 60;
  const tFin = Math.max(total, puntos.length ? puntos.at(-1)[0] : 0);
  // Tramo visible: la sesión entera o, en vivo con ventana, un trozo que sigue a «ahora».
  const conVentana = ventana && ahora != null && tFin > ventana * 1.2;
  const t0 = conVentana ? Math.max(0, Math.min(tFin - ventana, ahora - ventana / 3)) : 0;
  const t1 = conVentana ? t0 + ventana : tFin;
  let maxW = 0;
  for (const b of bloques) if (b.metrica === 'watts') maxW = Math.max(maxW, b.max || b.min);
  for (const [, v] of puntos) maxW = Math.max(maxW, v);
  const yMax = Math.max(50, Math.ceil((maxW * 1.25) / 50) * 50);

  // El margen izquierdo crece con el número más ancho del eje para que nunca se corte.
  ctx.font = '11px system-ui, sans-serif';
  const TIRA = conVentana ? 10 : 0;
  const m = { izq: Math.max(32, Math.ceil(ctx.measureText(String(yMax)).width) + 10), der: 12, arr: 10 + TIRA, aba: 22 };
  const w = ancho - m.izq - m.der;
  const h = alto - m.arr - m.aba;
  const X = (t) => m.izq + ((Math.min(Math.max(t, t0), t1) - t0) / (t1 - t0)) * w;
  const Y = (v) => m.arr + h - (Math.min(v, yMax) / yMax) * h;
  const gris = (activo) => (activo ? 'rgba(148, 163, 184, 0.22)' : 'rgba(148, 163, 184, 0.12)');

  // La tira del plan completo, con el tramo que se ve marcado.
  if (conVentana) {
    const XT = (t) => m.izq + (t / tFin) * w;
    let d = 0;
    for (const b of bloques) {
      ctx.fillStyle = b.metrica === 'watts' ? 'rgba(34, 197, 94, 0.55)' : 'rgba(148, 163, 184, 0.35)';
      ctx.fillRect(XT(d), 2, Math.max(1, XT(d + b.duracion) - XT(d) - 1), 5);
      d += b.duracion;
    }
    ctx.strokeStyle = token('--texto-suave', '#888');
    ctx.lineWidth = 1;
    ctx.strokeRect(XT(t0) + 0.5, 0.5, XT(t1) - XT(t0) - 1, 8);
  }

  // Intervalos: con rango de potencia, verde dentro y gris fuera; sin rango de watts (libre, golpes o pulso), gris
  // neutro con una etiqueta de lo que pide: el verde solo marca un rango de watts que de verdad hay que cumplir.
  // Los que terminan por distancia o paladas llevan rayas: su duración es estimada.
  let desde = 0;
  ctx.font = '600 11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  for (const b of bloques) {
    if (desde + b.duracion <= t0 || desde >= t1) { desde += b.duracion; continue; }
    const x0 = X(desde);
    const x1 = X(desde + b.duracion);
    const activo = ahora != null && ahora >= desde && ahora < desde + b.duracion;
    if (b.metrica === 'watts') {
      const max = b.max || yMax;
      // Fuera del rango en gris: el rojo queda solo para cuando de verdad te sales.
      ctx.fillStyle = gris(activo);
      ctx.fillRect(x0, m.arr, x1 - x0, h);
      ctx.fillStyle = activo ? 'rgba(34, 197, 94, 0.8)' : 'rgba(34, 197, 94, 0.5)';
      ctx.fillRect(x0, Y(max), x1 - x0, Y(b.min) - Y(max));
      // UX4-9: el rango se lee en la gráfica, como «18–22 g/min» en los bloques sin watts; ya no hace falta leyenda.
      const etqW = b.max ? `${b.min}–${b.max} W` : `${b.min} W o más`;
      if (x1 - x0 >= ctx.measureText(etqW).width + 6) {
        ctx.fillStyle = colorTexto;
        ctx.fillText(etqW, (x0 + x1) / 2, m.arr + h - 8);
      }
    } else {
      ctx.fillStyle = gris(activo);
      ctx.fillRect(x0, m.arr, x1 - x0, h);
      const etq = b.metrica === 'spm' ? `${b.min}–${b.max} g/min` : b.metrica === 'fc' ? `${b.min}–${b.max} lpm` : 'Libre';
      if (x1 - x0 >= ctx.measureText(etq).width + 6) {
        ctx.fillStyle = colorTexto;
        ctx.fillText(etq, (x0 + x1) / 2, m.arr + h - 8);
      }
    }
    const sinTiempo = b.fin && b.fin !== 'tiempo' && !(ahora != null && ahora >= desde + b.duracion);
    if (sinTiempo) {
      ctx.save();
      ctx.beginPath(); ctx.rect(x0, m.arr, x1 - x0, h); ctx.clip();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
      ctx.lineWidth = 2;
      for (let x = x0 - h; x < x1; x += 9) { ctx.beginPath(); ctx.moveTo(x, m.arr + h); ctx.lineTo(x + h, m.arr); ctx.stroke(); }
      ctx.restore();
      const etq = `≈ ${b.cantidad} ${b.fin === 'distancia' ? 'm' : 'pal.'}`;
      if (x1 - x0 >= ctx.measureText(etq).width + 6) {
        ctx.fillStyle = colorTexto;
        ctx.fillText(etq, (x0 + x1) / 2, m.arr + 13);
      }
    }
    ctx.strokeStyle = colorRejilla;
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x1, m.arr); ctx.lineTo(x1, m.arr + h); ctx.stroke();
    desde += b.duracion;
  }

  // Eje Y en watts
  ctx.font = '11px system-ui, sans-serif';
  ctx.fillStyle = colorTexto;
  ctx.textAlign = 'right';
  // En una gráfica baja (horizontal) caben menos marcas sin que se encimen.
  const marcasY = h >= 80 ? 4 : h >= 36 ? 2 : 1;
  for (let i = 0; i <= marcasY; i++) {
    const v = (yMax * i) / marcasY;
    ctx.fillText(Math.round(v), m.izq - 6, Y(v) + 4);
  }

  // Eje X en minutos (u horas): tantas marcas como quepan, y la última nunca se sale por la derecha.
  const caben = Math.max(1, Math.min(6, Math.floor(w / 56)));
  const paso = [60, 120, 300, 600, 900, 1800, 3600, 7200].find((p) => (t1 - t0) / p <= caben) || 14400;
  const textoX = (t) => (t < 3600 ? `${Math.round(t / 60)} min` : `${Math.floor(t / 3600)} h${t % 3600 ? ` ${Math.round((t % 3600) / 60)}` : ''}`);
  for (let t = Math.ceil(t0 / paso) * paso; t <= t1; t += paso) {
    const etq = textoX(t);
    const media = ctx.measureText(etq).width / 2;
    ctx.textAlign = X(t) + media > ancho ? 'right' : 'center';
    ctx.fillText(etq, ctx.textAlign === 'right' ? ancho - 1 : X(t), alto - 6);
  }

  // Potencia real
  if (puntos.length) {
    ctx.strokeStyle = token('--texto', '#fff');
    ctx.lineWidth = 2;
    ctx.beginPath();
    let empezado = false;
    for (const [t, v] of puntos) {
      if (t < t0 - 5 || t > t1) continue;
      if (empezado) ctx.lineTo(X(t), Y(v)); else { ctx.moveTo(X(t), Y(v)); empezado = true; }
    }
    ctx.stroke();
    // UX4-9: «Tu potencia» junto al final de tu línea, en vez de en la leyenda.
    const ult = puntos.filter(([t]) => t >= t0 && t <= t1).at(-1);
    if (ult) {
      ctx.font = '600 11px system-ui, sans-serif';
      ctx.fillStyle = token('--texto', '#fff');
      const x = X(ult[0]);
      const ancho1 = ctx.measureText('Tu potencia').width;
      ctx.textAlign = x + 6 + ancho1 > m.izq + w ? 'right' : 'left';
      ctx.fillText('Tu potencia', ctx.textAlign === 'right' ? x - 6 : x + 6, Math.max(m.arr + 11, Y(ult[1]) - 6));
    }
  }

  // Marca de "ahora"
  if (ahora != null && ahora <= tFin && ahora >= t0 && ahora <= t1) {
    ctx.strokeStyle = token('--acento', '#39f');
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(X(ahora), m.arr); ctx.lineTo(X(ahora), m.arr + h); ctx.stroke();
  }
}

// Barras simples con etiqueta debajo y valor encima. datos: [{ etiqueta, valor, resaltar }]
export function dibujarBarras(canvas, datos, { color = '#F2A33A', formato = (v) => v } = {}) {
  const dpr = densidad();
  const ancho = canvas.clientWidth;
  const alto = canvas.clientHeight;
  if (!ancho || !alto) return;
  ajustarLienzo(canvas, ancho, alto, dpr);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, ancho, alto);
  const colorTexto = token('--texto-suave', '#888');
  const colorRejilla = token('--rejilla', '#333');
  const m = { izq: 8, der: 8, arr: 20, aba: 22 };
  const w = ancho - m.izq - m.der;
  const h = alto - m.arr - m.aba;
  const max = Math.max(1, ...datos.map((d) => d.valor));
  const paso = w / Math.max(1, datos.length);
  const anchoBarra = Math.min(36, paso * 0.6);
  ctx.strokeStyle = colorRejilla;
  ctx.beginPath(); ctx.moveTo(m.izq, m.arr + h); ctx.lineTo(m.izq + w, m.arr + h); ctx.stroke();
  ctx.font = '11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  datos.forEach((d, i) => {
    const cx = m.izq + paso * (i + 0.5);
    const bh = (d.valor / max) * h;
    ctx.globalAlpha = d.resaltar ? 1 : 0.55;
    ctx.fillStyle = color;
    ctx.fillRect(cx - anchoBarra / 2, m.arr + h - bh, anchoBarra, bh);
    ctx.globalAlpha = 1;
    ctx.fillStyle = colorTexto;
    if (d.valor) ctx.fillText(formato(d.valor), cx, m.arr + h - bh - 5);
    ctx.fillText(d.etiqueta, cx, alto - 6);
  });
}

// Avance hacia una meta: acumulado contra tiempo, línea de meta y proyección punteada al ritmo actual.
// puntos: [[t, acumulado], ...]; estimadoFin: segundo en que se llegaría a la meta (o null).
// Texto con un contorno del color del panel, para que se lea aunque cruce una línea.
function conHalo(ctx, txt, x, y, color) {
  ctx.lineJoin = 'round';
  ctx.lineWidth = 4;
  ctx.strokeStyle = token('--panel', '#111');
  ctx.strokeText(txt, x, y);
  ctx.fillStyle = color;
  ctx.fillText(txt, x, y);
}
// UX4-9: «Meta …» va sobre su línea y «Proyección» al final de la discontinua; ya no hay leyenda aparte.
export function dibujarAvance(canvas, puntos, meta, estimadoFin = null, { unidad = '' } = {}) {
  const dpr = densidad();
  const ancho = canvas.clientWidth;
  const alto = canvas.clientHeight;
  if (!ancho || !alto) return;
  ajustarLienzo(canvas, ancho, alto, dpr);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, ancho, alto);
  const colorTexto = token('--texto-suave', '#888');
  const colorRejilla = token('--rejilla', '#333');
  const colorLinea = token('--acento', '#F2A33A');
  const colorMeta = token('--exito', '#22C55E');

  const ultimo = puntos.at(-1) || [0, 0];
  const tFin = Math.max(60, ultimo[0], estimadoFin && estimadoFin < ultimo[0] * 4 ? estimadoFin : 0) * 1.05;
  const yMax = Math.max(meta, ultimo[1]) * 1.1 || 10;
  const m = { izq: 44, der: 12, arr: 12, aba: 22 };
  const w = ancho - m.izq - m.der;
  const h = alto - m.arr - m.aba;
  const X = (t) => m.izq + (t / tFin) * w;
  const Y = (v) => m.arr + h - (v / yMax) * h;

  ctx.font = '12px system-ui, sans-serif';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    const v = (yMax * i) / 4;
    ctx.strokeStyle = colorRejilla;
    ctx.beginPath(); ctx.moveTo(m.izq, Y(v)); ctx.lineTo(m.izq + w, Y(v)); ctx.stroke();
    ctx.fillStyle = colorTexto;
    ctx.textAlign = 'right';
    ctx.fillText(Math.round(v), m.izq - 6, Y(v) + 4);
  }
  ctx.textAlign = 'center';
  const paso = [60, 120, 300, 600, 900, 1800].find((p) => tFin / p <= 6) || 3600;
  for (let t = 0; t <= tFin; t += paso) ctx.fillText(`${Math.round(t / 60)} min`, X(t), alto - 6);

  // Meta
  ctx.strokeStyle = colorMeta;
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(m.izq, Y(meta)); ctx.lineTo(m.izq + w, Y(meta)); ctx.stroke();
  ctx.font = '600 12px system-ui, sans-serif';
  ctx.fillStyle = colorMeta;
  ctx.textAlign = 'left';
  ctx.fillText(`Meta ${meta}${unidad ? ` ${unidad}` : ''}`, m.izq + 6, Y(meta) - 6);

  // Proyección
  if (estimadoFin != null && ultimo[1] < meta) {
    ctx.setLineDash([6, 6]);
    ctx.strokeStyle = colorTexto;
    ctx.lineWidth = 2;
    const xP = X(Math.min(estimadoFin, tFin));
    const yP = Y(estimadoFin <= tFin ? meta : ultimo[1] + ((meta - ultimo[1]) * (tFin - ultimo[0])) / (estimadoFin - ultimo[0]));
    ctx.beginPath(); ctx.moveTo(X(ultimo[0]), Y(ultimo[1])); ctx.lineTo(xP, yP); ctx.stroke();
    ctx.setLineDash([]);
    ctx.font = '600 12px system-ui, sans-serif';
    ctx.textAlign = 'right';
    conHalo(ctx, 'Proyección', m.izq + w, yP + 18, colorTexto);
  }

  // Avance real
  if (puntos.length) {
    ctx.strokeStyle = colorLinea;
    ctx.lineWidth = 3;
    ctx.beginPath();
    puntos.forEach(([t, v], i) => (i ? ctx.lineTo(X(t), Y(v)) : ctx.moveTo(X(t), Y(v))));
    ctx.stroke();
    ctx.fillStyle = colorLinea;
    ctx.beginPath(); ctx.arc(X(ultimo[0]), Y(ultimo[1]), 5, 0, Math.PI * 2); ctx.fill();
    ctx.font = '600 12px system-ui, sans-serif';
    const izqP = X(ultimo[0]) > m.izq + w - 60;
    ctx.textAlign = izqP ? 'right' : 'left';
    const yL = Y(ultimo[1]);
    conHalo(ctx, 'Llevas', X(ultimo[0]) + (izqP ? -9 : 9), yL + 20 > m.arr + h ? yL - 8 : yL + 20, colorLinea);
  }
}
