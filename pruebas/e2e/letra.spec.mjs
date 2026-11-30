// Ronda 3, R3-1 (UX3-12): la letra sigue al tamaño que elige quien usa la app. Los tamaños van en rem: si la letra
// base del navegador sube al 200 %, los textos de la app suben al doble.
// Las cifras grandes del modo remo van aparte: se ajustan al alto de la pantalla, no a la letra.
import { test, expect, abrirApp, completarBienvenida, avanzar } from './ayuda.mjs';

// Tamaño de letra de algunos textos que se leen para decidir: un botón, un título de sección y la navegación.
const tamanos = (page) => page.evaluate(() => {
  const px = (s) => { const e = document.querySelector(s); return e ? parseFloat(getComputedStyle(e).fontSize) : null; };
  return { boton: px('#btn-grabar'), body: px('body'), nav: px('#tab-entrenar') };
});

test('con la letra al 200 %, los textos crecen al doble', { tag: '@diseno' }, async ({ page }) => {
  test.setTimeout(120_000);
  await abrirApp(page);
  await completarBienvenida(page);
  const normal = await tamanos(page);
  expect(normal.body).toBe(16);

  await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
  await avanzar(page, 300);
  const grande = await tamanos(page);
  for (const k of Object.keys(normal)) expect(grande[k], k).toBeCloseTo(normal[k] * 2, 0);
});

// Con la letra al 200 %, ninguna pantalla se sale a lo ancho y las cinco pestañas de abajo siguen dentro de la
// pantalla (R3-5c: si la palabra no cabe, queda el icono y la palabra pasa al lector de pantalla).
test('con la letra al 200 %, ninguna pestaña se desborda a lo ancho', { tag: '@diseno' }, async ({ page }) => {
  await abrirApp(page);
  await completarBienvenida(page);
  await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
  for (const tab of ['entrenar', 'entrenamientos', 'heroe', 'historial', 'ajustes']) {
    await page.locator(`#tab-${tab}`).dispatchEvent('click');
    await avanzar(page, 500);
    const desborde = await page.evaluate(() => document.scrollingElement.scrollWidth - innerWidth);
    expect(desborde, `${tab} se desborda ${desborde} px a lo ancho`).toBeLessThanOrEqual(1);
    const fuera = await page.evaluate(() => [...document.querySelectorAll('.nav-inferior [role=tab]')]
      .filter((b) => { const r = b.getBoundingClientRect(); return r.left < -1 || r.right > innerWidth + 1 || r.width < 44; }).map((b) => b.id));
    expect(fuera, `pestañas fuera de la pantalla o de menos de 44 px en ${tab}`).toEqual([]);
  }
  // Sin la palabra a la vista, cada pestaña conserva su nombre accesible.
  await expect(page.getByRole('tab', { name: 'Ajustes' })).toBeVisible();
});
