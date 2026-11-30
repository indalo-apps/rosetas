/* ===== Kit de dibujo · la etapa Colorear (© 2026 Carlos Moreno Otto) =====
   Paletas en grupos que pintan todo el dibujo (y cambian los colores de sitio), retocar pieza a pieza, cartas de acuarela,
   «Con qué pintar» y la lista de la compra, color de las líneas, deshacer, teclado, zoom, guardar la imagen y, si la app
   lo quiere, «Otro color» con miniaturas para comparar.
   DIBUJO.colorear(o) pinta la etapa en o.cont. Lo que pone la app:
     st, prefs, guardar   estado del dibujo (colores, paleta, giro, color, igual, lineas), estado general (carta) y guardar()
     caras, ngrupos       las piezas para colorear ({ v, g, A }) y cuántos grupos de piezas iguales hay
     nombre, app          nombre del dibujo y { nombre, web } de la app (para la lista de la compra)
     textos               { todo: 'toda la estrella', pinta: 'Pinta la estrella', pintada: 'Estrella pintada' }
     aria                 descripción del dibujo para el lector de pantalla
     svg(cols, lineas, sel, aqui), vb()   el dibujo coloreado y su viewBox
     imagen()             { cuerpo, vb, nombre, trazo } para «Guardar imagen»
     papel                enlace de «Siguiente: en papel»
     nav                  (opcional) { inicio(), vecina(sel, aqui, [dx, dy]) } para ir con las flechas a la pieza de al lado
     vecinas              (opcional) vecinas[i]: piezas que tocan la i, también en otras copias del mosaico (si no, por lados iguales)
     otroColor, mini(cols) (opcional) el botón «Otro color» y la miniatura de cada opción
     masOpciones, alPintar (opcional) html al principio de «Más opciones» y lo que hacer cada vez que se repinta
   Piezas vecinas (kit 1.1): las paletas dicen si cumplen «dos piezas que se tocan no llevan el mismo color» y reparten
   sus colores sin choques; «Completar» añade los colores que faltan; al retocar, Permitir / Avisar / No dejar (prefs.vecinas),
   pincel con los colores que chocan tachados, «Ver choques» y «Arreglar choques». Ver vecinas.js.
   Devuelve { pintar, deseleccionar }. */
