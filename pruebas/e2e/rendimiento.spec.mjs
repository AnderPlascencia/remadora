// Presupuesto de rendimiento: lo que pesa la primera carga, cuántos cuadros por segundo da la carrera en cada vista
// con la CPU 4 veces más lenta (un teléfono de gama media) y que una sesión de 2 h no acumule memoria ni nodos.
// Los límites tienen margen sobre lo medido en local para que CI no falle por ruido; si uno se rompe, algo empeoró.
import { test, expect, completarBienvenida, avanzar, enCurso, ui } from './ayuda.mjs';
import { FPS_MAX, DPR_MAX } from '../../src/carrera.js';

// Bytes que de verdad bajan (el servidor de pruebas comprime con gzip como GitHub Pages), en total y por tipo.
// Antes se medía sin comprimir: 1,10 MB el 2026-11-04 (0.52.0) y 1,26 MB el 2026-11-11 (0.69.0), con el tope en
// 1,30 MB y un 1 % de margen. Comprimido, el 2026-11-21 (0.74.0): 436 KB.
// En 0.156.0 el estilo Saga pasa a venir encendido y sus cuatro letras (Cinzel 700 y Source Sans 3 400, 600 y 700,
// unos 62 KB en woff2) entran en la primera carga: de 486 a 546 KB y de 69 a 73 archivos en local, y 561 KB en el CI,
// que además baja los dos pesos de Barlow Condensed (92 KB de letras). El tope sube a 575 KB y 75 archivos, y las
// letras tienen el suyo (100 KB). En 0.173.0 (UX4-20) el nombre de la sesión de hoy pasa a Source Sans 3 y Cinzel
// (15 KB) ya no baja en la primera carga: solo cuando se pinta un título suyo.
const BYTES_MAX = 575_000;
// JS: de vuelta a 380 KB (2026-11-23, 0.106.0) al cargar Héroe y Progreso al abrirlos: 359,6 KB. Solo la
// infraestructura cambia este tope. En 0.126.0 había vuelto a 377,7 KB; en 0.126.4 la bienvenida y el detalle de la
// sesión salen de la primera carga: 371,0 KB la primera vez (con bienvenida) y unos 366 KB después.
// En 0.145.0 (I-4) guardar la sesión terminada (sesion-fin.js) también sale: de 372,4 a 368,4 KB.
const BYTES_MAX_TIPO = { js: 372_000, css: 45_000, html: 30_000, woff2: 100_000 };
const ARCHIVOS_MAX = 75;
// Cuadros pintados por segundo, con CPU ×4. En local, solo: 2D 36, 3D 21, realista 13, modo remo 20; con otra prueba
// en paralelo (como en CI) cae a la mitad o menos y salta mucho. El mínimo atrapa lo que se vuelve varias veces más
// lento, no el ruido.
const FPS_MIN = { '2d': 6, '3d': 4, real: 3, remo: 5 };

// Cuenta los cuadros pintados de cada lienzo (cada cuadro de la carrera empieza con clearRect).
function contarPintadas(page) {
  return page.addInitScript(() => {
    window.__pintadas = {};
    const borrar = CanvasRenderingContext2D.prototype.clearRect;
    CanvasRenderingContext2D.prototype.clearRect = function (...args) {
      const id = this.canvas.id || '?';
      window.__pintadas[id] = (window.__pintadas[id] || 0) + 1;
      return borrar.apply(this, args);
    };
    // Líneas trazadas por lienzo: la gráfica en vivo no empieza con clearRect, pero cada vez traza sus series.
    window.__trazos = {};
    const trazar = CanvasRenderingContext2D.prototype.stroke;
    CanvasRenderingContext2D.prototype.stroke = function (...args) {
      const id = this.canvas.id || '?';
      window.__trazos[id] = (window.__trazos[id] || 0) + 1;
      return trazar.apply(this, args);
    };
  });
}

// Cuadros por segundo de un lienzo durante `ms` reales.
async function pintadasPorSegundo(page, id, ms = 4_000) {
  await page.evaluate(() => { window.__pintadas = {}; });
  await page.waitForTimeout(ms);
  return page.evaluate(([i, s]) => (window.__pintadas[i] || 0) / s, [id, ms / 1000]);
}

