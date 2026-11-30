/* ===== Kit de dibujo · piezas vecinas y colores sin choques (© 2026 Carlos Moreno Otto) =====
   «Dos piezas que se tocan no van del mismo color» (la regla del alicatado).
   pv[i] son las piezas que tocan la pieza i (comparten un lado). Si i está en pv[i], la pieza toca su propia copia
   (en un mosaico, todas las copias llevan el mismo color): ese choque no se puede evitar.
     VECINAS.deLados(caras)                 vecinas por lados iguales (si la app no da las suyas)
     VECINAS.unidades(caras, pv, regla)     lo que se pinta de un color: cada familia de piezas iguales ('familia')
                                            o, si piezas iguales se tocan, la familia partida en trozos que no se tocan ('vecinas')
     VECINAS.minimo(U)                      cuántos colores hacen falta como mínimo (k) y si es exacto
     VECINAS.repartir(U, colores, o)        un color por unidad sin choques (o.parecido: colores que no deben tocarse)
     VECINAS.choques(cols, pv)              parejas de piezas vecinas del mismo color
     VECINAS.arreglar(cols, pv, bloque, colores, parecido)   cambia los menos posibles para quitar los choques
   También en node, para las pruebas. */
const VECINAS = (function () {
  const PASOS = 6000;
  function deLados(caras) {
    const k = p => p.x.toFixed(4) + ',' + p.y.toFixed(4), lados = new Map(), pv = caras.map(() => new Set());
    caras.forEach((x, n) => x.v.forEach((p, i) => { const e = [k(p), k(x.v[(i + 1) % x.v.length])].sort().join('|'); (lados.get(e) || lados.set(e, []).get(e)).push(n); }));
    for (const l of lados.values()) for (const a of l) for (const b of l) if (a !== b) pv[a].add(b);
    return pv.map(s => [...s]);
  }
  // Colorear un grafo pequeño (DSATUR con vuelta atrás). nodos: lista; ady: Sets; prefs(n, usados) → colores a probar en orden;
  // vale(n, c, asig) → si el color c es posible. Devuelve la asignación o null (sin solución o demasiados pasos).
  function buscar(nodos, ady, prefs, vale, orden) {
    const asig = new Map(); let pasos = 0;
    const sat = n => new Set([...ady[n]].filter(m => asig.has(m)).map(m => asig.get(m))).size;
    function sig() {
      let mejor = null, bs = -1, bg = -1, bo = 1e9;
      for (const n of nodos) { if (asig.has(n)) continue; const s = sat(n), g = ady[n].size, o = orden(n); if (s > bs || (s === bs && (o < bo || (o === bo && g > bg)))) { mejor = n; bs = s; bg = g; bo = o; } }
      return mejor;
    }
    function r() {
      if (++pasos > PASOS) return false;
      const n = sig(); if (n === null) return true;
      for (const c of prefs(n, asig)) { if (!vale(n, c, asig)) continue; asig.set(n, c); if (r()) return true; if (pasos > PASOS) return false; asig.delete(n); }
      return false;
    }
    const ok = r(); buscar.cortado = !ok && pasos > PASOS;
    return ok ? asig : null;
  }
  // Partir un conjunto de piezas en trozos sin dos vecinas en el mismo trozo (coloreado voraz)
  function trozos(lista, pv) {
    const t = new Map(), en = new Set(lista);
    for (const i of [...lista].sort((a, b) => pv[b].length - pv[a].length)) {
      const usados = new Set(pv[i].filter(j => j !== i && en.has(j) && t.has(j)).map(j => t.get(j)));
      let c = 0; while (usados.has(c)) c++; t.set(i, c);
    }
    return t;
  }
  function unidades(caras, pv, regla) {
    const fam = new Map(); caras.forEach((c, i) => (fam.get(c.g) || fam.set(c.g, []).get(c.g)).push(i));
    const de = [], piezas = [], juntas = [];
    for (const [g, l] of fam) {
      const tocan = l.some(i => pv[i].some(j => j !== i && caras[j].g === g));
      if (tocan) juntas.push(g);
      if (tocan && regla === 'vecinas') {
        const t = trozos(l, pv), m = Math.max(...t.values()) + 1, base = piezas.length;
        for (let k = 0; k < m; k++) piezas.push([]);
        for (const i of l) { de[i] = base + t.get(i); piezas[de[i]].push(i); }
      } else { const u = piezas.length; piezas.push(l.slice()); for (const i of l) de[i] = u; }
    }
    const n = piezas.length, ady = piezas.map(() => new Set()), area = piezas.map(l => l.reduce((s, i) => s + (caras[i].A || 0), 0));
    // Choques que no se pueden evitar: una pieza que toca su copia y, con la regla de la familia, dos piezas iguales que se tocan
    const inevitables = [];
    pv.forEach((l, i) => l.forEach(j => { if (j < i) return; if (j === i || de[i] === de[j]) inevitables.push([i, j]); else { ady[de[i]].add(de[j]); ady[de[j]].add(de[i]); } }));
    const g = piezas.map(l => caras[l[0]].g);
    return { de, piezas, n, ady, area, g, juntas, inevitables, copia: pv.some((l, i) => l.includes(i)) };
  }
  function minimo(U) {
    const nodos = [...Array(U.n).keys()];
    for (let k = 1; k <= U.n; k++) {
      const r = buscar(nodos, U.ady, (n, asig) => [...Array(Math.min(k, Math.max(-1, ...asig.values()) + 2)).keys()], (n, c, asig) => ![...U.ady[n]].some(m => asig.get(m) === c), n => -U.area[n]);
      if (r) return { k, exacto: true };
      // Demasiados pasos: se da el número del reparto voraz (puede sobrar alguno)
      if (buscar.cortado) { const t = trozos(nodos, nodos.map(n => [...U.ady[n]])); return { k: Math.max(k, Math.max(...t.values()) + 1), exacto: false }; }
    }
    return { k: U.n, exacto: true };
  }
  // Un color por unidad, de las piezas más grandes a las más pequeñas, sin que dos unidades que se tocan lleven el mismo
  // (con o.parecido, tampoco colores parecidos). Entre los posibles, el menos usado; si empatan, el primero de la lista.
  function repartir(U, colores, o = {}) {
    const nodos = [...Array(U.n).keys()], cs = [...new Set(colores)], par = o.parecido || (() => false);
    const pos = new Map(cs.map((c, i) => [c, i]));
    const prefs = (n, asig) => { const usos = new Map(cs.map(c => [c, 0])); for (const c of asig.values()) usos.set(c, usos.get(c) + 1); return [...cs].sort((a, b) => usos.get(a) - usos.get(b) || pos.get(a) - pos.get(b)); };
    const vale = (n, c, asig) => ![...U.ady[n]].some(m => asig.has(m) && (asig.get(m) === c || (o.estricto && par(asig.get(m), c))));
    const r = buscar(nodos, U.ady, prefs, vale, n => -U.area[n]);
    return r ? nodos.map(n => r.get(n)) : null;
  }
  function choques(cols, pv) {
    const L = [];
    pv.forEach((l, i) => l.forEach(j => { if (j > i && cols[i] && cols[i] === cols[j]) L.push([i, j]); }));
    return L;
  }
  // Quitar choques cambiando de color los menos bloques posibles (un bloque: lo que se pinta a la vez).
  // 1) Reparación local: el bloque que más choca pasa al color con menos choques (sin colores parecidos si se puede).
  // 2) Si quedan choques, una búsqueda que deja a cada bloque su color si puede. Se queda la que cambia menos.
  function arreglar(cols, pv, bloque, colores, parecido) {
    const B = new Map(); pv.forEach((l, i) => { if (!cols[i]) return; const b = bloque(i); (B.get(b) || B.set(b, []).get(b)).push(i); });
    const nodos = [...B.keys()], ady = new Map(), color = new Map();
    for (const b of nodos) { ady.set(b, new Set()); const c = B.get(b).map(i => cols[i]); color.set(b, c.every(x => x === c[0]) ? c[0] : null); }
    for (const b of nodos) for (const i of B.get(b)) for (const j of pv[i]) { const bj = bloque(j); if (bj !== b && cols[j] && B.has(bj)) ady.get(b).add(bj); }
    const cs = [...new Set(colores.concat([...color.values()].filter(Boolean)))], par = parecido || (() => false);
    const final = asig => { const nuevo = Array.isArray(cols) ? cols.slice() : { ...cols }, cam = []; for (const b of nodos) { const c = asig.get(b); if (c && c !== color.get(b)) { cam.push(b); for (const i of B.get(b)) nuevo[i] = c; } } return { cols: nuevo, cambiados: cam.flatMap(b => B.get(b)), quedan: choques(nuevo, pv), n: cam.length }; };
    // 1) reparación local
    const a1 = new Map(nodos.map(b => [b, color.get(b) || cols[B.get(b)[0]]]));
    const coste = (b, c) => { let k = 0; for (const m of ady.get(b)) { const d = a1.get(m); if (d === c) k += 10; else if (par(d, c)) k += 1; } return k; };
    const malos = () => nodos.filter(b => [...ady.get(b)].some(m => a1.get(m) === a1.get(b)));
    const tabu = new Map();
    for (let it = 0; it < 30 * nodos.length + 50; it++) {
      const L = malos(); if (!L.length) break;
      // el que más choca; si empatan, el que menos piezas tiene y el que ya se ha cambiado
      L.sort((x, y) => coste(y, a1.get(y)) - coste(x, a1.get(x)) || (a1.get(x) !== color.get(x) ? -1 : 0) - (a1.get(y) !== color.get(y) ? -1 : 0) || B.get(x).length - B.get(y).length);
      const b = L.find(x => (tabu.get(x) || -1) < it) || L[0];
      let mc = null, mk = 1e9; for (const c of cs) { if (c === a1.get(b)) continue; const k = coste(b, c) + (c === color.get(b) ? -0.5 : 0); if (k < mk) { mk = k; mc = c; } }
      if (mc === null) break; a1.set(b, mc); tabu.set(b, it + 2);
    }
    const r1 = final(a1);
    if (!r1.quedan.length) return r1;
    // 2) búsqueda completa
    const prefs = b => { const l = cs.filter(c => c !== color.get(b)); return color.get(b) ? [color.get(b), ...l] : l; };
    const r = buscar(nodos, Object.fromEntries([...ady]), prefs, (b, c, asig) => ![...ady.get(b)].some(m => asig.get(m) === c), b => (color.get(b) ? 1 : 0));
    const r2 = r && final(r);
    return r2 && r2.quedan.length < r1.quedan.length ? r2 : r1;
  }
  return { deLados, unidades, minimo, repartir, choques, arreglar };
})();
if (typeof module !== 'undefined') module.exports = VECINAS;
