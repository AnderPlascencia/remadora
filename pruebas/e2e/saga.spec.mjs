// Ronda 3, R3-2: el estilo Saga va detrás de un interruptor en Ajustes › Apariencia, apagado por defecto. Encendido,
// la raíz lleva data-estilo="saga", la letra pasa a Source Sans 3 y los títulos a Cinzel, y las pantallas principales
// siguen pasando axe (WCAG 2.1 AA) en el tema oscuro y en el claro.
import AxeBuilder from '@axe-core/playwright';
import { test, expect, abrirApp, completarBienvenida, avanzar, ui } from './ayuda.mjs';

const encender = async (page) => {
  // Con la suite cargada, la bienvenida aún puede volver a Entrenar justo después del primer toque.
  await expect(async () => {
    await ui(page).tabAjustes.click();
    await expect(page.locator('#vista-ajustes')).toHaveClass(/activa/, { timeout: 1_000 });
  }).toPass();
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

// R3-5a (UX3-7, UX3-8, UX3-11): con Saga, Planes no corta los tipos de entrenamiento a la derecha, no baja de 14 px
// y pasa axe en las dos subpestañas con los tres temas.
for (const tema of ['oscuro', 'claro', 'contraste']) {
  test(`Saga en tema ${tema}: Planes envuelve los tipos, no baja de 14 px y pasa axe`, { tag: '@diseno' }, async ({ page }) => {
    test.setTimeout(120_000);
    await abrirApp(page);
    await page.evaluate((t) => { localStorage.setItem('tema', t); localStorage.setItem('estiloSaga', '1'); }, tema);
    await page.reload();
    await completarBienvenida(page);
    await page.addStyleTag({ content: '*, *::before, *::after { animation: none !important; transition: none !important; }' });
    await expect(async () => {
      await ui(page).tabPlanes.click();
      await expect(page.locator('#vista-entrenamientos')).toHaveClass(/activa/, { timeout: 1_000 });
    }).toPass();
    const tipos = page.locator('#secciones-ent');
    await expect(tipos.locator('.chip').first()).toBeVisible();
    expect(await tipos.evaluate((e) => e.scrollWidth - e.clientWidth), 'los tipos se cortan a la derecha').toBeLessThanOrEqual(1);
    for (const pt of ['entrenamientos', 'programa']) {
      await page.locator(`.planes-pestanas [data-pt="${pt}"]`).click();
      await avanzar(page, 500);
      const min = await page.evaluate(() => {
        let px = Infinity; let texto = '';
        const w = document.createTreeWalker(document.querySelector('#vista-entrenamientos'), NodeFilter.SHOW_TEXT);
        while (w.nextNode()) {
          const el = w.currentNode.parentElement;
          if (!w.currentNode.textContent.trim() || !el.checkVisibility({ visibilityProperty: true }) || el.closest('[aria-hidden="true"]')) continue;
          const t = parseFloat(getComputedStyle(el).fontSize);
          if (t < px) { px = t; texto = `${el.className}: ${w.currentNode.textContent.trim().slice(0, 30)}`; }
        }
        return { px, texto };
      });
      expect(min.px, `letra más chica de Planes (${pt}): ${min.texto}`).toBeGreaterThanOrEqual(14);
      const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`), `axe en Planes (${pt})`).toEqual([]);
    }
  });
}
