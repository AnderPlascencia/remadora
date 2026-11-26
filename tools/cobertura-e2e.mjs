// I-6 (QA-C1): junta la cobertura de las e2e (V8, la que guarda pruebas/e2e/ayuda.mjs con COBERTURA_E2E=1) con la
// de las unitarias (lcov.info) en un solo lcov. Así el resumen del CI incluye pantallas/, que solo prueban las e2e.
//
//   node tools/cobertura-e2e.mjs [--salida lcov-combinado.info] cobertura-e2e lcov.info lcov-e2e-1.info …
//
// Cada entrada es una carpeta con la cobertura V8 de las e2e o un lcov (de las unitarias, o de otra mitad de las e2e
// ya convertida). En el CI cada mitad de las e2e convierte la suya a lcov (pesa poco) y un trabajo final las junta.
//
// Cada línea cuenta las veces que corrió el bloque más interno donde empieza su código (como hace Node con las unitarias);
// una función, las veces que se llamó. Las ramas salen solo de las unitarias.
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const args = process.argv.slice(2);
const iSalida = args.indexOf('--salida');
const salida = iSalida >= 0 ? args.splice(iSalida, 2)[1] : 'lcov-combinado.info';
const entradas = args.length ? args : ['cobertura-e2e', 'lcov.info'];
const carpetas = entradas.filter((x) => existsSync(x) && !x.endsWith('.info'));
const lcovs = entradas.filter((x) => existsSync(x) && x.endsWith('.info'));

/** @type {Map<string, { lineas: number[], funciones: Map<number, { nombre: string, n: number }>, ramas: string[] }>} */
const archivos = new Map();
const archivo = (nombre, nLineas) => {
  let a = archivos.get(nombre);
  if (!a) archivos.set(nombre, (a = { lineas: new Array(nLineas).fill(0), funciones: new Map(), ramas: [] }));
  return a;
};

// Dónde empieza cada línea y su primer carácter que no es espacio.
const fuentes = new Map();
function fuente(nombre) {
  if (fuentes.has(nombre)) return fuentes.get(nombre);
  let f = null;
  if (existsSync(nombre)) {
    const texto = readFileSync(nombre, 'utf8');
    const inicios = [0];
    for (let i = 0; i < texto.length; i++) if (texto[i] === '\n') inicios.push(i + 1);
    if (inicios.at(-1) === texto.length) inicios.pop();
    const primeros = inicios.map((s) => { let i = s; while (texto[i] === ' ' || texto[i] === '\t') i++; return i; });
    f = { inicios, primeros };
  }
  fuentes.set(nombre, f);
  return f;
}
// Índice de la línea que contiene el carácter `pos`.
function lineaDe(inicios, pos) {
  let a = 0;
  let b = inicios.length - 1;
  while (a < b) {
    const m = (a + b + 1) >> 1;
    if (inicios[m] <= pos) a = m; else b = m - 1;
  }
  return a;
}

