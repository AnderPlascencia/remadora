// Ronda 3, R3-4 (UX3-6): con el estilo Saga, Héroe se ordena en tres pilares (Tu leyenda, Tu bote, Tu mejora) con
// «Qué gano hoy» arriba. Las misiones de hoy van en la tira, la semana y los logros plegados, y el capítulo con su
// jefe en Tu leyenda. Desde 0.170.0 es la única forma de Héroe. Desde 0.172.0 (UX4-13) la tira enseña una sola misión
// de hoy y el camino solo lo cercano, con «Ver todo el camino» para el resto.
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

test('Héroe tiene Qué gano hoy y tres pilares, también para quien había apagado Saga', { tag: '@diseno' }, async ({ page }) => {
  test.setTimeout(120_000);
  await abrirApp(page);
  await completarBienvenida(page);
  await abrirHeroe(page);
  await expect(pestanasVisibles(page)).toHaveText(['Tu leyenda', 'Tu bote', 'Tu mejora']);
  await expect(page.locator('#tab-hp-camino')).toHaveAttribute('aria-selected', 'true');
  const tira = page.locator('#que-gano');
  await expect(tira.getByRole('heading', { name: 'Qué gano hoy' })).toBeVisible();
  // UX4-13: a la vista, una sola misión de hoy; las otras de hoy y la semana, en el desplegable.
  await expect(tira.locator('#mis-diarias li')).toHaveCount(1);
  await expect(tira.locator('#mis-diarias li')).toBeVisible();
  await expect(tira.locator('#mis-semanales')).toBeHidden();
  await expect(tira.locator('#que-gano-mas > summary')).toHaveText(/^Más misiones /);
  await expect(tira.locator('#que-gano-resumen')).toContainText('de la semana');
  await tira.locator('#que-gano-mas > summary').click();
  await expect(tira.locator('#mis-diarias-mas li').first()).toBeVisible();
  await expect(tira.locator('#mis-semanales li').first()).toBeVisible();
  await expect(page.locator('#hp-camino #mis-capitulo')).toContainText('Jefe');
  // El camino enseña lo cercano y «Ver todo el camino» abre los hitos lejanos.
  const linea = page.locator('#camino-linea');
  const todo = page.locator('#camino-todo');
  await expect(linea.locator('.hito.lejano').first()).toBeHidden();
  await expect(linea.locator('[aria-current="step"]')).toBeVisible();
  await expect(todo).toHaveAttribute('aria-expanded', 'false');
  await todo.click();
  await expect(todo).toHaveAttribute('aria-expanded', 'true');
  await expect(linea.locator('.hito').last()).toBeVisible();
  await expect(linea.locator('.hito').last()).toContainText('Jefe final');
  await todo.click();
  await expect(linea.locator('.hito').last()).toBeHidden();
  await page.locator('[data-hp="tienda"]').click();
  await expect(page.locator('[data-tienda="bote"]')).toHaveText('Piezas');
  // UX4-16: cada pieza del bote se ve con su forma (vela, palas, mascarón o bandera), no con un rectángulo de color.
  await page.locator('[data-tienda="bote"]').click();
  await expect(page.locator('#tienda-velas svg.velas-muestra.forma').first()).toBeVisible();
  await expect(page.locator('#tienda-velas span.velas-muestra')).toHaveCount(0);
  // La tira sigue arriba en los tres pilares.
  await page.locator('[data-hp="ficha"]').click();
  await expect(tira).toBeVisible();

  // Con el «0» que guardaba el interruptor de antes de 0.170.0, Héroe sigue en tres pilares.
  await page.evaluate(() => localStorage.setItem('estiloSaga', '0'));
  await page.reload();
  await abrirHeroe(page);
  await expect(pestanasVisibles(page)).toHaveText(['Tu leyenda', 'Tu bote', 'Tu mejora']);
});

for (const tema of ['oscuro', 'claro', 'contraste']) {
  test(`Saga en tema ${tema}: los tres pilares de Héroe pasan axe`, { tag: '@diseno' }, async ({ page }) => {
    test.setTimeout(120_000);
    await abrirApp(page);
    await page.evaluate((t) => { localStorage.setItem('tema', t); }, tema);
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
