// Ronda 3, R3-4 (UX3-6): con el estilo Saga, Héroe se ordena en tres pilares (Tu leyenda, Tu bote, Tu mejora) con
// «Qué gano hoy» arriba. Las misiones de hoy van en la tira, la semana y los logros plegados, y el capítulo con su
// jefe en Tu leyenda. Saga viene encendido desde 0.156.0; apagado, Héroe vuelve a sus cuatro pestañas de antes.
import AxeBuilder from '@axe-core/playwright';
import { test, expect, abrirApp, completarBienvenida, avanzar, ui } from './ayuda.mjs';

// Héroe se pinta después del clic (lee el historial): se espera a que las pestañas digan lo que toca.
// Con la suite cargada, la bienvenida aún puede volver a Entrenar justo después del primer toque: se toca hasta que
// Héroe quede abierta.
const abrirHeroe = (page) => expect(async () => {
  await ui(page).tabHeroe.click();
  await expect(page.locator('#vista-heroe')).toHaveClass(/activa/, { timeout: 1_000 });
}).toPass();
const pestanasVisibles = (page) => page.locator('.heroe-tabs [role=tab]:visible');

test('con Saga (por defecto), Héroe tiene Qué gano hoy y tres pilares; al apagarlo vuelve a sus cuatro pestañas', { tag: '@diseno' }, async ({ page }) => {
  test.setTimeout(120_000);
  await abrirApp(page);
  await completarBienvenida(page);
  await abrirHeroe(page);
  await expect(pestanasVisibles(page)).toHaveText(['Tu leyenda', 'Tu bote', 'Tu mejora']);
  await expect(page.locator('#tab-hp-camino')).toHaveAttribute('aria-selected', 'true');
  const tira = page.locator('#que-gano');
  await expect(tira.getByRole('heading', { name: 'Qué gano hoy' })).toBeVisible();
  await expect(tira.locator('#mis-diarias li').first()).toBeVisible();
  await expect(tira.locator('#mis-semanales')).toBeHidden();
  await tira.locator('#que-gano-mas > summary').click();
  await expect(tira.locator('#mis-semanales li').first()).toBeVisible();
  await expect(page.locator('#hp-camino #mis-capitulo')).toContainText('Jefe');
  await page.locator('[data-hp="tienda"]').click();
  await expect(page.locator('[data-tienda="bote"]')).toHaveText('Piezas');
  // La tira sigue arriba en los tres pilares.
  await page.locator('[data-hp="ficha"]').click();
  await expect(tira).toBeVisible();

  // Apagado (Ajustes › Apariencia guarda «0»), las misiones y el capítulo vuelven a su pestaña.
  await page.evaluate(() => localStorage.setItem('estiloSaga', '0'));
  await page.reload();
  await abrirHeroe(page);
  await expect(pestanasVisibles(page)).toHaveText(['Camino', 'Misiones', 'Tienda', 'Ficha']);
  await expect(page.locator('#que-gano')).toBeHidden();
  await page.locator('[data-hp="misiones"]').click();
  await expect(page.locator('#hp-misiones #mis-capitulo')).toContainText('Jefe');
  await expect(page.locator('#hp-misiones #mis-semanales li').first()).toBeVisible();
  await expect(page.locator('#hp-misiones #mis-diarias li').first()).toBeVisible();

  // Encendido otra vez, aunque la última pestaña abierta fuera Misiones, se abre Tu leyenda.
  await page.evaluate(() => localStorage.setItem('estiloSaga', '1'));
  await page.reload();
  await abrirHeroe(page);
  await expect(pestanasVisibles(page)).toHaveText(['Tu leyenda', 'Tu bote', 'Tu mejora']);
});

for (const tema of ['oscuro', 'claro', 'contraste']) {
  test(`Saga en tema ${tema}: los tres pilares de Héroe pasan axe`, { tag: '@diseno' }, async ({ page }) => {
    test.setTimeout(120_000);
    await abrirApp(page);
    await page.evaluate((t) => { localStorage.setItem('tema', t); localStorage.setItem('estiloSaga', '1'); }, tema);
    await page.reload();
    await completarBienvenida(page);
    await page.addStyleTag({ content: '*, *::before, *::after { animation: none !important; transition: none !important; }' });
    await abrirHeroe(page);
    await page.locator('#que-gano-mas > summary').click();
    for (const hp of ['camino', 'tienda', 'ficha']) {
      await page.locator(`[data-hp="${hp}"]`).click();
      await avanzar(page, 500);
      const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`), `axe en Héroe (${hp})`).toEqual([]);
    }
  });
}