// 1. Las e2e: una lista de { url, functions } por página.
let paginas = 0;
for (const nombre of carpetas.flatMap((c) => readdirSync(c).filter((x) => x.endsWith('.json')).map((x) => join(c, x)))) {
  paginas++;
  for (const { url, functions } of JSON.parse(readFileSync(nombre, 'utf8'))) {
    const ruta = url.replace(/^\//, '');
    const f = fuente(ruta);
    if (!f) continue;
    const a = archivo(ruta, f.inicios.length);
    const n = f.inicios.length;
    // Los rangos de afuera hacia adentro: el más interno manda en cada línea.
    const rangos = functions.flatMap((fn) => fn.ranges).sort((x, y) => (y.endOffset - y.startOffset) - (x.endOffset - x.startOffset));
    const cuenta = new Array(n).fill(0);
    for (const r of rangos) {
      for (let l = lineaDe(f.inicios, r.startOffset); l < n && f.primeros[l] < r.endOffset; l++) {
        // Un bloque que empieza a mitad de línea (el cuerpo de un if) no cambia esa línea: ya corrió hasta ahí.
        if (f.primeros[l] >= r.startOffset) cuenta[l] = r.count;
      }
    }
    for (let l = 0; l < n; l++) a.lineas[l] += cuenta[l];
    for (const fn of functions) {
      const r = fn.ranges[0];
      if (r.startOffset === 0 && !fn.functionName) continue; // el módulo entero
      const l = lineaDe(f.inicios, r.startOffset) + 1;
      const x = a.funciones.get(l) || { nombre: fn.functionName || '(anónima)', n: 0 };
      x.n += r.count;
      a.funciones.set(l, x);
    }
  }
}

// 2. Los lcov (el de Node para las unitarias, o los de este mismo programa).
let actual = null;
for (const lcov of lcovs) {
  const fnNombres = new Map();
  for (const linea of readFileSync(lcov, 'utf8').split('\n')) {
    const i = linea.indexOf(':');
    const k = i < 0 ? linea : linea.slice(0, i);
    const v = linea.slice(i + 1);
    if (k === 'SF') {
      const ruta = v.replace(/^.*?(?=src\/)/, '');
      const f = fuente(ruta);
      actual = archivo(ruta, f ? f.inicios.length : 0);
      fnNombres.clear();
    } else if (!actual) continue;
    else if (k === 'DA') {
      const [l, c] = v.split(',').map(Number);
      actual.lineas[l - 1] = (actual.lineas[l - 1] || 0) + c;
    } else if (k === 'FN') {
      const [l, nombre] = [Number(v.split(',')[0]), v.slice(v.indexOf(',') + 1)];
      // Puede haber varias con el mismo nombre (anónimas): FNDA viene en el mismo orden que FN.
      fnNombres.set(nombre, [...(fnNombres.get(nombre) || []), l]);
      if (!actual.funciones.has(l)) actual.funciones.set(l, { nombre, n: 0 });
    } else if (k === 'FNDA') {
      const [c, nombre] = [Number(v.split(',')[0]), v.slice(v.indexOf(',') + 1)];
      const l = fnNombres.get(nombre)?.shift();
      if (l != null) actual.funciones.get(l).n += c;
    } else if (k === 'BRDA') actual.ramas.push(v);
    else if (linea === 'end_of_record') actual = null;
  }
}

// Los archivos de src/ que nadie cargó también cuentan, con todo en 0 (antes el resumen los dejaba fuera).
const todos = (d) => readdirSync(d, { withFileTypes: true }).flatMap((x) => (x.isDirectory() ? todos(join(d, x.name)) : x.name.endsWith('.js') ? [join(d, x.name)] : []));
if (existsSync('src')) for (const ruta of todos('src')) if (!archivos.has(ruta)) archivo(ruta, fuente(ruta).inicios.length);

// 3. El lcov combinado.
const out = [];
for (const [ruta, a] of [...archivos].sort(([x], [y]) => x.localeCompare(y))) {
  out.push('TN:', `SF:${ruta}`);
  const fns = [...a.funciones].sort(([x], [y]) => x - y);
  for (const [l, { nombre }] of fns) out.push(`FN:${l},${nombre}`);
  for (const [, { nombre, n }] of fns) out.push(`FNDA:${n},${nombre}`);
  out.push(`FNF:${fns.length}`, `FNH:${fns.filter(([, x]) => x.n > 0).length}`);
  for (const b of a.ramas) out.push(`BRDA:${b}`);
  out.push(`BRF:${a.ramas.length}`, `BRH:${a.ramas.filter((b) => !/,(-|0)$/.test(b)).length}`);
  a.lineas.forEach((c, i) => out.push(`DA:${i + 1},${c}`));
  out.push(`LF:${a.lineas.length}`, `LH:${a.lineas.filter((c) => c > 0).length}`, 'end_of_record');
}
writeFileSync(salida, `${out.join('\n')}\n`);
console.log(`${salida}: ${archivos.size} archivos (${paginas} páginas de las e2e, ${lcovs.length} lcov)`);