DIBUJO.colorear = function (o) {
  const $ = id => document.getElementById(id), { esc, anunciar } = DIBUJO;
  const st = o.st, prefs = o.prefs, caras = o.caras, ng = Math.max(1, o.ngrupos || 1), T = o.textos;
  st.colores = st.colores || {};
  let pal = PALETAS[st.paleta] ? st.paleta : 0, sel = -1, aqui = null, deshacer = [];
  st.extra = st.extra || {}; st.regla = st.regla === 'vecinas' ? 'vecinas' : 'familia';
  const PV = o.vecinas || VECINAS.deLados(caras);
  // Colores parecidos: con poca diferencia de claridad (L* < 15) no se distinguen bien en el papel
  const parecido = (a, b) => a !== b && Math.abs(ACUARELA.claridad(a) - ACUARELA.claridad(b)) < 15;
  const UC = {}, U = () => UC[st.regla] || (UC[st.regla] = VECINAS.unidades(caras, PV, st.regla));
  const MC = {}, minimo = () => MC[st.regla] || (MC[st.regla] = VECINAS.minimo(U()));
  const modo = () => ['permitir', 'avisar', 'no'].includes(prefs.vecinas) ? prefs.vecinas : 'avisar';
  let marca = new Set(), cambio = new Set(), verChoques = false;
  const carta = () => (CARTAS[prefs.carta] ? prefs.carta : '');
  const aPintura = h => { const r = ACUARELA.pintura(carta(), h); return r ? r[0][3].toLowerCase() : h; };
  // Colores del pincel: los de la paleta o, con una marca elegida, toda su carta de claro a oscuro
  const pincel = () => carta() ? ACUARELA.ordenada(carta()).map(c => [ACUARELA.nombre(c), c[3].toLowerCase()]) : PALETAS[pal].c.concat(st.extra[pal] || []);
  let col = st.color || PALETAS[pal].c[1][1];
  const igual = () => st.igual !== false;
  const tira = c => `<span class="pal-tira" aria-hidden="true">${c.map(x => `<i style="background:${x[1]}"></i>`).join('')}</span>`;
  const grupos = GRUPOS_PAL.filter(([g]) => PALETAS.some(p => p.g === g));
  o.cont.innerHTML = `
      <div class="cz">
        <div class="lienzo fijo" id="lz"><svg class="dib" id="dib" viewBox="${o.vb()}" role="application" tabindex="0" aria-label="${esc(o.aria)}" aria-describedby="col-estado"></svg>
          <div class="sobre"><button class="redondo" id="desh" aria-label="Deshacer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg></button></div></div>
        <div class="panel">
          <section class="tarj"><h2 style="margin-top:0">Paletas</h2>
            <p class="muted" style="margin:0 0 6px">Toca una paleta y se pinta ${T.todo}: el primer color de la tira va a las piezas más grandes y dos piezas que se tocan no llevan el mismo color. Vuelve a tocarla para cambiar los mismos colores de sitio.</p>
            <p class="vec-nota" id="vec-nota" style="margin:0 0 6px"></p>
            <div id="regla" hidden><p style="margin:0 0 4px" id="h-regla"></p><div class="ops" role="group" aria-labelledby="h-regla"><button data-r="familia">Cada familia, de un color</button><button data-r="vecinas">Que no se toquen</button></div></div>
            <label class="fila" id="fila-solo" hidden><input type="checkbox" id="solo"> Solo las paletas que cumplen</label>
            <div id="paletas"></div>
            <p class="muted mt" id="pal-nota" aria-live="polite" style="margin-bottom:0"></p>
            <div class="ops mt" id="pal-arreglo" hidden><button id="completar"></button><button id="quitar-extra">Quitar los colores añadidos</button></div>
            <details class="mt"><summary>Consejos para elegir los colores</summary><ol class="consejos-color">
              <li>Empieza con un fondo claro, un color dominante y un acento, y repite el dominante siempre en las mismas piezas para que se lea el ritmo del patrón.</li>
              <li>Usa de 3 a 5 colores: la riqueza la pone la geometría.</li>
              <li>Que el color siga la simetría: cada familia de piezas, siempre del mismo color.</li>
              <li>Dos piezas que se tocan no van del mismo color (la regla del alicatado).</li>
              <li>Deja la cinta del lazo en blanco o muy clara.</li>
              <li>Mejor contraste de claro y oscuro que de color: si se lee en blanco y negro, funciona.</li>
              <li>Con acuarela, pinta primero los huecos más oscuros y reserva la cinta con el blanco del papel (o con líquido de enmascarar si es muy fina). El oro, al final.</li></ol></details>
            <div class="ops mt"><button id="girar">🔄 Cambiar los colores de sitio</button><button id="probar">🎲 Otra combinación</button>${o.otroColor ? '<button id="otro">🎨 Otro color</button>' : ''}<button id="borrar">Borrar colores</button></div>
          </section>
          <section class="tarj"><h3 style="margin-top:0">Retocar pieza a pieza</h3>
            <p class="muted" id="col-estado" aria-live="polite" style="margin:0 0 8px"></p>
            <div class="muestras" role="group" aria-label="Colores del pincel" id="muestras"></div>
            <label class="fila mt"><input type="checkbox" id="igual"> Pintar a la vez todas las piezas iguales<span id="igual-nota"></span></label>
            <p style="margin:10px 0 4px" id="h-vec">Si dos piezas que se tocan quedan del mismo color:</p>
            <div class="ops" role="group" aria-labelledby="h-vec" id="vec-modo"><button data-m="permitir">Permitir</button><button data-m="avisar">Avisar</button><button data-m="no">No dejar</button></div>
            <div class="ops mt"><button id="ver-choques" aria-pressed="false">Ver choques</button><button id="arreglar">🩹 Arreglar choques</button></div>
            <p class="msg" id="vec-msg" role="status" aria-live="polite"></p>
          </section>
          <section class="tarj"><h3 style="margin-top:0" id="h-carta">Carta de acuarela</h3>
            <div class="ops" role="group" aria-labelledby="h-carta" id="cartas"><button data-cv="">Ninguna</button>${Object.entries(CARTAS).map(([k, v]) => `<button data-cv="${k}">${v.nombre}${k === 'wn' ? ' (W&amp;N)' : ''}</button>`).join('')}</div>
            <p class="muted mt" style="margin-bottom:0">Elige la marca con la que vas a pintar: los colores pasan a sus pinturas, con el nombre y la referencia de cada una, y el pincel muestra su carta. En pantalla los colores son aproximados.</p>
            <div id="con-que" hidden><h4 class="mt" style="margin-bottom:4px">Con qué pintar</h4><p class="muted" id="carta-marca" style="margin:0 0 6px"></p><ul class="pinturas" id="lista-pint"></ul>
              <div class="ops"><button id="compra">🛒 Lista de la compra</button></div></div>
          </section>
          <section class="tarj"><h3 style="margin-top:0">Más opciones</h3>
            ${o.masOpciones || ''}
            <p style="margin:0 0 4px">Líneas</p><div class="ops" role="group" aria-label="Color de las líneas" id="lineas">${Object.entries(LINEAS).map(([k, v]) => `<button data-l="${k}">${v[0]}</button>`).join('')}</div>
            <div class="ops mt"><button id="bajar">⬇️ Guardar imagen</button><button class="prim" id="a-papel">Siguiente: en papel ›</button></div>
            <p class="msg" id="col-msg" role="status" aria-live="polite"></p>
          </section>
        </div>
      </div>`;
  const guardar = () => o.guardar();
  const dib = $('dib'), lz = $('lz'); DIBUJO.fijar(lz); DIBUJO.zoomable(lz);
  $('igual').checked = igual(); $('igual').onchange = e => { st.igual = e.target.checked; guardar(); };
  const nombreDe = hex => {
    const r = ACUARELA.pintura(carta(), hex); if (r) return (r[1] ? '' : '≈ ') + ACUARELA.nombre(r[0]);
    for (const p of [PALETAS[pal], ...PALETAS]) for (const [n, h] of p.c) if (h === hex) return n; return 'color';
  };
  // Pinturas que usa el coloreado: [pintura, exacta, piezas]
  function lista() {
    const M = new Map();
    for (const h of Object.values(st.colores)) { const r = ACUARELA.pintura(carta(), h); if (!r) continue; const e = M.get(r[0][3]) || { c: r[0], exacta: true, n: 0 }; e.n++; if (!r[1]) e.exacta = false; M.set(r[0][3], e); }
    return [...M.values()].sort((a, b) => b.n - a.n);
  }
  function muestras() {
    $('paletas').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.p === pal && Object.keys(st.colores).length > 0));
    const P = pincel(); if (!P.some(x => x[1] === col)) col = st.color = P[Math.min(1, P.length - 1)][1];
    const caja = $('muestras'), sc = caja.scrollTop;
    caja.classList.toggle('carta', !!carta());
    caja.setAttribute('aria-label', carta() ? 'Colores de la carta ' + CARTAS[carta()].nombre : 'Colores de la paleta ' + PALETAS[pal].n);
    caja.innerHTML = P.map(([n, h]) => { const x = sel >= 0 && choca(sel, h); return `<button data-c="${h}" aria-pressed="${h === col}"${x ? ` class="choca" aria-label="${esc(n)} (choca con una pieza vecina)"` : ''}><i style="background:${h}"></i>${esc(n)}</button>`; }).join('');
    caja.scrollTop = sc;
    $('lineas').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === (st.lineas || 'tinta')));
    $('cartas').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.cv === carta()));
    $('vec-modo').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === modo()));
    $('regla').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.r === st.regla));
    $('ver-choques').hidden = modo() === 'permitir'; $('ver-choques').setAttribute('aria-pressed', verChoques && modo() !== 'permitir');
    $('igual-nota').textContent = st.regla === 'vecinas' && U().juntas.length ? ' (las que no se tocan)' : '';
    notaPaleta();
  }
  function pintar() {
    dib.setAttribute('viewBox', o.vb());
    dib.innerHTML = o.svg(st.colores, st.lineas, sel, aqui); const n = Object.keys(st.colores).length;
    const todas = verChoques && modo() !== 'permitir' ? new Set(VECINAS.choques(st.colores, PV).flat()) : new Set();
    // Marcas encima de la pieza: un trazo blanco ancho y otro oscuro a rayas (choque) o a puntos (cambiada), que se ven sobre cualquier color
    const marcar = (x, c) => { for (const k of [c, 'm-claro']) { const a = x.cloneNode(); a.removeAttribute('data-i'); a.removeAttribute('style'); a.setAttribute('class', k); a.setAttribute('fill', 'none'); a.setAttribute('aria-hidden', 'true'); x.after(a); } };
    if (marca.size || cambio.size || todas.size) dib.querySelectorAll('.cara[data-i]').forEach(x => { const i = +x.dataset.i; if (marca.has(i) || todas.has(i)) { x.classList.add('choque'); marcar(x, 'm-choque'); } else if (cambio.has(i)) { x.classList.add('cambiada'); marcar(x, 'm-cambio'); } });
    if (verChoques && modo() !== 'permitir') { const L = VECINAS.choques(st.colores, PV), k = L.length, f = inevitables(L); $('vec-msg').textContent = k ? `${k === 1 ? 'Hay 1 sitio' : `Hay ${k} sitios`} con dos piezas vecinas del mismo color (borde grueso a rayas).${f ? ` ${f === k ? (k === 1 ? 'Es' : 'Son') : `${f} de ellos son`} piezas iguales que se tocan: para evitarlos, elige la regla «Que no se toquen».` : ''}` : 'No hay piezas vecinas del mismo color.'; }
    $('col-estado').textContent = `Pincel: ${nombreDe(col)}. ${n ? `Pintadas ${n} de ${caras.length} piezas.` : 'Aún no has pintado ninguna pieza.'}`; $('desh').disabled = !deshacer.length;
    $('con-que').hidden = !carta();
    if (carta()) {
      const K = CARTAS[carta()], L = lista();
      $('carta-marca').textContent = `${K.marca === K.nombre ? K.nombre : K.nombre + ' (' + K.marca + ')'} · ${K.colores.length} colores. ≈ quiere decir que es la pintura más parecida.`;
      $('lista-pint').innerHTML = L.length ? L.map(e => `<li><i style="background:${e.c[3]}" aria-hidden="true"></i><span>${e.exacta ? '' : '≈ '}<b>${esc(ACUARELA.nombre(e.c))}</b> · ${e.n} ${e.n === 1 ? 'pieza' : 'piezas'}</span></li>`).join('') : `<li class="muted">${T.pinta} y aquí saldrán las pinturas que usas.</li>`;
      $('compra').disabled = !L.length;
    }
    if (o.alPintar) o.alPintar();
  }
  const recordar = () => { deshacer.push(JSON.stringify(st.colores)); if (deshacer.length > 40) deshacer.shift(); };
  // Lo que se pinta a la vez al tocar la pieza i: ella sola o, con «todas las iguales», su familia (o el trozo de familia que no se toca)
  const aLaVez = i => igual() ? U().piezas[U().de[i]] : [i];
  // Piezas vecinas que quedarían del mismo color si se pinta la i con el color c
  function chocaCon(i, c) {
    const A = aLaVez(i), en = new Set(A), L = new Set();
    for (const k of A) for (const j of PV[k]) if (!en.has(j) && st.colores[j] === c) { L.add(j); L.add(k); }
    return L;
  }
  const choca = (i, c) => chocaCon(i, c).size > 0;
  // Choques entre piezas que se pintan a la vez (con la regla de la familia, piezas iguales que se tocan)
  const inevitables = L => igual() ? L.filter(([i, j]) => U().de[i] === U().de[j]).length : 0;
  function pintarPieza(i) {
    const L = modo() === 'permitir' ? new Set() : chocaCon(i, col);
    if (L.size && modo() === 'no') {
      sel = i; aqui = null; marca = L; cambio = new Set();
      $('vec-msg').textContent = `No se ha pintado: tocaría una pieza vecina pintada de ${nombreDe(col)}. Elige otro color (los que chocan salen tachados) o cambia a «Avisar».`;
      muestras(); pintar(); anunciar($('vec-msg').textContent); return false;
    }
    recordar(); marca = L; cambio = new Set();
    st.giro = null; aLaVez(i).forEach(k => { st.colores[k] = col; });
    $('vec-msg').textContent = L.size ? `Ojo: la pieza toca otra pintada de ${nombreDe(col)} (borde grueso a rayas). Puedes dejarla así, deshacer o pulsar «Arreglar choques».` : (verChoques ? $('vec-msg').textContent : '');
    guardar(); pintar(); if (L.size) anunciar($('vec-msg').textContent); return true;
  }

  // ---- Repartir los colores de una paleta sin que dos piezas que se tocan lleven el mismo (vecinas.js) ----
  const colsPal = p => PALETAS[p].c.concat(st.extra[p] || []);
  const unicos = p => [...new Set(colsPal(p).map(x => aPintura(x[1])))];
  // Reparto voraz por unidades (si la búsqueda no encuentra uno sin choques): el color menos usado entre los que no tienen las vecinas
  function voraz(c) {
    const u = U(), porU = [], usos = c.map(() => 0), orden = [...Array(u.n).keys()].sort((a, b) => u.area[b] - u.area[a]);
    for (const n of orden) {
      const cerca = new Set([...u.ady[n]].filter(m => porU[m] !== undefined).map(m => c.indexOf(porU[m])));
      let i = c.findIndex((x, j) => !cerca.has(j) && usos[j] === Math.min(...usos.filter((v, m) => !cerca.has(m))));
      if (i < 0) i = usos.indexOf(Math.min(...usos));
      porU[n] = c[i]; usos[i]++;
    }
    return porU;
  }
  const reparto = (c, estricto) => VECINAS.repartir(U(), c, { parecido, estricto });
  // Cómo queda cada paleta con este patrón: cumple, cumple con colores parecidos o le faltan colores
  const EC = {};
  function estado(p) {
    const k = [st.regla, carta(), p, JSON.stringify(st.extra[p] || [])].join('|'); if (EC[k]) return EC[k];
    const c = unicos(p), m = minimo().k;
    let e;
    if (c.length < m) e = { t: 'faltan', n: m - c.length };
    else if (reparto(c, true)) e = { t: 'cumple' };
    else if (reparto(c, false)) e = { t: 'parecidos' };
    else e = { t: 'faltan', n: 1 };
    e.sobran = c.length - m; return (EC[k] = e);
  }
  const colores = porU => { const r = {}; caras.forEach((x, n) => r[n] = porU[U().de[n]]); return r; };
  const repartir = c => { const e = c.length >= minimo().k && (reparto(c, true) || reparto(c, false)); return e || voraz(c); };
  const conPaleta = p => colores(repartos(p)[0]);
  // Los repartos distintos de los colores de una paleta: primero en el orden de la paleta, luego alternando claros y oscuros,
  // los giros de ese orden y unos cuantos órdenes más (siempre los mismos). Se quitan los que se verían igual.
  const REP = {};
  function repartos(p) {
    const clave = [st.regla, carta(), p, JSON.stringify(st.extra[p] || [])].join('|'); if (REP[clave]) return REP[clave];
    const base = unicos(p), cl = [...base].sort((a, b) => ACUARELA.claridad(b) - ACUARELA.claridad(a)), e = estado(p);
    const alt = []; for (let i = 0, j = cl.length - 1; i <= j; i++, j--) { alt.push(cl[i]); if (i !== j) alt.push(cl[j]); }
    let s = 7 + p * 131; const azar = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const giros = alt.map((_, i) => alt.slice(i).concat(alt.slice(0, i))), mas = [];
    for (let i = 0; i < 12; i++) mas.push(base.map(x => [azar(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]));
    const una = c => (e.t === 'cumple' && reparto(c, true)) || (e.t !== 'faltan' && reparto(c, false)) || voraz(c);
    const vistos = new Set(), L = [];
    for (const a of [base].concat(giros, mas)) { const g = una(a), k = g.join(); if (!vistos.has(k)) { vistos.add(k); L.push(g); } }
    return (REP[clave] = L);
  }
  // ---- La lista de paletas, con lo que cumple cada una ----
  const ESTADO = { cumple: '✓ Cumple', parecidos: '✓ Cumple, pero con colores muy parecidos' };
  const textoEstado = e => ESTADO[e.t] || `✗ ${e.n === 1 ? 'Falta 1 color' : `Faltan ${e.n} colores`}`;
  const rango = e => ({ cumple: 0, parecidos: 1 }[e.t] ?? 2);
  function listaPaletas() {
    const solo = prefs.soloCumplen && PALETAS.some((x, i) => estado(i).t === 'faltan');
    $('paletas').innerHTML = grupos.map(([g, t], k) => {
      const l = PALETAS.map((x, i) => i).filter(i => PALETAS[i].g === g && !(solo && estado(i).t === 'faltan'))
        .sort((a, b) => rango(estado(a)) - rango(estado(b)) || estado(a).sobran - estado(b).sobran || a - b);
      return l.length ? `<p class="grupo-pal" id="gp-${k}">${t}</p><div class="paletas" role="group" aria-labelledby="gp-${k}">${l.map(i => { const e = estado(i); return `<button data-p="${i}"${e.t === 'faltan' ? ' class="corta"' : ''}><span class="pal-n">${esc(PALETAS[i].n)}</span>${tira(colsPal(i))}<span class="pal-est">${textoEstado(e)}</span></button>`; }).join('')}</div>` : '';
    }).join('');
    const hay = PALETAS.some((x, i) => estado(i).t === 'faltan');
    $('fila-solo').hidden = !hay; $('solo').checked = !!prefs.soloCumplen;
    const m = minimo(), u = U(), fam = UC.familia || VECINAS.unidades(caras, PV, 'familia');
    $('vec-nota').textContent = `Para que dos piezas que se tocan no lleven el mismo color hacen falta ${m.exacto ? 'al menos' : 'unos'} ${m.k} ${m.k === 1 ? 'color' : 'colores'}.`
      + (u.copia ? ' Alguna pieza toca su propia copia: ahí siempre habrá dos vecinas del mismo color.' : '');
    $('regla').hidden = !fam.juntas.length;
    if (fam.juntas.length) $('h-regla').textContent = `En este patrón hay piezas iguales que se tocan entre sí (${fam.juntas.length === 1 ? '1 familia' : fam.juntas.length + ' familias'}). ¿Qué regla manda? Con «Cada familia, de un color», esas piezas llevan el mismo color aunque se toquen; con «Que no se toquen», la familia se parte y hacen falta más colores.`;
  }
  function notaPaleta() {
    const P = PALETAS[pal], e = estado(pal), ex = (st.extra[pal] || []).length;
    $('pal-nota').textContent = `${P.n}: ${textoEstado(e).replace(/^[✓✗] /, '').toLowerCase()} con este patrón (${unicos(pal).length} colores${ex ? `, ${ex} ${ex === 1 ? 'añadido' : 'añadidos'}` : ''}).` + (P.d ? ' ' + P.d : '');
    $('pal-arreglo').hidden = e.t === 'cumple' && !ex;
    $('completar').hidden = e.t === 'cumple'; $('completar').textContent = e.t === 'faltan' ? '＋ Completar la paleta' : '＋ Añadir un color que se distinga';
    $('quitar-extra').hidden = !ex;
  }
  // Completar: añade, de la carta elegida o de otras paletas (primero las de su grupo), el color que más se distingue en claridad
  function completar() {
    const g = PALETAS[pal].g, pool = carta() ? ACUARELA.ordenada(carta()).map(c => [ACUARELA.nombre(c), c[3].toLowerCase()]) : PALETAS.filter(x => x.g === g).concat(PALETAS.filter(x => x.g !== g)).flatMap(x => x.c);
    const extra = (st.extra[pal] || []).slice(); let n = 0;
    while (n < 6 && estado(pal).t !== 'cumple') {
      const ya = new Set(colsPal(pal).map(x => aPintura(x[1]))); let mejor = null, d0 = -1;
      for (const [nm, h] of pool) { const c = aPintura(h); if (ya.has(c)) continue; const d = Math.min(...[...ya].map(x => Math.abs(ACUARELA.claridad(x) - ACUARELA.claridad(c)))); if (d > d0) { d0 = d; mejor = [nm, h]; } }
      if (!mejor) break; extra.push(mejor); st.extra[pal] = extra.slice(); n++;
      if (estado(pal).t === 'parecidos' && unicos(pal).length >= minimo().k + 2) break;
    }
    return n;
  }
  const pulsada = () => Object.keys(st.colores).length > 0 && st.giro != null;
  function girar(n) {
    const L = repartos(pal); st.giro = ((n % L.length) + L.length) % L.length;
    recordar(); st.colores = colores(L[st.giro]); guardar(); muestras(); pintar();
    $('girar').disabled = L.length < 2;
    return L.length;
  }
  // Combinación al azar: pocos colores de la paleta repartidos por grupos de piezas; así aparecen figuras nuevas
  // Con «Avisar» o «No dejar», sin choques: al menos los colores que hacen falta, en un orden al azar
  function alAzar() {
    const P = unicos(pal).sort(() => Math.random() - .5);
    if (modo() !== 'permitir') { const m = minimo().k, n = Math.min(P.length, Math.max(m, 2 + Math.floor(Math.random() * 3))); return colores(repartir(P.slice(0, n))); }
    const n = Math.min(P.length, 2 + Math.floor(Math.random() * 3)), el = P.slice(0, n), porG = []; for (let g = 0; g < ng; g++) porG[g] = el[Math.floor(Math.random() * n)];
    if (ng >= 2 && new Set(porG).size < 2) porG[0] = el.find(x => x !== porG[1]) || porG[0];
    const r = {}; caras.forEach((x, k) => r[k] = porG[x.g]); return r;
  }
  $('paletas').onclick = e => {
    const b = e.target.closest('button'); if (!b) return; const p = +b.dataset.p;
    if (p === pal && pulsada()) { const t = girar(st.giro + 1); anunciar(`Colores de ${PALETAS[pal].n} cambiados de sitio: combinación ${st.giro + 1} de ${t}`); return; }
    pal = st.paleta = p; col = st.color = aPintura(PALETAS[pal].c[1][1]); marca = new Set(); cambio = new Set(); girar(0);
    const est = estado(pal); anunciar(`${T.pintada} con la paleta ${PALETAS[pal].n}. ${textoEstado(est).replace(/^[✓✗] /, '')}. Puedes deshacerlo.`);
  };
  $('girar').onclick = () => { const t = girar(pulsada() ? st.giro + 1 : 0); $('col-msg').textContent = `${PALETAS[pal].n}: combinación ${st.giro + 1} de ${t}.`; };
  $('probar').onclick = () => { recordar(); st.giro = null; st.colores = alAzar(); guardar(); muestras(); pintar(); $('col-msg').textContent = `Una combinación al azar con los colores de ${PALETAS[pal].n}.`; };
  $('muestras').onclick = e => { const b = e.target.closest('button'); if (!b) return; col = st.color = b.dataset.c; guardar(); muestras(); pintar(); };
  $('lineas').onclick = e => { const b = e.target.closest('button'); if (!b) return; st.lineas = b.dataset.l; guardar(); muestras(); pintar(); };
  $('cartas').onclick = e => {
    const b = e.target.closest('button'); if (!b) return; prefs.carta = b.dataset.cv;
    if (carta()) { recordar(); for (const k in st.colores) st.colores[k] = aPintura(st.colores[k]); col = st.color = aPintura(col); anunciar(`Colores pasados a la carta ${CARTAS[carta()].nombre}.`); }
    guardar(); listaPaletas(); muestras(); pintar();
  };
  // Lista de la compra: se comparte (móvil) o se copia, con casillas para ir marcando
  $('compra').onclick = async () => {
    const K = CARTAS[carta()], L = lista();
    const t = `🛒 Lista de la compra · ${o.app.nombre}\n${o.nombre}\n${K.marca === K.nombre ? K.nombre : K.nombre + ' (' + K.marca + ')'} · acuarela · ${L.length} ${L.length === 1 ? 'tubo' : 'tubos'}\n\n` +
      L.map(e => `☐ ${ACUARELA.nombre(e.c)}${e.exacta ? '' : ' (≈)'} — ${e.n} ${e.n === 1 ? 'pieza' : 'piezas'}`).join('\n') + `\n\nColores aproximados · ${o.app.web}`;
    $('col-msg').textContent = await DIBUJO.compartirTexto('Lista de la compra', t);
  };
  // ---- Otro color: el mismo dibujo pintado de varias maneras, para comparar y elegir ----
  if (o.otroColor) {
    let OPC = [];
    const opciones = nuevas => {
      if (!nuevas || !OPC.length) OPC = [{ n: 'El tuyo', cols: { ...st.colores } }, ...PALETAS.map((p, i) => ({ n: p.n, cols: conPaleta(i) })).filter(x => modo() === 'permitir' || !VECINAS.choques(x.cols, PV).some(([i, j]) => U().de[i] !== U().de[j]))];
      OPC = OPC.filter(x => !x.azar); for (let i = 1; i <= 4; i++) OPC.push({ n: 'Combinación ' + i, cols: alAzar(), azar: true });
      $('cmp-grid').innerHTML = OPC.map((x, i) => `<button class="cmp-op" data-i="${i}" aria-pressed="${i === 0}">${o.mini(x.cols)}<small>${esc(x.n)}</small></button>`).join('');
    };
    $('otro').onclick = () => { $('cmp-sub').textContent = `Las combinaciones al azar usan los colores de la paleta ${PALETAS[pal].n}${carta() ? ', pasados a la carta ' + CARTAS[carta()].nombre : ''}.`; opciones(false); abrirDlg('dlg-comparar'); };
    $('cmp-otras').onclick = () => opciones(true);
    $('cmp-x').onclick = $('cmp-cerrar').onclick = () => cerrarDlg('dlg-comparar');
    $('cmp-grid').onclick = e => {
      const b = e.target.closest('.cmp-op'); if (!b) return; const x = OPC[+b.dataset.i];
      recordar(); st.giro = null; st.colores = { ...x.cols }; guardar(); muestras(); pintar();
      $('cmp-grid').querySelectorAll('.cmp-op').forEach(y => y.setAttribute('aria-pressed', y === b));
      anunciar(`Elegido: ${x.n}.`);
    };
  }
  // ---- Piezas vecinas: regla, solo las que cumplen, completar, modo, ver y arreglar choques ----
  $('regla').onclick = e => {
    const b = e.target.closest('button'); if (!b || b.dataset.r === st.regla) return; st.regla = b.dataset.r; guardar();
    listaPaletas(); if (pulsada()) girar(0); else { muestras(); pintar(); }
    anunciar(st.regla === 'vecinas' ? `Las piezas iguales que se tocan van de distinto color. Hacen falta ${minimo().k} colores.` : 'Cada familia de piezas, de un color.');
  };
  $('solo').onchange = e => { prefs.soloCumplen = e.target.checked; guardar(); listaPaletas(); muestras(); };
  $('completar').onclick = () => {
    const n = completar(); guardar(); listaPaletas(); girar(0);
    $('col-msg').textContent = n ? `Añadidos a ${PALETAS[pal].n}: ${st.extra[pal].slice(-n).map(x => x[0]).join(', ')}. ${textoEstado(estado(pal)).replace(/^[✓✗] /, '')}.` : 'No hay más colores que añadir.';
    anunciar($('col-msg').textContent);
  };
  $('quitar-extra').onclick = () => { delete st.extra[pal]; guardar(); listaPaletas(); girar(0); $('col-msg').textContent = `${PALETAS[pal].n}: quitados los colores añadidos.`; };
  $('vec-modo').onclick = e => {
    const b = e.target.closest('button'); if (!b) return; prefs.vecinas = b.dataset.m; guardar(); marca = new Set();
    $('vec-msg').textContent = { permitir: 'Puedes pintar dos piezas vecinas del mismo color sin avisos.', avisar: 'Si pintas una pieza del color de una vecina, se marca y se avisa.', no: 'No se pinta una pieza del color de una vecina.' }[modo()];
    muestras(); pintar();
  };
  $('ver-choques').onclick = () => { verChoques = !verChoques; if (!verChoques) $('vec-msg').textContent = ''; muestras(); pintar(); if (verChoques) anunciar($('vec-msg').textContent); };
  $('arreglar').onclick = () => {
    if (!VECINAS.choques(st.colores, PV).length) { $('vec-msg').textContent = 'No hay piezas vecinas del mismo color: no hay nada que arreglar.'; anunciar($('vec-msg').textContent); return; }
    const r = VECINAS.arreglar(st.colores, PV, i => igual() ? U().de[i] : 'p' + i, unicos(pal), parecido);
    recordar(); st.giro = null; st.colores = r.cols; marca = new Set(r.quedan.flat()); cambio = new Set(r.cambiados); guardar(); muestras(); pintar();
    const nc = new Set(r.cambiados).size, q = r.quedan.length;
    const f = inevitables(r.quedan);
    $('vec-msg').textContent = (nc ? `${nc === 1 ? 'Cambiada 1 pieza' : `Cambiadas ${nc} piezas`} (borde de puntos). ` : 'No se ha cambiado ninguna pieza. ') + (q ? `${q === 1 ? 'Queda 1 choque' : `Quedan ${q} choques`} (borde grueso a rayas): ${f === q ? 'son piezas iguales que se tocan y se pintan a la vez; elige la regla «Que no se toquen» o quita «Pintar a la vez todas las piezas iguales»' : 'faltan colores; prueba «Completar la paleta»'}.` : 'Ya no hay piezas vecinas del mismo color.') + (nc ? ' Puedes deshacerlo.' : '');
    anunciar($('vec-msg').textContent);
  };
  // ---- Teclado: con «nav», las flechas llevan a la pieza de al lado; si no, a la siguiente o la anterior ----
  const decir = () => anunciar(`Pieza ${sel + 1} de ${caras.length}${st.colores[sel] ? ', pintada de ' + nombreDe(st.colores[sel]) : ', sin pintar'}`);
  dib.addEventListener('click', e => { const p = e.target.closest('.cara'); if (p && p.dataset.i != null) { sel = -1; aqui = null; pintarPieza(+p.dataset.i); } });
  dib.addEventListener('keydown', e => {
    const dir = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[e.key];
    if (dir) {
      e.preventDefault();
      if (o.nav) { if (sel < 0) [sel, aqui] = o.nav.inicio(); else { const v = o.nav.vecina(sel, aqui, dir); if (!v) { anunciar('No hay más piezas en esa dirección.'); return; } [sel, aqui] = v; } }
      else sel = sel < 0 ? 0 : (sel + (dir[0] + dir[1] > 0 ? 1 : -1) + caras.length) % caras.length;
      pintar(); decir();
    } else if ((e.key === 'Enter' || e.key === ' ') && sel >= 0) { e.preventDefault(); const k = sel; if (pintarPieza(sel) && !marca.size) anunciar(`Pieza ${k + 1} pintada de ${nombreDe(col)}`); }
  });
  dib.addEventListener('blur', () => { if (sel >= 0) { sel = -1; aqui = null; pintar(); } });
  $('desh').onclick = () => { if (!deshacer.length) return; st.giro = null; st.colores = JSON.parse(deshacer.pop()); marca = new Set(); cambio = new Set(); guardar(); muestras(); pintar(); };
  $('borrar').onclick = () => { recordar(); st.giro = null; st.colores = {}; marca = new Set(); cambio = new Set(); guardar(); muestras(); pintar(); };
  $('bajar').onclick = async () => {
    $('col-msg').textContent = 'Preparando la imagen…';
    try { const im = o.imagen(), b = await DIBUJO.imagen(im.cuerpo, im.vb, { trazo: im.trazo }); $('col-msg').textContent = await DIBUJO.entregar(b, im.nombre); } catch (e) { $('col-msg').textContent = 'No se ha podido crear la imagen.'; }
  };
  $('a-papel').onclick = () => { location.hash = o.papel; };
  listaPaletas(); $('girar').disabled = U().n < 2; muestras(); pintar();
  return { pintar, deseleccionar() { sel = -1; aqui = null; } };
};
