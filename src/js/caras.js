/* ===== Mosaico y piezas para colorear (Rosetas · © 2026 Carlos Moreno Otto) =====
   La pieza se repite con los desplazamientos rep.v1 y rep.v2. Para colorear se juntan las líneas de rotulador
   de la pieza y de sus vecinas, se parten en sus cruces, se hace un grafo plano y se recorren sus caras.
   De cada cara se guarda una sola copia: la que tiene el centro dentro de la pieza de referencia
   (coordenadas en v1, v2 entre -½ y ½). Así una figura que pasa de una pieza a otra se pinta entera.
   Las piezas iguales (misma área, perímetro y número de lados) se agrupan para pintarlas a la vez. */
const CARAS = (function () {
  const G = GEO, cache = {};
  const segsDe = e => e.t === 'l' ? [[e.a, e.b]] : e.t === 'p' ? e.v.slice(0, e.z ? e.v.length : e.v.length - 1).map((p, i) => [p, e.v[(i + 1) % e.v.length]]) : [];
  const tintaDe = pat => pat.pasos.flatMap(p => (p.tinta || []).flatMap(segsDe));
  // Copias de la pieza dentro de cada repetición: [a, b, c, d, e, f] → (a·x + b·y + e, c·x + d·y + f). Sin copias, solo la pieza.
  const copias = pat => pat.rep.copias || [[1, 0, 0, 1, 0, 0]];
  const aplica = (m, q) => G.P(m[0] * q.x + m[1] * q.y + m[4], m[2] * q.x + m[3] * q.y + m[5]);
  const motivo = pat => copias(pat).flatMap(m => tintaDe(pat).map(([a, b]) => [aplica(m, a), aplica(m, b)]));
  const bordes = pat => copias(pat).map(m => G.poli(pat.borde.v.map(q => aplica(m, q)), true));
  // Desplazamientos i·v1 + j·v2 cuyo centro queda a menos de «radio» del centro
  function desplazamientos(pat, radio) {
    const { v1, v2 } = pat.rep, o = [], n = Math.ceil(radio / Math.min(G.len(v1), G.len(v2))) + 2;
    for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) { const d = G.add(G.mul(v1, i), G.mul(v2, j)); if (G.len(d) <= radio) o.push(d); }
    return o.sort((a, b) => G.len(a) - G.len(b));
  }
  // Coordenadas de q en la base v1, v2
  function enBase(pat, q) {
    const { v1, v2 } = pat.rep, d = G.crs(v1, v2);
    return [G.crs(q, v2) / d, G.crs(v1, q) / d];
  }
  function calcular(pat) {
    if (cache[pat.id]) return cache[pat.id];
    const base = motivo(pat), alcance = 2.2 * Math.max(G.len(pat.rep.v1), G.len(pat.rep.v2));
    const S = desplazamientos(pat, alcance).flatMap(d => base.map(([a, b]) => [G.add(a, d), G.add(b, d)]));
    const E = 1e-9, pts = [], rej = new Map();
    const id = p => {
      const gx = Math.round(p.x * 1e5), gy = Math.round(p.y * 1e5);
      for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (const i of rej.get((gx + dx) + ',' + (gy + dy)) || []) if (G.dist(pts[i], p) < 1e-7) return i;
      const i = pts.length; pts.push(p); const k = gx + ',' + gy; (rej.get(k) || rej.set(k, []).get(k)).push(i); return i;
    };
    // Caja de cada tramo para no comparar los que están lejos
    const caja = S.map(([a, b]) => [Math.min(a.x, b.x) - 1e-7, Math.max(a.x, b.x) + 1e-7, Math.min(a.y, b.y) - 1e-7, Math.max(a.y, b.y) + 1e-7]);
    const aristas = new Set(), vec = new Map();
    for (let i = 0; i < S.length; i++) {
      const [a, b] = S[i], d = G.sub(b, a), ts = [0, 1], L2 = G.dot(d, d), ci = caja[i];
      for (let j = 0; j < S.length; j++) {
        if (i === j) continue; const cj = caja[j];
        if (cj[0] > ci[1] || cj[1] < ci[0] || cj[2] > ci[3] || cj[3] < ci[2]) continue;
        const [c, f] = S[j], e = G.sub(f, c), den = G.crs(d, e), w = G.sub(c, a);
        if (Math.abs(den) < 1e-12) {
          if (Math.abs(G.crs(w, d)) / Math.sqrt(L2) < 1e-9) for (const q of [c, f]) { const t = G.dot(G.sub(q, a), d) / L2; if (t > E && t < 1 - E) ts.push(t); }
          continue;
        }
        const t = G.crs(w, e) / den, u = G.crs(w, d) / den;
        if (t > -1e-9 && t < 1 + 1e-9 && u > -1e-9 && u < 1 + 1e-9) ts.push(Math.min(1, Math.max(0, t)));
      }
      ts.sort((x, y) => x - y);
      for (let k = 0; k < ts.length - 1; k++) {
        if (ts[k + 1] - ts[k] < 1e-9) continue;
        const u = id(G.add(a, G.mul(d, ts[k]))), v = id(G.add(a, G.mul(d, ts[k + 1])));
        if (u === v) continue;
        const key = u < v ? u + '-' + v : v + '-' + u; if (aristas.has(key)) continue; aristas.add(key);
        (vec.get(u) || vec.set(u, []).get(u)).push(v); (vec.get(v) || vec.set(v, []).get(v)).push(u);
      }
    }
    const ang = (u, v) => Math.atan2(pts[v].y - pts[u].y, pts[v].x - pts[u].x);
    for (const [u, l] of vec) l.sort((p, q) => ang(u, p) - ang(u, q));
    const visto = new Set(), caras = [], lado = new Map(), todas = [];
    for (const [u0, l0] of vec) for (const v0 of l0) {
      if (visto.has(u0 + '>' + v0)) continue;
      const ciclo = []; let u = u0, v = v0, guard = 0;
      while (!visto.has(u + '>' + v) && guard++ < 100000) {
        visto.add(u + '>' + v); ciclo.push(u);
        const l = vec.get(v), i = l.indexOf(u), w = l[(i - 1 + l.length) % l.length];
        u = v; v = w;
      }
      let A = 0, per = 0, cx = 0, cy = 0;
      for (let k = 0; k < ciclo.length; k++) { const p = pts[ciclo[k]], q = pts[ciclo[(k + 1) % ciclo.length]], cr = G.crs(p, q); A += cr / 2; per += G.dist(p, q); cx += (p.x + q.x) * cr; cy += (p.y + q.y) * cr; }
      if (A < 1e-7) continue;
      const c = G.P(cx / (6 * A), cy / (6 * A)), [s, t] = enBase(pat, c);
      // Para las vecinas: cada lado (u > v) recuerda su cara y cada cara, la copia de referencia que le corresponde
      const ks = Math.floor(s + 0.5 + 1e-7), kt = Math.floor(t + 0.5 + 1e-7), F = { c, ref: null, red: G.sub(c, G.add(G.mul(pat.rep.v1, ks), G.mul(pat.rep.v2, kt))) };
      todas.push(F); ciclo.forEach((a, k) => lado.set(a + '>' + ciclo[(k + 1) % ciclo.length], F));
      // Solo la copia de la pieza de referencia (medio abierto: [-½, ½) en cada dirección)
      if (ks !== 0 || kt !== 0) continue;
      F.ref = { v: ciclo.map(i => pts[i]), A, per, c }; caras.push(F.ref);
    }
    // Piezas vecinas (comparten un lado), también a través del borde de la pieza: cada copia se lleva a la suya.
    // Una pieza puede tocar su propia copia (entonces es vecina de sí misma). Solo cuentan los lados lejos del borde de la zona calculada.
    const clave = p => Math.round(p.x * 1e4) + ',' + Math.round(p.y * 1e4), REF = new Map();
    for (const x of caras) REF.set(clave(x.c), x);
    const refDe = F => F.ref || REF.get(clave(F.red)) || caras.find(x => G.dist(x.c, F.red) < 1e-6) || null;
    caras.forEach(x => { x.vecS = new Set(); });
    for (const [k, F] of lado) {
      const [u, v] = k.split('>').map(Number); if (u > v) continue;
      const H = lado.get(v + '>' + u); if (!H || G.len(G.mul(G.add(pts[u], pts[v]), 0.5)) > alcance * 0.6) continue;
      const a = refDe(F), b = refDe(H); if (!a || !b) continue;
      a.vecS.add(b); b.vecS.add(a);
    }
    // Quitar vértices en línea recta (para contar lados) y agrupar piezas iguales
    const grupos = new Map();
    caras.forEach(c => {
      const v = c.v, lados = v.filter((p, i) => { const a = v[(i - 1 + v.length) % v.length], b = v[(i + 1) % v.length]; return Math.abs(G.crs(G.sub(p, a), G.sub(b, p))) > 1e-9; }).length;
      c.lados = lados;
      const k = c.A.toFixed(4) + '|' + c.per.toFixed(3) + '|' + Math.min(lados, 99);
      if (!grupos.has(k)) grupos.set(k, grupos.size); c.g = grupos.get(k);
      const xs = v.map(p => p.x), ys = v.map(p => p.y); c.caja = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    });
    // Orden para el teclado: del centro hacia fuera y en el sentido de las agujas del reloj desde arriba
    caras.forEach(c => { c.r = G.len(c.c); c.th = (Math.PI / 2 - Math.atan2(c.c.y, c.c.x) + 4 * Math.PI) % (2 * Math.PI); });
    caras.sort((a, b) => Math.round(a.r * 40) - Math.round(b.r * 40) || a.th - b.th);
    caras.forEach(x => { x.vec = [...x.vecS].map(y => caras.indexOf(y)).sort((p, q) => p - q); delete x.vecS; });
    const res = { caras, ngrupos: grupos.size };
    cache[pat.id] = res; return res;
  }
  // Área de la pieza de referencia (para las pruebas): |v1 × v2|
  const area = pat => Math.abs(G.crs(pat.rep.v1, pat.rep.v2));
  return { calcular, desplazamientos, enBase, tintaDe, motivo, bordes, segsDe, area, copias, aplica };
})();
if (typeof module !== 'undefined') module.exports = CARAS;
