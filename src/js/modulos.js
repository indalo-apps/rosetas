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
  return { de, comp, det, giro, espejo, ID };
})();
if (typeof module !== 'undefined') module.exports = MODULOS;
