// C-20: el indicador de rango no parpadea cerca del borde (3 % o 5 W de margen y 3 s fuera).
import assert from 'node:assert/strict';
import * as Ent from '../src/entrenamientos.js';

const b = { nombre: 'Trabajo 1/3', metrica: 'watts', min: 160, max: 190 };
{
  const ind = Ent.crearIndicadorRango();
  assert.equal(ind(b, 180, 24, 200, 0, 0, 0), 'dentro');
  // 192 W (2 W por encima): sigue «En rango» hasta llevar 3 s fuera.
  assert.equal(ind(b, 192, 24, 200, 0, 0, 1), 'dentro');
  assert.equal(ind(b, 189, 24, 200, 0, 0, 2), 'dentro');
  assert.equal(ind(b, 192, 24, 200, 0, 0, 3), 'dentro', 'volver dentro reinicia la cuenta');
  assert.equal(ind(b, 191, 24, 200, 0, 0, 5), 'dentro');
  assert.equal(ind(b, 193, 24, 200, 0, 0, 6), 'alto', '3 s seguidos fuera');
  // Para volver a «En rango» cerca del borde, también 3 s; con margen, al momento.
  assert.equal(ind(b, 188, 24, 200, 0, 0, 7), 'alto');
  assert.equal(ind(b, 175, 24, 200, 0, 0, 8), 'dentro');
  // Muy por encima (más de 5 W o 3 %): al momento.
  assert.equal(ind(b, 200, 24, 200, 0, 0, 8.5), 'alto');
  assert.equal(ind(b, 150, 24, 200, 0, 0, 9), 'bajo');
}
// Un valor que oscila en el borde durante 20 s cambia el indicador como mucho una vez (antes, hasta 10).
{
  const ind = Ent.crearIndicadorRango();
  let cambios = 0;
  let ant = ind(b, 185, 24, 200, 0, 0, 0);
  for (let t = 1; t <= 20; t++) {
    const r = ind(b, t % 2 ? 192 : 188, 24, 200, 0, 0, t);
    if (r !== ant) cambios++;
    ant = r;
  }
  assert.equal(cambios, 0);
}
// Al cambiar de bloque se ve el estado nuevo al momento.
{
  const ind = Ent.crearIndicadorRango();
  ind(b, 180, 24, 200, 0, 0, 0);
  assert.equal(ind({ ...b, min: 100, max: 130 }, 180, 24, 200, 0, 0, 1), 'alto');
}
