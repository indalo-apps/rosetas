/* ===== El módulo de cada patrón (Rosetas · © 2026 Carlos Moreno Otto) =====
   Además de la pieza del pack, en Teselar se puede ver el mosaico por otras unidades:
   - «bloque»: lo más pequeño que se repite solo desplazándolo, sin girarlo ni darle la vuelta (por traslación).
     En las piezas reflejadas es la pieza y su reflejo juntos; en el Magreb, el cuadrado en punta (media pieza del pack),
     porque el dibujo se repite también en diagonal. En los demás coincide con la pieza.
   - «mínimo»: la parte más pequeña del dibujo; con sus copias giradas y reflejadas se forma la pieza
     (y el mosaico). Sale de las simetrías de la pieza: espejos y giros alrededor de su centro.
   MODULOS.de(pat) → { minimo: { v, ops, frac, texto } | null, bloque: { v, v1, v2, texto } | null }
   ops: matrices [a, b, c, d, e, f] (como en CARAS) que llevan el módulo a cada una de sus copias dentro de la pieza;
   la primera es la identidad. Las pruebas comprueban que las copias llenan la pieza sin huecos ni solapes,
   que el dibujo no cambia con cada una y que el bloque se repite bien. */
const MODULOS = (function () {
  const G = GEO, cache = {};
  const ID = [1, 0, 0, 1, 0, 0];
  const giro = a => { const c = Math.cos(a * G.R), s = Math.sin(a * G.R); return [c, -s, s, c, 0, 0]; };
  // Espejo por la recta que pasa por el centro con dirección a (grados)
  const espejo = a => { const c = Math.cos(2 * a * G.R), s = Math.sin(2 * a * G.R); return [c, s, s, -c, 0, 0]; };
  // m ∘ n (primero n, luego m)
  const comp = (m, n) => [m[0] * n[0] + m[1] * n[2], m[0] * n[1] + m[1] * n[3], m[2] * n[0] + m[3] * n[2], m[2] * n[1] + m[3] * n[3], m[0] * n[4] + m[1] * n[5] + m[4], m[2] * n[4] + m[3] * n[5] + m[5]];
  const det = m => m[0] * m[3] - m[1] * m[2];
  // Recorta un polígono convexo por el semiplano a la izquierda de la recta que pasa por o con dirección u
  function semiplano(v, o, u, izq) {
    const s = p => (izq ? 1 : -1) * G.crs(u, G.sub(p, o)), r = [];
    v.forEach((p, i) => {
      const q = v[(i + 1) % v.length], sp = s(p), sq = s(q);
      if (sp >= -1e-12) r.push(p);
      if ((sp > 1e-12 && sq < -1e-12) || (sp < -1e-12 && sq > 1e-12)) r.push(G.add(p, G.mul(G.sub(q, p), sp / (sp - sq))));
    });
    // quitar puntos repetidos
    return r.filter((p, i) => G.dist(p, r[(i + 1) % r.length]) > 1e-9);
  }
  // Sector entre las direcciones a1 y a2 (grados, a2 − a1 ≤ 180) recortado al polígono convexo v
  const sector = (v, a1, a2) => semiplano(semiplano(v, G.P(0, 0), G.pol(1, a1), true), G.P(0, 0), G.pol(1, a2), false);
  // Grupo diédrico de orden 2n con un espejo en la dirección a0; cíclico de orden n
  const diedrico = (n, a0) => { const o = []; for (let k = 0; k < n; k++) o.push(giro(360 * k / n)); for (let k = 0; k < n; k++) o.push(comp(giro(360 * k / n), espejo(a0))); return o; };
  const ciclico = n => [...Array(n)].map((_, k) => giro(360 * k / n));
  const frac = n => ({ 2: 'la mitad', 3: 'un tercio', 4: 'un cuarto', 6: 'un sexto', 8: 'un octavo', 12: 'un doceavo', 16: 'un dieciseisavo' })[n] || `1/${n}`;
  const txtDiedrico = n => `Es un triángulo, ${frac(2 * n)} de la pieza, entre dos espejos que pasan por el centro. Calcado y dado la vuelta por esos espejos, y girado alrededor del centro, ${2 * n} copias (${n} de ellas reflejadas) forman la pieza.`;
  // Simetrías de cada pieza (medidas en su dibujo; las pruebas lo comprueban): n espejos o giros alrededor del centro
  const SIM = {
    malaga: { tipo: 'd', n: 3, a0: 90, a1: 90 },                 // tres espejos (a 30°, 90° y 150°)
    'alhambra-barca': { tipo: 'd', n: 4, a0: 0, a1: 0 },
    thatta: { tipo: 'c', n: 2, a1: 0 },                          // solo la media vuelta
    karakhanid: { tipo: 'c', n: 2, a1: 0 },
    samarcanda: null,                                            // ninguna: la pieza ya es el módulo mínimo
    'el-cairo': { tipo: 'd', n: 6, a0: 0, a1: 0 },
    magrebi: { tipo: 'magreb' },
    'lisboa-rabat': { tipo: 'd', n: 4, a0: 0, a1: 0 }
  };
  function de(pat) {
    if (cache[pat.id]) return cache[pat.id];
    const s = SIM[pat.id], v = pat.borde.v, refl = !!pat.rep.copias;
    let minimo = null, bloque = null;
    if (s && s.tipo === 'd') minimo = { v: sector(v, s.a1, s.a1 + 180 / s.n), ops: diedrico(s.n, s.a0), frac: 2 * s.n, texto: txtDiedrico(s.n) };
    else if (s && s.tipo === 'c') minimo = { v: sector(v, s.a1, s.a1 + 180), ops: ciclico(2), frac: 2, texto: 'Es media pieza. Girada media vuelta alrededor del centro de la pieza (sin darle la vuelta al papel), forma la otra mitad.' };
    else if (s && s.tipo === 'magreb') {
      // El dibujo se repite también en diagonal, (1, 1): el bloque es el cuadrado en punta |x| + |y| ≤ 1, media pieza.
      // El módulo, un octavo de ese cuadrado; las ocho copias de las esquinas salen del espejo x + y = 1.
      const rombo = [G.P(1, 0), G.P(0, 1), G.P(-1, 0), G.P(0, -1)], D4 = diedrico(4, 0), M = [0, -1, -1, 0, 1, 1];
      minimo = { v: sector(rombo, 0, 45), ops: [...D4, ...D4.map(g => comp(g, M))], frac: 16, texto: 'Es un triángulo, un dieciseisavo de la pieza. Ocho copias alrededor del centro (cuatro reflejadas) forman el cuadrado en punta; las otras ocho llenan las esquinas.' };
      bloque = { v: rombo, v1: G.P(1, 1), v2: G.P(1, -1), texto: 'El dibujo se repite antes de lo que parece: el cuadrado en punta, que es media pieza, se repite desplazándolo en diagonal, sin girarlo ni darle la vuelta.' };
    }
    if (refl) {
      // La pieza y su reflejo, juntas (dos rectángulos lado con lado)
      const todos = [...v, ...v.map(q => CARAS.aplica(pat.rep.copias[1], q))], xs = todos.map(p => p.x), ys = todos.map(p => p.y);
      const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
      bloque = { v: [G.P(x1, y0), G.P(x1, y1), G.P(x0, y1), G.P(x0, y0)], v1: pat.rep.v1, v2: pat.rep.v2, texto: 'El bloque es la pieza y su reflejo, juntas. Se repite solo desplazándolo, sin girarlo ni darle la vuelta: así cubre la pared.' };
    }
    return (cache[pat.id] = { minimo, bloque });
  }
  // Inversa de una matriz [a, b, c, d, e, f]
  const inv = m => { const k = det(m), a = m[3] / k, b = -m[1] / k, c = -m[2] / k, d = m[0] / k; return [a, b, c, d, -(a * m[4] + b * m[5]), -(c * m[4] + d * m[5])]; };
  const dentro = (v, p, tol) => {
    // polígono convexo (en cualquier sentido): p a un lado de todos los lados, con tolerancia
    let pos = 0, neg = 0;
    for (let i = 0; i < v.length; i++) { const a = v[i], b = v[(i + 1) % v.length], c = G.crs(G.sub(b, a), G.sub(p, a)) / G.dist(a, b); if (c > tol) pos++; else if (c < -tol) neg++; }
    return !(pos && neg);
  };
  // Las unidades que forman el mosaico a partir del módulo (o de la pieza, si no tiene módulo): matriz y polígono
  function unidades(pat) {
    const M = de(pat), C = CARAS.copias(pat), ops = M.minimo ? M.minimo.ops : [ID], v = M.minimo ? M.minimo.v : pat.borde.v;
    return { v, lista: C.flatMap(c => ops.map(o => comp(c, o))) };
  }
  // Para cada pieza de Colorear (CARAS.calcular), si es un reflejo: su centro cae en una copia reflejada del módulo
  // (si cae en el borde entre una copia normal y una reflejada, cuenta como normal: suele ser una figura simétrica)
  const REFL = {};
  function reflejadas(pat) {
    if (REFL[pat.id]) return REFL[pat.id];
    const U = unidades(pat), D = CARAS.desplazamientos(pat, 2.5 * Math.max(G.len(pat.rep.v1), G.len(pat.rep.v2))), { caras } = CARAS.calcular(pat);
    return (REFL[pat.id] = caras.map(c => {
      const p = G.P(c.v.reduce((s, q) => s + q.x, 0) / c.v.length, c.v.reduce((s, q) => s + q.y, 0) / c.v.length);
      let normal = false, refl = false;
      for (const d of D) for (const m of U.lista) {
        const q = CARAS.aplica(inv(m), G.sub(p, d));
        if (dentro(U.v, q, 1e-6)) { if (det(m) < 0) refl = true; else normal = true; }
      }
      return refl && !normal;
    }));
  }
  // Recorta el tramo [a, b] a un polígono convexo (Cyrus-Beck); null si queda fuera
  function recorta(v, a, b) {
    const sg = Math.sign(v.reduce((s, p, i) => s + G.crs(p, v[(i + 1) % v.length]), 0)) || 1;
    let t0 = 0, t1 = 1; const d = G.sub(b, a);
    for (let i = 0; i < v.length; i++) {
      const p = v[i], q = v[(i + 1) % v.length], e = G.sub(q, p), num = sg * G.crs(e, G.sub(a, p)), den = sg * G.crs(e, d);
      if (Math.abs(den) < 1e-12) { if (num < -1e-9) return null; continue; }
      const t = -num / den; if (den > 0) t0 = Math.max(t0, t); else t1 = Math.min(t1, t);
      if (t0 > t1 + 1e-12) return null;
    }
    return t1 - t0 < 1e-9 ? null : [G.add(a, G.mul(d, t0)), G.add(a, G.mul(d, t1))];
  }
  // «Cómo se forma»: la unidad (el módulo, o la pieza si no tiene), sus copias con su tinta y lo que forman
  // (la pieza, o la pieza y su reflejo en Samarcanda)
  function formacion(pat) {
    const M = de(pat), base = CARAS.tintaDe(pat);
    if (M.minimo) {
      // Las copias en abanico: primero el módulo y luego por el ángulo de su centro alrededor del centro de la pieza
      // (en el Magreb, primero las ocho de dentro y luego las de las esquinas)
      const cen = m => { const w = M.minimo.v.map(q => CARAS.aplica(m, q)); return G.P(w.reduce((a, q) => a + q.x, 0) / w.length, w.reduce((a, q) => a + q.y, 0) / w.length); };
      const c0 = cen(ID), a0 = Math.atan2(c0.y, c0.x), clave = m => { const c = cen(m); return [Math.round(Math.hypot(c.x, c.y) * 3), ((Math.atan2(c.y, c.x) - a0) % (2 * Math.PI) + 2 * Math.PI + 1e-9) % (2 * Math.PI)]; };
      const ops = M.minimo.ops.slice().sort((x, y) => { const a = clave(x), b = clave(y); return a[0] - b[0] || a[1] - b[1]; });
      return { v: M.minimo.v, ops, marco: pat.borde.v, tinta: base.map(([a, b]) => recorta(M.minimo.v, a, b)).filter(Boolean), que: 'la pieza', unidad: 'el módulo' };
    }
    const C = CARAS.copias(pat); return { v: pat.borde.v, ops: C, marco: M.bloque ? M.bloque.v : pat.borde.v, tinta: base, que: 'el bloque', unidad: 'la pieza' };
  }
  // Cómo se lleva la unidad a cada copia, en palabras (ángulos en sentido contrario a las agujas del reloj, como en matemáticas;
  // en pantalla se dice hacia dónde gira)
  function describe(m) {
    const ang = a => { a = ((Math.round(a) % 360) + 360) % 360; return a > 180 ? a - 360 : a; }, t = Math.hypot(m[4], m[5]) > 1e-9;
    if (det(m) > 0) {
      const a = ang(Math.atan2(m[2], m[0]) / G.R);
      if (!a) return t ? 'desplazada, sin girarla ni darle la vuelta' : 'como está';
      const fr = { 180: 'media vuelta', 90: 'un cuarto de vuelta', 120: 'un tercio de vuelta', 60: 'un sexto de vuelta', 45: 'un octavo de vuelta', 30: 'un doceavo de vuelta' }[Math.abs(a)];
      // giro alrededor de otro punto (Magreb: las copias de las esquinas)
      const A = 1 - m[0], B = -m[1], Cc = -m[2], Dd = 1 - m[3], k = A * Dd - B * Cc, c = G.P((Dd * m[4] - B * m[5]) / k, (A * m[5] - Cc * m[4]) / k), otro = Math.hypot(c.x, c.y) > 1e-7;
      return `girada ${Math.abs(a) === 180 ? 'media vuelta' : `${fr ? fr + ' (' + Math.abs(a) + '°)' : Math.abs(a) + '°'} hacia la ${a > 0 ? 'izquierda' : 'derecha'}`}${otro ? ' alrededor de otro punto (no del centro)' : ''}`;
    }
    const linea = ((Math.round(Math.atan2(m[2], m[0]) / G.R / 2) % 180) + 180) % 180;
    const dir = linea === 0 ? 'horizontal' : linea === 90 ? 'vertical' : `inclinado ${linea > 90 ? 180 - linea : linea}° ${linea > 90 ? 'hacia la izquierda' : 'hacia la derecha'}`;
    // espejo que no pasa por el centro (Magreb: el de x + y = 1, en las esquinas)
    const fuera = t && Math.abs(G.crs(G.pol(1, linea), G.P(m[4], m[5]))) > 1e-9;
    return `reflejada (dada la vuelta) en un espejo ${dir}${fuera ? ' que no pasa por el centro' : ''}`;
  }
  // Simetrías del mosaico: espejos (rectas) y centros de giro (con su orden), dentro de la caja [x0, x1, y0, y1]
  function simetrias(pat, caja) {
    const C = CARAS.copias(pat), M = de(pat), ops = M.minimo ? M.minimo.ops : [ID];
    const cx = (caja[0] + caja[1]) / 2, cy = (caja[2] + caja[3]) / 2, R = 2 * Math.hypot(caja[1] - caja[0], caja[3] - caja[2]) + 2 * Math.max(G.len(pat.rep.v1), G.len(pat.rep.v2));
    const D = CARAS.desplazamientos(pat, R + 2 * Math.hypot(cx, cy));
    const dentroC = (p, m) => p.x >= caja[0] - m && p.x <= caja[1] + m && p.y >= caja[2] - m && p.y <= caja[3] + m;
    const espejos = new Map(), centros = new Map();
    for (const d of D) for (const c of C) for (const o of ops) {
      const m = comp([1, 0, 0, 1, d.x, d.y], comp(c, o)), t = G.P(m[4], m[5]);
      if (det(m) > 0) {
        const a = Math.atan2(m[2], m[0]); if (Math.abs(Math.sin(a / 2)) < 1e-9) continue;
        // centro: (I − L) p = t
        const A = 1 - m[0], B = -m[1], Cc = -m[2], Dd = 1 - m[3], k = A * Dd - B * Cc, p = G.P((Dd * t.x - B * t.y) / k, (A * t.y - Cc * t.x) / k);
        if (!dentroC(p, 1e-6)) continue;
        const n = Math.round(2 * Math.PI / Math.min(Math.abs(a), 2 * Math.PI - Math.abs(a))), key = p.x.toFixed(5) + ',' + p.y.toFixed(5);
        if (!centros.has(key) || centros.get(key).n < n) centros.set(key, { p, n });
      } else {
        const fi = Math.atan2(m[2], m[0]) / 2, u = G.P(Math.cos(fi), Math.sin(fi)), nn = G.P(-u.y, u.x);
        if (Math.abs(G.dot(t, u)) > 1e-7) continue;                       // deslizamiento, no espejo
        const off = G.dot(t, nn) / 2, ang = ((fi / G.R) % 180 + 180) % 180, key = ang.toFixed(3) + '|' + off.toFixed(5);
        if (!espejos.has(key)) espejos.set(key, { p: G.mul(nn, off), u, ang });
      }
    }
    // Espejos recortados a la caja
    const lineas = [];
    for (const e of espejos.values()) {
      const r = recorta([G.P(caja[1], caja[2]), G.P(caja[1], caja[3]), G.P(caja[0], caja[3]), G.P(caja[0], caja[2])], G.add(e.p, G.mul(e.u, -R)), G.add(e.p, G.mul(e.u, R)));
      if (r) lineas.push({ a: r[0], b: r[1], ang: e.ang });
    }
    return { espejos: lineas, centros: [...centros.values()] };
  }
  return { de, comp, det, giro, espejo, ID, inv, reflejadas, recorta, formacion, describe, simetrias, unidades };
})();
if (typeof module !== 'undefined') module.exports = MODULOS;
