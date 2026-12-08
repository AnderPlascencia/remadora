// R3-7: niveles de celebración en el resumen. Subir de rango es un «momento» (tarjeta grande arriba de todo, sin
// confeti); lo épico (jefe, Legendario, nivel 90) abre una pantalla encima del resumen que se cierra con «Seguir».
// R3-8: el cofre de medio rango se ve cerrado arriba del resumen y se abre con un toque.
import { test, expect, completarBienvenida } from './ayuda.mjs';

test('subir de rango: tarjeta de momento con el retrato, sin confeti; lo épico, pantalla propia', async ({ page }) => {
  await page.goto('./');
  await completarBienvenida(page, { reloj: false });
  // Sesiones largas hasta pasar el nivel 10 (rango 2), y el resumen de la que lo cruza.
  const nivel = await page.evaluate(async () => {
    const db = await import('./src/db.js');
    const H = await import('./src/historial.js');
    const per = JSON.parse(localStorage.getItem('personaje') || '{}');
    localStorage.setItem('personaje', JSON.stringify({ ...per, clase: 'vikingo', nombre: 'Prueba' }));
    const muestras = Array.from({ length: 361 }, (_, k) => ({ t: k * 10, dist: k * 28, watts: 180, spm: 24 }));
    const lista = [];
    for (let i = 0; i < 18; i++) lista.push({ fecha: Date.now() - (18 - i) * 1.1e8, duracion: 3600, distancia: 10000, distFuente: 'watts', muestras });
    for (const s of lista) await db.guardar('sesiones', s);
    const guardadas = (await db.listar('sesiones')).sort((a, b) => a.fecha - b.fecha);
    const h = H.estadoJuegoDe(guardadas, { per: JSON.parse(localStorage.getItem('personaje')) });
    const i = guardadas.findIndex((s) => { const p = h.porSesion.get(s.fecha); return p && p.nivelAntes < 10 && p.nivelDespues >= 10; });
    window.__cruce = { s: guardadas[i], previas: guardadas.slice(0, i) };
    return h.porSesion.get(guardadas[i].fecha).nivelDespues;
  });
  expect(nivel).toBeGreaterThanOrEqual(10);
  // La animación de arranque tapa la pantalla unos segundos: se espera a que se vaya para ver el resumen.
  await page.waitForFunction(() => { const b = document.getElementById('bienvenida'); return !b || getComputedStyle(b).visibility === 'hidden' || b.hidden; }, null, { timeout: 8000 });
  await page.evaluate(async () => {
    const D = await import('./src/pantallas/detalle.js');
    D.abrirSesion(window.__cruce.s, { resumen: true, previas: window.__cruce.previas });
  });
  const momento = page.locator('#hoja-celebra .celebra-momento');
  await expect(momento).toBeVisible();
  // Arriba de todo: antes de «¿Qué tan duro se sintió?».
  expect(await page.evaluate(() => !!(document.querySelector('#hoja-celebra').compareDocumentPosition(document.querySelector('#hoja-esfuerzo')) & Node.DOCUMENT_POSITION_FOLLOWING))).toBe(true);
  await expect(momento).toContainText('Momento');
  await expect(momento).toContainText('subes de rango');
  await expect(momento.locator('img')).toHaveAttribute('src', /vikingo_aprendiz_retrato/);
  // D-5: sobre el pliegue, lo hecho, el esfuerzo, la XP en una línea y «Para la próxima»; la carrera y los retos, plegados.
  const orden = await page.evaluate(() => ['#hoja-celebra', '#hoja-esfuerzo', '#hoja-xp', '#hoja-proxima'].map((q) => document.querySelector(q))
    .every((e, i, l) => !i || !!(l[i - 1].compareDocumentPosition(e) & Node.DOCUMENT_POSITION_FOLLOWING)));
  expect(orden).toBe(true);
  await expect(page.locator('#hoja-detalle #hoja-podio')).toHaveCount(1);
  await expect(page.locator('#hoja-detalle #hoja-atr')).toHaveCount(1);
  await expect(page.locator('#hoja-xp .xp-linea .xp-total')).toBeVisible();
  await expect(page.locator('#hoja-xp .xp-desglose')).not.toHaveAttribute('open', '');
  await page.waitForTimeout(1200);
  await expect(page.locator('canvas.confeti')).toHaveCount(0);
  await expect(page.locator('.celebra-epica')).toHaveCount(0);
  await page.locator('#hoja').screenshot({ path: test.info().outputPath('momento.png') });

  // La pantalla épica: se abre encima, enfoca «Seguir» y se cierra con él.
  await page.evaluate(async () => {
    const R = await import('./src/pantallas/resumen-xp.js');
    const J = await import('./src/juego.js');
    R.mostrarEpica({ nivel: 4, clave: 'jefe', titulo: '¡Jefe vencido!', texto: 'El draugr del muelle cae y terminas el capítulo 1 de 9.', pieza: 'vikingo-jefe1' }, J.claseDe('vikingo'), 12);
  });
  const epica = page.locator('.celebra-epica');
  await expect(epica).toBeVisible();
  await expect(epica.locator('h2')).toHaveText('¡Jefe vencido!');
  await expect(epica).toContainText('Runa contra el draugr para tu bote');
  await expect(epica.locator('[data-celebra-seguir]')).toBeFocused();
  // D-13: Compartir va dentro de la pantalla épica.
  await expect(epica.locator('[data-celebra-compartir]')).toBeVisible();
  await page.waitForTimeout(900);
  await page.screenshot({ path: test.info().outputPath('epica.png') });
  await epica.locator('[data-celebra-seguir]').click();
  await expect(epica).toHaveCount(0);
});