test('la primera carga pesa menos de 575 KB comprimida y no baja videos', async ({ page, context }) => {
  const archivos = [];
  context.on('requestfinished', async (r) => archivos.push({ url: r.url(), bytes: (await r.sizes()).responseBodySize }));
  await page.goto('./');
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(1_000);
  const total = archivos.reduce((a, f) => a + f.bytes, 0);
  const grandes = [...archivos].sort((a, b) => b.bytes - a.bytes).slice(0, 5).map((f) => `${new URL(f.url).pathname} ${f.bytes}`);
  const porTipo = {};
  for (const f of archivos) {
    const ruta = new URL(f.url).pathname;
    const tipo = ruta.endsWith('/') ? 'html' : ruta.split('.').pop();
    porTipo[tipo] = (porTipo[tipo] || 0) + f.bytes;
  }
  console.log('primera carga en bytes comprimidos:', total, JSON.stringify(porTipo));
  expect(total, `primera carga de ${total} bytes; los más grandes: ${grandes.join(', ')}`).toBeLessThanOrEqual(BYTES_MAX);
  for (const [tipo, max] of Object.entries(BYTES_MAX_TIPO)) expect(porTipo[tipo] || 0, `${tipo}: ${porTipo[tipo]} bytes`).toBeLessThanOrEqual(max);
  expect(archivos.map((f) => new URL(f.url).pathname).filter((r) => r.includes('cinzel')), 'Cinzel no entra en la primera carga').toEqual([]);
  expect(archivos.length).toBeLessThanOrEqual(ARCHIVOS_MAX);
  expect(archivos.filter((f) => /\.(mp4|webm)$/.test(f.url)).map((f) => f.url)).toEqual([]);
});

test('la carrera da sus cuadros por segundo en 2D, 3D, realista y modo remo con la CPU ×4, sin pasar su tope', async ({ page }) => {
  test.setTimeout(120_000);
  await contarPintadas(page);
  await page.goto('./');
  await completarBienvenida(page, { reloj: false });
  await ui(page).grabar.click();
  const carrera = ui(page).carrera;
  await expect(carrera).toBeVisible();
  await carrera.scrollIntoViewIfNeeded();
  await page.waitForTimeout(2_000);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });

  const medido = {};
  for (const vista of ['2d', '3d', 'real']) {
    expect(await page.evaluate(() => localStorage.getItem('vistaCarrera') || '2d')).toBe(vista);
    const fps = await pintadasPorSegundo(page, 'carrera');
    medido[vista] = fps;
    // El tope (60 en 2D, 30 en 3D y realista) se respeta aunque el teléfono pueda pintar más.
    expect(fps, `${vista}: ${fps} cuadros/s`).toBeLessThanOrEqual(FPS_MAX[vista] * 1.1 + 1);
    await carrera.click();
    await page.waitForTimeout(2_000);
  }

  // Modo remo en su vista de carrera: pinta la suya y la de Entrenar, que queda detrás, no gasta nada.
  await page.evaluate(() => localStorage.setItem('vistaRemo', 'carrera'));
  await ui(page).abrirModoRemo.click();
  await expect(ui(page).modoRemo).toBeVisible();
  await page.waitForTimeout(2_000);
  await page.evaluate(() => { window.__pintadas = {}; });
  medido.remo = await pintadasPorSegundo(page, 'mr-grafica');
  expect(await page.evaluate(() => window.__pintadas.carrera || 0)).toBe(0);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });

  console.log('cuadros por segundo con CPU ×4:', JSON.stringify(medido));
  for (const [vista, min] of Object.entries(FPS_MIN)) expect(medido[vista], `${vista}: ${medido[vista]} cuadros/s`).toBeGreaterThanOrEqual(min);
});

// I-4 (QA-F5): al empezar a remar, el primer drawImage de cada imagen de la carrera las decodificaba en el hilo
// principal: con la CPU ×4, una tarea de 468–557 ms (la pantalla congelada). Ahora se decodifican antes, fuera del
// cuadro: la peor queda en unos 100 ms.
test('remando con la CPU ×4 no hay tareas largas de más de 200 ms', async ({ page }) => {
  test.setTimeout(120_000);
  await page.addInitScript(() => {
    window.__tareas = [];
    new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__tareas.push(Math.round(e.duration)); }).observe({ type: 'longtask' });
  });
  await page.goto('./');
  await completarBienvenida(page, { reloj: false });
  await page.waitForTimeout(2_000);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await page.evaluate(() => { window.__tareas = []; });
  await ui(page).grabar.click();
  await page.waitForTimeout(30_000);
  const tareas = await page.evaluate(() => window.__tareas);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  console.log(`tareas largas en 30 s remando con CPU ×4: ${tareas.length}, la peor de ${Math.max(0, ...tareas)} ms`);
  expect(Math.max(0, ...tareas)).toBeLessThanOrEqual(200);
});

