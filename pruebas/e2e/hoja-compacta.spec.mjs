// D-5b: la hoja de resumen de una sesión normal cabe en 1,5 pantallas sin desplegar nada, también a 360 px (el
// teléfono de Ander) y con la sugerencia del pulso. El esfuerzo: la sugerencia del pulso en una línea con su botón
// marcado, «Afinar de 1 a 10» en la fila del título, y la cita en una fila.
import { test, expect, completarBienvenida } from './ayuda.mjs';

for (const [ancho, alto] of [[412, 839], [360, 792]]) {
  test(`la hoja de resumen cabe en 1,5 pantallas a ${ancho} px`, async ({ page }) => {
    await page.setViewportSize({ width: ancho, height: alto });
    await page.goto('./');
    await completarBienvenida(page, { reloj: false });
    await page.evaluate(async () => {
      const db = await import('./src/db.js');
      const muestras = Array.from({ length: 361 }, (_, k) => ({ t: k * 10, dist: k * 28, w: 180, spm: 24, split: 120, fc: 150 }));
      for (let i = 0; i < 4; i++) {
        await db.guardar('sesiones', { fecha: Date.now() - (4 - i) * 1.1e8, duracion: 3600, distancia: 10000, distFuente: 'watts', paladas: 1400, entrenamiento: 'Fondo 60 min', splitProm: 120, wattsProm: 180, fcProm: 150, muestras });
      }
      const g = (await db.listar('sesiones')).sort((a, b) => a.fecha - b.fecha);
      window.__s = { s: { ...g.at(-1), rpePulso: 7, rpePct: 82 }, previas: g.slice(0, -1) };
    });
    await page.waitForFunction(() => { const b = document.getElementById('bienvenida'); return !b || getComputedStyle(b).visibility === 'hidden' || b.hidden; }, null, { timeout: 8000 });
    await page.evaluate(async () => { const D = await import('./src/pantallas/detalle.js'); D.abrirSesion(window.__s.s, { resumen: true, previas: window.__s.previas }); });
    await expect(page.locator('#hoja-proxima')).toBeVisible();
    // La sugerencia del pulso: una línea y su botón («Duro», 6) con borde punteado.
    await expect(page.locator('#rpe-auto')).toHaveText(/^Según tu pulso: 7 · Duro/);
    expect((await page.locator('#rpe-auto').boundingBox()).height).toBeLessThan(30);
    await expect(page.locator('#rpe .sugerido')).toHaveAttribute('data-rpe', '6');
    // «Afinar» abre la escala fina debajo de los botones.
    await expect(page.locator('#rpe-fino')).toBeHidden();
    await page.locator('#rpe-afinar').click();
    await expect(page.locator('#rpe-fino')).toBeVisible();
    await page.locator('#rpe-afinar').click();
    await expect(page.locator('#rpe-fino')).toBeHidden();
    await page.waitForTimeout(300);
    const { total, vista } = await page.evaluate(() => { const h = document.querySelector('#hoja .hoja'); return { total: h.scrollHeight, vista: h.clientHeight }; });
    expect(total / vista, `${total} px en ${vista} px de pantalla`).toBeLessThanOrEqual(1.5);
  });
}
