// Capa de localizadores (QA-1 de la ronda 3): las pruebas nombran lo que tocan («empezar», «hoja.titulo») y solo
// este archivo sabe con qué marcado se encuentra. Cuando el rediseño cambie un id o una estructura, se cambia aquí y
// el PR enseña exactamente qué enganches se movieron. pruebas/pantallas.test.mjs comprueba que cada id existe en
// index.html.
//
// Uso: `ui(page).empezar.click()`. Un nombre que no está aquí lanza un error (no devuelve un localizador vacío).
// Para lo nuevo, mejor por rol y nombre accesible (`page.getByRole('button', { name: 'Empezar' })`) cuando el texto
// sea estable: así también se prueba la accesibilidad.

export const SELECTORES = {
  // Navegación (pestañas de abajo)
  tabEntrenar: '#tab-entrenar',
  tabPlanes: '#tab-entrenamientos',
  tabHeroe: '#tab-heroe',
  tabProgreso: '#tab-historial',
  tabAjustes: '#tab-ajustes',

  // Entrenar
  grabar: '#btn-grabar', // Empezar / Terminar (dos toques) / Seguir
  pausa: '#btn-pausa',
  estado: '#estado',
  carrera: '#carrera',
  heroeMini: '#heroe-mini',
  hoyNombre: '#hoy-nombre',
  hoyEtiqueta: '#hoy-etq',
  hoyCuerpo: '#hoy-cuerpo',
  hoySugerencia: '#hoy-sugerencia',
  hoyCita: '#hoy-cita',
  antesPlegado: '#antes-plegado',

  // Modo remo
  abrirModoRemo: '#btn-modo-remo',
  modoRemo: '#modo-remo',
  mrSalir: '#mr-salir',
  mrPausa: '#mr-pausa',
  mrVista: '#mr-vista',
  mrEmpezar: '#mr-empezar',

  // Hoja del resumen al terminar
  hoja: '#hoja',
  hojaTitulo: '#hoja-titulo',
  hojaTuPerfil: '#hoja-tu-perfil',
  hojaCerrar: '#hoja-cerrar',

  // Compartir
  compartirImagen: '#btn-compartir-img',
  compartirDialogo: '#compartir-dialogo',
  compartirImg: '#compartir-img',
  compartirKcal: '#compartir-kcal',

  // Recuperar una sesión cortada
  recuperarDialogo: '#recuperar-dialogo',
  recuperarGuardar: '#recuperar-guardar',

  // Bienvenida
  inicio: '#inicio',
  inicioSaltar: '#inicio-saltar',
  inicioDemo: '#inicio-demo',
  inicioSiguiente: '#inicio-siguiente',

  // Héroe y tienda
  crearHeroe: '#btn-crear-heroe',
  tiendaVelas: '#tienda-velas',

  // Ajustes
  respaldo: '#btn-respaldo',

  // Avisos
  toast: '#toast',
};

export function ui(page) {
  return new Proxy({}, {
    get(_, nombre) {
      if (typeof nombre !== 'string' || nombre === 'then') return undefined;
      const sel = SELECTORES[nombre];
      if (!sel) throw new Error(`pantallas.mjs: no hay localizador «${nombre}»`);
      return page.locator(sel);
    },
  });
}

// Espera a que un elemento deje de moverse (sin animaciones ni transiciones en marcha en su hoja o diálogo, y la misma
// caja en dos lecturas seguidas) antes de medirlo. Medir a mitad de la apertura de una hoja daba filas de más
// (primer-dia, ronda 3 F2). Espera desde Node con tiempo real: el reloj simulado de la página puede estar parado.
export async function esperarQuieto(locator, { hasta = 5_000 } = {}) {
  const el = locator.first();
  await el.waitFor({ state: 'visible', timeout: hasta });
  const fin = Date.now() + hasta;
  let antes = null;
  while (Date.now() < fin) {
    const { animando, caja } = await el.evaluate((n) => {
      const raiz = n.closest('dialog, .hoja, [role="dialog"]') || document.body;
      const animando = raiz.getAnimations({ subtree: true }).some((a) => a.playState === 'running' && a.effect?.getTiming().iterations !== Infinity);
      return { animando, caja: JSON.stringify(n.getBoundingClientRect()) };
    });
    if (!animando && caja === antes) return;
    antes = animando ? null : caja;
    await el.page().waitForTimeout(50);
  }
}
