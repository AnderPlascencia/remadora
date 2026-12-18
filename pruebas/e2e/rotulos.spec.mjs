// UX4-9 (0.175.0): las gráficas del entrenamiento rotulan sus líneas y rangos dentro del lienzo; sin leyendas aparte.
import { test, expect, abrirApp, completarBienvenida, remar, avanzar } from './ayuda.mjs';

test('las gráficas de Entrenar y del modo remo no llevan leyenda aparte', async ({ page }) => {
  await abrirApp(page);
  await completarBienvenida(page);
  await expect(page.locator('#sel-entrenamiento')).not.toHaveValue('');
  await remar(page, 30_000);
  await expect(page.locator('#grafica-vivo')).toBeVisible();
  await expect(page.locator('#grafica-vivo').locator('xpath=preceding-sibling::div[contains(@class,"leyenda")]')).toHaveCount(0);
  await expect(page.locator('#vivo-leyenda')).toHaveCount(0);
  await page.evaluate(() => localStorage.setItem('vistaRemo', 'grafica'));
  await page.locator('#btn-modo-remo').click();
  await avanzar(page, 2_000);
  await expect(page.locator('#mr-grafica')).toBeVisible();
  await expect(page.locator('#mr-leyenda')).toBeHidden();
});