test('el cofre de medio rango se ve cerrado y se abre con un toque', async ({ page }) => {
  await page.goto('./');
  await completarBienvenida(page, { reloj: false });
  // Sesiones largas: las viejas antes de HITOS_DESDE dejan el nivel cerca del 15; las de estos días lo cruzan.
  const hay = await page.evaluate(async () => {
    const db = await import('./src/db.js');
    const H = await import('./src/historial.js');
    const J = await import('./src/juego.js');
    const per = JSON.parse(localStorage.getItem('personaje') || '{}');
    localStorage.setItem('personaje', JSON.stringify({ ...per, clase: 'vikingo', nombre: 'Prueba' }));
    const muestras = Array.from({ length: 361 }, (_, k) => ({ t: k * 10, dist: k * 28, watts: 180, spm: 24 }));
    const desde = new Date(`${J.HITOS_DESDE}T12:00`).getTime();
    const fechas = [new Date('2026-10-01T19:00').getTime(), new Date('2026-10-03T19:00').getTime()];
    for (let f = desde; f < Date.now() - 36e5; f += 0.45e8) fechas.push(f);
    for (const fecha of fechas) await db.guardar('sesiones', { fecha, duracion: 3600, distancia: 10000, distFuente: 'watts', muestras });
    const guardadas = (await db.listar('sesiones')).sort((a, b) => a.fecha - b.fecha);
    const h = H.estadoJuegoDe(guardadas, { per: JSON.parse(localStorage.getItem('personaje')) });
    const cofre = h.logros.find((l) => l.tipo === 'hito');
    if (!cofre) return { niveles: guardadas.map((s) => h.porSesion.get(s.fecha)?.nivelDespues) };
    const i = guardadas.findIndex((s) => s.fecha === cofre.fecha);
    window.__cofre = { s: guardadas[i], previas: guardadas.slice(0, i) };
    return { ok: true };
  });
  expect(hay.ok, JSON.stringify(hay)).toBe(true);
  await page.waitForFunction(() => { const b = document.getElementById('bienvenida'); return !b || getComputedStyle(b).visibility === 'hidden' || b.hidden; }, null, { timeout: 8000 });
  await page.evaluate(async () => {
    const D = await import('./src/pantallas/detalle.js');
    D.abrirSesion(window.__cofre.s, { resumen: true, previas: window.__cofre.previas });
  });
  const cofre = page.locator('#hoja-celebra .celebra-cofre');
  await expect(cofre).toBeVisible();
  await expect(cofre).toContainText('Cofre de medio rango');
  await expect(cofre).toContainText('Tócalo para abrirlo');
  await expect(cofre.locator('.cofre-premio')).toBeHidden();
  // Ya no es una fila más debajo de la XP.
  await expect(page.locator('#hoja-xp .celebra-hitos')).not.toContainText('Cofre');
  const boton = cofre.locator('.cofre-boton');
  expect((await boton.boundingBox()).height).toBeGreaterThanOrEqual(44);
  await expect(boton).toHaveAttribute('aria-expanded', 'false');
  await page.locator('#hoja').screenshot({ path: test.info().outputPath('cofre-cerrado.png') });
  await boton.click();
  await expect(cofre).toHaveClass(/abierto/);
  await expect(boton).toHaveAttribute('aria-expanded', 'true');
  await expect(cofre.locator('.cofre-premio')).toBeVisible();
  await expect(cofre.locator('.cofre-cifra')).toHaveText('+100');
  await page.waitForTimeout(600);
  await page.locator('#hoja').screenshot({ path: test.info().outputPath('cofre-abierto.png') });
});
