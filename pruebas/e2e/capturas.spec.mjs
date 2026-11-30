// I-5 (QA-C4 y QA-C2 de la ronda 2): capturas de referencia. Un cambio visual sin querer (una orilla, un nombre que
// se corta, un botón que se va de su sitio) hace fallar la prueba; uno queriendo se revisa mirando la diferencia y se
// acepta con `npx playwright test capturas --update-snapshots`.
//
// Para que salgan iguales en cualquier máquina:
// - el reloj fijo (miércoles 4 de nov. a mediodía) y Math.random con semilla;
// - la letra del sistema (system-ui) es Roboto, la de Android, servida desde node_modules (@fontsource/roboto), en la
//   página y en los lienzos;
// - una sesión fija en el historial (la de demostración cambia con la carga de la máquina), sin remadora conectada;
// - los lienzos animados (la carrera, la gráfica en vivo) tapados, y los avisos (toast, el +1 de un atributo) y el
//   confeti escondidos.
import { readFileSync } from 'node:fs';
import { test, expect, abrirApp, avanzar, completarBienvenida, esperarAviso, ui } from './ayuda.mjs';

const FUENTES = { 400: 'roboto-latin-400-normal', 500: 'roboto-latin-500-normal', 600: 'roboto-latin-600-normal', 700: 'roboto-latin-700-normal' };

async function prepararCapturas(page) {
  await page.route('**/__fuente/*.woff2', (r) => r.fulfill({
    contentType: 'font/woff2',
    body: readFileSync(`node_modules/@fontsource/roboto/files/${r.request().url().split('/').pop()}`),
  }));
  await page.addInitScript((fuentes) => {
    // Math.random con semilla (mulberry32): las frases y consejos al azar salen siempre iguales.
    let a = 20261104;
    Math.random = () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    // En los lienzos, system-ui también es Roboto.
    const d = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'font');
    Object.defineProperty(CanvasRenderingContext2D.prototype, 'font', {
      ...d, set(v) { d.set.call(this, String(v).replace(/system-ui/g, 'RobotoPrueba')); },
    });
    const css = `${Object.entries(fuentes).map(([w, f]) => `@font-face { font-family: RobotoPrueba; font-weight: ${w}; src: url(/__fuente/${f}.woff2) format('woff2'); }`).join('\n')}
      body, button, input, select, textarea { font-family: RobotoPrueba, sans-serif; }
      #toast, #atr-pop, .confeti { visibility: hidden !important; }`;
    document.addEventListener('DOMContentLoaded', () => {
      const s = document.createElement('style');
      s.textContent = css;
      document.head.append(s);
    });
  }, FUENTES);
}

// Una captura de la pantalla tal como se ve, con los lienzos animados tapados (las gráficas quietas sí cuentan). Si no
// coincide, la prueba sigue: así se ven todas las que cambiaron de una vez.
async function captura(page, nombre, opciones = {}) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    for (const w of [400, 500, 600, 700]) await document.fonts.load(`${w} 16px RobotoPrueba`);
  });
  await expect.soft(page).toHaveScreenshot(`${nombre}.png`, { mask: [page.locator('#carrera, #grafica-vivo, #mr-grafica')], maxDiffPixelRatio: 0.01, ...opciones });
}

// Una sesión fija de 30 min de ayer (la de demostración cambia con la carga de la máquina).
async function sesionFija(page) {
  await page.evaluate(() => new Promise((ok, mal) => {
    const muestras = Array.from({ length: 1800 }, (_, k) => {
      const w = 150 + Math.round(25 * Math.sin(k / 40));
      return { t: k + 1, w, spm: 22 + (k % 4), split: Math.round(500 / Math.cbrt(w / 2.8)), dist: Math.round((k + 1) * 4.1), nivel: 8, fc: 118 + Math.round(k / 40) };
    });
    const req = indexedDB.open('remadora');
    req.onerror = () => mal(req.error);
    req.onsuccess = () => {
      const t = req.result.transaction(['sesiones', 'muestras'], 'readwrite');
      const r = t.objectStore('sesiones').put({
        fecha: Date.parse('2026-11-03T19:30'), uid: '00000000-0000-4000-8000-000000000001', duracion: 1800, distancia: 7380, distFuente: 'watts',
        kcal: 310, paladas: 692, horaFin: Date.parse('2026-11-03T20:00'), pausas: [], version: '0.0.0', wattsProm: 150, wattsMax: 175, spmProm: 23,
        splitProm: 128, fcProm: 140, fcMax: 162, entrenamiento: 'Fondo 30 min', enfoque: 'base', tipoPlan: null, tiempoMeta: 1800, delPrograma: false,
        pctEnRango: null, pctBajo: null, pctAlto: null, bloques: null, ftp: null, rpe: 4, notas: '',
      });
      r.onsuccess = () => t.objectStore('muestras').put(muestras, r.result);
      t.oncomplete = () => { req.result.close(); ok(); };
    };
  }));
}