test('la carrera y la gráfica en vivo no pintan a más densidad que su tope', async ({ page }) => {
  await page.goto('./');
  await completarBienvenida(page, { reloj: false });
  await ui(page).grabar.click();
  const carrera = ui(page).carrera;
  await expect(carrera).toBeVisible();
  await carrera.scrollIntoViewIfNeeded();
  const densidad = (sel) => page.evaluate((s) => {
    const c = document.querySelector(s);
    return c && c.clientWidth ? c.width / c.clientWidth : null;
  }, sel);
  const pantalla = await page.evaluate(() => window.devicePixelRatio);
  for (const vista of ['2d', '3d', 'real']) {
    expect(await page.evaluate(() => localStorage.getItem('vistaCarrera') || '2d')).toBe(vista);
    await page.waitForTimeout(500);
    const d = await densidad('#carrera');
    expect(d, `${vista} a densidad ${d} en una pantalla de ${pantalla}`).toBeLessThanOrEqual(Math.min(pantalla, DPR_MAX[vista]) + 0.01);
    await carrera.click();
  }
  await page.locator('#grafica-vivo').scrollIntoViewIfNeeded();
  await expect.poll(() => densidad('#grafica-vivo')).toBeGreaterThan(0);
  expect(await densidad('#grafica-vivo')).toBeLessThanOrEqual(Math.min(pantalla, 2) + 0.01);
});

test('con «Ahorro de batería» y en pausa la carrera 2D baja a 30 cuadros por segundo', async ({ page }) => {
  test.setTimeout(90_000);
  await contarPintadas(page);
  await page.goto('./');
  await completarBienvenida(page, { reloj: false });
  await ui(page).grabar.click();
  const carrera = ui(page).carrera;
  await expect(carrera).toBeVisible();
  await carrera.scrollIntoViewIfNeeded();
  await page.waitForTimeout(1_000);
  const normal = await pintadasPorSegundo(page, 'carrera');
  // En pausa: 30 como mucho.
  await ui(page).pausa.click();
  await page.waitForTimeout(500);
  const enPausa = await pintadasPorSegundo(page, 'carrera');
  expect(enPausa, `en pausa: ${enPausa} cuadros/s`).toBeLessThanOrEqual(30 * 1.1 + 1);
  await ui(page).pausa.click();
  // Con el ahorro (Ajustes), también remando, y la densidad queda en 1,5 como mucho.
  await page.evaluate(async () => { const c = await import('./src/carrera.js'); c.fijarAhorro(true); });
  await page.waitForTimeout(500);
  const conAhorro = await pintadasPorSegundo(page, 'carrera');
  expect(conAhorro, `con ahorro: ${conAhorro} cuadros/s`).toBeLessThanOrEqual(30 * 1.1 + 1);
  const d = await page.evaluate(() => { const c = document.querySelector('#carrera'); return c.width / c.clientWidth; });
  expect(d).toBeLessThanOrEqual(1.51);
  console.log('carrera 2D en cuadros/s:', JSON.stringify({ normal, enPausa, conAhorro, densidad: d }));
});

test('«Ahorro de batería» se guarda en Ajustes y se aplica al volver a abrir', async ({ page }) => {
  await page.goto('./');
  await completarBienvenida(page, { reloj: false });
  await ui(page).tabAjustes.click();
  await page.locator('[data-seccion="apariencia"] > summary').click();
  await page.locator('#in-ahorro').check();
  expect(await page.evaluate(() => localStorage.getItem('ahorroBateria'))).toBe('1');
  await page.reload();
  expect(await page.evaluate(async () => (await import('./src/carrera.js')).fpsTope('2d'))).toBe(30);
});

