/* ===== Los patrones de Samira Mian, paso a paso (Rosetas · © 2026 Carlos Moreno Otto) =====
   Cada patrón es una pieza (hexágono, rombo o rectángulo) que se repite para formar el mosaico.
   Cada paso: txt (qué hacer), cons (líneas de construcción, a lápiz), tinta (líneas del dibujo, a rotulador),
   cuadros (cruces importantes), compas (dónde pinchar el compás), libre (se une con el rotulador dos puntos marcados),
   rep (se repite la pieza). Los textos son propios; la construcción sigue los «Tutorial Packs» de Samira Mian.
   rep.v1 y rep.v2: los dos desplazamientos con que la pieza se repite; borde: el contorno de la pieza. */
const PATRONES = (function () {
  const G = GEO, { arco, marca, rotulo, P, pol, cp, seg, circ, poli, giros, X, XC, rayo, cadena, rotP, rotE, dist, add, sub, mul, dot } = G;
  const L = [];
  const R = G.R, S3 = Math.sqrt(3);
  // Recta que pasa por q con dirección d (grados), recortada por un polígono convexo (lista de lados)
  // Recta que pasa por q con dirección d (grados), recortada por un polígono convexo (lista de lados); vale también si q está fuera
  const cortada = (q, d, lados) => {
    const u = pol(1, d), ts = [];
    for (const l of lados) {
      const r = sub(l.b, l.a), den = G.crs(u, r); if (Math.abs(den) < 1e-12) continue;
      const w = sub(l.a, q), t = G.crs(w, r) / den, v = G.crs(w, u) / den;
      if (v > -1e-9 && v < 1 + 1e-9) ts.push(t);
    }
    return seg(add(q, mul(u, Math.min(...ts))), add(q, mul(u, Math.max(...ts))));
  };

  // ---------- 1 · Alcazaba de Málaga (seis) ----------
  (function () {
    const V = k => cp(90 + 60 * k), hex = [0, 1, 2, 3, 4, 5].map(V), lados = cadena(hex, true);
    const s = 0.5 / S3 * 0.5;                       // esquinas de dentro de la estrella: x = ±s
    const c = S3 / 2 - s;                            // paralelas a los lados del hexágono
    const ePeq = k => pol(0.5, 90 + 60 * k), eDentro = k => pol(0.5 / S3, 60 * k);
    const pares = [90, 30, 150].flatMap(d => [cortada(rotP(P(s, 0), d - 90), d, lados), cortada(rotP(P(-s, 0), d - 90), d, lados)]);
    const paral = [0, 60, 120, 180, 240, 300].map(a => cortada(pol(c, a), a + 90, lados));
    const extremos = paral.flatMap(l => [l.a, l.b]);
    const y1 = X(seg(P(-c, -1), P(-c, 1)), lados[0]).y;          // donde la paralela toca el hexágono
    const U = [seg(P(-c, y1), P(-c, -0.25)), seg(P(-c, -0.25), P(-s, -0.25)), seg(P(c, y1), P(c, -0.25)), seg(P(c, -0.25), P(s, -0.25))];
    const estrella = poli([...Array(12)].map((_, i) => i % 2 ? pol(0.5 / S3, 120 + 60 * ((i - 1) / 2)) : pol(0.5, 90 + 60 * (i / 2))), true);
    L.push({
      id: 'malaga', n: 1, nombre: 'Seis de la Alcazaba de Málaga', lugar: 'Alcazaba', ciudad: 'Málaga, España', fecha: 'enero de 2021', pack: '#SMPJan21',
      div: 6, giro: 120, dificultad: 1, radio: 4.5, roseta: 12, vista: 1.17, vistaRep: 2.1,
      pieza: 'hexágono', borde: poli(hex, true), rep: { v1: P(S3, 0), v2: P(S3 / 2, 1.5) },
      intro: 'Una estrella de seis puntas y tres U dentro de un hexágono que se repite; las líneas pasan de una pieza a otra.',
      pasos: [
        { txt: 'Pincha el compás en el centro y traza una circunferencia. Con la regla, traza un diámetro vertical: corta la circunferencia arriba y abajo.', cons: [circ(P(0, 0), 1), seg(P(0, -1.1), P(0, 1.1))], compas: [P(0, 0)], cuadros: [cp(90), cp(270)] },
        { txt: 'Sin cambiar la abertura (el radio), pincha arriba y traza un arco que pase por el centro y corte la circunferencia a los dos lados. Haz lo mismo pinchando abajo. Ya tienes seis puntos a la misma distancia.', cons: [arco(cp(90), 1, 192, 348), arco(cp(270), 1, 12, 168)], compas: [cp(90), cp(270)], cuadros: [cp(30), cp(150), cp(210), cp(330)] },
        { txt: 'Une los seis puntos: es un hexágono con una punta arriba. Será la pieza que se repite. Traza también los dos diámetros que faltan, de cada punto al de enfrente.', cons: [...lados, seg(V(1), V(4)), seg(V(2), V(5))] },
        { txt: 'Une con la regla los dos puntos de arriba a los lados (una línea horizontal). Pincha el compás en el centro, ábrelo hasta donde esa línea corta el diámetro vertical y traza una circunferencia pequeña.', cons: [seg(V(1), V(5)), circ(P(0, 0), 0.5)], compas: [P(0, 0)], cuadros: [P(0, 0.5)] },
        { txt: 'Dibuja una estrella de seis puntas dentro de la circunferencia pequeña: dos triángulos, cada uno uniendo tres puntos marcados (uno sí y otro no).', cons: [...cadena([0, 2, 4].map(ePeq), true), ...cadena([1, 3, 5].map(ePeq), true)], cuadros: [0, 1, 2, 3, 4, 5].map(ePeq) },
        { txt: 'Traza tres parejas de líneas paralelas, de lado a lado del hexágono. Cada línea pasa por dos esquinas de dentro de la estrella (marcadas): una pareja es vertical y las otras dos, inclinadas.', cons: pares, cuadros: [0, 1, 2, 3, 4, 5].map(eDentro) },
        { txt: 'Traza seis líneas paralelas a los lados del hexágono, un poco hacia dentro. Cada una une los dos cruces marcados, donde las líneas del paso anterior llegan al hexágono.', cons: paral, cuadros: extremos },
        { txt: 'Ya están todas las líneas de construcción. El hexágono es el borde de la pieza: no lo repases con fuerza. Con el rotulador, dibuja la U de abajo: baja por las dos paralelas de los lados y sigue por la línea de la estrella hasta las esquinas de dentro.', tinta: U },
        { txt: 'Dibuja otras dos U iguales, giradas un tercio de vuelta cada una. Gira el papel para que te quede como la primera.', tinta: giros(U, 3, 120, 1) },
        { txt: 'Repasa con el rotulador el contorno de la estrella de seis puntas del centro.', tinta: [estrella] },
        { rep: true, txt: 'La pieza está terminada. Para el mosaico, cálcala en papel vegetal y repítela: cada hexágono toca a otros seis y las líneas siguen de una pieza a la otra.' },
        { fin: true, txt: 'El dibujo está terminado.' }]
    });
  })();

  // ---------- 2 · Alhambra, sala de la Barca (ocho) ----------
  (function () {
    const O = P(0, 0), N = cp(90), S = cp(270), E = cp(0), W = cp(180);
    const esq = [P(1, 1), P(-1, 1), P(-1, -1), P(1, -1)], rombo = [E, N, W, S], h = Math.sqrt(1.5 * 1.5 - 1);
    const q45 = [45, 135, 225, 315].map(a => cp(a));
    const cuad = cadena([P(0.5, 0.5), P(-0.5, 0.5), P(-0.5, -0.5), P(0.5, -0.5)], true);
    const t = Math.tan(22.5 * R) * 0.5;               // donde las líneas hacia los puntos de enfrente llegan al cuadrado
    // Desde el punto de arriba: dos lados del octógono y dos líneas hasta el cuadrado (luego se gira)
    const desdeN = [seg(N, cp(45)), seg(N, cp(135)), seg(N, P(t, 0.5)), seg(N, P(-t, 0.5))];
    const sq8 = [P(t, 0.5), P(-t, 0.5), P(-0.5, t), P(-0.5, -t), P(-t, -0.5), P(t, -0.5), P(0.5, -t), P(0.5, t)];
    const A = P(-0.5, 0.5), B = P(0, -0.5), Cc = X(seg(A, B), seg(O, P(-0.5, t))), r = dist(O, Cc);
    const a = r * Math.sin(22.5 * R), b = r * Math.cos(22.5 * R);
    const g4 = (els, d) => giros(els, 4, 90, d || 0);
    const lin = [seg(P(a, a - 1), P(a, 1 - a)), seg(P(-a, a - 1), P(-a, 1 - a)), seg(P(a - 1, a), P(1 - a, a)), seg(P(a - 1, -a), P(1 - a, -a))];   // de lado a lado de la pieza
    const lados = [seg(P(-a, 1 - b), P(-a, 1 - a)), seg(P(a, 1 - b), P(a, 1 - a))];
    const tapa = [seg(P(-a, 1 - a), P(a, 1 - a))];
    const diag = [seg(P(-a, 1 - b), P(-(1 - b), a))];          // paralela al lado del rombo, de una pestaña a la siguiente
    const sesgo = [seg(P(-a, 1 - b), P(-b, 0.5)), seg(P(-(1 - b), a), P(-0.5, b))];
    const largas = [seg(P(b, -0.5), P(b, 0.5)), seg(P(-b, -0.5), P(-b, 0.5)), seg(P(-0.5, b), P(0.5, b)), seg(P(-0.5, -b), P(0.5, -b))];
    const tramo = [seg(P(-b, 0.5), P(-b, a)), seg(P(b, 0.5), P(b, a))];
    const uve = [seg(P(-a, b), P(0, a + b)), seg(P(0, a + b), P(a, b))];
    L.push({
      id: 'alhambra-barca', n: 2, nombre: 'Ocho de la sala de la Barca', lugar: 'Alhambra, sala de la Barca', ciudad: 'Granada, España', fecha: 'mayo de 2023', pack: '#SMPMay23',
      div: 8, giro: 90, dificultad: 2, radio: 6.5, vista: 1.42, vistaRep: 2.1,
      pieza: 'cuadrado', borde: poli(rombo, true), rep: { v1: P(1, 1), v2: P(1, -1) },
      intro: 'Cintas que se cruzan dejando cuadraditos y estrellas de ocho. La pieza es un cuadrado apoyado en una punta.',
      pasos: [
        { txt: 'Pincha el compás en el centro y traza una circunferencia. Con la regla, traza un diámetro horizontal: corta la circunferencia a la derecha y a la izquierda.', cons: [circ(O, 1), seg(P(-1.25, 0), P(1.25, 0))], compas: [O], cuadros: [E, W] },
        { txt: 'Abre el compás bastante más que el radio. Pincha en el punto de la derecha y traza dos arcos, uno arriba y otro abajo; repite desde el punto de la izquierda para que los arcos se crucen.', cons: [marca(E, 1.5, P(0, h), 12), marca(E, 1.5, P(0, -h), 12), marca(W, 1.5, P(0, h), 12), marca(W, 1.5, P(0, -h), 12)], compas: [E, W], cuadros: [P(0, h), P(0, -h)] },
        { txt: 'Une los dos cruces con la regla: es el diámetro vertical, que corta la circunferencia arriba y abajo.', cons: [seg(P(0, -h - 0.04), P(0, h + 0.04))], cuadros: [N, S] },
        { txt: 'Con la abertura del radio, pincha en cada uno de los cuatro puntos y marca arcos cortos fuera de la circunferencia: se cruzan en las cuatro esquinas de un cuadrado.', cons: [E, N, W, S].flatMap((c, i) => [marca(c, 1, esq[i], 10), marca(c, 1, esq[(i + 3) % 4], 10)]), compas: [E, N, W, S], cuadros: esq },
        { txt: 'Traza una diagonal de esquina a esquina, de arriba a la izquierda a abajo a la derecha. Traza también dos líneas paralelas a ella: una une el punto de arriba con el de la derecha y otra, el de la izquierda con el de abajo.', cons: [seg(esq[1], esq[3]), seg(N, E), seg(W, S)] },
        { txt: 'Haz lo mismo en la otra dirección: la otra diagonal y sus dos paralelas. Las cuatro líneas que unen los puntos de la circunferencia forman un cuadrado apoyado en una punta: es la pieza que se repite.', cons: [seg(esq[0], esq[2]), seg(W, N), seg(S, E)] },
        { txt: 'Dibuja un cuadrado con los lados horizontales y verticales. Sus esquinas son los cruces marcados de las diagonales con la pieza.', cons: cuad, cuadros: [P(0.5, 0.5), P(-0.5, 0.5), P(-0.5, -0.5), P(0.5, -0.5)] },
        { txt: 'Desde el punto de arriba, traza dos líneas hasta los puntos marcados de la circunferencia (son lados de un octógono). Traza otras dos líneas con la regla apuntando a los dos puntos de abajo de la circunferencia, pero párate en el cuadrado.', cons: desdeN, cuadros: [cp(45), cp(135), cp(225), cp(315)] },
        { txt: 'Haz lo mismo desde los otros tres puntos: el de la izquierda, el de abajo y el de la derecha. Se completa el octógono y quedan ocho puntos marcados en los lados del cuadrado.', cons: g4(desdeN, 1), cuadros: sq8 },
        { txt: 'Une el centro con cada uno de los ocho puntos marcados en los lados del cuadrado.', cons: sq8.map(q => seg(O, q)), cuadros: sq8 },
        { txt: 'Con la regla, une A (la esquina de arriba a la izquierda del cuadrado) con B (el punto medio de su lado de abajo). Esta línea corta en C una de las líneas del centro. Pincha el compás en el centro, ábrelo hasta C y traza una circunferencia.', cons: [seg(A, B), circ(O, r), rotulo(A, 'A', 135), rotulo(B, 'B', -45), rotulo(Cc, 'C', 160)], compas: [O], cuadros: [A, B, Cc] },
        { txt: 'Con la misma abertura (de O a C), traza una circunferencia con centro en cada uno de los cuatro puntos de la circunferencia grande.', cons: [N, W, S, E].map(c => circ(c, r)), compas: [N, W, S, E] },
        { txt: 'Traza dos líneas verticales y dos horizontales, de lado a lado de la pieza. Cada una pasa por los puntos marcados: donde las líneas que salen del centro cortan la circunferencia del centro, y donde las que salen de los cuatro puntos cortan las circunferencias pequeñas.', cons: lin, cuadros: [P(a, b), P(-a, b), P(a, -b), P(-a, -b), P(b, a), P(-b, a), P(b, -a), P(-b, -a), P(a, 1 - b), P(-a, 1 - b), P(a, b - 1), P(-a, b - 1), P(1 - b, a), P(1 - b, -a), P(b - 1, a), P(b - 1, -a)] },
        { txt: 'Ya puedes coger el rotulador. Cerca de cada punta de la pieza, repasa dos tramos cortos de esas líneas: desde la circunferencia pequeña hasta el borde de la pieza.', tinta: g4(lados) },
        { libre: true, txt: 'Cierra cada pestaña con una línea que una los extremos de los dos tramos anteriores, sobre el borde de la pieza. (Por esos mismos puntos pasa la línea que une los cruces marcados de la circunferencia pequeña con el octógono.)', tinta: g4(tapa), cons: g4([seg(P(-b, 1 - a), P(b, 1 - a))]), cuadros: g4([P(-b, 1 - a), P(b, 1 - a)]) },
        { txt: 'A lápiz, une cada pestaña con la siguiente: las cuatro líneas salen de los puntos marcados y son paralelas a los lados de la pieza.', cons: g4(diag), cuadros: g4([P(-a, 1 - b), P(-(1 - b), a)]) },
        { txt: 'Con el rotulador, repasa de esas líneas solo los tramos que van desde cada pestaña hasta el cuadrado del centro. En cada línea quedan dos tramos y un hueco en medio.', tinta: g4(sesgo) },
        { txt: 'A lápiz, traza dos líneas verticales y dos horizontales de lado a lado del cuadrado, por los puntos donde acaban los tramos del paso anterior.', cons: largas, cuadros: g4([P(-b, 0.5), P(b, 0.5)]) },
        { txt: 'Repasa con el rotulador esas cuatro líneas, pero solo desde el cuadrado hasta la circunferencia del centro: en el medio de cada una queda un hueco.', tinta: g4(tramo), cuadros: g4([P(-b, a), P(b, a)]) },
        { libre: true, txt: 'Pincha el compás en el centro y traza una circunferencia que pase por los cruces marcados de las líneas largas. Corta los diámetros en cuatro puntos: une cada uno con los dos extremos de tramo que tiene al lado. Sale una estrella de cuatro puntas.', cons: [circ(O, a + b)], compas: [O], cuadros: [P(b, b), P(-b, b), P(-b, -b), P(b, -b)], tinta: g4(uve) },
        { rep: true, txt: 'La pieza está terminada. Repítela en filas y columnas, punta con punta: las líneas siguen de una pieza a la otra, se cruzan formando cuadraditos y en las esquinas aparecen estrellas de ocho puntas.' },
        { fin: true, txt: 'El dibujo está terminado.' }]
    });
  })();

  // Tramos de rotulador de Thatta, sacados de las figuras del pack con un detector (tramos azules sobre las líneas
  // que pasan por los puntos marcados) y ajustados a los cruces exactos; la prueba comprueba que cada extremo es un cruce.
  const THATTA = {
    A: [[-0.5877852523, -0.1909830056, -0.4490279766, -0.6180339887], [-0.1624598481, -0.1180339887, -0.363271264, -0.7360679775], [-0.4490279766, -0.6180339887, 0.2008114159, -0.6180339887], [-0.2628655561, -0.8090169944, 0.1624598481, -0.5], [-0.2628655561, -0.8090169944, -0.363271264, -0.7360679775], [-0.0620541402, -0.1909830056, -0.5877852523, -0.5729490169], [0.4253254042, -0.3090169944, 0.5877852523, -0.1909830056]],
    B: [[0.5877852523, 0.1909830056, 0.4490279766, 0.6180339887], [0.1624598481, 0.1180339887, 0.363271264, 0.7360679775], [0.4490279766, 0.6180339887, -0.2008114159, 0.6180339887], [0.2628655561, 0.8090169944, -0.1624598481, 0.5], [0.2628655561, 0.8090169944, 0.363271264, 0.7360679775], [-0.4253254042, 0.3090169944, -0.5877852523, 0.1909830056], [0.5877852523, 0.5729490169, 0.0620541402, 0.1909830056]],
    p25: [[-0.5257311121, 0, 0.5257311121, 0], [-0.5257311121, 0, -0.5877852523, -0.1909830056], [0.5257311121, 0, 0.5877852523, 0.1909830056]],
    p26: [[0.1624598481, 0.1180339887, 0.5877852523, -0.1909830056], [-0.1624598481, -0.1180339887, -0.5877852523, 0.1909830056], [0.0620541402, 0.1909830056, -0.5877852523, 0.6631189606], [-0.0620541402, -0.1909830056, 0.5877852523, -0.6631189606]],
    p27: [[-0.2628655561, 0.8090169944, -0.4253254042, 0.3090169944], [0.2628655561, -0.8090169944, 0.4253254042, -0.3090169944]],
    p28: [[-0.2628655561, 0.8090169944, -0.2008114159, 0.6180339887], [0.2628655561, -0.8090169944, 0.2008114159, -0.6180339887], [0.1624598481, -0.5, -0.1624598481, 0.5]]
  };

  // ---------- 3 · Mezquita de Shah Jahan, Thatta (diez) ----------
  (function () {
    const O = P(0, 0), E = cp(0), W = cp(180), N = cp(90), Sd = cp(270), w = Math.cos(54 * R), h = Math.sin(54 * R);
    const Q = cp(54), Qb = cp(234), rect = cadena([cp(54), cp(126), cp(234), cp(306)], true), [arr, izq, aba, der] = rect;
    const M = P(0.5, 0), rMN = dist(M, N), Pp = P(0.5 - rMN, 0), lado = dist(N, Pp), k = Math.sqrt(1.5 * 1.5 - 1);
    const corta = (a, b, l) => X(seg(a, b), l);
    const K1 = corta(O, cp(144), izq), K2 = rotP(K1, 180);
    const L15 = corta(Q, cp(198), izq), L16 = corta(Q, cp(270), aba);
    const H = X(seg(Q, cp(270)), seg(W, E)), R3 = dist(Q, H), R2 = dist(Q, cp(18)), Tt = corta(O, cp(72), arr), r1 = dist(Q, Tt);
    const T2 = corta(O, cp(108), arr), U = P(-w, Qb.y + R2);
    const Z = rotP(H, 108), L21 = cortada(H, 144, rect);
    const gira = els => [].concat(els, els.map(e => rotE(e, 180)));
    const p22 = [Tt, P(0, h - R2 * Math.sin(18 * R)), add(Q, pol(r1, 216)), add(Q, pol(r1, 252)), add(Q, pol(R2, 234)), P(w, h - R2)];
    const de = L => L.map(s => seg(P(s[0], s[1]), P(s[2], s[3])));
    L.push({
      id: 'thatta', n: 3, nombre: 'Diez de Shah Jahan', lugar: 'Mezquita de Shah Jahan', ciudad: 'Thatta, Pakistán', fecha: 'septiembre de 2023', pack: '#SMPSep23',
      div: 20, giro: 180, dificultad: 3, radio: 7, vista: 1.3, vistaRep: 2.1,
      pieza: 'rectángulo', borde: poli([cp(54), cp(126), cp(234), cp(306)], true),
      // La pieza se repite reflejada (se da la vuelta al papel vegetal): al lado va su imagen en el espejo
      rep: { v1: P(4 * w, 0), v2: P(2 * w, 2 * h), copias: [[1, 0, 0, 1, 0, 0], [-1, 0, 0, 1, 2 * w, 0]] },
      intro: 'Rosetas de diez en las esquinas de un rectángulo que se repite reflejado, como en un espejo.',
      pasos: [
        { txt: 'Pincha el compás en el centro y traza una circunferencia. Con la regla, traza un diámetro horizontal: corta la circunferencia a la derecha y a la izquierda.', cons: [circ(O, 1), seg(P(-1.15, 0), P(1.15, 0))], compas: [O], cuadros: [E, W] },
        { txt: 'Con la abertura del radio, pincha en el punto de la derecha y traza un arco que corte la circunferencia arriba y abajo. Une esos dos cortes con la regla: la línea pasa justo por la mitad del radio, el punto M.', cons: [arco(E, 1, 108, 252), seg(cp(60), cp(-60)), rotulo(M, 'M', -60)], compas: [E], cuadros: [cp(60), cp(-60), M] },
        { txt: 'Abre el compás bastante más que el radio y, pinchando en los puntos de la derecha y de la izquierda, traza arcos que se crucen arriba y abajo. Une los cruces: es el diámetro vertical.', cons: [marca(E, 1.5, P(0, k), 10), marca(E, 1.5, P(0, -k), 10), marca(W, 1.5, P(0, k), 10), marca(W, 1.5, P(0, -k), 10), seg(P(0, -k), P(0, k))], compas: [E, W], cuadros: [N, Sd] },
        { txt: 'Pincha en M, abre el compás hasta el punto de arriba y traza un arco hasta cortar el diámetro horizontal al otro lado del centro.', cons: [arco(M, rMN, 112, 184)], compas: [M], cuadros: [N, Pp] },
        { txt: 'La distancia del punto de arriba a ese corte es el lado de un pentágono. Con esa abertura, desde el punto de arriba marca la circunferencia a los dos lados, y desde cada marca, la siguiente: salen cinco puntos.', cons: [marca(N, lado, cp(18)), marca(N, lado, cp(162)), marca(cp(18), lado, cp(306)), marca(cp(162), lado, cp(234))], compas: [N, cp(18), cp(162)], cuadros: [18, 162, 306, 234].map(a => cp(a)) },
        { txt: 'Con la misma abertura, haz lo mismo desde el punto de la derecha: otros cinco puntos.', cons: [marca(E, lado, cp(72)), marca(E, lado, cp(288)), marca(cp(72), lado, cp(144)), marca(cp(288), lado, cp(216))], compas: [E, cp(72), cp(288)], cuadros: [72, 288, 144, 216].map(a => cp(a)) },
        { txt: 'Une cada punto con el de enfrente pasando por el centro. Con los dos diámetros del principio son diez: la circunferencia queda dividida en veinte partes iguales.', cons: [18, 36, 54, 72, 108, 126, 144, 162].map(a => seg(pol(1.1, a), pol(1.1, a + 180))) },
        { txt: 'Dibuja un rectángulo uniendo los cuatro puntos marcados. Es la pieza que se repite; sus esquinas serán el centro de rosetas de diez.', cons: rect, cuadros: [54, 126, 234, 306].map(a => cp(a)) },
        { txt: 'Desde la esquina de arriba a la derecha, traza una línea hasta el punto marcado del lado izquierdo, donde lo corta un diámetro. Haz lo mismo desde la esquina de abajo a la izquierda hacia el lado derecho.', cons: [seg(Q, K1), seg(Qb, K2)], cuadros: [K1, K2] },
        { txt: 'Desde la misma esquina, traza otra línea apuntando al punto marcado de la circunferencia, abajo a la izquierda; párate en el lado del rectángulo. Repite desde la esquina opuesta.', cons: gira([seg(Q, L15)]), cuadros: [cp(198), cp(18)] },
        { txt: 'Una tercera línea desde cada una de esas esquinas, apuntando al punto de abajo (o de arriba) de la circunferencia, hasta el lado del rectángulo.', cons: gira([seg(Q, L16)]), cuadros: [Sd, N] },
        { txt: 'Pincha el compás en la esquina de arriba a la derecha y ábrelo hasta donde la última línea corta el diámetro horizontal. Traza un arco grande. Haz lo mismo desde la esquina opuesta.', cons: gira([arco(Q, R3, 168, 282)]), compas: [Q, Qb], cuadros: [H, rotP(H, 180)] },
        { txt: 'Desde las mismas esquinas, traza otro arco más pequeño: abre el compás hasta el punto marcado de la circunferencia.', cons: gira([arco(Q, R2, 160, 292)]), compas: [Q, Qb], cuadros: [cp(18), cp(198)] },
        { txt: 'Traza una circunferencia pequeña en cada una de esas dos esquinas: abre el compás hasta donde el diámetro marcado corta el lado de arriba (o el de abajo).', cons: gira([circ(Q, r1)]), compas: [Q, Qb], cuadros: [Tt, rotP(Tt, 180)] },
        { txt: 'Traza dos líneas inclinadas y paralelas. Cada una une los dos cruces marcados: uno en un lado largo del rectángulo y otro en un lado corto, donde llega el arco pequeño de la esquina.', cons: gira([seg(T2, U)]), cuadros: gira([T2, U]).filter(q => q.x !== undefined) },
        { txt: 'Traza otras dos líneas paralelas, de lado a lado del rectángulo. Cada una pasa por los dos cruces marcados del arco grande.', cons: gira([L21]), cuadros: [H, Z, rotP(H, 180), rotP(Z, 180)] },
        { txt: 'Ya están las líneas de construcción. Busca los doce puntos marcados alrededor de las dos esquinas: por ellos pasarán las líneas del dibujo.', cuadros: gira(p22).filter(q => q.x !== undefined), solo: true },
        { libre: true, txt: 'Con el rotulador, dibuja los tramos de abajo a la izquierda. Cada línea pasa por puntos marcados; fíjate en dónde empieza y acaba cada tramo.', tinta: de(THATTA.A) },
        { libre: true, txt: 'Dibuja los mismos tramos arriba a la derecha: es lo mismo girado media vuelta. Gira el papel.', tinta: de(THATTA.B) },
        { libre: true, txt: 'Dibuja la línea horizontal por el centro y sus dos tramos cortos de los extremos.', tinta: de(THATTA.p25) },
        { libre: true, txt: 'Dibuja las dos líneas largas inclinadas que cruzan la pieza, y los tramos que las acompañan.', tinta: de(THATTA.p26) },
        { libre: true, txt: 'Dibuja los dos tramos que bajan desde los lados largos del rectángulo.', tinta: de(THATTA.p27) },
        { libre: true, txt: 'Por último, la línea que pasa por el centro y los dos tramos cortos de los lados largos.', tinta: de(THATTA.p28) },
        { rep: true, txt: 'La pieza está terminada. Para el mosaico, cálcala en papel vegetal y, al lado, cálcala dada la vuelta (reflejada, como en un espejo). Esas dos piezas juntas se repiten en filas; en cada esquina sale una roseta de diez.' },
        { fin: true, txt: 'El dibujo está terminado.' }]
    });
  })();

  // ---------- 4 · Karakhanid, Uzgen (seis) ----------
  // Tramos de rotulador sacados de las figuras del pack con el detector de rectas (direcciones cada 30°) y ajustados a cruces exactos.
  const KARA = {
    p9: [[-0.25, -0.4330127019, 0.25, -0.4330127019], [-0.25, 0.4330127019, 0.25, 0.4330127019], [0.25, 0.4330127019, 0, 0.8660254038], [0, -0.8660254038, -0.25, -0.4330127019], [0.25, -0.4330127019, 0.5, 0], [-0.5, 0, -0.25, 0.4330127019]],
    p10: [[-0.5, -0.1220084679, 0.5, 0.4553418013], [-0.5, -0.4553418013, 0.5, 0.1220084679]],
    p11: [[0.5, -0.5773502692, -0.3333333333, 0.8660254038], [0.3333333333, -0.8660254038, -0.5, 0.5773502692]],
    p12: [[0.3556624327, 0.2053418013, 0.3556624327, 0.8660254038], [-0.3556624327, -0.8660254038, -0.3556624327, -0.2053418013]],
    p13: [[-0.3556624327, -0.2053418013, -0.5, -0.1220084679], [0.3556624327, 0.2053418013, 0.5, 0.1220084679]],
    p14: [[-0.5, -0.7216878365, 0.4166666667, -0.7216878365], [-0.4166666667, 0.7216878365, 0.5, 0.7216878365]],
    p15: [[0.4166666667, -0.7216878365, 0.5, -0.5773502692], [-0.5, 0.5773502692, -0.4166666667, 0.7216878365]]
  };
  (function () {
    const O = P(0, 0), E = cp(0), W = cp(180), S3 = Math.sqrt(3), w = 0.5, h = S3 / 2, rr = 1 / (2 * S3), yh = rr;
    const xc = Math.sqrt(1 - yh * yh);
    const rect = [cp(60), cp(120), cp(240), cp(300)];
    const cen = [P(0, 1 / S3), P(w, rr), P(-w, -rr), P(0, -1 / S3), cp(120), cp(300)];
    const de = L => L.map(t => seg(P(t[0], t[1]), P(t[2], t[3])));
    const ext = L => L.flatMap(t => [P(t[0], t[1]), P(t[2], t[3])]);
    L.push({
      id: 'karakhanid', n: 4, nombre: 'Seis de Karakhanid', lugar: 'Mausoleos karajánidas', ciudad: 'Uzgen, Kirguistán', fecha: 'junio de 2025', pack: '#SMPJun25',
      div: 12, giro: 180, dificultad: 2, radio: 7, vista: 1.17, vistaRep: 2.1,
      pieza: 'rectángulo', borde: poli(rect, true),
      rep: { v1: P(4 * w, 0), v2: P(2 * w, 2 * h), copias: [[1, 0, 0, 1, 0, 0], [-1, 0, 0, 1, 2 * w, 0]] },
      intro: 'Estrellas de seis y ranuras alargadas. Se dibuja un rectángulo y se repite reflejado, doblando el papel vegetal.',
      pasos: [
        { txt: 'Pincha el compás en el centro y traza una circunferencia. Con la regla, traza un diámetro horizontal.', cons: [circ(O, 1), seg(P(-1.12, 0), P(1.12, 0))], compas: [O], cuadros: [E, W] },
        { txt: 'Con la misma abertura, pincha en el punto de la derecha y traza un arco que pase por el centro; haz lo mismo desde el de la izquierda. Cortan la circunferencia en cuatro puntos.', cons: [arco(E, 1, 100, 260), arco(W, 1, -80, 80)], compas: [E, W], cuadros: [60, 120, 240, 300].map(a => cp(a)) },
        { txt: 'Dibuja una estrella de seis puntas: dos triángulos, cada uno uniendo tres de los seis puntos (uno sí y otro no).', cons: [...cadena([cp(0), cp(120), cp(240)], true), ...cadena([cp(180), cp(60), cp(300)], true)] },
        { txt: 'Traza cuatro líneas horizontales: una arriba y otra abajo uniendo los puntos de la circunferencia, y otras dos por los cruces marcados de la estrella, de lado a lado de la circunferencia.', cons: [seg(cp(120), cp(60)), seg(cp(240), cp(300)), seg(P(-xc, yh), P(xc, yh)), seg(P(-xc, -yh), P(xc, -yh))], cuadros: [P(w, rr), P(-w, rr), P(w, -rr), P(-w, -rr)] },
        { txt: 'Traza dos diámetros en aspa, uniendo cada punto de arriba con el de abajo del lado contrario.', cons: [seg(cp(120), cp(300)), seg(cp(60), cp(240))] },
        { txt: 'Traza el diámetro vertical y otros dos diámetros que pasan por los cruces marcados de la estrella. Marca dónde el diámetro vertical corta la estrella.', cons: [seg(P(0, -1.1), P(0, 1.1)), seg(pol(1.1, 30), pol(1.1, 210)), seg(pol(1.1, 150), pol(1.1, 330))], cuadros: [P(0, 1 / S3), P(0, -1 / S3)] },
        { txt: 'Pincha en el punto marcado de arriba y abre el compás hasta la línea horizontal de arriba. Con esa abertura, traza seis circunferencias pequeñas con centro en los puntos marcados.', cons: cen.map(c => circ(c, rr)), compas: cen, cuadros: [P(0, h)] },
        { txt: 'El rectángulo que une los cuatro puntos de arriba y de abajo es la pieza. El resto del mosaico se hace doblando el papel vegetal, como en un espejo.', cons: cadena(rect, true) },
        { libre: true, txt: 'Con el rotulador, dibuja dos figuras en forma de Z: cada tramo une dos puntos marcados donde las circunferencias pequeñas cortan las líneas.', tinta: de(KARA.p9), cuadros: ext(KARA.p9) },
        { libre: true, txt: 'Dibuja dos líneas paralelas inclinadas de lado a lado del rectángulo. Cada una pasa por los dos puntos marcados donde una circunferencia pequeña toca una línea horizontal (uno está fuera del rectángulo).', tinta: de(KARA.p10), cuadros: [P(-w - rr, -rr), P(w - rr, rr), P(-w + rr, -rr), P(w + rr, rr)] },
        { libre: true, txt: 'Dibuja otras dos líneas paralelas, inclinadas hacia el otro lado, por los puntos marcados en el borde y en las circunferencias de las esquinas.', tinta: de(KARA.p11), cuadros: ext(KARA.p11).concat([add(cp(120), pol(rr, -30)), add(cp(300), pol(rr, 150))]) },
        { libre: true, txt: 'Dibuja dos tramos verticales. Cada uno va por la línea que une los dos puntos marcados de dos circunferencias pequeñas, desde un diámetro hasta el borde del rectángulo.', tinta: de(KARA.p12), cuadros: [pol(1 - rr, 300), add(cen[1], pol(rr, 240)), pol(1 - rr, 120), add(cen[2], pol(rr, 60))].concat(ext(KARA.p12)) },
        { libre: true, txt: 'Une el pie de cada tramo vertical con el punto marcado del lado del rectángulo.', tinta: de(KARA.p13), cuadros: ext(KARA.p13) },
        { libre: true, txt: 'Por último, una línea horizontal cerca de cada lado corto, con un tramo corto inclinado en su extremo.', tinta: de(KARA.p14).concat(de(KARA.p15)), cuadros: ext(KARA.p14).concat(ext(KARA.p15)) },
        { rep: true, txt: 'La pieza está terminada. Cálcala en papel vegetal, dobla el papel por un lado largo del rectángulo y cálcala otra vez en la otra mitad (reflejada). Esas dos piezas juntas se repiten en filas.' },
        { fin: true, txt: 'El dibujo está terminado.' }]
    });
  })();

  // ---------- 5 · Mausoleo del imán Bujari, Samarcanda (doce) ----------
  // Tramos de rotulador: grafo del esqueleto de la figura final del pack (vértices ajustados a cruces exactos de la
  // construcción cuando caen a menos de 1,6 px; si no, al punto que mejor casa con sus líneas), repartidos por los pasos 18-27.
  const SAMA = {
    p18: [[0.5, 0.7113248654, 0.2886751346, 0.6547005384], [0.2886751346, 0.6547005384, 0.1651865009, 0.5381882771], [0.1651865009, 0.5381882771, 0.1339745962, 0.5], [0.1339745962, 0.5, 0.0773502692, 0.2886751346], [0.0773502692, 0.2886751346, 0.1339745962, 0.0773502692], [-0.5, 0.1339745962, -0.2901290785, 0.0832233066], [0.1339745962, 0.0773502692, 0.2886751346, -0.0773502692], [-0.2901290785, 0.0832233066, -0.1339745962, -0.0773502692], [0.2886751346, -0.0773502692, 0.5, -0.1339745962], [-0.1339745962, -0.0773502692, -0.0783043889, -0.2842030831], [-0.0783043889, -0.2842030831, -0.1339745962, -0.5], [-0.1339745962, -0.5, -0.2886751346, -0.6547005384], [-0.2886751346, -0.6547005384, -0.4903106851, -0.7091260206]],
    p19: [[0.1666666667, 0.8660254038, 0.3556624327, 0.5386751346], [-0.1597098875, 0.2899858799, 0.0773502692, 0.2886751346], [0.0773502692, 0.2886751346, 0.2168166803, 0.2901421547], [-0.1597098875, 0.2899858799, -0.2901290785, 0.0832233066], [0.3556624327, 0.0386751346, 0.1666666667, -0.2886751346], [-0.3947661915, -0.1070363786, -0.4870168316, -0.2662707618], [-0.4870168316, -0.2662707618, -0.493994756, -0.2881673905], [-0.493994756, -0.2881673905, -0.2874163684, -0.2877741798], [-0.0783043889, -0.2842030831, 0.1666666667, -0.2886751346], [-0.493994756, -0.2881673905, -0.4795737123, -0.3268206039], [-0.4795737123, -0.3268206039, -0.3914157139, -0.472155635], [-0.2886751346, -0.6547005384, -0.174772928, -0.8571715838], [-0.2901290785, 0.0832233066, -0.3947661915, -0.1070363786], [-0.2874163684, -0.2877741798, -0.0783043889, -0.2842030831], [-0.3914157139, -0.472155635, -0.2886751346, -0.6547005384]],
    p20: [[-0.5, 0.8660254038, -0.2122343688, 0.6924857629], [-0.2122343688, 0.6924857629, -0.0358983849, 0.5980762114], [-0.0358983849, 0.5980762114, 0.1339745962, 0.5], [0.3206467109, 0.3929805589, 0.4972701437, 0.2905545933], [0.4972701437, 0.2905545933, 0.3205158257, 0.1839382712], [0.1339745962, 0.0773502692, -0.25, -0.1443375673], [-0.25, -0.4330127019, 0.5, -0.8660254038], [0.1339745962, 0.5, 0.3206467109, 0.3929805589], [0.3205158257, 0.1839382712, 0.1339745962, 0.0773502692]],
    p21: [[-0.5, 0, -0.3947661915, -0.1070363786], [-0.3947661915, -0.1070363786, -0.25, -0.1443375673], [-0.25, -0.4330127019, -0.3914157139, -0.472155635], [-0.3914157139, -0.472155635, -0.5, -0.5773502692], [-0.25, -0.1443375673, -0.2874163684, -0.2877741798], [-0.2874163684, -0.2877741798, -0.25, -0.4330127019]],
    p22: [[0.3556624327, 0.5386751346, 0.5, 0.5002783449], [0.3556624327, 0.5386751346, 0.3206467109, 0.3929805589], [0.5, 0.5002783449, 0.4972701437, 0.2905545933], [0.3206467109, 0.3929805589, 0.2168166803, 0.2901421547], [0.2168166803, 0.2901421547, 0.3205158257, 0.1839382712], [0.4972701437, 0.2905545933, 0.5, 0.0768830026], [0.3205158257, 0.1839382712, 0.3556624327, 0.0386751346], [0.5, 0.0768830026, 0.3556624327, 0.0386751346]],
    p23: [[-0.5, 0.8660254038, -0.3333333333, 0.5773502692], [-0.3333333333, 0.5773502692, -0.2235577111, 0.404262918], [-0.2235577111, 0.404262918, -0.1597098875, 0.2899858799], [0.0773502692, 0.2886751346, -0.0773502692, 0.1339745962], [-0.1597098875, 0.2899858799, -0.0773502692, 0.1339745962], [-0.0773502692, 0.1339745962, -0.2901290785, 0.0832233066], [-0.0773502692, 0.1339745962, 0.2320508076, -0.4019237886], [0.0773502692, -0.1339745962, -0.0783043889, -0.2842030831], [0.2320508076, -0.4019237886, 0.3312447293, -0.5690803217], [0.3312447293, -0.5690803217, 0.5, -0.8660254038], [-0.2886751346, -0.6547005384, -0.3452994616, -0.8660254038], [0.3452994616, 0.8660254038, 0.2886751346, 0.6547005384], [0.2886751346, -0.0773502692, 0.0773502692, -0.1339745962]],
    p24: [[0.5, 0.8660254038, -0.5, 0.8660254038], [0.5, 0.8660254038, 0.5, 0.5002783449], [-0.5, 0.8660254038, -0.5, 0], [0.5, 0.0768830026, 0.5, -0.3300287], [0.5, -0.3300287, 0.4919168073, -0.5278649975], [0.4919168073, -0.5278649975, 0.5, -0.8660254038], [-0.5, -0.5773502692, -0.4903106851, -0.7091260206], [-0.4903106851, -0.7091260206, -0.5, -0.8660254038], [-0.5, -0.8660254038, -0.3452994616, -0.8660254038], [-0.3452994616, -0.8660254038, -0.174772928, -0.8571715838], [-0.174772928, -0.8571715838, -0.0358983849, -0.8660254038], [-0.0358983849, -0.8660254038, 0.5, -0.8660254038]],
    p25: [[-0.1666666667, 0.8660254038, -0.1056624327, 0.7603629711], [-0.1056624327, 0.7603629711, -0.2122343688, 0.6924857629], [-0.2122343688, 0.6924857629, -0.2113248654, 0.5773502692], [-0.3333333333, 0.5773502692, -0.2113248654, 0.5773502692], [-0.3333333333, 0.5773502692, -0.3943375673, 0.4716878365], [-0.5, 0.5326920705, -0.3943375673, 0.4716878365], [0.3943375673, -0.4716878365, 0.4919168073, -0.5278649975], [0.3943375673, -0.4716878365, 0.3312447293, -0.5690803217], [0.2113248654, -0.5773502692, 0.3312447293, -0.5690803217], [0.2113248654, -0.5773502692, 0.2113248654, -0.6993587371], [0.2113248654, -0.6993587371, 0.1056624327, -0.7603629711], [0.1056624327, -0.7603629711, 0.1666666667, -0.8660254038]],
    p26: [[-0.1056624327, 0.7603629711, 0.0735571585, 0.7075317547], [0.0735571585, 0.7075317547, 0.2886751346, 0.6547005384], [-0.2113248654, 0.5773502692, -0.0794911022, 0.4456553069], [-0.3943375673, 0.4716878365, -0.3452994616, 0.2886751346], [-0.0794911022, 0.4456553069, 0.0773502692, 0.2886751346], [-0.3452994616, 0.2886751346, -0.2901290785, 0.0832233066], [0.2886751346, -0.0773502692, 0.3465171967, -0.2868443667], [-0.0783043889, -0.2842030831, 0.0747595264, -0.4478629711], [0.0747595264, -0.4478629711, 0.2113248654, -0.5773502692], [-0.2886751346, -0.6547005384, -0.0708111308, -0.7240035011], [-0.0708111308, -0.7240035011, 0.1056624327, -0.7603629711], [0.3465171967, -0.2868443667, 0.3943375673, -0.4716878365]],
    p27: [[0.0358983849, 0.8660254038, 0.0735571585, 0.7075317547], [0.0735571585, 0.7075317547, -0.0358983849, 0.5980762114], [-0.0358983849, 0.5980762114, -0.0794911022, 0.4456553069], [-0.0794911022, 0.4456553069, -0.2235577111, 0.404262918], [-0.2235577111, 0.404262918, -0.3452994616, 0.2886751346], [-0.5, 0.3303244742, -0.3452994616, 0.2886751346], [0.3465171967, -0.2868443667, 0.5, -0.3300287], [0.3465171967, -0.2868443667, 0.2320508076, -0.4019237886], [0.2320508076, -0.4019237886, 0.0747595264, -0.4478629711], [0.0747595264, -0.4478629711, 0.0358983849, -0.5980762114], [-0.0708111308, -0.7240035011, -0.0358983849, -0.8660254038]]
  };
  (function () {
    const O = P(0, 0), E = cp(0), W = cp(180), S3 = Math.sqrt(3), w = 0.5, h = S3 / 2, rr = 1 / (2 * S3), rb = 1 - 1 / S3, rc = 1 / S3 - rb;
    const A = cp(120), A2 = cp(300), C1 = P(-w, -rr), C2 = P(w, rr), B = P(0, -1), xc = Math.sqrt(1 - rr * rr), xq = Math.sqrt(1 - 1 / 3);
    const rect = [cp(60), cp(120), cp(240), cp(300)];
    const s5a = seg(C1, P(0, 1 / S3)), s5b = seg(P(0, -1 / S3), C2);
    const Cc = X(seg(A, B), s5a);
    const gC1 = circ(C1, rb), gC2 = circ(C2, rb);
    const Dd = XC(seg(A, B), gC1).reduce((m, q) => dist(q, Cc) > dist(m, Cc) ? q : m);
    const lejos = (pts, q) => pts.reduce((m, x) => dist(x, q) > dist(m, q) ? x : m);
    const corteG = (c0, ang, g) => { const L = XC(seg(c0, add(c0, pol(1, ang))), g); return L.filter(q => dot(sub(q, c0), pol(1, ang)) > 0).reduce((m, q) => dist(q, c0) < dist(m, c0) ? q : m); };
    const R345 = corteG(A, 345, gC2), R315 = corteG(A, 315, gC2), R285 = Cc;
    const r1 = dist(A, X(seg(A, add(A, pol(1, 315))), s5a)), r2 = 1 / Math.sqrt(6), r3 = 1 / 3;
    const de = L => L.map(t => seg(P(t[0], t[1]), P(t[2], t[3])));
    const ext = L => L.flatMap(t => [P(t[0], t[1]), P(t[2], t[3])]);
    const gira = els => [].concat(els, els.map(e => rotE(e, 180)));
    const hexg = c => [0, 60].flatMap(t => cadena([0, 1, 2].map(j => add(c, pol(rr, t + 120 * j))), true));
    const L6a = cortada(C2, 120, [seg(P(-1.2, h), P(1.2, h)), seg(P(-1.2, -1.2), P(1.2, -1.2))].concat([seg(P(1.2, -1.2), P(1.2, 1.2))]));
    const ink = n => ({ libre: true, tinta: de(SAMA['p' + n]), cuadros: ext(SAMA['p' + n]) });
    L.push({
      id: 'samarcanda', n: 5, nombre: 'Doce del imán Bujari', lugar: 'Imán Bujari', ciudad: 'Samarcanda', fecha: 'enero de 2024', pack: '#SMPJan24',
      div: 12, giro: 0, dificultad: 3, radio: 8, vista: 1.17, vistaRep: 2.1,
      pieza: 'rectángulo', borde: poli(rect, true),
      rep: { v1: P(4 * w, 0), v2: P(2 * w, 2 * h), copias: [[1, 0, 0, 1, 0, 0], [-1, 0, 0, 1, 2 * w, 0]] },
      intro: 'Una ventana con estrellas de doce, de seis y de cuatro. Un rectángulo que se repite reflejado.',
      pasos: [
        { txt: 'Traza una circunferencia y su diámetro horizontal. Con la misma abertura, pincha en los puntos de la derecha y de la izquierda y traza arcos que pasen por el centro: cortan la circunferencia en cuatro puntos.', cons: [circ(O, 1), seg(P(-1.12, 0), P(1.12, 0)), arco(E, 1, 100, 260), arco(W, 1, -80, 80)], compas: [O, E, W], cuadros: rect },
        { txt: 'Une los cuatro puntos: es un rectángulo, la pieza que se repite. Traza también sus dos diagonales.', cons: [...cadena(rect, true), seg(cp(120), cp(300)), seg(cp(60), cp(240))] },
        { txt: 'Une el punto de la derecha con las dos esquinas de la izquierda del rectángulo, y el de la izquierda con las dos de la derecha.', cons: [seg(E, cp(120)), seg(E, cp(240)), seg(W, cp(60)), seg(W, cp(300))] },
        { txt: 'Traza el diámetro vertical y otros dos diámetros por los cruces marcados.', cons: [seg(P(0, -1.1), P(0, 1.1)), seg(pol(1.1, 30), pol(1.1, 210)), seg(pol(1.1, 150), pol(1.1, 330))], cuadros: [C1, C2, P(-w, rr), P(w, -rr)] },
        { txt: 'Traza dos líneas horizontales por los cruces marcados y dos líneas inclinadas: cada una une un cruce de un lado con el punto marcado del diámetro vertical.', cons: [seg(P(-xc, rr), P(xc, rr)), seg(P(-xc, -rr), P(xc, -rr)), s5a, s5b], cuadros: [P(0, 1 / S3), P(0, -1 / S3), C1, C2] },
        { txt: 'Traza dos líneas inclinadas hacia el otro lado, cada una por un cruce marcado, desde el lado del rectángulo hasta la circunferencia.', cons: gira([seg(P(1 / 6, h), XC(seg(P(1 / 6, h), C2), circ(O, 1)).reduce((m, q) => q.y < m.y ? q : m))]), cuadros: [C2, C1] },
        { txt: 'Une A (la esquina de arriba a la izquierda) con B (el punto de abajo de la circunferencia). Marca C, donde corta la línea inclinada del paso 5.', cons: [seg(A, B), rotulo(A, 'A', 150), rotulo(B, 'B', -60), rotulo(Cc, 'C', 160)], cuadros: [A, B, Cc] },
        { txt: 'Pincha en el cruce marcado de abajo a la izquierda, abre el compás hasta C y traza una circunferencia (corta también la línea AB en D). Traza otra igual con centro en el cruce de arriba a la derecha.', cons: [gC1, gC2, rotulo(Dd, 'D', -20)], compas: [C1, C2], cuadros: [Cc, Dd] },
        { txt: 'Desde los mismos dos centros, traza dos circunferencias más pequeñas que llegan al diámetro horizontal.', cons: [circ(C1, rr), circ(C2, rr)], compas: [C1, C2], cuadros: [P(-w, 0), P(w, 0)] },
        { txt: 'Traza tres circunferencias pequeñas que tocan las dos circunferencias grandes: una en el centro y otra en cada una de las otras dos esquinas.', cons: [circ(O, rc), circ(cp(60), rc), circ(cp(240), rc)], compas: [O, cp(60), cp(240)], cuadros: [pol(rc, 30), pol(rc, 210)] },
        { txt: 'Traza dos líneas horizontales más, por los puntos marcados del diámetro vertical.', cons: [seg(P(-xq, 1 / S3), P(xq, 1 / S3)), seg(P(-xq, -1 / S3), P(xq, -1 / S3))], cuadros: [P(0, 1 / S3), P(0, -1 / S3)] },
        { txt: 'Desde la esquina A traza tres líneas hasta los puntos marcados de las circunferencias grandes. Haz lo mismo desde la esquina opuesta.', cons: gira([seg(A, R345), seg(A, R315), seg(A, R285)]), cuadros: gira([R345, R315, R285]) },
        { txt: 'Pincha en A y abre el compás hasta el cruce marcado (la línea del centro con la inclinada del paso 5). Traza un arco grande; haz lo mismo desde la esquina opuesta.', cons: [arco(A, r1, 255, 360), arco(A2, r1, 75, 180)], compas: [A, A2], cuadros: gira([X(seg(A, add(A, pol(1, 315))), s5a)]) },
        { txt: 'Otro arco desde las mismas esquinas, más pequeño: hasta donde la línea del centro corta la horizontal del paso 11.', cons: [arco(A, r2, 255, 360), arco(A2, r2, 75, 180)], compas: [A, A2], cuadros: gira([add(A, pol(r2, 315))]) },
        { txt: 'Y un tercer arco, hasta donde la diagonal del rectángulo corta esa misma horizontal.', cons: [arco(A, r3, 255, 360), arco(A2, r3, 75, 180)], compas: [A, A2], cuadros: gira([add(A, pol(r3, 300))]) },
        { txt: 'Une los dos puntos marcados del arco grande (en la primera y en la última línea que salen de A). Repite en la esquina opuesta.', cons: gira([seg(add(A, pol(r1, 285)), add(A, pol(r1, 345)))]), cuadros: gira([add(A, pol(r1, 285)), add(A, pol(r1, 345))]) },
        { txt: 'Dentro de las dos circunferencias pequeñas, dibuja a lápiz una estrella de seis puntas (dos triángulos). Servirán de guía para las estrellas giradas.', cons: [...hexg(C1), ...hexg(C2)], cuadros: [C1, C2].flatMap(c => [0, 1, 2, 3, 4, 5].map(j => add(c, pol(rr, 60 * j)))) },
        Object.assign(ink(18), { txt: 'Con el rotulador, dibuja las dos líneas quebradas en forma de C alrededor de las circunferencias grandes. Cada tramo une dos puntos marcados.' }),
        Object.assign(ink(19), { txt: 'Dibuja los tramos que salen de las C hacia los lados y forman una estrella de seis abajo a la izquierda.' }),
        Object.assign(ink(20), { txt: 'Dibuja las líneas largas que salen de las esquinas A y de la opuesta, y los tramos que las acompañan.' }),
        Object.assign(ink(21), { txt: 'Dibuja la estrella girada del lado izquierdo, guiándote por la estrella de lápiz de la circunferencia pequeña.' }),
        Object.assign(ink(22), { txt: 'Termina los tramos alrededor de esa estrella girada.' }),
        Object.assign(ink(23), { txt: 'Dibuja la estrella girada de arriba a la derecha y sus tramos.' }),
        Object.assign(ink(24), { txt: 'Dibuja los lados del rectángulo que forman parte del dibujo y los tramos que llegan a ellos.' }),
        Object.assign(ink(25), { txt: 'Sigue con los tramos marcados de la parte de arriba.' }),
        Object.assign(ink(26), { txt: 'Sigue con los tramos marcados de la parte de abajo.' }),
        Object.assign(ink(27), { txt: 'Por último, los tramos que faltan. Comprueba que ninguna línea queda suelta.' }),
        { rep: true, txt: 'La pieza está terminada. Cálcala en papel vegetal y repítela reflejada, doblando el papel por un lado largo. En cada esquina donde se juntan cuatro piezas aparece la estrella de doce.' },
        { fin: true, txt: 'El dibujo está terminado.' }]
    });
  })();

  // ---------- 6 · Mezquita de Al-Rifa'i, El Cairo (doce y seis) ----------
  // Construcción con compás y regla del pack (pasos 1 a 24, según Abdelhalim Ghodbane). Radio 1:
  // ρ = 1 − √3/2, circunferencias pequeñas de las esquinas; cuerdas a 1/2 + √3/4; estrellas a √3/4 y a 1 − √3/4;
  // circunferencia del paso 13 de radio (1 − √3/4)/(√3/2); circunferencias grandes de radio 1 menos esa; roseta con dos cuerdas.
  // Tramos de rotulador (pasos 25 a 28 del pack): los medidos en la figura final, con cada extremo en un cruce exacto de la construcción.
  const CAIRO = {
    p25: [[0.3660254038, -0.8660254038, 0.4330127019, -0.8273502692], [0.5, -0.7886751346, 0.5669872981, -0.75], [0.3660254038, 0.8660254038, 0.4330127019, 0.8273502692], [0.5, 0.7886751346, 0.5669872981, 0.75], [0.9330127019, -0.1160254038, 0.9330127019, -0.0386751346], [0.9330127019, 0.0386751346, 0.9330127019, 0.1160254038], [-0.5669872981, 0.75, -0.5, 0.7886751346], [-0.4330127019, 0.8273502692, -0.3660254038, 0.8660254038], [-0.9330127019, -0.1160254038, -0.9330127019, -0.0386751346], [-0.9330127019, 0.0386751346, -0.9330127019, 0.1160254038], [-0.5669872981, -0.75, -0.5, -0.7886751346], [-0.4330127019, -0.8273502692, -0.3660254038, -0.8660254038], [-0.3660254038, -0.8660254038, 0, -0.6547005384], [0.5669872981, -0.3273502692, 0.9330127019, -0.1160254038], [-0.3660254038, 0.8660254038, 0, 0.6547005384], [0.5669872981, 0.3273502692, 0.9330127019, 0.1160254038], [0.5669872981, -0.75, 0.5669872981, -0.3273502692], [0.5669872981, 0.3273502692, 0.5669872981, 0.75], [-0.9330127019, 0.1160254038, -0.5669872981, 0.3273502692], [0, 0.6547005384, 0.3660254038, 0.8660254038], [-0.5669872981, -0.75, -0.5669872981, -0.3273502692], [-0.5669872981, 0.3273502692, -0.5669872981, 0.75], [-0.9330127019, -0.1160254038, -0.5669872981, -0.3273502692], [0, -0.6547005384, 0.3660254038, -0.8660254038], [-0.5, -0.7886751346, 0.0764512992, -0.4558608218], [0.3565614026, -0.2941391782, 0.9330127019, 0.0386751346], [-0.5, 0.7886751346, 0.0764512992, 0.4558608218], [0.3565614026, 0.2941391782, 0.9330127019, -0.0386751346], [0.4330127019, -0.8273502692, 0.4330127019, -0.1617216436], [0.4330127019, 0.1617216436, 0.4330127019, 0.8273502692], [-0.9330127019, -0.0386751346, -0.3565614026, 0.2941391782], [-0.0764512992, 0.4558608218, 0.5, 0.7886751346], [-0.4330127019, -0.8273502692, -0.4330127019, -0.1617216436], [-0.4330127019, 0.1617216436, -0.4330127019, 0.8273502692], [-0.9330127019, 0.0386751346, -0.3565614026, -0.2941391782], [-0.0764512992, -0.4558608218, 0.5, -0.7886751346]],
    p26: [[-0.8273502692, -0.2990381057, -0.6547005384, 0], [-0.8273502692, 0.2990381057, -0.6547005384, 0], [-0.3273502692, -0.5669872981, -0.1547005384, -0.8660254038], [-0.75, -0.4330127019, -0.1617216436, -0.4330127019], [0.1617216436, -0.4330127019, 0.75, -0.4330127019], [-0.75, 0.4330127019, -0.1617216436, 0.4330127019], [0.1617216436, 0.4330127019, 0.75, 0.4330127019], [0, -0.8660254038, 0.2941391782, -0.3565614026], [0.4558608218, -0.0764512992, 0.75, 0.4330127019], [-0.75, -0.4330127019, -0.4558608218, 0.0764512992], [-0.2941391782, 0.3565614026, 0, 0.8660254038], [0, 0.8660254038, 0.2941391782, 0.3565614026], [0.4558608218, 0.0764512992, 0.75, -0.4330127019], [-0.75, 0.4330127019, -0.4558608218, -0.0764512992], [-0.2941391782, -0.3565614026, 0, -0.8660254038]],
    p27: [[-0.6726497308, -0.5669872981, -0.3273502692, -0.5669872981], [0.1566299655, -0.1566299655, 0.4558608218, -0.0764512992], [0.1566299655, 0.1566299655, 0.4558608218, 0.0764512992], [0.0764512992, -0.4558608218, 0.1566299655, -0.1566299655], [-0.1566299655, -0.1566299655, -0.0764512992, -0.4558608218], [-0.4558608218, 0.0764512992, -0.1566299655, 0.1566299655], [-0.4558608218, -0.0764512992, -0.1566299655, -0.1566299655], [-0.1566299655, 0.1566299655, -0.0764512992, 0.4558608218], [0.0764512992, 0.4558608218, 0.1566299655, 0.1566299655]],
    p28: [[0.3273502692, -0.5669872981, 0.6726497308, -0.5669872981], [-0.6726497308, 0.5669872981, -0.3273502692, 0.5669872981], [0.3273502692, 0.5669872981, 0.6726497308, 0.5669872981], [0.1547005384, -0.8660254038, 0.3273502692, -0.5669872981], [0.6547005384, 0, 0.8273502692, 0.2990381057], [-0.3273502692, 0.5669872981, -0.1547005384, 0.8660254038], [0.1547005384, 0.8660254038, 0.3273502692, 0.5669872981], [0.6547005384, 0, 0.8273502692, -0.2990381057], [-0.3565614026, -0.2941391782, -0.0573305464, -0.2139605119], [-0.3565614026, 0.2941391782, -0.0573305464, 0.2139605119], [0.2139605119, 0.0573305464, 0.2941391782, 0.3565614026], [-0.4330127019, -0.1617216436, -0.2139605119, 0.0573305464], [-0.0573305464, 0.2139605119, 0.1617216436, 0.4330127019], [-0.1617216436, 0.4330127019, 0.0573305464, 0.2139605119], [0.2139605119, 0.0573305464, 0.4330127019, -0.1617216436], [-0.2941391782, 0.3565614026, -0.2139605119, 0.0573305464], [0.0573305464, 0.2139605119, 0.3565614026, 0.2941391782], [0.0573305464, -0.2139605119, 0.3565614026, -0.2941391782], [-0.2941391782, -0.3565614026, -0.2139605119, -0.0573305464], [-0.1617216436, -0.4330127019, 0.0573305464, -0.2139605119], [0.2139605119, -0.0573305464, 0.4330127019, 0.1617216436], [-0.4330127019, 0.1617216436, -0.2139605119, -0.0573305464], [-0.0573305464, -0.2139605119, 0.1617216436, -0.4330127019], [0.2139605119, -0.0573305464, 0.2941391782, -0.3565614026]]
  };
  (function () {
    const O = P(0, 0), E = cp(0), W = cp(180), N = cp(90), S3 = Math.sqrt(3);
    const hex = [0, 1, 2, 3, 4, 5].map(k => cp(60 * k)), lados = cadena(hex, true);
    const linea = (d, c) => cortada(pol(c, d + 90), d, lados);
    const rho = 1 - S3 / 2, c11 = 0.5 + S3 / 4, CB = 1 - S3 / 4, r13 = 2 * CB / S3, R14 = 1 - r13, r17 = (S3 / 4) / Math.cos(15 * R);
    const ru = 0.5 * Math.cos(52.5 * R) / Math.cos(37.5 * R), rp = ru * Math.cos(60 * R) / Math.cos(45 * R);
    const k6 = [0, 1, 2, 3, 4, 5], k12 = [...Array(12).keys()];
    const cuerda = k => { const m = pol(c11, 60 * k), t = pol(rho * S3 / 2, 60 * k + 90); return seg(add(m, t), sub(m, t)); };
    const cuerdas = k6.map(cuerda), extC = cuerdas.flatMap(s => [s.a, s.b]);
    const enL = (l, q) => Math.abs(G.crs(sub(l.b, l.a), sub(q, l.a))) / dist(l.a, l.b) < 1e-9;
    const est12 = [90, 30, 150].flatMap(d => [CB, -CB].map(c => { const l = linea(d, c), q = extC.filter(p => enL(l, p)); return seg(q[0], q[1]); }));
    const uves = k6.flatMap(k => { const v = pol(r13, 60 * k); return [-1, 1].map(s => { const xs = XC(seg(v, pol(r13, 60 * (k + s))), circ(cp(60 * k), R14)); return seg(v, xs.reduce((m, p) => dist(p, v) > dist(m, v) ? p : m)); }); });
    const roseta = j => { const xs = XC(seg(pol(rp, 30 * j), pol(rp, 30 * j + 90)), circ(O, 0.5)); return seg(xs[0], xs[1]); };
    const de = L => L.map(t => seg(P(t[0], t[1]), P(t[2], t[3])));
    const ext = L => L.flatMap(t => [P(t[0], t[1]), P(t[2], t[3])]);
    const pasoT = (n, txt) => ({ txt, tinta: de(CAIRO['p' + n]), cuadros: ext(CAIRO['p' + n]) });
    L.push({
      id: 'el-cairo', n: 6, nombre: 'Doce y seis de Al-Rifa’i', lugar: 'Mezquita de Al-Rifa’i', ciudad: 'El Cairo', fecha: 'abril de 2024', pack: '#SMPApr24',
      div: 6, giro: 60, dificultad: 3, radio: 10, vista: 1.36, vistaRep: 2.1,
      pieza: 'hexágono', borde: poli(hex, true), rep: { v1: P(1.5, S3 / 2), v2: P(1.5, -S3 / 2) },
      intro: 'Una roseta de doce pétalos en un hexágono que se repite. Todo con compás y regla.',
      pasos: [
        { txt: 'Pincha el compás en el centro y traza una circunferencia. Traza un diámetro horizontal: corta la circunferencia a la derecha y a la izquierda.', cons: [circ(O, 1), seg(P(-1.1, 0), P(1.1, 0))], compas: [O], cuadros: [E, W] },
        { txt: 'Con la misma abertura (el radio), pincha en el punto de la derecha y traza un arco que pase por el centro y corte la circunferencia arriba y abajo. Haz lo mismo desde el punto de la izquierda. Ya tienes seis puntos.', cons: [arco(E, 1, 100, 260), arco(W, 1, -80, 80)], compas: [E, W], cuadros: [60, 120, 240, 300].map(a => cp(a)) },
        { txt: 'Dibuja una estrella de seis puntas uniendo los seis puntos uno sí y otro no: dos triángulos, uno con la punta a la izquierda y otro con la punta a la derecha.', cons: [...cadena([W, cp(60), cp(300)], true), ...cadena([E, cp(120), cp(240)], true)] },
        { txt: 'Traza tres diámetros por los cruces de la estrella: uno vertical y dos inclinados. Prolóngalos un poco fuera de la circunferencia.', cons: [90, 30, 150].map(a => seg(pol(1.1, a), pol(1.1, a + 180))), cuadros: [90, 270].map(a => cp(a)) },
        { txt: 'Une los seis puntos de la circunferencia: es el hexágono, la pieza que se repite.', cons: lados, cuadros: hex },
        { txt: 'Pincha en el centro y abre el compás hasta donde un diámetro inclinado corta un lado del hexágono (su punto medio). Traza una circunferencia: toca los seis lados.', cons: [circ(O, S3 / 2)], compas: [O], cuadros: [pol(S3 / 2, 30)] },
        { txt: 'Traza los dos diámetros que faltan, de cada esquina del hexágono a la de enfrente.', cons: [seg(cp(60), cp(240)), seg(cp(120), cp(300))] },
        { txt: 'Pincha en la esquina de la izquierda y abre el compás hasta donde el diámetro horizontal corta la circunferencia del paso 6. Con esa abertura, traza una circunferencia pequeña en cada esquina del hexágono.', cons: hex.map(v => circ(v, rho)), compas: hex, cuadros: [pol(S3 / 2, 180)] },
        { txt: 'Los diámetros de las esquinas cortan la circunferencia del paso 6 en seis puntos. Dibuja con ellos otra estrella de seis puntas (dos triángulos) y prolonga sus lados hasta el hexágono.', cons: [90, 30, 150].flatMap(d => [linea(d, S3 / 4), linea(d, -S3 / 4)]), cuadros: k6.map(k => pol(S3 / 2, 60 * k)) },
        { txt: 'Haz lo mismo con los seis puntos de los otros diámetros (donde la circunferencia toca los lados): otra estrella, con un lado arriba y otro abajo, prolongada hasta el hexágono.', cons: [0, 60, 120].flatMap(d => [linea(d, S3 / 4), linea(d, -S3 / 4)]), cuadros: k6.map(k => pol(S3 / 2, 60 * k + 30)) },
        { txt: 'Cada circunferencia pequeña corta los dos lados del hexágono que salen de su esquina. Une esos dos puntos con una línea corta.', cons: cuerdas, cuadros: extC },
        { txt: 'Dibuja una estrella grande con los lados verticales: cada línea une los extremos de dos líneas cortas del paso anterior, de una esquina a otra.', cons: est12, cuadros: extC },
        { txt: 'Las líneas de la estrella grande se cruzan en los diámetros verticales e inclinados. Pincha en el centro, abre el compás hasta el cruce de abajo y traza una circunferencia.', cons: [circ(O, r13)], compas: [O], cuadros: [pol(r13, 270)] },
        { txt: 'Pincha en la esquina de la izquierda y abre el compás hasta donde el diámetro horizontal corta la circunferencia del paso anterior. Con esa abertura, traza una circunferencia grande en cada esquina.', cons: hex.map(v => circ(v, R14)), compas: hex, cuadros: [pol(r13, 180)] },
        { txt: 'Cada circunferencia grande toca la del paso 13 en un punto del diámetro de su esquina. Desde ese punto, dibuja una uve con dos líneas hasta la circunferencia grande: cada brazo va hacia el punto del diámetro de la esquina vecina.', cons: uves, cuadros: k6.map(k => pol(r13, 60 * k)) },
        { txt: 'Pincha en el centro y abre el compás hasta un cruce de las dos estrellas de los pasos 9 y 10 que está en el diámetro vertical. Traza una circunferencia.', cons: [circ(O, 0.5)], compas: [O], cuadros: [pol(0.5, 90)] },
        { txt: 'Las estrellas de los pasos 9 y 10 se cruzan muy cerca del centro en doce puntos, entre cada dos diámetros. Márcalos.', cuadros: k12.map(j => pol(r17, 15 + 30 * j)), solo: true },
        { txt: 'Traza doce radios: del centro, por cada punto marcado, hasta la circunferencia del paso 16.', cons: k12.map(j => seg(O, pol(0.5, 15 + 30 * j))), cuadros: k12.map(j => pol(0.5, 15 + 30 * j)) },
        { txt: 'En la circunferencia del paso 16, une el punto de arriba con el del radio de abajo a la derecha (el que queda un poco por debajo del diámetro horizontal). Esa línea corta el radio de arriba a la derecha: pincha en el centro, abre hasta ese cruce y traza una circunferencia.', cons: [seg(pol(0.5, 90), pol(0.5, -15)), circ(O, ru)], compas: [O], cuadros: [pol(0.5, 90), pol(0.5, -15), pol(ru, 75)] },
        { txt: 'En la circunferencia del paso anterior, une el punto de arriba con el del diámetro inclinado de abajo a la derecha. Esa línea corta el mismo radio de arriba a la derecha: abre el compás hasta ese cruce y traza otra circunferencia más pequeña.', cons: [seg(pol(ru, 90), pol(ru, -30)), circ(O, rp)], compas: [O], cuadros: [pol(ru, 90), pol(ru, -30), pol(rp, 75)] },
        { txt: 'Marca 24 puntos: donde los doce radios cortan la circunferencia del paso 19, y donde los seis diámetros cortan la del paso 20.', cuadros: [...k12.map(j => pol(ru, 15 + 30 * j)), ...k12.map(j => pol(rp, 30 * j))], solo: true },
        { txt: 'Traza seis líneas de la roseta. Cada una une dos puntos de la circunferencia pequeña separados por un cuarto de vuelta (de un diámetro al tercero siguiente) y pasa por dos puntos de la del paso 19. Llévalas hasta la circunferencia del paso 16 y deja una sin trazar entre cada dos.', cons: [0, 2, 4, 6, 8, 10].map(roseta), cuadros: [0, 2, 4, 6, 8, 10].flatMap(j => [pol(rp, 30 * j), pol(rp, 30 * j + 90)]) },
        { txt: 'Traza las otras seis líneas de la roseta, igual que las del paso anterior.', cons: [1, 3, 5, 7, 9, 11].map(roseta), cuadros: [1, 3, 5, 7, 9, 11].flatMap(j => [pol(rp, 30 * j), pol(rp, 30 * j + 90)]) },
        { txt: 'Ya están todas las líneas de construcción. El hexágono del paso 5 es el borde de la pieza: no lo repases con fuerza.', cuadros: hex, solo: true },
        pasoT(25, 'Con el rotulador, dibuja las dos estrellas grandes entrelazadas: van por las líneas de las estrellas de los pasos 9 a 12 y llegan a los lados del hexágono.'),
        pasoT(26, 'Dibuja los tramos de las uves del paso 15 y los que van de ellas hacia los lados.'),
        pasoT(27, 'Dibuja los primeros tramos de la roseta y los que la unen con las estrellas.'),
        pasoT(28, 'Termina la roseta de doce pétalos del centro y los tramos que faltan.'),
        { rep: true, txt: 'La pieza está terminada. Cálcala en papel vegetal y repítela: cada hexágono toca a otros seis y las líneas siguen de una pieza a la otra.' },
        { fin: true, txt: 'El dibujo está terminado.' }]
    });
  })();

  // ---------- 7 · «Mystery Maghrebi» (cuatro) ----------
  // Construcción con compás y regla del pack: método de la pieza entera (págs. 15 a 19, pasos 1 a 21). Radio 1, T = tan 22,5°:
  // cuatro circunferencias de radio ½ y cuatro medias en los lados; líneas inclinadas por los puntos donde se tocan; octógono de radio 1 − T/2;
  // arcos de radio √2 − (1 − T/2); la abertura √2 − 1 se lleva desde los puntos de contacto hacia el centro (estrella de cuatro).
  // Todas las líneas guía van en direcciones de 22,5° + múltiplos de 45°. Tramos de rotulador (pasos 22 a 26 del pack): los medidos en la figura final, con cada extremo en un cruce exacto.
  const MAGH = {
    p22: [[0.5, -1, 0.8535533906, -0.8535533906], [0.5, 1, 0.8535533906, 0.8535533906], [0.8535533906, 0.8535533906, 1, 0.5], [-1, 0.5, -0.8535533906, 0.8535533906], [-0.8535533906, 0.8535533906, -0.5, 1], [-0.8535533906, -0.8535533906, -0.5, -1], [-1, -0.5, -0.8535533906, -0.8535533906], [0.8535533906, -0.8535533906, 1, -0.5], [-0.5, -1, -0.1464466094, -0.8535533906], [-0.5, 1, -0.1464466094, 0.8535533906], [0.8535533906, -0.1464466094, 1, -0.5], [-1, -0.5, -0.8535533906, -0.1464466094], [0.1464466094, 0.8535533906, 0.5, 1], [0.1464466094, -0.8535533906, 0.5, -1], [-1, 0.5, -0.8535533906, 0.1464466094], [0.8535533906, 0.1464466094, 1, 0.5], [0.1464466094, -0.1464466094, 0.8535533906, 0.1464466094], [0.1464466094, 0.1464466094, 0.8535533906, -0.1464466094], [-0.1464466094, 0.8535533906, 0.1464466094, 0.1464466094], [-0.1464466094, 0.1464466094, 0.1464466094, 0.8535533906], [-0.8535533906, -0.1464466094, -0.1464466094, 0.1464466094], [-0.8535533906, 0.1464466094, -0.1464466094, -0.1464466094], [-0.1464466094, -0.1464466094, 0.1464466094, -0.8535533906], [-0.1464466094, -0.8535533906, 0.1464466094, -0.1464466094]],
    p23: [[-0.9142135624, -1, -0.4571067812, -0.8106601718], [-0.9142135624, 1, -0.4571067812, 0.8106601718], [0.8106601718, -0.4571067812, 1, -0.9142135624], [-1, -0.9142135624, -0.8106601718, -0.4571067812], [0.4571067812, 0.8106601718, 0.9142135624, 1], [0.4571067812, -0.8106601718, 0.9142135624, -1], [-1, 0.9142135624, -0.8106601718, 0.4571067812], [0.8106601718, 0.4571067812, 1, 0.9142135624]],
    p24: [[0, -0.7928932188, 0.8106601718, -0.4571067812], [0, 0.7928932188, 0.8106601718, 0.4571067812], [0.4571067812, 0.8106601718, 0.7928932188, 0], [-0.7928932188, 0, -0.4571067812, 0.8106601718], [-0.8106601718, 0.4571067812, 0, 0.7928932188], [-0.8106601718, -0.4571067812, 0, -0.7928932188], [-0.7928932188, 0, -0.4571067812, -0.8106601718], [0.4571067812, -0.8106601718, 0.7928932188, 0]],
    p25: [[0.0857864376, 0, 0.5428932188, 0.1893398282], [0.0857864376, 0, 0.5428932188, -0.1893398282], [-0.1893398282, 0.5428932188, 0, 0.0857864376], [0, 0.0857864376, 0.1893398282, 0.5428932188], [-0.5428932188, -0.1893398282, -0.0857864376, 0], [-0.5428932188, 0.1893398282, -0.0857864376, 0], [0, -0.0857864376, 0.1893398282, -0.5428932188], [-0.1893398282, -0.5428932188, 0, -0.0857864376]],
    p26: [[0.1893398282, -0.5428932188, 1, -0.2071067812], [0.1893398282, 0.5428932188, 1, 0.2071067812], [0.2071067812, 1, 0.5428932188, 0.1893398282], [-0.5428932188, 0.1893398282, -0.2071067812, 1], [-1, 0.2071067812, -0.1893398282, 0.5428932188], [-1, -0.2071067812, -0.1893398282, -0.5428932188], [-0.5428932188, -0.1893398282, -0.2071067812, -1], [0.2071067812, -1, 0.5428932188, -0.1893398282]]
  };
  (function () {
    const O = P(0, 0), E = cp(0), W = cp(180), N = cp(90), S = cp(270), Q2 = Math.SQRT2;
    const sq = [P(-1, -1), P(1, -1), P(1, 1), P(-1, 1)], lados = cadena(sq, true);
    const s22 = Math.sin(22.5 * R), c22 = Math.cos(22.5 * R), T = Math.tan(22.5 * R);
    const C = 1.5 * s22, q = C / (c22 + s22), v = (1 - T / 2) / Q2, r15 = Q2 - (1 - T / 2), a17 = 1.5 - Q2, d16 = Q2 - 1;
    // Las ocho copias de un tramo por la simetría del cuadrado (giros de 90° y espejo)
    const d4 = segs => { const o = []; for (let k = 0; k < 4; k++) for (const m of [1, -1]) for (const s of segs) { const f = p => rotP(P(m * p.x, p.y), 90 * k); const n = seg(f(s.a), f(s.b)); if (!o.some(t => (dist(t.a, n.a) < 1e-9 && dist(t.b, n.b) < 1e-9) || (dist(t.a, n.b) < 1e-9 && dist(t.b, n.a) < 1e-9))) o.push(n); } return o; };
    const d4p = pts => { const o = []; for (let k = 0; k < 4; k++) for (const m of [1, -1]) for (const p of pts) { const n = rotP(P(m * p.x, p.y), 90 * k); if (!o.some(t => dist(t, n) < 1e-9)) o.push(n); } return o; };
    const hc = P(0, 1.2), hc2 = P(0, -1.2);
    const c4 = [P(0.5, 0.5), P(-0.5, 0.5), P(-0.5, -0.5), P(0.5, -0.5)];
    const toques = d4p([P(-0.5, 1), P(0, 0.5)]), en45 = d4p([P(-0.5 - Q2 / 4, 0.5 + Q2 / 4), P(-0.5 + Q2 / 4, 0.5 + Q2 / 4), P(-0.5 + Q2 / 4, 0.5 - Q2 / 4)]);
    const P1 = P(-Q2 / 4, -(1 - Q2 / 4)), P2 = P(-(1 - Q2 / 4), -Q2 / 4);
    const m17 = [P(0, a17), P(-a17, 0), P(0, -a17), P(a17, 0)], o17 = [P(0, 0.5), P(-0.5, 0), P(0, -0.5), P(0.5, 0)];
    const topC = P(-C * s22 + (1 - C * c22) / s22 * c22, 1);
    const de = L => L.map(t => seg(P(t[0], t[1]), P(t[2], t[3])));
    const ext = L => L.flatMap(t => [P(t[0], t[1]), P(t[2], t[3])]);
    const pasoT = (n, txt) => ({ txt, tinta: de(MAGH['p' + n]), cuadros: ext(MAGH['p' + n]) });
    L.push({
      id: 'magrebi', n: 7, nombre: 'Cuatro del Magreb', lugar: 'Magreb (sin ejemplo conocido)', ciudad: 'Libro de Bujará', fecha: 'septiembre de 2026', pack: '2026 09',
      div: 8, giro: 90, dificultad: 2, radio: 7, vista: 1.36, vistaRep: 2.4,
      pieza: 'cuadrado', borde: poli(sq, true), rep: { v1: P(2, 0), v2: P(0, 2) },
      intro: 'Dos estrellas de ocho que se superponen, con estrellas de cuatro entre ellas. Un cuadrado que se repite.',
      pasos: [
        { txt: 'Traza una línea horizontal larga y marca el centro.', cons: [seg(P(-1.15, 0), P(1.15, 0))], cuadros: [O] },
        { txt: 'Pincha el compás en el centro y traza una circunferencia: corta la línea a la derecha y a la izquierda.', cons: [circ(O, 1)], compas: [O], cuadros: [E, W] },
        { txt: 'Con la misma abertura (el radio), pincha en el punto de la izquierda y traza dos arcos largos, uno arriba y otro abajo, que corten la circunferencia. Haz lo mismo desde el punto de la derecha.', cons: [arco(W, 1, 40, 100), arco(W, 1, 260, 320), arco(E, 1, 80, 140), arco(E, 1, 220, 280)], compas: [W, E], cuadros: [60, 120, 240, 300].map(t => cp(t)) },
        { txt: 'Con una abertura algo menor, pincha en los dos puntos marcados de arriba y traza dos arcos que se crucen encima de la circunferencia. Haz lo mismo abajo.', cons: [marca(cp(60), dist(cp(60), hc), hc, 10), marca(cp(120), dist(cp(120), hc), hc, 10), marca(cp(240), dist(cp(240), hc2), hc2, 10), marca(cp(300), dist(cp(300), hc2), hc2, 10)], compas: [60, 120, 240, 300].map(t => cp(t)), cuadros: [hc, hc2] },
        { txt: 'Une los dos cruces con la regla: es el diámetro vertical, que corta la circunferencia arriba y abajo.', cons: [seg(hc2, hc)], cuadros: [N, S] },
        { txt: 'Con el radio, pincha en el punto de arriba y traza dos arcos hacia los lados; haz lo mismo desde el de abajo. Cortan los arcos del paso 3 en cuatro puntos: las esquinas.', cons: [arco(N, 1, -30, 10), arco(N, 1, 170, 210), arco(S, 1, -10, 30), arco(S, 1, 150, 190)], compas: [N, S], cuadros: sq },
        { txt: 'Une cada esquina con la de enfrente, pasando por el centro: son las dos diagonales.', cons: [seg(sq[0], sq[2]), seg(sq[1], sq[3])] },
        { txt: 'Une las cuatro esquinas: es el cuadrado que rodea la circunferencia, la pieza que se repite.', cons: lados },
        { txt: 'Une los cuatro puntos de la circunferencia (arriba, derecha, abajo e izquierda): es un cuadrado apoyado en una punta, un rombo.', cons: cadena([N, E, S, W], true) },
        { txt: 'Las diagonales cortan el rombo en cuatro puntos. Por ellos, traza dos líneas verticales y dos horizontales de lado a lado del cuadrado.', cons: [-0.5, 0.5].flatMap(c => [seg(P(c, -1), P(c, 1)), seg(P(-1, c), P(1, c))]), cuadros: c4 },
        { txt: 'Pincha en uno de esos cuatro puntos y abre el compás hasta el diámetro. Traza una circunferencia en cada uno: se tocan entre sí y tocan los lados del cuadrado.', cons: c4.map(c => circ(c, 0.5)), compas: c4, cuadros: [P(0.5, 0)] },
        { txt: 'Con la misma abertura, pincha en el punto medio de cada lado del cuadrado y traza media circunferencia hacia dentro.', cons: [arco(N, 0.5, 180, 360), arco(S, 0.5, 0, 180), arco(E, 0.5, 90, 270), arco(W, 0.5, -90, 90)], compas: [N, S, E, W] },
        { txt: 'Traza las líneas inclinadas. Cada una sale de un punto donde se tocan dos circunferencias, o donde una toca el cuadrado, y pasa por donde esa circunferencia corta la diagonal o el lado del rombo que la cruza. Llévalas hasta el diámetro o hasta el lado del cuadrado, como en la figura.', cons: d4([seg(P(-1, 1 - T / 2), P(-0.5, 1)), seg(P(-0.5, 1), P(0, 1 - T / 2)), seg(P(-1, -T / 2), P(0, T / 2))]), cuadros: [...toques, ...en45] },
        { txt: 'Prolonga hasta las diagonales las líneas que acaban en los diámetros cerca de los lados: sale un octógono. Traza también ocho líneas desde donde las líneas del paso 13 llegan a los lados, cerca de los diámetros: pasan por donde las medias circunferencias cortan el rombo y acaban en la diagonal.', cons: d4([seg(P(0, 1 - T / 2), P(-v, v)), seg(P(-1, T / 2), P(-q, q))]), cuadros: d4p([P(-1, T / 2), P(-1 + Q2 / 4, Q2 / 4)]) },
        { txt: 'Pincha en una esquina y abre el compás hasta el punto del octógono que está en su diagonal. Con esa abertura, traza un arco en cada esquina y una circunferencia en el centro.', cons: [circ(O, r15), arco(sq[3], r15, -90, 0), arco(sq[2], r15, 180, 270), arco(sq[1], r15, 90, 180), arco(sq[0], r15, 0, 90)], compas: [...sq, O], cuadros: [P(-v, v)] },
        { txt: 'Abajo a la izquierda, la media circunferencia de abajo y la de la izquierda cortan el lado del rombo en dos puntos. Pincha el compás en uno y ábrelo hasta el otro.', cons: [marca(P1, d16, P2, 8)], compas: [P1], cuadros: [P1, P2] },
        { txt: 'Con esa abertura, pincha en los cuatro puntos de los diámetros donde se tocan las circunferencias del paso 11 y marca hacia el centro.', cons: o17.map((c, i) => marca(c, d16, m17[i], 10)), compas: o17, cuadros: m17 },
        { txt: 'Desde cada marca, traza dos líneas hasta donde los arcos de las esquinas cortan los lados del cuadrado: forman la estrella de cuatro del centro.', cons: d4([seg(P(0, a17), P(1 - r15, 1))]), cuadros: d4p([P(1 - r15, 1)]) },
        { txt: 'Prolonga las líneas del paso 14 que acaban en las diagonales: cruzan la pieza hasta el lado del cuadrado.', cons: d4([seg(P(-q, q), topC)]), cuadros: d4p([P(-q, q)]) },
        { txt: 'Prolonga también los lados del octógono desde sus puntos de las diagonales hasta los lados del cuadrado: llegan a donde los arcos de las esquinas cortan los lados.', cons: d4([seg(P(-v, v), P(-1, 1 - r15))]), cuadros: d4p([P(-1, 1 - r15)]) },
        { txt: 'Ya están todas las líneas de construcción. El cuadrado del paso 8 es el borde de la pieza: no lo repases con fuerza.', cuadros: sq, solo: true },
        pasoT(22, 'Con el rotulador, dibuja los cuatro octógonos alargados que rodean el centro.'),
        pasoT(23, 'Dibuja los tramos de las esquinas.'),
        pasoT(24, 'Dibuja los tramos largos que cruzan la pieza.'),
        pasoT(25, 'Dibuja la estrella de cuatro del centro.'),
        pasoT(26, 'Por último, los tramos que faltan junto a los lados.'),
        { rep: true, txt: 'La pieza está terminada. Cálcala en papel vegetal y repítela en filas y columnas: las líneas pasan de una pieza a la otra y aparecen las estrellas de ocho entrelazadas.' },
        { fin: true, txt: 'El dibujo está terminado.' }]
    });
  })();

  // ---------- 8 · De Lisboa a Rabat (ocho) ----------
  // Construcción B del pack («pieza entera», pasos 1 a 23) con compás y regla; la pieza «con medio marco» (sin marco) se repite.
  // Tramos de rotulador: los del pack (pasos 25 a 30), con cada extremo en un cruce exacto de la construcción.
  const LISB = {
    p25: [[-0.853553391, 0.146446609, -0.767766953, 0.146446609], [-0.646446609, 0.146446609, -0.060660172, 0.146446609], [0.060660172, 0.146446609, 0.646446609, 0.146446609], [0.767766953, 0.146446609, 0.853553391, 0.146446609], [-0.853553391, -0.146446609, -0.767766953, -0.146446609], [-0.646446609, -0.146446609, -0.060660172, -0.146446609], [0.060660172, -0.146446609, 0.646446609, -0.146446609], [0.767766953, -0.146446609, 0.853553391, -0.146446609], [-0.146446609, -0.853553391, -0.146446609, -0.767766953], [-0.146446609, -0.646446609, -0.146446609, -0.060660172], [-0.146446609, 0.060660172, -0.146446609, 0.646446609], [-0.146446609, 0.767766953, -0.146446609, 0.853553391], [0.146446609, -0.853553391, 0.146446609, -0.767766953], [0.146446609, -0.646446609, 0.146446609, -0.060660172], [0.146446609, 0.060660172, 0.146446609, 0.646446609], [0.146446609, 0.767766953, 0.146446609, 0.853553391]],
    p26: [[-0.767766953, -0.560660172, -0.146446609, 0.060660172], [-0.060660172, 0.146446609, 0.560660172, 0.767766953], [-0.767766953, 0.560660172, -0.146446609, -0.060660172], [-0.060660172, -0.146446609, 0.560660172, -0.767766953], [-0.560660172, -0.767766953, 0.060660172, -0.146446609], [0.146446609, -0.060660172, 0.767766953, 0.560660172], [-0.560660172, 0.767766953, 0.060660172, 0.146446609], [0.146446609, 0.060660172, 0.767766953, -0.560660172]],
    p27: [[-0.853553391, 0.560660172, -0.767766953, 0.560660172], [-0.646446609, 0.560660172, -0.560660172, 0.560660172], [0.560660172, 0.560660172, 0.646446609, 0.560660172], [0.767766953, 0.560660172, 0.853553391, 0.560660172], [-0.853553391, -0.560660172, -0.767766953, -0.560660172], [-0.646446609, -0.560660172, -0.560660172, -0.560660172], [0.560660172, -0.560660172, 0.646446609, -0.560660172], [0.767766953, -0.560660172, 0.853553391, -0.560660172], [-0.560660172, -0.853553391, -0.560660172, -0.767766953], [-0.560660172, -0.646446609, -0.560660172, -0.560660172], [-0.560660172, 0.560660172, -0.560660172, 0.646446609], [-0.560660172, 0.767766953, -0.560660172, 0.853553391], [0.560660172, -0.853553391, 0.560660172, -0.767766953], [0.560660172, -0.646446609, 0.560660172, -0.560660172], [0.560660172, 0.560660172, 0.560660172, 0.646446609], [0.560660172, 0.767766953, 0.560660172, 0.853553391]],
    p28: [[-0.853553391, 0.353553391, -0.646446609, 0.560660172], [-0.560660172, 0.646446609, -0.353553391, 0.853553391], [-0.853553391, -0.353553391, -0.646446609, -0.560660172], [-0.560660172, -0.646446609, -0.353553391, -0.853553391], [0.353553391, -0.853553391, 0.560660172, -0.646446609], [0.646446609, -0.560660172, 0.853553391, -0.353553391], [0.353553391, 0.853553391, 0.560660172, 0.646446609], [0.646446609, 0.560660172, 0.853553391, 0.353553391]],
    p29: [[-0.707106781, -0.207106781, -0.646446609, -0.146446609], [0.146446609, 0.646446609, 0.207106781, 0.707106781], [-0.707106781, 0.207106781, -0.646446609, 0.146446609], [0.146446609, -0.646446609, 0.207106781, -0.707106781], [-0.207106781, -0.707106781, -0.146446609, -0.646446609], [0.646446609, 0.146446609, 0.707106781, 0.207106781], [-0.207106781, 0.707106781, -0.146446609, 0.646446609], [0.646446609, -0.146446609, 0.707106781, -0.207106781], [-0.767766953, 0.146446609, -0.707106781, 0.207106781], [-0.207106781, 0.707106781, -0.146446609, 0.767766953], [-0.767766953, -0.146446609, -0.707106781, -0.207106781], [-0.207106781, -0.707106781, -0.146446609, -0.767766953], [0.146446609, -0.767766953, 0.207106781, -0.707106781], [0.707106781, -0.207106781, 0.767766953, -0.146446609], [0.146446609, 0.767766953, 0.207106781, 0.707106781], [0.707106781, 0.207106781, 0.767766953, 0.146446609]],
    p30: [[-0.439339828, 0.353553391, -0.353553391, 0.353553391], [0.353553391, 0.353553391, 0.439339828, 0.353553391], [-0.439339828, -0.353553391, -0.353553391, -0.353553391], [0.353553391, -0.353553391, 0.439339828, -0.353553391], [-0.353553391, -0.439339828, -0.353553391, -0.353553391], [-0.353553391, 0.353553391, -0.353553391, 0.439339828], [0.353553391, -0.439339828, 0.353553391, -0.353553391], [0.353553391, 0.353553391, 0.353553391, 0.439339828], [-0.232233047, 0.560660172, -0.060660172, 0.560660172], [0.060660172, 0.560660172, 0.232233047, 0.560660172], [-0.232233047, -0.560660172, -0.060660172, -0.560660172], [0.060660172, -0.560660172, 0.232233047, -0.560660172], [-0.560660172, -0.232233047, -0.560660172, -0.060660172], [-0.560660172, 0.060660172, -0.560660172, 0.232233047], [0.560660172, -0.232233047, 0.560660172, -0.060660172], [0.560660172, 0.060660172, 0.560660172, 0.232233047], [-0.560660172, -0.060660172, -0.5, 0], [0, 0.5, 0.060660172, 0.560660172], [-0.560660172, 0.060660172, -0.5, 0], [0, -0.5, 0.060660172, -0.560660172], [-0.060660172, -0.560660172, 0, -0.5], [0.5, 0, 0.560660172, 0.060660172], [-0.060660172, 0.560660172, 0, 0.5], [0.5, 0, 0.560660172, -0.060660172], [-0.560660172, 0.232233047, -0.439339828, 0.353553391], [-0.353553391, 0.439339828, -0.232233047, 0.560660172], [-0.560660172, -0.232233047, -0.439339828, -0.353553391], [-0.353553391, -0.439339828, -0.232233047, -0.560660172], [0.232233047, -0.560660172, 0.353553391, -0.439339828], [0.439339828, -0.353553391, 0.560660172, -0.232233047], [0.232233047, 0.560660172, 0.353553391, 0.439339828], [0.439339828, 0.353553391, 0.560660172, 0.232233047]]
  };
  (function () {
    const O = P(0, 0), E = cp(0), W = cp(180), N = cp(90), S = cp(270), Q2 = Math.SQRT2;
    // Medidas de la construcción con compás del pack (radio 1): s, lado del cuadrado inscrito; r, circunferencias pequeñas
    // (de cada punto marcado hasta la línea de ½); T, medio lado de la pieza; q, líneas del paso 17; e, cruce de los rombos con el borde.
    const s = 1 / Q2, r = s - 0.5, T = s + r / Q2, q = s - r / Q2, a = s / 2, d = r / Q2, e = T - s - r, c21 = 2 * T - s - r;
    const sq = [P(-T, -T), P(T, -T), P(T, T), P(-T, T)], lados = cadena(sq, true);
    const g4 = els => giros(els, 4, 90, 0);
    const marcaAbajo = (c, q2) => marca(c, dist(c, q2), q2, 10);
    const hc = P(0, 1.2), hc2 = P(0, -1.2);
    const rejilla = [-s, 0, s].flatMap(x => [-s, 0, s].map(y => P(x, y)));
    const esqC = [P(s, s), P(-s, s), P(-s, -s), P(s, -s)];
    const ladC = [P(0, s), P(-s, 0), P(0, -s), P(s, 0)];
    const de = L => L.map(t => seg(P(t[0], t[1]), P(t[2], t[3])));
    const ext = L => L.flatMap(t => [P(t[0], t[1]), P(t[2], t[3])]);
    const pasoT = (n, txt) => ({ txt, tinta: de(LISB['p' + n]), cuadros: ext(LISB['p' + n]) });
    const banda = (k) => {       // una cinta en diagonal (paso 18): dos líneas a 45° y sus dos tapas
      const A1 = P(s + r, s), A2 = P(s, s + r), B1 = P(-s, -s - r), B2 = P(-s - r, -s);
      const L = [seg(B1, A1), seg(B2, A2), seg(A1, A2), seg(B1, B2)];
      return k ? L.map(x => rotE(x, 90)) : L;
    };
    const rombo = c => { const v = [0, 90, 180, 270].map(t => add(c, pol(r, t))); return cadena(v, true); };
    L.push({
      id: 'lisboa-rabat', n: 8, nombre: 'Ocho de Lisboa a Rabat', lugar: 'Centro Ismaelita y torre de Chellah', ciudad: 'Lisboa y Rabat', fecha: 'noviembre de 2026', pack: '2026 11',
      div: 8, giro: 90, dificultad: 2, radio: 7, vista: 1.3, vistaRep: 2.05,
      pieza: 'cuadrado', borde: poli(sq, true), rep: { v1: P(2 * T, 0), v2: P(0, 2 * T) },
      intro: 'Una roseta de ocho rodeada de flores, que se repite al modo portugués. Un cuadrado que se repite.',
      pasos: [
        { txt: 'Traza una línea horizontal y marca el centro. Pincha el compás en él y traza una circunferencia: corta la línea a la derecha y a la izquierda.', cons: [seg(P(-1.15, 0), P(1.15, 0)), circ(O, 1)], compas: [O], cuadros: [E, W] },
        { txt: 'Con la misma abertura (el radio), pincha en el punto de la izquierda y traza dos arcos que corten la circunferencia, uno arriba y otro abajo. Haz lo mismo desde el punto de la derecha.', cons: [arco(W, 1, 45, 100), arco(W, 1, 260, 315), arco(E, 1, 80, 135), arco(E, 1, 225, 280)], compas: [W, E], cuadros: [60, 120, 240, 300].map(t => cp(t)) },
        { txt: 'Desde los dos puntos marcados de arriba, con la misma abertura, traza dos arcos que se crucen encima de la circunferencia. Haz lo mismo abajo.', cons: [marcaAbajo(cp(60), hc), marcaAbajo(cp(120), hc), marcaAbajo(cp(240), hc2), marcaAbajo(cp(300), hc2)], compas: [60, 120, 240, 300].map(t => cp(t)), cuadros: [hc, hc2] },
        { txt: 'Une los dos cruces con la regla: es el diámetro vertical, que corta la circunferencia arriba y abajo.', cons: [seg(hc2, hc)], cuadros: [N, S] },
        { txt: 'Con el radio, pincha en el punto de arriba y traza dos arcos hacia los lados; haz lo mismo desde el de abajo. Se cruzan con los arcos del paso 2 en cuatro puntos, fuera de la circunferencia.', cons: [arco(N, 1, -45, 5), arco(N, 1, 175, 225), arco(S, 1, -5, 45), arco(S, 1, 135, 185)], compas: [N, S], cuadros: [P(1, 1), P(-1, 1), P(-1, -1), P(1, -1)] },
        { txt: 'Une con la regla cada uno de esos cruces con el de enfrente, pasando por el centro: son las dos diagonales.', cons: [seg(P(-1, -1), P(1, 1)), seg(P(-1, 1), P(1, -1))] },
        { txt: 'Une los cuatro puntos de la circunferencia (arriba, derecha, abajo e izquierda): es un cuadrado apoyado en una punta.', cons: cadena([N, E, S, W], true) },
        { txt: 'Donde las diagonales cortan la circunferencia hay cuatro puntos. Por ellos, traza dos líneas verticales y dos horizontales: forman un cuadrado dentro de la circunferencia.', cons: [-s, s].flatMap(c => [seg(P(c, -1.05), P(c, 1.05)), seg(P(-1.05, c), P(1.05, c))]), cuadros: esqC },
        { txt: 'Marca ocho puntos: donde esas líneas cortan los dos diámetros, y donde las diagonales cortan el cuadrado en punta.', cuadros: [...ladC, P(0.5, 0.5), P(-0.5, 0.5), P(-0.5, -0.5), P(0.5, -0.5)], solo: true },
        { txt: 'Por los cuatro puntos marcados de las diagonales, traza otras dos líneas verticales y dos horizontales.', cons: [-0.5, 0.5].flatMap(c => [seg(P(c, -1.05), P(c, 1.05)), seg(P(-1.05, c), P(1.05, c))]), cuadros: [P(0.5, 0.5), P(-0.5, 0.5), P(-0.5, -0.5), P(0.5, -0.5)] },
        { txt: 'Une los cuatro puntos marcados de los diámetros: otro cuadrado en punta, más pequeño. Prolonga sus lados más allá de las esquinas.', cons: g4([seg(P(-0.45, s + 0.45), P(s + 0.45, -0.45))]), cuadros: ladC },
        { txt: 'Marca nueve puntos: el centro, los cuatro de los diámetros y las cuatro esquinas del cuadrado del paso 8.', cuadros: rejilla, solo: true },
        { txt: 'Pincha el compás en el punto marcado de la derecha y ábrelo hasta la línea vertical del paso 10 que tiene al lado. Con esa abertura, traza una circunferencia pequeña en cada uno de los nueve puntos.', cons: rejilla.map(c => circ(c, r)), compas: rejilla, cuadros: [P(0.5, 0)] },
        { txt: 'Las diagonales cortan por fuera las cuatro circunferencias pequeñas de las esquinas. Une esos cuatro puntos: este cuadrado es la pieza que se repite.', cons: lados, cuadros: sq },
        { txt: 'En cada esquina, marca los cuatro puntos de la circunferencia pequeña: la esquina de la pieza, los dos cruces con los lados de la pieza y el cruce con la diagonal, por dentro.', cuadros: g4([P(T, T), P(q, T), P(T, q), P(q, q)]), solo: true },
        { txt: 'Por esos puntos, traza dos líneas verticales y dos horizontales de lado a lado de la pieza.', cons: [-q, q].flatMap(c => [seg(P(c, -T), P(c, T)), seg(P(-T, c), P(T, c))]), cuadros: g4([P(q, q)]) },
        { txt: 'Dibuja dos cintas en diagonal, en forma de X. Cada lado de una cinta es una línea a 45° que une dos puntos de las circunferencias de las esquinas: donde las cortan las líneas del paso 8. Cierra cada cinta en sus extremos.', cons: [...banda(0), ...banda(1)], cuadros: g4([P(s + r, s), P(s, s + r)]) },
        { txt: 'Donde las diagonales cortan la circunferencia pequeña del centro hay cuatro puntos. Por ellos, traza dos líneas verticales y dos horizontales de lado a lado de la pieza.', cons: [-d, d].flatMap(c => [seg(P(c, -T), P(c, T)), seg(P(-T, c), P(T, c))]), cuadros: [P(d, d), P(-d, d), P(-d, -d), P(d, -d)] },
        { txt: 'En las cuatro circunferencias pequeñas de los lados, dibuja un cuadrado en punta (un rombo) uniendo los puntos donde las cortan los diámetros y las líneas del paso 8.', cons: ladC.flatMap(rombo), cuadros: ladC.flatMap(c => [0, 90, 180, 270].map(t => add(c, pol(r, t)))) },
        { txt: 'Los lados de los rombos cortan el borde de la pieza en dos puntos muy juntos a cada lado. Une cada uno con el del lado siguiente, como en la figura: sale un cuadrado grande en punta, con los lados cruzados en las puntas.', cons: g4([seg(P(e, T), P(T, e))]), cuadros: g4([P(e, T), P(-e, T)]) },
        { txt: 'Marca los cuatro puntos donde el cuadrado en punta del paso 11 corta las diagonales. En cada uno, dibuja una cruz pequeña (una línea horizontal y otra vertical) que llegue hasta el cuadrado grande del paso anterior.', cons: [a, -a].flatMap(x => [a, -a].flatMap(y => [seg(P(x - (c21 - 2 * a), y), P(x + (c21 - 2 * a), y)), seg(P(x, y - (c21 - 2 * a)), P(x, y + (c21 - 2 * a)))])), cuadros: [P(a, a), P(-a, a), P(-a, -a), P(a, -a)] },
        { txt: 'En cada esquina, traza una línea a 45° por los dos puntos marcados (donde las líneas del paso 8 cortan las del paso 10), de lado a lado de la pieza.', cons: g4([seg(P(-T, a), P(-a, T))]), cuadros: g4([P(-0.5, s), P(-s, 0.5)]) },
        pasoT(25, 'Ya están todas las líneas de construcción; el cuadrado es el borde de la pieza. Con el rotulador, repasa las dos líneas verticales y las dos horizontales que pasan cerca del centro, dejando los huecos marcados.'),
        pasoT(26, 'Repasa los tramos largos de las cintas en diagonal que forman la estrella de ocho del centro.'),
        pasoT(27, 'Repasa los tramos cortos de las líneas del paso 17, junto a las esquinas de la pieza.'),
        pasoT(28, 'Repasa las líneas a 45° de las esquinas, desde el borde hasta las líneas del paso 17.'),
        pasoT(29, 'Repasa los tramos cortos de los rombos, que cierran las flores de los lados.'),
        pasoT(30, 'Por último, repasa la roseta: las cruces pequeñas, los tramos del cuadrado grande en punta y los de las líneas del paso 17 y de los rombos que faltan.'),
        { rep: true, txt: 'La pieza está terminada. Cálcala en papel vegetal y repítela en filas y columnas: las líneas pasan de una pieza a otra y las flores de los bordes se completan con las de la pieza vecina. (Si la quieres sola, como un panel, Samira Mian le añade un marco por fuera.)' },
        { fin: true, txt: 'El dibujo está terminado.' }]
    });
  })();

  return L;
})();
if (typeof module !== 'undefined') module.exports = PATRONES;
