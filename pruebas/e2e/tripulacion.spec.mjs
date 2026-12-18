// UX4-21 (0.177.0): la tripulación ya no se repite en Ajustes; vive en Héroe › Tu mejora y abre su escalera también sin FTP.
import { test, expect, abrirApp, completarBienvenida, avanzar, ui } from './ayuda.mjs';
test('la tripulación se ve en Héroe › Tu mejora y no en Ajustes', async ({ page }) => {
  await abrirApp(page); await completarBienvenida(page);
  await page.locator('#tab-ajustes').click(); await avanzar(page, 1000);
  await expect(page.locator('#clasificacion-ftp')).toHaveCount(0);
  await ui(page).tabHeroe.click(); await avanzar(page, 1500);
  await page.locator('#tab-hp-ficha').click(); await avanzar(page, 800);
  await expect(page.locator('#heroe-aguas')).toHaveText('Tripulación: los 5 puestos');
  await page.locator('#heroe-aguas').click(); await avanzar(page, 800);
  await expect(page.locator('#trip-titulo')).toBeVisible();
});
