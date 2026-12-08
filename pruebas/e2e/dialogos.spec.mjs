// Cuánta voz sale y en qué orden (auditoría de diálogos, dic-2026). La auditoría de QA encontró que la suite no
// miraba ni el número ni el orden de las frases: un fondo de 40 min daba ~60 frases, el fin de sesión con jefe 4
// seguidas y la voz de carrera seguía con el diálogo de fin abierto. Estas pruebas fijan lo que ya se arregló
// (etapa 0: F1, F5, F6, F7, F8) y el presupuesto de voz, para que no vuelva a crecer sin que nadie lo vea.
import { test, expect, abrirApp, completarBienvenida, esperarAviso, avanzar, terminar, ui } from './ayuda.mjs';

// Voz falsa que «habla» ~65 ms por letra (como la de la auditoría), para que las reglas de capas y cortes de
// voz.js funcionen como en el teléfono. Anota cada frase con su segundo de sesión y si cortó a otra.
async function vozConDuracion(page) {
  await page.addInitScript(() => {
    window.__voz = [];
    const synth = {
      speaking: false, pending: false, paused: false,
      speak(u) {
        window.__voz.push({ texto: u.text, t: Date.now() });
        this.speaking = true;
        clearTimeout(this._t);
        this._t = setTimeout(() => { this.speaking = false; u.onend?.(); }, Math.max(600, u.text.length * 65));
      },
      cancel() { if (this.speaking) window.__voz.at(-1).cortada = true; this.speaking = false; clearTimeout(this._t); },
      getVoices: () => [], addEventListener() {}, removeEventListener() {},
    };
    Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
    window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };
  });
}
const voz = (page) => page.evaluate(() => window.__voz);
const marca = (page) => page.evaluate(() => window.__voz.length);

async function empezar(page) {
  await vozConDuracion(page);
  await abrirApp(page);
  await completarBienvenida(page);
  await esperarAviso(page, /^Tu plan está listo/);
  await avanzar(page, 3_000);
}
// Deja elegido un entrenamiento de la base (como tocarlo en Planes).
async function elegir(page, id) {
  await page.evaluate(async (i) => {
    const B = await import('./src/base.js');
    const P = await import('./src/pantallas/planes.js');
    const ent = B.entrenamientosBase(1, 165).find((x) => x.id === i);
    P.usarEnt(ent);
  }, id);
  await avanzar(page, 2_000);
}
// Rema hasta que sale el diálogo de fin (meta o plan cumplido), en pasos de 10 s, como mucho `maxMs`.
async function remarHastaFin(page, maxMs) {
  await ui(page).grabar.click();
  const fin = page.locator('#fin-dialogo');
  for (let t = 0; t < maxMs && !(await fin.isVisible()); t += 10_000) await page.clock.runFor(10_000);
  await expect(fin).toBeVisible();
}
const RIVAL = /Adelantaste a|te adelantó|de tu fantasma|Vas \d+º de/;

test('fin de sesión: la primera frase es «Sesión terminada» y no se repite nada', async ({ page }) => {
  await empezar(page);
  await ui(page).grabar.click();
  await avanzar(page, 6 * 60_000);
  const antes = await marca(page);
  await terminar(page);
  await avanzar(page, 4_000);
  const fin = (await voz(page)).slice(antes).map((x) => x.texto);
  expect(fin[0]).toMatch(/^Sesión terminada\. /);
  // Etapa 1: 3 frases como mucho (cierre, juego y, lo último, la pregunta de esfuerzo), sin XP.
  expect(fin.length).toBeLessThanOrEqual(3);
  expect(fin.at(-1)).toMatch(/^(¿Qué tan duro se sintió\?|Según tu pulso, .*¿Cómo lo sentiste tú\?)$/);
  expect(fin.join(' ')).not.toMatch(/de experiencia/);
  expect(new Set(fin).size, 'una frase repetida al terminar').toBe(fin.length);
  const nivel = fin.join(' ').match(/(Subiste a|Subes al) nivel/g) || [];
  expect(nivel.length, 'el nivel se dice una vez como mucho').toBeLessThanOrEqual(2);
});

