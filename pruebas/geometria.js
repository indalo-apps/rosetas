// Pruebas del contenido, sin navegador: geometría de los patrones, repetición de la pieza, piezas para colorear y simetrías.
// Uso: node pruebas/geometria.js
global.GEO = require('../src/dibujo/geometria.js');
const PAT = require('../src/js/patrones.js'), CARAS = require('../src/js/caras.js'), G = GEO;
global.CARAS = CARAS; const RECORTE = require('../src/js/recorte.js'), MODULOS = require('../src/js/modulos.js');
let ok = 0, mal = 0; const fallo = m => { mal++; console.log('✗ ' + m); }, bien = () => ok++;
const comprobar = (c, m) => c ? bien() : fallo(m);
const segsDe = CARAS.segsDe;
const enSeg = ([a, b], p, tol = 1e-6) => { const d = G.sub(b, a), L = G.len(d); if (Math.abs(G.crs(d, G.sub(p, a))) / L > tol) return false; const t = G.dot(G.sub(p, a), d) / (L * L); return t > -1e-6 && t < 1 + 1e-6; };
const enRecta = ([a, b], p, tol = 1e-6) => { const d = G.sub(b, a); return Math.abs(G.crs(d, G.sub(p, a))) / G.len(d) < tol; };
const enCirc = (c, p) => Math.abs(G.dist(c.c, p) - c.r) < 1e-6;
const enArco = (k, p) => { if (Math.abs(G.dist(k.c, p) - k.r) > 1e-6) return false; let a = Math.atan2(p.y - k.c.y, p.x - k.c.x) / G.R; while (a < k.a1 - 1e-6) a += 360; return a <= k.a2 + 1e-6; };
// Número de pasos de cada pack (sin la portada) y lo que se ha juntado en la app
const PASOS = { malaga: 12, 'alhambra-barca': 22, thatta: 25, karakhanid: 16, samarcanda: 29, 'el-cairo': 30, magrebi: 28, 'lisboa-rabat': 30 };
comprobar(PAT.length >= 3, 'Faltan patrones');
for (const pat of PAT) {
  const n = pat.id;
  comprobar(PASOS[n] === pat.pasos.length, `${n}: se esperaban ${PASOS[n]} pasos y hay ${pat.pasos.length}`);
  comprobar(pat.pasos[pat.pasos.length - 1].fin, `${n}: el último paso es «terminado»`);
  comprobar(pat.pasos.some(p => p.rep), `${n}: falta el paso de repetir la pieza`);
  comprobar(pat.borde && pat.rep && pat.radio > 0 && pat.pack && pat.pieza, `${n}: faltan datos (borde, rep, radio, pack o pieza)`);
  let lineas = [], circs = [], arcos = [];
  pat.pasos.forEach((p, k) => {
    comprobar(p.txt && p.txt.length > 10, `${n} paso ${k + 1}: falta el texto`);
    const todo = [...(p.cons || []), ...(p.tinta || [])];
    comprobar(p.fin || p.rep || todo.length > 0 || (p.solo && (p.cuadros || []).length), `${n} paso ${k + 1}: no dibuja nada`);
    // Todo cabe en el dibujo (viewBox de ±vista)
    const h = pat.vista - 0.01;
    for (const e of todo) {
      const pts = e.t === 'c' ? [G.add(e.c, G.P(e.r, e.r)), G.sub(e.c, G.P(e.r, e.r))] : e.t === 'l' ? [e.a, e.b] : e.t === 'k' ? [0, 0.5, 1].map(t => G.add(e.c, G.pol(e.r, e.a1 + (e.a2 - e.a1) * t))) : e.t === 'x' ? [e.p] : e.v;
      for (const q of pts) if (!(Math.abs(q.x) <= h && Math.abs(q.y) <= h) || !isFinite(q.x)) { fallo(`${n} paso ${k + 1}: se sale del dibujo (${q.x.toFixed(3)}, ${q.y.toFixed(3)})`); break; }
    }
    // Cruces marcados y puntos del compás: son cruces de lo ya trazado (o de lo de este paso)
    (p.cons || []).forEach(e => { if (e.t === 'c') circs.push(e); else if (e.t === 'k') arcos.push(e); else if (e.t !== 'x') lineas.push(...segsDe(e)); });
    const marcas = [...(p.cuadros || []), ...(p.compas || [])];
    for (const q of marcas) {
      const propiasT = p.libre ? CARAS.tintaDe(pat) : [];
      const nl = lineas.filter(s => enSeg(s, q)).length + propiasT.filter(s => enSeg(s, q)).length + circs.filter(c => enCirc(c, q)).length + arcos.filter(c => enArco(c, q)).length + (G.len(q) < 1e-9 ? 2 : 0);
      comprobar(nl >= 2, `${n} paso ${k + 1}: el punto marcado (${q.x.toFixed(3)}, ${q.y.toFixed(3)}) no es un cruce`);
    }
    // Rotulador: cada extremo es un cruce de líneas de construcción y cada tramo va por una línea ya trazada
    // En los pasos libres el punto marcado puede ser un cruce con un tramo que se dibuja después: cuenta toda la tinta de la pieza
    const propias = p.libre ? CARAS.tintaDe(pat) : [];
    for (const e of p.tinta || []) for (const s of segsDe(e)) {
      for (const q of s) {
        const nl = lineas.filter(l => enSeg(l, q)).length + circs.filter(c => enCirc(c, q)).length + propias.filter(l => l !== s && enSeg(l, q) && !(G.dist(l[0], s[0]) < 1e-9 && G.dist(l[1], s[1]) < 1e-9)).length;
        // En los pasos «libres» el tramo es una línea nueva que une puntos marcados: su extremo tiene que caer en otra línea
        comprobar(nl >= (p.libre ? 1 : 2), `${n} paso ${k + 1}: el tramo empieza o acaba fuera de un cruce (${q.x.toFixed(4)}, ${q.y.toFixed(4)})`);
      }
      if (p.libre) { const marcados = [...(p.cuadros || []), ...pat.pasos.slice(0, k).flatMap(x => x.cuadros || [])]; comprobar(lineas.some(l => enRecta(l, s[0]) && enRecta(l, s[1])) || marcados.filter(q => enRecta(s, q)).length >= 2, `${n} paso ${k + 1}: un tramo libre no pasa por dos puntos marcados ni va por una línea de lápiz`); }
      if (!p.libre) comprobar(lineas.some(l => enRecta(l, s[0]) && enRecta(l, s[1])), `${n} paso ${k + 1}: un tramo de rotulador no va por ninguna línea de lápiz`);
    }
    (p.tinta || []).forEach(e => lineas.push(...segsDe(e)));
  });
  // La tinta queda dentro de la pieza
  const tinta = CARAS.tintaDe(pat), B = segsDe(pat.borde);
  const dentroPieza = q => { let s = 0; for (const [a, b] of B) s = s || 0, s += Math.sign(G.crs(G.sub(b, a), G.sub(q, a)) + 1e-9); return Math.abs(s) === B.length; };
  for (const [a, b] of tinta) for (const q of [a, b, G.mul(G.add(a, b), 0.5)]) comprobar(dentroPieza(q), `${n}: un tramo se sale de la pieza (${q.x.toFixed(4)}, ${q.y.toFixed(4)})`);
  // Al repetir la pieza, ninguna línea se queda cortada: en el mosaico, cada extremo de tramo enlaza con otro tramo
  // (se miran los extremos de las piezas cercanas al centro, con todas las piezas de alrededor)
  const todoM = CARAS.desplazamientos(pat, 5).flatMap(d => CARAS.motivo(pat).map(([a, b]) => [G.add(a, d), G.add(b, d)]));
  let sueltos = 0, total = 0;
  for (const [a, b] of todoM) for (const q of [a, b]) {
    if (G.len(q) > 1.6) continue; total++;
    const n2 = todoM.filter(s => enSeg(s, q, 1e-7)).length;
    if (n2 < 2) sueltos++;
  }
  comprobar(total > 0 && sueltos === 0, `${n}: al repetir la pieza, ${sueltos} de ${total} extremos se quedan sueltos`);
  // Las copias de la pieza tapan justo el plano al repetirlas (área de las copias = |v1 × v2|)
  const areaBorde = CARAS.bordes(pat).length * Math.abs(B.reduce((s, [a, b]) => s + G.crs(a, b) / 2, 0));
  comprobar(Math.abs(areaBorde - CARAS.area(pat)) < 1e-9, `${n}: la pieza no tapa justo el plano al repetirla (${areaBorde} frente a ${CARAS.area(pat)})`);
  // Simetría de la pieza terminada: girada, cae sobre sí misma
  let fuera = 0;
  for (const [a, b] of tinta) for (const t of [0.13, 0.5, 0.87]) { const q = G.rotP(G.add(a, G.mul(G.sub(b, a), t)), pat.giro); if (!tinta.some(s => enSeg(s, q, 1e-5))) fuera++; }
  comprobar(fuera === 0, `${n}: la pieza no se repite al girarla ${pat.giro}° (${fuera} puntos fuera)`);
  // Piezas para colorear: cubren justo una pieza de la repetición, y son bastantes
  const { caras, ngrupos } = CARAS.calcular(pat), A = caras.reduce((s, c) => s + c.A, 0);
  comprobar(Math.abs(A - CARAS.area(pat)) < 1e-6, `${n}: las piezas para colorear no cubren el mosaico (${A.toFixed(6)} frente a ${CARAS.area(pat).toFixed(6)})`);
  comprobar(caras.length >= 5 && ngrupos >= 3, `${n}: pocas piezas para colorear (${caras.length}, ${ngrupos} tipos)`);
  comprobar(caras.every(c => c.v.length >= 3 && c.A > 1e-4), `${n}: hay alguna pieza para colorear degenerada`);
}
// Medidas conocidas
const P = id => PAT.find(p => p.id === id);
{ // Alhambra: radio OC y las coincidencias exactas de la construcción
  const p = P('alhambra-barca'), r = p.pasos[10].cons.find(e => e.t === 'c').r, a = r * Math.sin(22.5 * G.R), b = r * Math.cos(22.5 * G.R);
  comprobar(Math.abs(r - 0.341279) < 1e-6, `Alhambra: el radio OC debe ser 0,3413 del radio de partida (sale ${r})`);
  comprobar(Math.abs(2 * b - a - 0.5) < 1e-12, 'Alhambra: la paralela desde la pestaña debe pasar por el lado del cuadrado del centro');
  comprobar(Math.abs(a - (Math.SQRT2 - 1) * b) < 1e-12, 'Alhambra: la tapa de la pestaña cae en el lado del octógono');
}
{ // Málaga: las paralelas a los lados del hexágono se apartan de él lo mismo que las parejas del centro
  const p = P('malaga'), xs = p.pasos[6].cons.map(l => Math.abs(G.crs(G.sub(l.b, l.a), l.a)) / G.dist(l.a, l.b));
  comprobar(xs.every(x => Math.abs(x - (Math.sqrt(3) / 2 - Math.sqrt(3) / 12)) < 1e-9), 'Málaga: las paralelas del paso 7 están mal colocadas');
}
// 1.10 · Recortar por rosetas en rombo (Teselar): figuras de dentro, contorno cerrado y rombo de Thatta
for (const pat of PAT) {
  const n = pat.id, { caras } = CARAS.calcular(pat), max = pat.roseta || Math.max(...caras.map(c => c.lados));
  for (const [a, b] of [[1, 1], [2, 2], [3, 2]]) {
    const R = RECORTE.calcular(pat, a, b, false), V = RECORTE.calcular(pat, a, b, true);
    comprobar(R.centros.length === a * b, `${n} ${a}×${b}: ${R.centros.length} rosetas`);
    // En cada centro hay una estrella central (la figura con más lados), y está dentro
    comprobar(R.centros.every(c => R.lista.some(t => caras[t.i].lados === max && G.dist(t.c, c) < 1e-6)), `${n} ${a}×${b}: falta la estrella de alguna roseta`);
    // Sin figuras repetidas
    const ks = new Set(R.lista.map(t => t.i + '|' + t.d.x.toFixed(6) + ',' + t.d.y.toFixed(6)));
    comprobar(ks.size === R.lista.length, `${n} ${a}×${b}: figuras repetidas`);
    // Contorno cerrado: cada vértice del contorno sale en un número par de lados
    const g = new Map(); RECORTE.contorno(R).forEach(k => k.split('|').forEach(v => g.set(v, (g.get(v) || 0) + 1)));
    comprobar(g.size > 0 && [...g.values()].every(x => x % 2 === 0), `${n} ${a}×${b}: el contorno no se cierra`);
    // Las rosetas de un rombo con más de una tocan: una sola pieza, sin islas
    const vec = new Map(); R.lista.forEach((t, i) => t.v.forEach((p, j) => { const k = RECORTE.lado(p, t.v[(j + 1) % t.v.length]); (vec.get(k) || vec.set(k, []).get(k)).push(i); }));
    const vis = new Set([0]), cola = [0]; const adj = R.lista.map(() => []); for (const l of vec.values()) if (l.length === 2) { adj[l[0]].push(l[1]); adj[l[1]].push(l[0]); }
    while (cola.length) for (const j of adj[cola.pop()]) if (!vis.has(j)) { vis.add(j); cola.push(j); }
    comprobar(vis.size === R.lista.length, `${n} ${a}×${b}: el recorte sale en trozos sueltos (${vis.size} de ${R.lista.length})`);
    comprobar(V.lista.length > R.lista.length && R.lista.every(t => V.lista.includes(t) || V.lista.some(u => u.i === t.i && G.dist(u.d, t.d) < 1e-6)), `${n} ${a}×${b}: «una vuelta más» no añade figuras alrededor`);
  }
}
{
  // Thatta en 2 × 2: rombo con las rosetas arriba, abajo, a la izquierda y a la derecha (alto/ancho = tan 54°)
  const c = RECORTE.calcular(PAT.find(p => p.id === 'thatta'), 2, 2, false).centros, xs = c.map(p => p.x), ys = c.map(p => p.y);
  const an = Math.max(...xs) - Math.min(...xs), al = Math.max(...ys) - Math.min(...ys);
  comprobar(Math.abs(al / an - Math.tan(54 * Math.PI / 180)) < 1e-6 && c.filter(p => Math.abs(p.x - (Math.max(...xs) + Math.min(...xs)) / 2) < 1e-6).length === 2, `Thatta: el rombo 2 × 2 no tiene la forma esperada (${(al / an).toFixed(3)})`);
}
// 1.11 · Módulos (Teselar): el mínimo llena la pieza con sus copias sin huecos ni solapes y no cambia el dibujo;
// el bloque se repite por traslación y el dibujo no cambia al desplazarlo; Samarcanda no tiene simetrías dentro de la pieza
{
  const areaP = v => Math.abs(v.reduce((s, p, i) => s + G.crs(p, v[(i + 1) % v.length]), 0) / 2);
  const dentroP = (v, p) => { let c = false; for (let i = 0, j = v.length - 1; i < v.length; j = i++) { const a = v[i], b = v[j]; if ((a.y > p.y) !== (b.y > p.y) && p.x < (b.x - a.x) * (p.y - a.y) / (b.y - a.y) + a.x) c = !c; } return c; };
  const muestras = segs => segs.flatMap(([a, b]) => { const n = Math.max(2, Math.ceil(G.dist(a, b) / 0.02)); return [...Array(n + 1)].map((_, i) => G.add(a, G.mul(G.sub(b, a), i / n))); });
  const sobre = (S, p) => S.some(([a, b]) => { const d = G.sub(b, a), L = G.len(d); if (L < 1e-12 || Math.abs(G.crs(d, G.sub(p, a))) / L > 1e-5) return false; const t = G.dot(G.sub(p, a), d) / (L * L); return t > -1e-5 && t < 1 + 1e-5; });
  const tieneMod = {}, tieneBloque = {};
  for (const pat of PAT) {
    const n = pat.id, M = MODULOS.de(pat), base = CARAS.motivo(pat), A = areaP(pat.borde.v);
    const todo = CARAS.desplazamientos(pat, 6).flatMap(d => base.map(([a, b]) => [G.add(a, d), G.add(b, d)]));
    const cerca = (p, r) => todo.filter(([a, b]) => Math.min(G.dist(a, p), G.dist(b, p), 9) < r + G.dist(a, b));
    tieneMod[n] = !!M.minimo; tieneBloque[n] = !!M.bloque;
    if (M.minimo) {
      const { v, ops } = M.minimo, imgs = ops.map(o => v.map(q => CARAS.aplica(o, q)));
      comprobar(Math.abs(areaP(v) * ops.length - A) < 1e-9, `${n}: el módulo mínimo no mide 1/${ops.length} de la pieza`);
      comprobar(imgs.every(w => w.every(q => dentroP(pat.borde.v, G.add(G.mul(q, 0.999), G.mul(G.P(0, 0), 0.001))) || pat.borde.v.some((a, i) => { const b = pat.borde.v[(i + 1) % pat.borde.v.length]; return Math.abs(G.crs(G.sub(b, a), G.sub(q, a))) / G.dist(a, b) < 1e-9; }))), `${n}: una copia del módulo se sale de la pieza`);
      // Puntos al azar de la pieza: cada uno, en una sola copia
      let malos = 0; const xs = pat.borde.v.map(p => p.x), ys = pat.borde.v.map(p => p.y);
      for (let k = 0; k < 400; k++) { const p = G.P(Math.min(...xs) + Math.random() * (Math.max(...xs) - Math.min(...xs)), Math.min(...ys) + Math.random() * (Math.max(...ys) - Math.min(...ys))); if (!dentroP(pat.borde.v, p)) continue; if (imgs.filter(w => dentroP(w, p)).length !== 1) malos++; }
      comprobar(malos < 3, `${n}: las copias del módulo dejan huecos o se solapan (${malos} puntos)`);
      // Cada copia deja el dibujo igual: las líneas del módulo, llevadas a cada copia, caen sobre el dibujo
      for (const o of ops) { const mal1 = muestras(base).filter(p => dentroP(v, p)).map(p => CARAS.aplica(o, p)).filter(p => !sobre(cerca(p, 0.05), p)).length; comprobar(mal1 === 0, `${n}: con una copia del módulo el dibujo cambia (${mal1} puntos)`); }
      comprobar(Math.abs(MODULOS.det(ops[0]) - 1) < 1e-12 && ops[0][4] === 0 && ops[0][1] === 0, `${n}: la primera copia del módulo no es él mismo`);
    }
    if (M.bloque) {
      const { v, v1, v2 } = M.bloque;
      comprobar(Math.abs(areaP(v) - Math.abs(G.crs(v1, v2))) < 1e-9, `${n}: el bloque no mide lo que su red`);
      for (const t of [v1, v2]) { const mal1 = muestras(base).map(p => G.add(p, t)).filter(p => !sobre(cerca(p, 0.05), p)).length; comprobar(mal1 === 0, `${n}: al desplazar el bloque el dibujo cambia (${mal1} puntos)`); }
    }
  }
  comprobar(PAT.every(p => tieneMod[p.id] || tieneBloque[p.id]), 'Algún patrón no tiene otro módulo que elegir');
  comprobar(!tieneMod.samarcanda && tieneBloque.samarcanda && tieneBloque.thatta && tieneBloque.magrebi && !tieneBloque.malaga, 'Módulos: Samarcanda, Thatta, el Magreb o Málaga no tienen lo esperado');
  // Samarcanda: ninguna simetría dentro de la pieza (por eso la pieza ya es el módulo mínimo)
  const sam = PAT.find(p => p.id === 'samarcanda'), ts = CARAS.tintaDe(sam), ms = muestras(ts);
  for (const o of [MODULOS.giro(180), MODULOS.espejo(0), MODULOS.espejo(90)]) comprobar(ms.some(p => !sobre(ts, CARAS.aplica(o, p))), 'Samarcanda: la pieza tiene una simetría y el módulo mínimo sería más pequeño');
}
// ---- Piezas vecinas y colores sin choques (kit 1.1) ----
{
  const V = require('../src/dibujo/vecinas.js'), fs = require('fs'), ctx = {};
  new Function('ctx', fs.readFileSync(__dirname + '/../src/dibujo/paletas.js', 'utf8') + ';ctx.PALETAS = PALETAS;')(ctx);
  new Function('ctx', fs.readFileSync(__dirname + '/../src/dibujo/acuarela.js', 'utf8') + ';ctx.ACUARELA = ACUARELA;')(ctx);
  const par = (a, b) => a !== b && Math.abs(ctx.ACUARELA.claridad(a) - ctx.ACUARELA.claridad(b)) < 15;
  for (const pat of PAT) {
    const n = pat.id, { caras } = CARAS.calcular(pat), pv = caras.map(c => c.vec);
    // Vecinas de ida y vuelta, y que de verdad comparten un lado (en alguna copia del mosaico)
    comprobar(pv.every((l, i) => l.length && l.every(j => pv[j].includes(i))), `${n}: las piezas vecinas no son de ida y vuelta o hay una pieza sin vecinas`);
    const D = CARAS.desplazamientos(pat, 4), solapan = (a, b, c, e) => { const u = G.sub(b, a), L = G.len(u), dl = q => Math.abs(G.crs(u, G.sub(q, a))) / L, t = q => G.dot(G.sub(q, a), u) / L / L; return dl(c) < 1e-6 && dl(e) < 1e-6 && Math.min(1, Math.max(t(c), t(e))) - Math.max(0, Math.min(t(c), t(e))) > 1e-6; };
    const comparte = (i, j) => { const A = caras[i].v; return D.some(d => { const B = caras[j].v.map(q => G.add(q, d)); return A.some((a, x) => B.some((b, y) => solapan(a, A[(x + 1) % A.length], b, B[(y + 1) % B.length]))); }); };
    comprobar(pv.every((l, i) => l.every(j => comparte(i, j))), `${n}: dos piezas «vecinas» no comparten ningún lado`);
    for (const regla of ['familia', 'vecinas']) {
      const U = V.unidades(caras, pv, regla), m = V.minimo(U);
      comprobar(m.exacto && m.k >= 2 && m.k <= 6, `${n}/${regla}: no se sabe cuántos colores hacen falta (${m.k})`);
      comprobar(!V.repartir(U, ['#000000', '#111111', '#222222', '#333333', '#444444', '#555555'].slice(0, m.k - 1)), `${n}/${regla}: se reparte con menos colores del mínimo`);
      // Cada paleta con colores suficientes: reparto sin ningún choque (salvo los que no se pueden evitar)
      for (const P of ctx.PALETAS) {
        const cs = [...new Set(P.c.map(x => x[1]))]; if (cs.length < m.k) continue;
        const r = V.repartir(U, cs, { parecido: par, estricto: true }) || V.repartir(U, cs);
        comprobar(!!r, `${n}/${regla}: la paleta ${P.n} no reparte sin choques`); if (!r) continue;
        const cols = {}; caras.forEach((c, i) => cols[i] = r[U.de[i]]);
        const ch = V.choques(cols, pv).filter(([i, j]) => U.de[i] !== U.de[j]);
        comprobar(!ch.length, `${n}/${regla}: la paleta ${P.n} deja ${ch.length} choques`);
      }
      // «Arreglar choques» en un coloreado al azar con los colores justos: no queda ninguno y cambia menos de la mitad
      const cs = ['#20304a', '#e8dcc0', '#b0462c', '#7a9a6a', '#d9a520', '#5a2a4a'].slice(0, Math.max(m.k, 3)), cols = {};
      let s = 11; const az = () => (s = (s * 16807) % 2147483647) / 2147483647;
      const r0 = V.repartir(U, cs); caras.forEach((c, i) => cols[i] = r0[U.de[i]]);
      const toc = [...new Set(caras.map((c, i) => U.de[i]))].filter(() => az() < 0.25), mal1 = new Set(toc);
      caras.forEach((c, i) => { if (mal1.has(U.de[i])) { const j = pv[i].find(q => U.de[q] !== U.de[i]); if (j !== undefined) cols[i] = cols[j]; } });
      const R = V.arreglar(cols, pv, i => U.de[i], cs, par), quedan = R.quedan.filter(([i, j]) => U.de[i] !== U.de[j]);
      comprobar(!quedan.length, `${n}/${regla}: «Arreglar choques» deja ${quedan.length} choques`);
      const nu = new Set(R.cambiados.map(i => U.de[i])).size;
      comprobar(nu <= Math.max(2, 2 * toc.length), `${n}/${regla}: «Arreglar choques» cambia demasiadas familias (${nu}; se estropearon ${toc.length})`);
    }
  }
  const sam = PAT.find(p => p.id === 'samarcanda'), Us = V.unidades(CARAS.calcular(sam).caras, CARAS.calcular(sam).caras.map(c => c.vec), 'familia');
  comprobar(Us.juntas.length > 0 && Us.inevitables.length > 0, 'Samarcanda: deberían salir piezas iguales que se tocan');
}
// 1.15 · Simetrías, «Cómo se forma» y reflejos: cada espejo y cada centro de giro dejan el dibujo igual; las copias de
// «Cómo se forma» son las del módulo, con la tinta dentro del módulo; las piezas reflejadas son las de una copia dada la vuelta
{
  const muestras2 = segs => segs.flatMap(([a, b]) => { const n = Math.max(2, Math.ceil(G.dist(a, b) / 0.03)); return [...Array(n + 1)].map((_, i) => G.add(a, G.mul(G.sub(b, a), i / n))); });
  const sobre2 = (S, p) => S.some(([a, b]) => { const d = G.sub(b, a), L = G.len(d); if (L < 1e-12 || Math.abs(G.crs(d, G.sub(p, a))) / L > 1e-5) return false; const t = G.dot(G.sub(p, a), d) / (L * L); return t > -1e-5 && t < 1 + 1e-5; });
  const esperado = { malaga: [3, [3]], 'alhambra-barca': [4, [2, 4]], thatta: [2, [2]], karakhanid: [2, [2]], samarcanda: [1, []], 'el-cairo': [6, [2, 3, 6]], magrebi: [4, [2, 4]], 'lisboa-rabat': [4, [2, 4]] };
  for (const pat of PAT) {
    const n = pat.id, base = CARAS.motivo(pat), todo = CARAS.desplazamientos(pat, 7).flatMap(d => base.map(([a, b]) => [G.add(a, d), G.add(b, d)]));
    const cerca = p => todo.filter(([a, b]) => Math.hypot(Math.min(a.x, b.x) - p.x, 0) < 9 && G.dist(a, p) + G.dist(b, p) < G.dist(a, b) + 0.2);
    const S = MODULOS.simetrias(pat, [-1.2, 1.2, -1.2, 1.2]), cen = muestras2(CARAS.tintaDe(pat));
    const dirs = new Set(S.espejos.map(e => Math.round(e.ang) % 180)).size, ords = [...new Set(S.centros.map(c => c.n))].sort((a, b) => a - b);
    comprobar(dirs === esperado[n][0] && JSON.stringify(ords) === JSON.stringify(esperado[n][1]), `${n}: simetrías inesperadas (${dirs} direcciones de espejo, giros ${ords})`);
    // Cada espejo (y cada centro, con su giro más pequeño) deja el dibujo igual
    let malas = 0;
    for (const e of S.espejos.slice(0, 6)) { const u = G.sub(e.b, e.a), L = G.len(u), uu = G.mul(u, 1 / L); for (const p of cen) { const w = G.sub(p, e.a), q = G.sub(G.mul(uu, 2 * G.dot(w, uu)), w), r = G.add(e.a, q); if (!sobre2(cerca(r), r)) { malas++; break; } } }
    for (const c of S.centros.slice(0, 6)) { const a = 2 * Math.PI / c.n; for (const p of cen) { const w = G.sub(p, c.p), r = G.add(c.p, G.P(w.x * Math.cos(a) - w.y * Math.sin(a), w.x * Math.sin(a) + w.y * Math.cos(a))); if (!sobre2(cerca(r), r)) { malas++; break; } } }
    comprobar(malas === 0, `${n}: ${malas} espejos o centros de giro cambian el dibujo`);
    // «Cómo se forma»: la primera copia es la unidad; las copias son las del módulo (o la pieza y su reflejo); la tinta, dentro
    const F = MODULOS.formacion(pat), M = MODULOS.de(pat);
    comprobar(F.ops.length === (M.minimo ? M.minimo.ops.length : CARAS.copias(pat).length) && F.ops[0].every((x, i) => Math.abs(x - MODULOS.ID[i]) < 1e-12), `${n}: «Cómo se forma» no empieza por la unidad o le faltan copias`);
    comprobar(F.tinta.length > 0 && F.tinta.every(([a, b]) => [a, b].every(q => F.v.some((v0, i) => true) && Math.abs(q.x) < 3 && Math.abs(q.y) < 3)), `${n}: «Cómo se forma» sin tinta`);
    if (M.minimo) { const dentroM = q => { let pos = 0, neg = 0; F.v.forEach((a, i) => { const b = F.v[(i + 1) % F.v.length], c = G.crs(G.sub(b, a), G.sub(q, a)); if (c > 1e-7) pos++; else if (c < -1e-7) neg++; }); return !(pos && neg); }; comprobar(F.tinta.every(([a, b]) => dentroM(a) && dentroM(b)), `${n}: la tinta del módulo se sale del módulo`); }
    // Reflejadas: en las piezas reflejadas (Thatta, Karakhanid, Samarcanda), las de la copia dada la vuelta
    const R = MODULOS.reflejadas(pat), { caras } = CARAS.calcular(pat);
    comprobar(R.length === caras.length, `${n}: reflejadas no da una respuesta por pieza`);
    if (n === 'samarcanda') comprobar(R.filter(Boolean).length > 0.3 * R.length, 'Samarcanda: casi ninguna pieza sale reflejada');
  }
  comprobar(PAT.every(p => MODULOS.describe(MODULOS.ID) === 'como está'), 'describe: la identidad');
  comprobar(/media vuelta/.test(MODULOS.describe(MODULOS.giro(180))) && /espejo vertical/.test(MODULOS.describe(MODULOS.espejo(90))), 'describe: giro o espejo mal dicho');
}
console.log(`${ok} comprobaciones bien, ${mal} mal`);
process.exit(mal ? 1 : 0);
