/* ===== Recortar el mosaico por rosetas (Rosetas · © 2026 Carlos Moreno Otto) =====
   En lugar de piezas enteras en filas, se eligen rosetas en rombo y se dibujan solo las figuras que las rodean,
   como en los cuadros que recortan el mosaico por su contorno.
   - Centro de una roseta: el de la figura con más lados (la estrella central); si hay varias, la mayor.
     Si la figura con más lados no es la roseta (en Málaga, el hueco entre las U), el patrón dice cuántos lados tiene: pat.roseta.
   - Lados del rombo: las dos distancias más cortas entre rosetas (no paralelas; iguales si se puede).
   - Entra cada figura cuyo centro está a menos de media distancia entre rosetas de una roseta elegida,
     o dentro del contorno que forman los centros elegidos (así se llena lo de en medio).
   - Si así las rosetas solo se tocan por un punto (Málaga), también las figuras que hay entre dos rosetas.
   - «Una vuelta más»: también las figuras que tocan por un lado a las de dentro.
   RECORTE.calcular(pat, a, b, vuelta) → { lista: [{ i, d, v, c }], centros, caja: [x0, x1, y0, y1] }
   (i: índice en CARAS.calcular(pat).caras; d: desplazamiento de esa copia; v: vértices ya desplazados). */