test('la carrera no se pinta cuando queda fuera de la pantalla', async ({ page }) => {
  await contarPintadas(page);
  await page.goto('./');
  await completarBienvenida(page, { reloj: false });
  await ui(page).grabar.click();
  const carrera = ui(page).carrera;
  await expect(carrera).toBeVisible();
  await carrera.scrollIntoViewIfNeeded();
  expect(await pintadasPorSegundo(page, 'carrera', 1_500)).toBeGreaterThan(10);
  // Se baja hasta que el lienzo sale por arriba.
  await page.evaluate(() => {
    const c = document.querySelector('#carrera');
    window.scrollBy(0, c.getBoundingClientRect().bottom + 10);
    document.body.style.paddingBottom = `${window.innerHeight * 2}px`;
    window.scrollBy(0, c.getBoundingClientRect().bottom + 10);
  });
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => document.querySelector('#carrera').getBoundingClientRect().bottom)).toBeLessThan(0);
  expect(await pintadasPorSegundo(page, 'carrera', 1_500)).toBe(0);
  // Al volver a verse, sigue sola.
  await carrera.scrollIntoViewIfNeeded();
  await expect.poll(() => pintadasPorSegundo(page, 'carrera', 1_000)).toBeGreaterThan(10);
});

test('2 h simuladas remando: la gráfica en vivo sigue al día y no crecen la memoria, los nodos ni el costo por minuto', { tag: '@lento' }, async ({ page }) => {
  test.setTimeout(900_000);
  await contarPintadas(page);
  await page.clock.install();
  await page.goto('./');
  await completarBienvenida(page);
  await page.evaluate(() => localStorage.setItem('modoEnt', 'libre'));
  await ui(page).grabar.click();
  await avanzar(page, 5_000);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Performance.enable');
  const metricas = async () => {
    await cdp.send('HeapProfiler.collectGarbage');
    const m = Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((x) => [x.name, x.value]));
    return { heap: m.JSHeapUsedSize, nodos: m.Nodes, oyentes: m.JSEventListeners };
  };

  // Se mira la gráfica en vivo con la carrera fuera de la pantalla (si no, el reloj simulado pinta 432 000 cuadros de
  // carrera y la prueba tarda demasiado). Desde R3-3, en vertical la carrera va debajo de los números y de la barra
  // de acción: con la gráfica pegada al borde de abajo, la carrera queda justo debajo, fuera de la vista.
  await page.locator('#grafica-vivo').evaluate((e) => e.scrollIntoView({ block: 'end' }));
  await avanzar(page, 1_000);
  await page.evaluate(() => { window.__pintadas = {}; });
  await avanzar(page, 1_000);
  expect(await page.evaluate(() => window.__pintadas.carrera || 0)).toBe(0);

  const marcas = [];
  for (let min = 0; min < 120; min += 10) {
    await page.evaluate(() => { window.__trazos = {}; });
    const t0 = Date.now();
    await avanzar(page, 60_000);
    const msPorMinuto = Date.now() - t0;
    const vivo = await page.evaluate(() => window.__trazos['grafica-vivo'] || 0);
    await avanzar(page, 540_000);
    marcas.push({ min: min + 10, ...(await metricas()), msPorMinuto, vivo, t: (await enCurso(page))?.t });
  }
  console.log(marcas.map((m) => `${m.min} min: ${(m.heap / 1e6).toFixed(1)} MB, ${m.nodos} nodos, ${m.oyentes} oyentes, ${m.msPorMinuto} ms/min`).join('\n'));

  const [primera] = marcas;
  const ultima = marcas.at(-1);
  // La sesión sigue contando y la gráfica en vivo se pintó en cada minuto medido.
  expect(ultima.t).toBeGreaterThanOrEqual(7_200);
  for (const m of marcas) expect(m.vivo, `gráfica en vivo en el minuto ${m.min}`).toBeGreaterThan(0);
  // En local: +0,3 MB y los mismos nodos y oyentes de los 10 a los 120 min.
  expect(ultima.heap - primera.heap).toBeLessThan(3e6);
  expect(Math.abs(ultima.nodos - primera.nodos)).toBeLessThan(200);
  expect(ultima.oyentes - primera.oyentes).toBeLessThanOrEqual(10);
  // Lo que cuesta simular un minuto no se dispara al final (en local, ×1,3).
  const mediana = (l) => [...l].sort((a, b) => a - b)[Math.floor(l.length / 2)];
  const ritmo = mediana(marcas.slice(-3).map((m) => m.msPorMinuto)) / mediana(marcas.slice(0, 3).map((m) => m.msPorMinuto));
  expect(ritmo).toBeLessThan(2);
});
