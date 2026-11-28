/* ===== Los patrones de Samira Mian, paso a paso (Rosetas · © 2026 Carlos Moreno Otto) =====
   Cada patrón es una pieza (hexágono, rombo o rectángulo) que se repite para formar el mosaico.
   Cada paso: txt (qué hacer), cons (líneas de construcción, a lápiz), tinta (líneas del dibujo, a rotulador),
   cuadros (cruces importantes), compas (dónde pinchar el compás), libre (se une con el rotulador dos puntos marcados),
   rep (se repite la pieza). Los textos son propios; la construcción sigue los «Tutorial Packs» de Samira Mian.
   rep.v1 y rep.v2: los dos desplazamientos con que la pieza se repite; borde: el contorno de la pieza. */
const PATRONES = (function () {
  const G = GEO, { arco, marca, rotulo, P, pol, cp, seg, circ, poli, giros, X, rayo, cadena, rotP, rotE, dist, add, sub, mul } = G;
  const L = [];
  const R = G.R, S3 = Math.sqrt(3);
  // Recta que pasa por q con dirección d (grados), recortada por un polígono convexo (lista de lados)
  const cortada = (q, d, lados) => { const u = pol(1, d); return seg(rayo(q, mul(u, -1), lados), rayo(q, u, lados)); };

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
      div: 6, giro: 120, dificultad: 1, radio: 4.5, vista: 1.17, vistaRep: 2.1,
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

  return L;
})();
if (typeof module !== 'undefined') module.exports = PATRONES;
