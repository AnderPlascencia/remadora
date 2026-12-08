// Diseño responsivo y la marca de la pestaña elegida en el menú.
// - La marca (píldora detrás del icono, aria-selected y el foco de teclado) va siempre en una sola pestaña, la de la
//   pantalla que se ve: al tocar la pestaña, al llegar por un enlace, con el botón Atrás, al recargar y al girar.
// - La píldora es el fondo del icono: queda centrada en él en vertical, en el riel lateral y con la letra grande.
// - Las palabras del menú se ven siempre que caben (en el teléfono de Ander, 360 px, antes se perdían) y, si no
//   caben, se quedan los iconos y ninguna palabra se sale del riel.
// - De 360 px a 1920 px de ancho ninguna pantalla se desborda a lo ancho; desde 1000 px el menú es un riel a la izquierda.
import { test, expect, abrirApp, completarBienvenida, avanzar, remar, terminar, ui } from './ayuda.mjs';

const VISTAS = ['entrenar', 'entrenamientos', 'heroe', 'historial', 'ajustes'];

// Estado del menú: qué pestañas se ven marcadas, cuál es la vista a la vista y si la píldora va centrada en el icono.
const estadoMenu = (page) => page.evaluate(() => {
  const tabs = [...document.querySelectorAll('.nav-inferior [role=tab]')];
  const conPildora = tabs.filter((b) => getComputedStyle(b.querySelector('.ico')).backgroundImage !== 'none');
  const vistas = [...document.querySelectorAll('.vista')].filter((v) => getComputedStyle(v).display !== 'none');
  return {
    activas: tabs.filter((b) => b.classList.contains('activa')).map((b) => b.dataset.vista),
    seleccionadas: tabs.filter((b) => b.getAttribute('aria-selected') === 'true').map((b) => b.dataset.vista),
    conFoco: tabs.filter((b) => b.tabIndex === 0).map((b) => b.dataset.vista),
    conPildora: conPildora.map((b) => b.dataset.vista),
    visibles: vistas.map((v) => v.id.replace('vista-', '')),
  };
});

async function esperaMarcada(page, vista) {
  await expect.poll(() => estadoMenu(page)).toEqual({ activas: [vista], seleccionadas: [vista], conFoco: [vista], conPildora: [vista], visibles: [vista] });
}

test('la marca de la pestaña sigue a la pantalla: tocar, enlaces, Atrás, recargar y girar', async ({ page }) => {
  await abrirApp(page);
  await completarBienvenida(page);
  await esperaMarcada(page, 'entrenar');
  for (const v of VISTAS) {
    await page.locator(`#tab-${v}`).click();
    await esperaMarcada(page, v);
  }
  // Con el teclado (flechas) la marca y el foco pasan juntos.
  await page.locator('#tab-ajustes').focus();
  await page.keyboard.press('ArrowRight');
  await esperaMarcada(page, 'entrenar');
  await page.keyboard.press('ArrowLeft');
  await esperaMarcada(page, 'ajustes');
  // Por un enlace dentro de la página (Progreso sin sesiones › «Ir a entrenar»).
  await ui(page).tabProgreso.click();
  await page.locator('#vista-historial [data-ir="entrenar"]').click();
  await esperaMarcada(page, 'entrenar');
  // Por el enlace de Ajustes a Planes › Programa.
  await ui(page).tabAjustes.click();
  await page.evaluate(() => { document.querySelector('#vista-ajustes details:has(.enlace-chevron[data-pt="programa"])').open = true; });
  await page.locator('#vista-ajustes .enlace-chevron[data-pt="programa"]').click();
  await esperaMarcada(page, 'entrenamientos');
  // Atrás de Android: vuelve a Entrenar y marca Entrenar.
  await page.goBack();
  await esperaMarcada(page, 'entrenar');
  // Al girar a horizontal (riel) y volver, la marca se queda en su pestaña.
  await ui(page).tabHeroe.click();
  await page.setViewportSize({ width: 915, height: 412 });
  await esperaMarcada(page, 'heroe');
  await page.setViewportSize({ width: 412, height: 915 });
  await esperaMarcada(page, 'heroe');
  // Al recargar la app abre en Entrenar, y es la pestaña marcada.
  await page.reload();
  await esperaMarcada(page, 'entrenar');
});

test('al terminar una sesión y abrir Héroe desde el resumen, se marca Héroe', async ({ page }) => {
  await abrirApp(page);
  await completarBienvenida(page);
  await remar(page, 20_000);
  await terminar(page);
  await page.locator('#hoja-cerrar').click();
  await ui(page).tabProgreso.click();
  await esperaMarcada(page, 'historial');
  await page.locator('#progreso-heroe').click();
  await esperaMarcada(page, 'heroe');
});