test.describe('capturas de referencia', { tag: '@diseno' }, () => {

  test('las pantallas principales y la imagen compartida en sus tres formatos', async ({ page }) => {
    test.setTimeout(180_000);
    await prepararCapturas(page);
    await abrirApp(page);
    await completarBienvenida(page);
    await esperarAviso(page, /^Tu plan está listo/);

    await sesionFija(page);
    await page.reload();
    await expect(ui(page).grabar).toBeVisible();

    // Hoy (Entrenar), antes de remar.
    await ui(page).tabEntrenar.click();
    await page.evaluate(() => window.scrollTo(0, 0));
    await captura(page, 'hoy');

    // El detalle de la sesión, desde Progreso.
    await ui(page).tabProgreso.click();
    // Con el reloj simulado la lista sigue «moviéndose» (su animación no avanza): se le manda el toque directo.
    await page.locator('#lista-sesiones li button').first().dispatchEvent('click');
    await expect(ui(page).hoja).toBeVisible();
    await page.waitForTimeout(500);
    await captura(page, 'sesion');

    // La imagen compartida (QA-C2): 4:5, 9:16 y 1:1.
    await ui(page).compartirImagen.click();
    const dlg = ui(page).compartirDialogo;
    await expect(dlg).toBeVisible();
    const img = ui(page).compartirImg;
    const medida = () => img.evaluate((el) => (el.complete && el.naturalWidth ? `${el.naturalWidth}x${el.naturalHeight}` : ''));
    // La hoja con su vista previa y sus botones (Compartir primero y a todo el ancho).
    await expect.poll(medida).toBe('1080x1350');
    await captura(page, 'compartir-hoja');
    // Y al bajar, sus botones.
    await dlg.evaluate((d) => {
      for (const el of [d, ...d.querySelectorAll('*')]) if (el.scrollHeight > el.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(el).overflowY)) el.scrollTop = el.scrollHeight;
    });
    await captura(page, 'compartir-hoja-botones');
    await dlg.evaluate((d) => { for (const el of [d, ...d.querySelectorAll('*')]) el.scrollTop = 0; });
    for (const [formato, tam] of [['4:5', '1080x1350'], ['9:16', '1080x1920'], ['1:1', '1080x1080']]) {
      await dlg.locator(`button[data-formato="${formato}"]`).click();
      await expect.poll(medida).toBe(tam);
      // La imagen misma, a su tamaño real (no la miniatura de la vista previa).
      const png = await img.evaluate((el) => {
        const c = document.createElement('canvas');
        c.width = el.naturalWidth;
        c.height = el.naturalHeight;
        c.getContext('2d').drawImage(el, 0, 0);
        return c.toDataURL('image/png');
      });
      const pagImg = await page.context().newPage();
      await pagImg.setViewportSize({ width: 1080, height: Number(tam.split('x')[1]) });
      await pagImg.setContent(`<style>body{margin:0}</style><img src="${png}">`);
      await pagImg.locator('img').evaluate((el) => el.decode());
      await expect.soft(pagImg).toHaveScreenshot(`compartir-${formato.replace(':', 'x')}.png`, { maxDiffPixelRatio: 0.01 });
      await pagImg.close();
    }
    await page.keyboard.press('Escape');
    await expect(dlg).toBeHidden();
    await page.keyboard.press('Escape');
    await expect(ui(page).hoja).toBeHidden();

    // Planes, Héroe, Progreso y Ajustes, cada una desde arriba.
    for (const [tab, nombre] of [['entrenamientos', 'planes'], ['heroe', 'heroe'], ['historial', 'progreso'], ['ajustes', 'ajustes']]) {
      await page.locator(`#tab-${tab}`).click();
      await page.waitForTimeout(500);
      await page.evaluate(() => window.scrollTo(0, 0));
      await captura(page, nombre);
    }
  });

  // El modo remo, donde más se ha roto el diseño: en la vista Carrera de pie (el nombre del bloque y «Bloque 1/3 ·
  // luego …» enteros) y de números en horizontal, como va el teléfono en el soporte. Lo que cambia remando (los
  // números de la remadora de demostración, la carrera, la gráfica) va tapado: se mira dónde va cada cosa.
  // El reloj del bloque y su barra van con el reloj simulado: no se tapan.
  const EN_VIVO = '#carrera, #mr-grafica, #mr-perfil, .mr-valor, .mr-fin-c, #mr-watts, #mr-parcial, #mr-atr, #mr-indicador, '
    + '#mr-rango-valor, #mr-rango-ind, #mr-aguja, #mr-banda, #mr-rival-texto';
  async function modoRemo(page, vista) {
    await prepararCapturas(page);
    await abrirApp(page);
    await completarBienvenida(page);
    // Con el plan ya armado, la sesión del día lleva sus 3 bloques.
    await esperarAviso(page, /^Tu plan está listo/);
    await ui(page).grabar.click();
    await avanzar(page, 90_000);
    await page.evaluate((v) => localStorage.setItem('vistaRemo', v), vista);
    await ui(page).abrirModoRemo.click();
    await expect(ui(page).modoRemo).toBeVisible();
    await avanzar(page, 2_000);
    await expect(page.locator('#mr-resta-etq')).toHaveText(/^Bloque 1\/3 · luego /);
  }

  test('modo remo de pie, en la vista Carrera', async ({ page }) => {
    test.setTimeout(120_000);
    await modoRemo(page, 'carrera');
    await captura(page, 'modo-remo-carrera', { mask: [page.locator(EN_VIVO)] });
  });

  test.describe('en horizontal (792 × 360)', () => {
    test.use({ viewport: { width: 792, height: 360 }, screen: { width: 792, height: 360 } });
    test('modo remo con los números grandes', async ({ page }) => {
      test.setTimeout(120_000);
      await modoRemo(page, 'numeros');
      await captura(page, 'modo-remo-horizontal', { mask: [page.locator(EN_VIVO)] });
    });
  });
  // Ronda 3 (QA-1): antes del rediseño, las pantallas en los 3 temas y al tamaño del teléfono de Ander (360 × 792),
  // donde salen los cortes. La etapa de tokens sin cambio visual tiene que dejarlas igual.
  test.describe('3 temas a 360 × 792', () => {
    test.use({ viewport: { width: 360, height: 792 }, screen: { width: 360, height: 792 } });
    for (const tema of ['oscuro', 'claro', 'contraste']) {
      test(`tema ${tema}: Hoy, Planes, Héroe, Progreso y Ajustes`, async ({ page }) => {
        test.setTimeout(120_000);
        await prepararCapturas(page);
        await abrirApp(page);
        await page.evaluate((t) => localStorage.setItem('tema', t), tema);
        await completarBienvenida(page);
        await esperarAviso(page, /^Tu plan está listo/);
        await sesionFija(page);
        await page.reload();
        await expect(ui(page).grabar).toBeVisible();
        for (const [tab, nombre] of [['tabEntrenar', 'hoy'], ['tabPlanes', 'planes'], ['tabHeroe', 'heroe'], ['tabProgreso', 'progreso'], ['tabAjustes', 'ajustes']]) {
          await ui(page)[tab].click();
          await page.waitForTimeout(500);
          await page.evaluate(() => window.scrollTo(0, 0));
          await captura(page, `360-${tema}-${nombre}`);
        }
      });
    }
  });
});
