// UX4-23 (0.174.0): con menos de dos semanas con metros, Progreso no enseña una gráfica casi vacía sino una línea de
// texto; con dos o más, vuelve la gráfica de kilómetros por semana.
import { test, expect, abrirApp, completarBienvenida, ui } from './ayuda.mjs';

const guardar = (page, hace) => page.evaluate(async (dias) => {
  const db = await import('./src/db.js');
  const muestras = Array.from({ length: 61 }, (_, k) => ({ t: k * 10, dist: k * 30, watts: 150, spm: 22 }));
  for (const d of dias) await db.guardar('sesiones', { fecha: Date.now() - d * 864e5, duracion: 600, distancia: 1800, distFuente: 'watts', muestras });
}, hace);

test('Progreso: una sola semana con metros es una línea de texto; dos, la gráfica', async ({ page }) => {
  await abrirApp(page);
  await completarBienvenida(page);
  await guardar(page, [0]);
  await page.reload();
  await ui(page).tabProgreso.click();
  const vacio = page.locator('#periodos-vacio');
  await expect(vacio).toBeVisible();
  await expect(vacio).toHaveText(/^1\.8 km esta semana\. Con dos semanas remando/);
  await expect(page.locator('#grafica-periodos')).toBeHidden();

  await guardar(page, [14]);
  await page.reload();
  await ui(page).tabProgreso.click();
  await expect(page.locator('#grafica-periodos')).toBeVisible();
  await expect(vacio).toBeHidden();
});
