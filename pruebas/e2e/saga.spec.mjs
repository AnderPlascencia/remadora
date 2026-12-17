// Ronda 3, R3-2: el estilo Saga va detrás de un interruptor en Ajustes › Apariencia, encendido por defecto desde 0.156.0.
// Encendido, la raíz lleva data-estilo="saga", la letra es Source Sans 3 y los títulos Cinzel, y las pantallas principales
// siguen pasando axe (WCAG 2.1 AA) en los temas oscuro, claro y alto contraste.
import AxeBuilder from '@axe-core/playwright';
import { test, expect, abrirApp, completarBienvenida, avanzar, remar, terminar, ui } from './ayuda.mjs';

const interruptorSaga = async (page) => {
  // Con la suite cargada, la bienvenida aún puede volver a Entrenar justo después del primer toque.
  await expect(async () => {
    await ui(page).tabAjustes.click();
    await expect(page.locator('#vista-ajustes')).toHaveClass(/activa/, { timeout: 1_000 });
  }).toPass();
  await page.locator('details[data-seccion="apariencia"], details:has(#in-saga)').first().evaluate((d) => { d.open = true; });
  return page.locator('#in-saga');
};

test('encendido por defecto; al apagarlo vuelve la letra de antes y se recuerda al volver a abrir', { tag: '@diseno' }, async ({ page }) => {
  await abrirApp(page);
  await completarBienvenida(page);
  expect(await page.evaluate(() => document.documentElement.dataset.estilo)).toBe('saga');
  expect(await page.evaluate(() => getComputedStyle(document.body).fontFamily)).toMatch(/Source Sans 3/);
  const saga = await interruptorSaga(page);
  await expect(saga).toBeChecked();
  await saga.uncheck();
  expect(await page.evaluate(() => document.documentElement.dataset.estilo)).toBeUndefined();
  expect(await page.evaluate(() => getComputedStyle(document.body).fontFamily)).not.toMatch(/Source Sans 3/);
  await page.reload();
  await expect(page.locator('#in-saga')).not.toBeChecked();
  expect(await page.evaluate(() => document.documentElement.dataset.estilo)).toBeUndefined();
  expect(await page.evaluate(() => localStorage.getItem('estiloSaga'))).toBe('0');
});

for (const tema of ['oscuro', 'claro', 'contraste']) {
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

// R3-5b: con Saga, Progreso pasa axe en los tres temas con todas sus secciones abiertas, no baja de 14 px, y el
// enlace de las insignias dice «Tu mejora».
for (const tema of ['oscuro', 'claro', 'contraste']) {
  test(`Saga en tema ${tema}: Progreso no baja de 14 px y pasa axe`, { tag: '@diseno' }, async ({ page }) => {
    test.setTimeout(120_000);
    await abrirApp(page);
    await page.evaluate((t) => { localStorage.setItem('tema', t); localStorage.setItem('estiloSaga', '1'); }, tema);
    await page.reload();
    await completarBienvenida(page);
    await remar(page, 30_000);
    await terminar(page);
    await expect(ui(page).hojaTitulo).toHaveText('¡Sesión terminada!');
    await avanzar(page, 1_000);
    await page.keyboard.press('Escape');
    // Con Datos avanzados se ven todas las secciones de Progreso.
    await page.evaluate(() => localStorage.setItem('avanzado', '1'));
    await page.reload();
    await page.addStyleTag({ content: '*, *::before, *::after { animation: none !important; transition: none !important; }' });
    await ui(page).tabProgreso.click();
    for (const d of await page.locator('#vista-historial details.seccion:not([open])').all()) if (await d.isVisible()) await d.locator('summary').first().click();
    await avanzar(page, 500);
    expect(await page.locator('#ir-insignias').innerText()).toMatch(/Héroe › Tu mejora$/);
    const min = await page.evaluate(() => {
      let px = Infinity; let texto = '';
      const w = document.createTreeWalker(document.querySelector('#vista-historial'), NodeFilter.SHOW_TEXT);
      while (w.nextNode()) {
        const el = w.currentNode.parentElement;
        if (!w.currentNode.textContent.trim() || !el.checkVisibility({ visibilityProperty: true }) || el.closest('[aria-hidden="true"]')) continue;
        const t = parseFloat(getComputedStyle(el).fontSize);
        if (t < px) { px = t; texto = `${el.className}: ${w.currentNode.textContent.trim().slice(0, 30)}`; }
      }
      return { px, texto };
    });
    expect(min.px, `letra más chica de Progreso: ${min.texto}`).toBeGreaterThanOrEqual(14);
    const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`), 'axe en Progreso').toEqual([]);
  });
}

// UX3-3: mientras remas, Entrenar no enseña premios («Lo que llevas hoy» y sus puntos van al resumen); el reto de
// atributo sigue, sin el borde dorado.
test('con Saga, mientras remas Entrenar enseña el reto pero no los puntos que llevas', { tag: '@diseno' }, async ({ page }) => {
  await abrirApp(page);
  await completarBienvenida(page);
  await ui(page).grabar.click();
  await avanzar(page, 60_000);
  await expect(page.locator('#atr-vivo')).not.toHaveAttribute('hidden', '');
  await expect(page.locator('#atr-reto')).toBeVisible();
  await expect(page.locator('#atr-vivo-chips')).toBeHidden();
  await expect(page.locator('#atr-vivo > .etq')).toBeHidden();
  expect(await page.locator('#atr-reto').evaluate((e) => getComputedStyle(e).borderTopStyle)).not.toBe('dashed');
});

// Ronda 4, etapa 1 (unslop-ui U1 y U21): ningún texto visible va en mayúsculas espaciadas y ningún botón de texto
// termina en «›». Se quedan los separadores de ruta («Héroe › Tu mejora») y la flecha de las filas que se tocan
// enteras, que va en su propio elemento con aria-hidden.
test('sin rótulos en mayúsculas ni flechas al final de los botones de texto en las cinco pestañas', { tag: '@diseno' }, async ({ page }) => {
  await abrirApp(page);
  await completarBienvenida(page);
  for (const tab of ['tabEntrenar', 'tabPlanes', 'tabHeroe', 'tabProgreso', 'tabAjustes']) {
    await ui(page)[tab].click();
    await avanzar(page, 800);
    const malos = await page.evaluate(() => [...document.querySelectorAll('main *')]
      .filter((e) => e.checkVisibility({ visibilityProperty: true }) && !e.closest('[aria-hidden="true"]'))
      .flatMap((e) => {
        const t = e.textContent.trim();
        if (!t) return [];
        if (getComputedStyle(e).textTransform === 'uppercase') return [`mayúsculas: ${t.slice(0, 30)}`];
        if (e.matches('button, a, summary')) {
          const c = e.cloneNode(true);
          c.querySelectorAll('[aria-hidden="true"]').forEach((x) => x.remove());
          if (/›$/.test(c.textContent.trim())) return [`flecha: ${t.slice(0, 30)}`];
        }
        return [];
      }));
    expect(malos, tab).toEqual([]);
  }
});
