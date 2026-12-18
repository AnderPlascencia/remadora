// Ronda 2, etapa 8: Héroe más corto. Cabecera pegajosa al bajar, nombre por clase, «?» en la barra (antes, consejo que se iba solo),
// Tu mejora (la Ficha) en dos pantallas o menos del Pixel 7.
import { test, expect, abrirApp, completarBienvenida, avanzar, ui } from './ayuda.mjs';

test('sin nombre, el título es la clase y abajo solo el rango; el ejemplo de nombre es de la clase', async ({ page }) => {
  await abrirApp(page);
  await ui(page).inicioSaltar.click();
  await ui(page).tabHeroe.click();
  await expect(page.locator('#heroe-nombre')).toHaveAttribute('placeholder', 'Ej.: un apodo que te guste');
  await page.locator('#clases [data-clase="pirata"]').click();
  await expect(page.locator('#heroe-nombre')).toHaveAttribute('placeholder', 'Ej.: Tess la Bucanera');
  await ui(page).crearHeroe.click();
  await expect(page.locator('#heroe-titulo')).toHaveText('Pirata');
  await expect(page.locator('#heroe-clase')).not.toContainText('Pirata');
  await expect(page.locator('#heroe-clase')).toContainText('Polizón');
});

test('Tu mejora cabe en dos pantallas; al bajar queda la línea del héroe sobre las pestañas', async ({ page }) => {
  // Con las reglas de ahora (el capítulo se abre solo por nivel, desde el 26 de noviembre).
  // Desde 0.156.0 (estilo Saga por defecto) Héroe va en tres pilares: las misiones de hoy están en «Qué gano hoy», arriba
  // de los tres, y la semana y los logros plegados debajo.
  await page.clock.install({ time: new Date('2026-11-27T12:00:00') });
  await page.goto('./');
  await completarBienvenida(page);
  await ui(page).tabHeroe.click();
  await avanzar(page, 800);
  const alto = page.viewportSize().height;
  await page.locator('#tab-hp-ficha').click();
  await avanzar(page, 500);
  const h = await page.evaluate(() => document.scrollingElement.scrollHeight);
  console.log('Tu mejora mide', (h / alto).toFixed(2), 'pantallas');
  expect(h, 'Tu mejora').toBeLessThanOrEqual(alto * 2);
  await page.locator('#tab-hp-camino').click();
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(ui(page).heroeMini).toBeHidden();
  await page.evaluate(() => window.scrollTo(0, document.scrollingElement.scrollHeight));
  await expect(page.locator('.heroe-pegajosa')).toHaveClass(/compacta/);
  await expect(ui(page).heroeMini).toBeVisible();
  await expect(ui(page).heroeMini).toContainText('Nivel');
  // Un solo «Hacer ahora» entre las misiones de hoy y las de la semana.
  await expect(page.locator('#mis-diarias .enlace-boton, #mis-diarias-mas .enlace-boton, #mis-semanales .enlace-boton')).toHaveCount(1);
});

// Desde 0.179.0 (UX4-18) no hay tarjeta «qué es esto» arriba de cada pestaña: el «?» de la barra abre la guía de la
// pestaña abierta.
test('el «?» de la barra abre la guía de la pestaña abierta, sin tarjeta arriba', async ({ page }) => {
  await abrirApp(page);
  await completarBienvenida(page);
  for (const [tab, nombre, tema] of [['tabProgreso', 'Progreso', 'progreso'], ['tabHeroe', 'Héroe', 'heroe'], ['tabPlanes', 'Planes', 'planes'], ['tabAjustes', 'Ajustes', 'ajustes']]) {
    await ui(page)[tab].click();
    await expect(page.locator('.consejo')).toHaveCount(0);
    const ayuda = page.locator('#btn-ayuda');
    await expect(ayuda).toHaveAccessibleName(`Cómo funciona ${nombre}`);
    await ayuda.click();
    await expect(page.locator('#guia')).toBeVisible();
    await expect(page.locator('#guia-chips [aria-pressed="true"]')).toHaveAttribute('data-tema', tema);
    await page.locator('#guia-cerrar').click();
    await expect(page.locator('#guia')).toBeHidden();
  }
});

// Con el «?» en la barra, a 360 px el estado de la remadora sigue cabiendo entero.
test('a 360 px la barra con «?» deja entero el estado «Desconectada»', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 792 });
  await abrirApp(page);
  await completarBienvenida(page);
  const estado = page.locator('#estado');
  await estado.evaluate((e) => { e.textContent = 'Desconectada'; });
  expect(await estado.evaluate((e) => e.scrollWidth <= e.clientWidth)).toBe(true);
  const [ayuda, barra] = await Promise.all([page.locator('#btn-ayuda').boundingBox(), page.locator('.barra').boundingBox()]);
  expect(ayuda.width).toBeGreaterThanOrEqual(44);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(barra.width);
});