// Palabras del menú, píldora centrada en el icono y nada fuera de la pantalla.
const medirMenu = (page) => page.evaluate(() => {
  const nav = document.querySelector('.nav-inferior');
  const tabs = [...nav.querySelectorAll('[role=tab]')];
  const b = nav.querySelector('[role=tab].activa');
  const r = b.getBoundingClientRect();
  const ico = b.querySelector('.ico').getBoundingClientRect();
  const fuera = tabs.flatMap((t) => [...t.children]).filter((e) => {
    const c = e.getBoundingClientRect();
    if (c.width <= 1) return false; // la palabra escondida para el lector de pantalla
    const p = e.parentElement.getBoundingClientRect();
    return c.left < p.left - 1 || c.right > p.right + 1 || c.top < p.top - 1 || c.bottom > p.bottom + 1;
  }).map((e) => `${e.parentElement.id} ${e.tagName}`);
  return {
    soloIconos: nav.classList.contains('solo-iconos'),
    palabrasVisibles: tabs.filter((t) => t.querySelector('span').getBoundingClientRect().width > 1).length,
    pildora: { alto: ico.height, ancho: ico.width, centroX: ico.left + ico.width / 2 - (r.left + r.width / 2) },
    fuera,
    riel: nav.getBoundingClientRect().height > nav.getBoundingClientRect().width,
  };
});

const CASOS = [
  { nombre: 'teléfono de Ander en vertical (360 px)', w: 360, h: 792, letra: 100, palabras: true, riel: false },
  { nombre: 'Pixel 7 en vertical', w: 412, h: 915, letra: 100, palabras: true, riel: false },
  { nombre: 'teléfono en horizontal', w: 792, h: 360, letra: 100, palabras: true, riel: true },
  { nombre: 'vertical con la letra al 200 %', w: 412, h: 915, letra: 200, palabras: false, riel: false },
  { nombre: 'horizontal con la letra al 200 %', w: 915, h: 412, letra: 200, palabras: false, riel: true },
  { nombre: 'tableta en vertical', w: 768, h: 1024, letra: 100, palabras: true, riel: false },
  { nombre: 'tableta en horizontal', w: 1024, h: 768, letra: 100, palabras: true, riel: true },
  { nombre: 'escritorio', w: 1440, h: 900, letra: 100, palabras: true, riel: true },
];
for (const c of CASOS) {
  test(`menú en ${c.nombre}: palabras si caben, píldora en el icono y nada fuera`, { tag: '@diseno' }, async ({ page }) => {
    await page.setViewportSize({ width: c.w, height: c.h });
    await abrirApp(page);
    await completarBienvenida(page);
    if (c.letra !== 100) await page.addStyleTag({ content: `html { font-size: ${c.letra}% !important; }` });
    for (const v of ['entrenar', 'heroe']) {
      await page.locator(`#tab-${v}`).dispatchEvent('click');
      await avanzar(page, 300);
      await expect.poll(async () => (await medirMenu(page)).soloIconos).toBe(!c.palabras);
      const m = await medirMenu(page);
      expect(m.riel, 'menú en riel lateral').toBe(c.riel);
      expect(m.palabrasVisibles).toBe(c.palabras ? 5 : 0);
      expect(m.fuera, 'iconos o palabras fuera de su pestaña').toEqual([]);
      // La píldora rodea el icono (3 px arriba y abajo, 16 px a los lados) y va centrada en la pestaña.
      expect(m.pildora.alto - m.pildora.ancho).toBeLessThan(0);
      expect(Math.abs(m.pildora.centroX)).toBeLessThanOrEqual(1);
      const desborde = await page.evaluate(() => document.scrollingElement.scrollWidth - innerWidth);
      expect(desborde, `${v} se desborda a lo ancho`).toBeLessThanOrEqual(1);
    }
  });
}

test('si la fuente llega tarde, el menú vuelve a medir sus palabras y no se queda solo con iconos', { tag: '@diseno' }, async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 792 });
  await abrirApp(page);
  await completarBienvenida(page);
  // Antes de cargar la fuente, la de reserva del sistema es más ancha (en Linux, DejaVu): se simula con espaciado.
  const ancha = await page.addStyleTag({ content: '.nav-inferior [role=tab] span { letter-spacing: 4px; }' });
  await page.evaluate(() => document.fonts.dispatchEvent(new Event('loadingdone')));
  await expect(page.locator('.nav-inferior')).toHaveClass(/solo-iconos/);
  await ancha.evaluate((e) => e.remove());
  await page.evaluate(() => document.fonts.dispatchEvent(new Event('loadingdone')));
  await expect(page.locator('.nav-inferior')).not.toHaveClass(/solo-iconos/);
});

test('de 360 a 1920 px de ancho ninguna pantalla se desborda y el contenido no queda bajo el menú', { tag: '@diseno' }, async ({ page }) => {
  test.setTimeout(180_000);
  await abrirApp(page);
  await completarBienvenida(page);
  for (const [w, h] of [[360, 792], [792, 360], [768, 1024], [1024, 768], [1366, 768], [1920, 1080]]) {
    await page.setViewportSize({ width: w, height: h });
    for (const v of VISTAS) {
      await page.locator(`#tab-${v}`).dispatchEvent('click');
      await avanzar(page, 200);
      const m = await page.evaluate(() => {
        const nav = document.querySelector('.nav-inferior').getBoundingClientRect();
        const vista = document.querySelector('.vista.activa').getBoundingClientRect();
        return { desborde: document.scrollingElement.scrollWidth - innerWidth, nav, vista: { left: vista.left, right: vista.right } };
      });
      expect(m.desborde, `${w}×${h} ${v} se desborda`).toBeLessThanOrEqual(1);
      // Con el riel, el contenido empieza a su derecha.
      if (m.nav.height > m.nav.width) expect(m.vista.left, `${w}×${h} ${v} bajo el riel`).toBeGreaterThanOrEqual(m.nav.right);
      expect(m.vista.right).toBeLessThanOrEqual(w);
    }
  }
});