const RECORTE = (function () {
  const G = GEO, cache = {};
  const k5 = p => p.x.toFixed(5) + ',' + p.y.toFixed(5);
  const lado = (p, q) => { const a = k5(p), b = k5(q); return a < b ? a + '|' + b : b + '|' + a; };
  // Red de rosetas del patrón: un centro, los dos lados del rombo y la distancia más corta entre rosetas
  function red(pat) {
    if (cache['r' + pat.id]) return cache['r' + pat.id];
    const { caras } = CARAS.calcular(pat), max = pat.roseta || Math.max(...caras.map(c => c.lados));   // pat.roseta: lados de la roseta si no es la figura con más lados (Málaga)
    const est = caras.filter(c => c.lados === max), Amax = Math.max(...est.map(c => c.A)), ce = est.filter(c => c.A > Amax * 0.999);
    const L = Math.max(G.len(pat.rep.v1), G.len(pat.rep.v2)), cen = [];
    for (const d of CARAS.desplazamientos(pat, 4 * L + 2)) ce.forEach(c => cen.push(G.add(c.c, d)));
    const c0 = cen.reduce((p, q) => G.len(p) < G.len(q) - 1e-9 ? p : q);
    const vec = cen.map(c => G.sub(c, c0)).filter(v => G.len(v) > 1e-6).sort((p, q) => G.len(p) - G.len(q) || q.y - p.y);
    // Hacia arriba (o a la derecha): primero el más corto; el otro lado, igual de largo si lo hay (rombo), si no el siguiente
    const arriba = vec.filter(v => v.y > 1e-6 || (Math.abs(v.y) < 1e-6 && v.x > 0));
    const a = arriba[0], noPar = arriba.filter(v => Math.abs(G.crs(a, v)) > 1e-6);
    let b = noPar.find(v => Math.abs(G.len(v) - G.len(a)) < 1e-6) || noPar[0];
    // a, a la izquierda; b, a la derecha (o a como el más vertical)
    const r = G.crs(a, b) < 0 ? { c0, a, b, min: G.len(vec[0]) } : { c0, a: b, b: a, min: G.len(vec[0]) };
    return (cache['r' + pat.id] = r);
  }
  // Contorno convexo de unos puntos (en sentido contrario a las agujas del reloj)
  function casco(P) {
    const p = [...P].sort((u, v) => u.x - v.x || u.y - v.y); if (p.length < 3) return p;
    const cr = (o, a, b) => G.crs(G.sub(a, o), G.sub(b, o)), lo = [], hi = [];
    for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 1e-9) lo.pop(); lo.push(q); }
    for (const q of p.reverse()) { while (hi.length >= 2 && cr(hi[hi.length - 2], hi[hi.length - 1], q) <= 1e-9) hi.pop(); hi.push(q); }
    return lo.slice(0, -1).concat(hi.slice(0, -1));
  }
  function calcular(pat, na, nb, vuelta) {
    na = Math.max(1, Math.round(na) || 1); nb = Math.max(1, Math.round(nb) || 1);
    const k = [pat.id, na, nb, vuelta ? 1 : 0].join('|'); if (cache[k]) return cache[k];
    const { caras } = CARAS.calcular(pat), R = red(pat), rho = R.min / 2 + 1e-6;
    // Rombo centrado lo más posible en el centro del dibujo
    const ini = G.sub(R.c0, G.add(G.mul(R.a, Math.floor((na - 1) / 2)), G.mul(R.b, Math.floor((nb - 1) / 2))));
    const centros = []; for (let i = 0; i < na; i++) for (let j = 0; j < nb; j++) centros.push(G.add(ini, G.add(G.mul(R.a, i), G.mul(R.b, j))));
    const H = casco(centros), enCasco = q => H.length >= 3 && H.every((p, i) => G.crs(G.sub(H[(i + 1) % H.length], p), G.sub(q, p)) >= -1e-9);
    const lejos = Math.max(...centros.map(c => G.len(c))) + 2 * R.min + 2 * Math.max(G.len(pat.rep.v1), G.len(pat.rep.v2));
    const todas = []; for (const d of CARAS.desplazamientos(pat, lejos)) caras.forEach((c, i) => todas.push({ i, d, v: c.v.map(p => G.add(p, d)), c: G.add(c.c, d) }));
    let lista = todas.filter(t => enCasco(t.c) || centros.some(s => G.dist(s, t.c) <= rho));
    if (!unido(lista)) lista = rellenar(lista, todas, centros);
    if (vuelta) {
      const L = new Set(); lista.forEach(t => t.v.forEach((p, i) => L.add(lado(p, t.v[(i + 1) % t.v.length]))));
      const ya = new Set(lista);
      lista = todas.filter(t => ya.has(t) || t.v.some((p, i) => L.has(lado(p, t.v[(i + 1) % t.v.length]))));
    }
    const xs = lista.flatMap(t => t.v.map(p => p.x)), ys = lista.flatMap(t => t.v.map(p => p.y));
    const res = { lista, centros, caja: [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)] };
    return (cache[k] = res);
  }
  // Lados de cada figura (claves) y figuras vecinas por un lado
  const ladosDe = t => t.v.map((p, i) => lado(p, t.v[(i + 1) % t.v.length]));
  function unido(lista) {
    const por = new Map(); lista.forEach((t, i) => ladosDe(t).forEach(k => (por.get(k) || por.set(k, []).get(k)).push(i)));
    const adj = lista.map(() => []); for (const l of por.values()) if (l.length === 2) { adj[l[0]].push(l[1]); adj[l[1]].push(l[0]); }
    const vis = new Set([0]), cola = [0]; while (cola.length) for (const j of adj[cola.pop()]) if (!vis.has(j)) { vis.add(j); cola.push(j); }
    return vis.size === lista.length;
  }
  // Si las rosetas solo se tocan por un punto (Málaga: estrella con su marco), se añaden las figuras que hay entre dos
  // rosetas (tocan por un lado a figuras de dos rosetas distintas) y después las que quedan rodeadas por completo.
  function rellenar(lista, todas, centros) {
    const ros = t => centros.reduce((m, c, i) => G.dist(c, t.c) < G.dist(centros[m], t.c) ? i : m, 0);
    const de = new Map(); lista.forEach(t => ladosDe(t).forEach(k => (de.get(k) || de.set(k, new Set()).get(k)).add(ros(t))));
    const ya = new Set(lista);
    const entre = todas.filter(t => !ya.has(t) && new Set(ladosDe(t).flatMap(k => [...(de.get(k) || [])])).size >= 2);
    entre.forEach(t => ya.add(t));
    const L = new Set(); ya.forEach(t => ladosDe(t).forEach(k => L.add(k)));
    const rodeadas = todas.filter(t => !ya.has(t) && ladosDe(t).every(k => L.has(k)));
    return [...lista, ...entre, ...rodeadas];
  }
  // Lados del contorno: los que solo tiene una figura de dentro (para las pruebas y para el borde)
  function contorno(res) {
    const n = new Map(); res.lista.forEach(t => t.v.forEach((p, i) => { const k = lado(p, t.v[(i + 1) % t.v.length]); n.set(k, (n.get(k) || 0) + 1); }));
    return [...n].filter(([, c]) => c === 1).map(([k]) => k);
  }
  return { red, calcular, contorno, lado };
})();
if (typeof module !== 'undefined') module.exports = RECORTE;
