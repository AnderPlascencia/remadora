// Ronda 3, R3-2: el estilo Saga va detrás de un interruptor en Ajustes › Apariencia, apagado por defecto. Encendido,
// la raíz lleva data-estilo="saga", la letra pasa a Source Sans 3 y los títulos a Cinzel, y las pantallas principales
// siguen pasando axe (WCAG 2.1 AA) en el tema oscuro y en el claro.
import AxeBuilder from '@axe-core/playwright';
import { test, expect, abrirApp, completarBienvenida, avanzar, ui } from './ayuda.mjs';

const encender = async (page) => {
  await ui(page).tabAjustes.click();
  await page.locator('details[data-seccion="apariencia"], details:has(#in-saga)').first().evaluate((d) => { d.open = true; });
  await page.locator('#in-saga').check();
};

test('apagado por defecto; encendido cambia la letra y se recuerda al volver a abrir', { tag: '@diseno' }, async ({ page }) => {
  await abrirApp(page);
  await completarBienvenida(page);
  expect(await page.evaluate(() => document.documentElement.dataset.estilo)).toBeUndefined();
  await encender(page);
  expect(await page.evaluate(() => document.documentElement.dataset.estilo)).toBe('saga');
  expect(await page.evaluate(() => getComputedStyle(document.body).fontFamily)).toMatch(/Source Sans 3/);
  await page.reload();
  await expect(page.locator('#in-saga')).toBeChecked();
  expect(await page.evaluate(() => document.documentElement.dataset.estilo)).toBe('saga');
  expect(await page.evaluate(() => localStorage.getItem('estiloSaga'))).toBe('1');
});

for (const tema of ['oscuro', 'claro']) {
  test(`Saga en tema ${tema}: las pantallas principales pasan axe`, { tag: '@diseno' }, async ({ page }) => {
    test.setTimeout(120_000);
    await abrirApp(page);
    await page.evaluate((t) => { localStorage.setItem('tema', t); localStorage.setItem('estiloSaga', '1'); }, tema);
    await page.reload();
    await completarBienvenida(page);
    await page.addStyleTag({ content: '*, *::before, *::after { animation: none !important; transition: none !important; }' });
    for (const tab of ['tabEntrenar', 'tabPlanes', 'tabHeroe', 'tabProgreso', 'tabAjustes']) {
      await ui(page)[tab].click();
      await avanzar(page, 600);
      const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`), `axe en ${tab}`).toEqual([]);
    }
  });
}