test('fondo del plan: orden del arranque, textos y presupuesto de voz', { tag: '@lento' }, async ({ page }) => {
  test.setTimeout(300_000);
  await empezar(page);
  await ui(page).grabar.click();
  await avanzar(page, 20 * 60_000);
  const dichas = await voz(page);
  const textos = dichas.map((x) => x.texto);
  // Arranque: el propósito y luego el primer bloque, con la meta en mayúscula tras el punto (F8).
  expect(textos[0]).toMatch(/^Comienza /);
  // Etapa 2 (C-3): el arranque son 2 frases (propósito y primer bloque); en un fondo no se nombran los fantasmas.
  expect(textos[0]).not.toMatch(/fantasma/);
  expect(textos[1]).toMatch(/^Calentamiento/);
  // Ni racha diaria (D-11), ni ánimos genéricos (C-9), ni la misión al 75 % (C-5).
  expect(textos.filter((t) => /de racha|Cada palada cuenta|Buen ritmo, sigue así|Tres cuartos/.test(t))).toEqual([]);
  const cal = textos.find((t) => t.startsWith('Calentamiento'));
  expect(cal).toBeTruthy();
  expect(cal).not.toMatch(/\. [a-z]/);
  // F8: ni «1 metros», ni la clase entre paréntesis, ni «unos 1 minuto».
  for (const t of textos) {
    expect(t).not.toMatch(/\b1 metros\b/);
    expect(t).not.toMatch(/\(/);
    expect(t).not.toMatch(/unos 1 minuto/);
  }
  // Etapa 1: en un fondo el fantasma es un marcapasos: ni voz de rivales, ni puesto, ni «Salida fuerte».
  expect(textos.filter((t) => RIVAL.test(t) || /Salida fuerte|¡Salida!/.test(t)), textos.join('\n')).toEqual([]);
  // La consigna del bloque se oye entera, con la salida en la misma frase (C-13).
  const consigna = dichas.find((x) => x.texto.startsWith('Fin del calentamiento.'));
  expect(consigna?.texto).toMatch(/^Fin del calentamiento\. Fondo/);
  expect(consigna.cortada).toBeFalsy();
  expect(dichas.find((x) => x.texto.startsWith('Comienza')).cortada).toBeFalsy();
  // Presupuesto: QA midió 29 frases en un fondo de 20 min (13 del fantasma). La etapa 1 lo deja en ~1 por minuto.
  expect(textos.length, textos.join('\n')).toBeLessThanOrEqual(20);
});

test('prueba 500 m: el sprint final son los últimos 100 m, no la mitad', { tag: '@lento' }, async ({ page }) => {
  test.setTimeout(240_000);
  await empezar(page);
  await elegir(page, 'base:prueba-500');
  await remarHastaFin(page, 8 * 60_000);
  const textos = (await voz(page)).map((x) => x.texto);
  const sprint = textos.findIndex((t) => t.startsWith('¡Sprint final!'));
  expect(textos[sprint]).toBe('¡Sprint final! Últimos 100 metros');
  expect(sprint).toBeGreaterThan(textos.findIndex((t) => t.startsWith('Vas a la mitad')));
});

test('carrera de 2000 m: sin voz de rivales tras la meta, el puesto nombra al de delante y el podio no es el de antes', { tag: '@lento' }, async ({ page }) => {
  test.setTimeout(420_000);
  await empezar(page);
  // Primero una 500 m, para que la hoja tenga el podio y los atributos de otra carrera.
  await elegir(page, 'base:prueba-500');
  await remarHastaFin(page, 8 * 60_000);
  await page.locator('#fin-dialogo button').filter({ hasText: /Terminar/ }).first().click();
  await expect(ui(page).hoja).toBeVisible();
  await avanzar(page, 3_000);
  if (await page.locator('.celebra-epica').isVisible()) await page.locator('[data-celebra-seguir]').click();
  // El podio va plegado en «Ver detalle» (D-5): se compara su texto, no lo que se ve.
  const podio500 = (await page.locator('#hoja-podio').textContent()).trim();
  await ui(page).hojaCerrar.click();
  await avanzar(page, 2_000);

  await elegir(page, 'base:prueba-2000');
  await remarHastaFin(page, 15 * 60_000);
  const dichas = await voz(page);
  const meta = dichas.findLastIndex((x) => x.texto.startsWith('¡Meta cumplida!'));
  expect(meta).toBeGreaterThan(-1);
  // F6: si la voz dijo el puesto al llegar, nombra al mismo rival que el diálogo de fin.
  const finTexto = await page.locator('#fin-texto').innerText();
  const puestoVoz = dichas.slice(0, meta + 1).findLast((x) => /Vas \d+º de/.test(x.texto) && x.t >= dichas[meta].t - 1_500);
  if (puestoVoz) {
    const quien = (s) => s.match(/(?:adelante|atrás) de ([^.·(]+)/)?.[1].trim();
    expect(quien(puestoVoz.texto)).toBe(quien(finTexto));
  }
  // F5: con el diálogo abierto se sigue remando y ningún rival habla.
  const desde = dichas.length;
  await avanzar(page, 90_000);
  const despues = (await voz(page)).slice(desde).map((x) => x.texto);
  expect(despues.filter((t) => RIVAL.test(t)), despues.join('\n')).toEqual([]);

  // F1: al abrir la hoja de esta carrera, el podio nunca enseña el de la 500 m.
  await page.evaluate(() => {
    window.__podios = [];
    const caja = document.getElementById('hoja-podio');
    new MutationObserver(() => { if (!caja.hidden && caja.textContent.trim()) window.__podios.push(caja.textContent.trim()); })
      .observe(caja, { childList: true, subtree: true, characterData: true, attributes: true });
  });
  await page.locator('#fin-dialogo button').filter({ hasText: /Terminar/ }).first().click();
  await expect(ui(page).hoja).toBeVisible();
  await avanzar(page, 3_000);
  const podios = await page.evaluate(() => window.__podios);
  expect(podios.length).toBeGreaterThan(0);
  expect(podios).not.toContain(podio500);
});
