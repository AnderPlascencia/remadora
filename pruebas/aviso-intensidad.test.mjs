// C-17: un solo mensaje sobre la intensidad, en el bloque de capacidad.
import assert from 'node:assert/strict';
import * as Cap from '../src/capacidades.js';

assert.equal(Cap.avisoIntensidad({ tipoPlan: 'fondo' }, 'vo2'), 'Hoy tocaba fondo y remaste a ritmo de series fuertes. Mañana, suave.');
assert.equal(Cap.avisoIntensidad({ tipoPlan: 'fondo' }, 'fondo'), null, 'remado como tocaba');
assert.equal(Cap.avisoIntensidad({ tipoPlan: 'vo2' }, 'umbral'), null, 'un día duro que salió de otro tipo duro no pide «mañana, suave»');
assert.equal(Cap.avisoIntensidad({ tipoPlan: 'fondo' }, 'calorias'), null);
assert.equal(Cap.avisoIntensidad({}, 'vo2'), null, 'sin plan no hay «tocaba»');
