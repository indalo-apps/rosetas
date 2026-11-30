/* ===== Rosetas · pantallas (© 2026 Carlos Moreno Otto) ===== */
(function () {
  const $ = id => document.getElementById(id), main = $('principal');
  const store = { get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } } };
  const EST = store.get('rosetas-v1', {}); EST.p = EST.p || {};
  const guardar = () => store.set('rosetas-v1', EST);
  const PP = id => EST.p[id] || (EST.p[id] = { paso: 0, colores: {}, lineas: 'tinta' });
  const porId = id => PATRONES.find(p => p.id === id);
  const DIF = ['', 'Fácil', 'Media', 'Difícil'], PUN = ['', '●○○', '●●○', '●●●'];
  // Lo común de las apps de dibujo (src/dibujo, el kit de dibujo)
  const { REDUCIR, TACTIL, esc, cm, anunciar, f, el, tintaFinal, fijar } = DIBUJO;
  // En Rosetas, las letras de un paso solo se ven en ese paso
  const capasDe = (pasos, i, o) => DIBUJO.capasDe(pasos, i, Object.assign({ rotulosAntes: false }, o));
  window.ROSETAS = { ocupado: () => false };

  // ---------- Dibujo en SVG ----------
  const vb = h => `${f(-h)} ${f(-h)} ${f(2 * h)} ${f(2 * h)}`;
  const VB = vb(1.17);
  // Mosaico: la tinta de la pieza repetida alrededor (solo lo que cae en la vista de ±h)
  const dentro = (q, h) => Math.abs(q.x) <= h && Math.abs(q.y) <= h;
  const cajaVe = (c, h) => c[1] >= -h && c[0] <= h && c[3] >= -h && c[2] <= h;
  // Giro del mosaico (1.12): grados en sentido contrario a las agujas del reloj; vale para Teselar, Colorear y la plantilla del mosaico
  const giroDe = pat => { const g = +PP(pat.id).giroMos || 0; return ((g % 360) + 540) % 360 - 180; };
  const girar = (p, g) => { if (!g) return p; const c = Math.cos(g * GEO.R), s = Math.sin(g * GEO.R); return GEO.P(c * p.x - s * p.y, s * p.x + c * p.y); };
  const gGiro = (g, x) => g ? `<g transform="rotate(${+(-g).toFixed(4)})">${x}</g>` : x;
  const cajaPts = pts => { const xs = pts.map(p => p.x), ys = pts.map(p => p.y); return [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]; };
  // Control «Girar el mosaico»: de 15° en 15° y un cuarto de vuelta de golpe
  const controlGiro = id => `<div class="ex-rep giro" id="${id}">
      <div><span id="${id}-l">Girar el mosaico</span><div class="paso"><button data-g="-15" aria-label="Girar 15° a la izquierda">−</button><output id="${id}-v" aria-labelledby="${id}-l" aria-live="polite"></output><button data-g="15" aria-label="Girar 15° a la derecha">+</button><button data-g="90" class="g90">↻ 90°</button><button data-g="0">Recto</button></div></div>
    </div>`;
  const textoGiro = g => g ? `${Math.abs(g)}° a la ${g > 0 ? 'izquierda' : 'derecha'}` : 'recto';
  function enlazarGiro(id, pat, alCambiar) {
    const st = PP(pat.id), pon = () => { $(id + '-v').textContent = giroDe(pat) ? giroDe(pat) * -1 + '°' : '0°'; };
    $(id).onclick = e => { const b = e.target.closest('[data-g]'); if (!b) return; const d = +b.dataset.g; st.giroMos = d === 0 ? 0 : giroDe(pat) - d; st.giroMos = ((st.giroMos % 360) + 540) % 360 - 180; guardar(); pon(); alCambiar(); };
    pon();
  }
  function mosaico(pat, h, o) {
    o = o || {};
    const segs = CARAS.motivo(pat), bs = CARAS.bordes(pat), D = CARAS.desplazamientos(pat, h * 1.5 + 1.5), M = GEO.mapE;
    if (o.giro) h *= Math.SQRT2;
    let t = '', b = '';
    for (const d of D) {
      const mueve = q => GEO.add(q, d), ve = segs.filter(([a, c]) => cajaVe([Math.min(a.x, c.x) + d.x, Math.max(a.x, c.x) + d.x, Math.min(a.y, c.y) + d.y, Math.max(a.y, c.y) + d.y], h));
      if (!ve.length) continue;
      const cls = o.resaltar && (d.x || d.y) ? 't1' + (o.anim ? ' nuevo' : '') : 't0', ex = o.anim && cls !== 't0' && !REDUCIR.matches ? ' pathLength="1"' : '';
      t += ve.map(([a, c]) => el(GEO.seg(mueve(a), mueve(c)), cls, ex)).join('');
      if (o.bordes) bs.forEach(x => b += el(M(x, mueve), 'borde'));
    }
    return b + t;
  }
  function capas(pat, i, o) { return capasDe(pat.pasos, i, o); }
  const nombrePieza = pat => ({ 'hexágono': 'el hexágono', cuadrado: 'el cuadrado', 'rectángulo': 'el rectángulo' }[pat.pieza] || 'la pieza');
  const miniCache = {};
  function mini(pat) {
    if (!miniCache[pat.id]) miniCache[pat.id] = `<svg class="dib" viewBox="${vb(1.6)}" aria-hidden="true" style="--d-tinta:currentColor">${mosaico(pat, 1.6).replace(/class="t0"/g, 'class="t0" style="stroke-width:1.4"')}</svg>`;
    return miniCache[pat.id];
  }

  // ---------- Cabecera y rutas ----------
  const cab = $('cab');
  try { new ResizeObserver(() => document.documentElement.style.setProperty('--cab', cab.offsetHeight + 'px')).observe(cab); } catch (e) { }
  function cabecera(volver) {
    $('volver').hidden = !volver; $('marca').hidden = !!volver; $('mudanza').hidden = !!volver;
    if (volver) { $('volver-t').textContent = volver.t; $('volver-sr').textContent = ''; $('volver').setAttribute('aria-label', 'Volver a ' + volver.t); $('volver').onclick = () => { location.hash = volver.h; }; }
  }
  function ruta() {
    const h = location.hash.replace(/^#/, ''), m = h.match(/^e\/([\w-]+)(?:\/(trazar|teselar|colorear|papel))?$/);
    if (m && porId(m[1])) verEstrella(porId(m[1]), m[2] || 'trazar'); else verInicio();
    DIBUJO.encendida.aplicar();
    const h1 = main.querySelector('h1'); if (h1) { h1.tabIndex = -1; if (ruta.antes) h1.focus({ preventScroll: true }); }
    ruta.antes = true;
  }
  addEventListener('hashchange', () => { window.scrollTo(0, 0); ruta(); });

  // ---------- Inicio ----------
  function hechos(id) {
    const p = EST.p[id] || {}, o = [];
    if (p.trazada) o.push('✓ Trazada'); if (pintado(id)) o.push('✓ Coloreada'); if (p.enPapel) o.push('✓ En papel');
    return o.length ? `<span class="hechos">${o.map(x => `<span>${x}</span>`).join('')}</span>` : '';
  }
  const pintado = id => { const p = EST.p[id]; return !!(p && p.colores && Object.keys(p.colores).length); };
  function verInicio() {
    cabecera(null); document.title = 'Rosetas'; pantalla = null;
    const u = EST.ultimo && porId(EST.ultimo.id);
    const ETAPA = { trazar: 'Trazar', teselar: 'Teselar', colorear: 'Colorear', papel: 'En papel' };
    main.innerHTML = `
      <section class="banda"><div><h1>Rosetas</h1><p>Ocho mosaicos islámicos, de Málaga y la Alhambra a Samarcanda y El Cairo, paso a paso y con regla y compás, a partir de los «Tutorial Packs» de Samira Mian. Se dibuja una pieza y se repite.</p></div>${mini(PATRONES[1] || PATRONES[0]).replace('class="dib"', 'class="dib" style="--d-tinta:var(--accent-t);color:var(--accent-t)"')}</section>
      ${u ? `<a class="seguir" href="#e/${u.id}/${EST.ultimo.etapa}">${mini(u)}<span><small>Seguir donde lo dejaste</small><b>${esc(u.nombre)}</b> · ${ETAPA[EST.ultimo.etapa] || 'Trazar'}${EST.ultimo.etapa === 'trazar' && PP(u.id).paso ? `, paso ${PP(u.id).paso} de ${u.pasos.length}` : ''}</span></a>` : ''}
      <h2>Los patrones</h2>
      <ul class="galeria">${PATRONES.map(p => `<li><a class="tarjeta" href="#e/${p.id}/trazar">${mini(p)}<span><b><span class="num">${p.n}</span>${esc(p.nombre)}</b><span class="lugar">${esc(p.lugar)}, ${esc(p.ciudad)} · pack de ${esc(p.fecha)}</span>
        <span class="datos"><span>${p.pasos.length} pasos</span><span>Pieza: ${esc(p.pieza)}</span><span><span aria-hidden="true">${PUN[p.dificultad]}</span> ${DIF[p.dificultad]}</span></span>${hechos(p.id)}</span></a></li>`).join('')}</ul>
      <section class="consejos"><h2>Antes de empezar</h2>
        <ul><li><b>Qué necesitas:</b> compás, regla, lápiz, goma y un rotulador o lápiz de color para el dibujo final.</li>
        <li><b>Cada patrón tiene cuatro etapas:</b> trazar la pieza paso a paso, teselar (ver cómo se repite), colorear el mosaico en la pantalla y pasarlo al papel con las medidas de tu hoja.</li>
        <li><b>Una pieza que se repite:</b> se dibuja una sola pieza (un hexágono, un cuadrado…) y se calca en papel vegetal para repetirla. Las líneas pasan de una pieza a la siguiente.</li>
        <li><b>Líneas de lápiz y de rotulador:</b> primero se hacen las líneas de construcción, finas y a lápiz; luego se repasan con rotulador los tramos que forman el dibujo.</li>
        <li><b>Todo se hace uniendo cruces:</b> ninguna línea va «a ojo»; siempre va de un cruce a otro. Los cuadraditos marcan los cruces importantes y el círculo con punto, dónde pinchar el compás.</li>
        <li><b>Para el mosaico entero,</b> «En papel» te da una plantilla con la pieza repetida a la medida de tu hoja.</li></ul></section>`;
  }

  // ---------- Un patrón ----------
  let pantalla = null;
  function verEstrella(pat, etapa) {
    cabecera({ t: 'Inicio', h: '#inicio' }); document.title = pat.nombre + ' · Rosetas';
    EST.ultimo = { id: pat.id, etapa }; guardar();
    const ET = [['trazar', 'Trazar'], ['teselar', 'Teselar'], ['colorear', 'Colorear'], ['papel', 'En papel']];
    main.innerHTML = `
      <div class="ficha">${mini(pat)}<div><h1>${esc(pat.nombre)}</h1><p>${esc(pat.lugar)}, ${esc(pat.ciudad)} · Samira Mian, ${esc(pat.fecha)}</p></div></div>
      ${etapa === 'trazar' ? `<p class="intro">${esc(pat.intro)}</p>` : ''}
      <div class="etapas" role="tablist" aria-label="Etapas">${ET.map(([k, t], i) => `<button role="tab" aria-selected="${k === etapa}" data-et="${k}"><span class="n">${i + 1}</span>${t}</button>`).join('')}</div>
      <div id="etapa" role="tabpanel"></div>`;
    main.querySelectorAll('[data-et]').forEach(b => b.onclick = () => { if (b.dataset.et !== etapa) { history.replaceState(null, '', '#e/' + pat.id + '/' + b.dataset.et); verEstrella(pat, b.dataset.et); main.querySelector('[aria-selected="true"]').focus(); } });
    pantalla = etapa;
    if (etapa === 'trazar') trazar(pat); else if (etapa === 'teselar') teselar(pat); else if (etapa === 'colorear') colorear(pat); else papel(pat);
  }

  // Pantalla encendida mientras se traza (kit de dibujo), si se ha pedido
  DIBUJO.encendida.iniciar({ quiere: () => pantalla === 'trazar' && !!EST.encendida && location.hash.indexOf('#e/') === 0 });

  // ---------- 1 · Trazar ----------
  function trazar(pat) {
    const st = PP(pat.id), N = pat.pasos.length;
    let pos = Math.min(st.paso || 0, N), lapiz = st.lapiz !== false, dv = -1;
    const DV = pat.division || [];
    $('etapa').innerHTML = `
      <div class="cz">
        <div class="lienzo fijo" id="lz"><svg class="dib" id="dib" viewBox="${vb(pat.vista)}" role="img"></svg></div>
        <div class="panel">
          <section class="tarj" aria-labelledby="paso-t">
            <div class="cuenta"><h2 id="paso-t" tabindex="-1" style="margin:0"></h2><span id="paso-n"></span></div>
            <div class="puntos" id="puntos" aria-hidden="true">${'<i></i>'.repeat(N + 1)}</div>
            <p class="texto-paso" id="paso-txt" aria-live="polite"></p>
            <div class="nav"><button id="ant">‹ Anterior</button><button class="prim" id="sig">Siguiente ›</button></div>
            <button id="como-div" class="mt" style="width:100%" hidden>📐 Cómo dividir la circunferencia</button>
            ${TACTIL ? '<p class="muted" style="margin:8px 0 0">También puedes deslizar el dibujo a un lado o al otro.</p>' : ''}
          </section>
          <section class="tarj" id="ley-t"><h3 style="margin-top:0">Cómo leer el dibujo</h3>
            <ul class="leyenda">
              <li><svg viewBox="0 0 34 16" aria-hidden="true"><line x1="0" y1="8" x2="34" y2="8" stroke="var(--d-cons)" stroke-width="1"/></svg>Líneas de lápiz ya trazadas (finas y grises)</li>
              <li><svg viewBox="0 0 34 16" aria-hidden="true"><line x1="0" y1="8" x2="34" y2="8" stroke="var(--d-tinta)" stroke-width="3"/></svg>Tramos ya repasados con rotulador (gruesos)</li>
              <li><svg viewBox="0 0 34 16" aria-hidden="true"><line x1="0" y1="8" x2="34" y2="8" stroke="var(--d-act)" stroke-width="4"/></svg>Lo de este paso (en azul y más grueso)</li>
              <li><svg viewBox="0 0 34 16" aria-hidden="true"><rect x="10" y="1" width="14" height="14" fill="none" stroke="var(--d-marca)" stroke-width="2"/></svg>Cruce importante por donde pasa la línea</li>
              <li><svg viewBox="0 0 34 16" aria-hidden="true"><circle cx="17" cy="8" r="7" fill="none" stroke="var(--d-marca)" stroke-width="2"/><circle cx="17" cy="8" r="2" fill="var(--d-marca)"/></svg>Dónde pinchar el compás</li>
              <li><svg viewBox="0 0 34 16" aria-hidden="true"><rect x="12" y="3" width="10" height="10" fill="var(--d-marca)"/></svg>Dónde empieza o acaba un tramo de rotulador</li>
              <li><svg viewBox="0 0 34 16" aria-hidden="true"><line x1="0" y1="8" x2="34" y2="8" stroke="var(--d-marca)" stroke-width="1.5" stroke-dasharray="4 3"/></svg>Borde de la pieza que se repite (a rayas)</li>
            </ul>
            <label class="fila mt"><input type="checkbox" id="ver-med"> Medidas en cm sobre el dibujo (para tu papel)</label>
            <label class="fila mt" id="fila-lapiz" hidden><input type="checkbox" id="ver-lapiz"> Ver las líneas de lápiz</label>
            <label class="fila" id="fila-hecho" hidden><input type="checkbox" id="hecho-papel"> Lo he dibujado en papel</label>
            ${DIBUJO.encendida.html}
          </section>
          <section class="tarj" id="med-paso" hidden></section>
        </div>
      </div>`;
    const dib = $('dib'), lz = $('lz'); fijar(lz); DIBUJO.zoomable(lz);
    $('ver-lapiz').checked = lapiz;
    let verMed = st.medDib !== false; $('ver-med').checked = verMed; $('ver-med').onchange = e => { verMed = st.medDib = e.target.checked; guardar(); pintar(false); };
    DIBUJO.encendida.casilla($('encendida'), { valor: () => EST.encendida, poner: v => { EST.encendida = v; guardar(); } });
    $('ver-lapiz').onchange = e => { lapiz = st.lapiz = e.target.checked; guardar(); pintar(false); };
    $('hecho-papel').checked = !!st.enPapel; $('hecho-papel').onchange = e => { st.enPapel = e.target.checked; guardar(); };
    function pintarDivision(anim) {
      const p = DV[dv];
      dib.setAttribute('viewBox', vb(pat.vista));
      dib.innerHTML = capasDe(DV, dv, { anim });
      dib.setAttribute('aria-label', `Cómo dividir la circunferencia, paso ${dv + 1} de ${DV.length}: ${p.txt}`);
      $('paso-t').textContent = `Dividir · ${dv + 1}`; $('paso-n').textContent = `${dv + 1} de ${DV.length}`;
      $('paso-txt').textContent = p.txt;
      $('puntos').innerHTML = '<i></i>'.repeat(DV.length); $('puntos').querySelectorAll('i').forEach((x, k) => x.className = k === dv ? 'a' : k < dv ? 'y' : '');
      $('ant').disabled = false; $('ant').textContent = dv === 0 ? '‹ Volver al paso 1' : '‹ Anterior';
      $('sig').textContent = dv === DV.length - 1 ? 'Volver al paso 1 ›' : 'Siguiente ›';
      $('como-div').hidden = true; $('fila-lapiz').hidden = true; $('fila-hecho').hidden = true; $('med-paso').hidden = true;
    }
    function pintar(anim) {
      if (dv >= 0) return pintarDivision(anim);
      $('ant').textContent = '‹ Anterior';
      if ($('puntos').children.length !== N + 1) $('puntos').innerHTML = '<i></i>'.repeat(N + 1);
      $('como-div').hidden = !(pos === 1 && DV.length);
      const objetivo = pos === 0, p = pat.pasos[pos - 1] || {}, fin = !!p.fin;
      dib.setAttribute('viewBox', vb(objetivo || p.rep ? pat.vistaRep : pat.vista));
      const Mm = verMed && !objetivo && !p.rep && !fin ? medidas(pat) : null;
      dib.innerHTML = objetivo ? mosaico(pat, pat.vistaRep, { bordes: true }) : p.rep ? mosaico(pat, pat.vistaRep, { bordes: true, resaltar: true, anim }) : capas(pat, pos - 1, { anim, lapiz: fin ? lapiz : true }) + (fin ? el(pat.borde, 'borde') : '') + (Mm && Mm.ok ? rotulosMedidas(pat, pos - 1, Mm) : '');
      dib.setAttribute('aria-label', objetivo ? `${pat.nombre}: el objetivo, la pieza repetida formando el mosaico` : `Paso ${pos} de ${N}: ${p.txt}`);
      $('paso-t').textContent = objetivo ? '★ El objetivo' : fin ? '✓ Terminado' : `Paso ${pos}`;
      $('paso-n').textContent = objetivo ? `${N} pasos` : `${pos} de ${N}`;
      $('paso-txt').textContent = objetivo ? `Así queda el mosaico: ${nombrePieza(pat)} marcado a rayas es la pieza que vas a dibujar; luego se repite. Ten a mano compás, regla, lápiz, un rotulador y papel vegetal, y pulsa «Empezar».` : p.txt;
      $('puntos').querySelectorAll('i').forEach((x, k) => x.className = k === pos ? 'a' : k < pos ? 'y' : '');
      $('ant').disabled = pos === 0;
      $('sig').textContent = objetivo ? 'Empezar ›' : fin ? 'Siguiente: teselar ›' : 'Siguiente ›';
      $('fila-lapiz').hidden = !fin; $('fila-hecho').hidden = !fin;
      // Medidas en cm de este paso, para el papel y el tamaño de pieza elegidos en «En papel»
      const m = tarjetaMedidas(pat, pos - 1);
      $('med-paso').hidden = !m; $('med-paso').innerHTML = m;
      if (fin && !st.trazada) { st.trazada = true; }
      st.paso = pos; guardar();
    }
    const ir = (d, foco) => {
      if (dv >= 0) { dv += d; if (dv < 0 || dv >= DV.length) { dv = -1; pintar(false); } else pintar(d > 0); verTexto(foco); return; }
      if (d > 0 && pos === N) { location.hash = '#e/' + pat.id + '/teselar'; return; }
      const n = Math.max(0, Math.min(N, pos + d)); if (n === pos) return; pos = n; pintar(d > 0);
      verTexto(foco);
    };
    // Que el texto del paso nuevo quede a la vista (bajo el dibujo fijo)
    const verTexto = foco => {
      const t = $('paso-t'), r = t.getBoundingClientRect(), fijo = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--fijo')) || 0;
      if (r.top < (cab.offsetHeight + fijo) || r.bottom > innerHeight) t.scrollIntoView({ block: 'start', behavior: REDUCIR.matches ? 'auto' : 'smooth' });
      if (foco) t.focus({ preventScroll: true });
    };
    $('ant').onclick = () => ir(-1); $('sig').onclick = () => ir(1);
    $('como-div').onclick = () => { dv = 0; pintar(true); verTexto(true); };
    let x0 = null, y0 = null;
    lz.addEventListener('touchstart', e => { if (e.touches.length === 1) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; } else x0 = null; }, { passive: true });
    lz.addEventListener('touchend', e => { if (x0 == null || lz.classList.contains('ampliado')) return; const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null; if (Math.abs(dx) > 50 && Math.abs(dx) > 1.5 * Math.abs(dy)) ir(dx < 0 ? 1 : -1); }, { passive: true });
    teclas = e => { if (pantalla !== 'trazar' || document.querySelector('.dlg:not([hidden])') || /INPUT|SELECT|TEXTAREA/.test((document.activeElement || {}).tagName)) return; if (e.key === 'ArrowRight') { ir(1); e.preventDefault(); } else if (e.key === 'ArrowLeft') { ir(-1); e.preventDefault(); } };
    pintar(false);
  }
  let teclas = null; addEventListener('keydown', e => teclas && teclas(e));

  // ---------- 2 · Teselar: la pieza repetida, columnas × filas ----------
  // Mosaicos rápidos (1.13): 1 × 1, 2 × 2, 3 × 3 y 4 × 4 piezas, en Teselar y en «En papel»
  const RAPIDO = [1, 2, 3, 4];
  // Si las filas van al tresbolillo (cada una avanza media pieza), «n × n» pone las filas que lo hacen tan alto como ancho
  const filasRap = (pat, n) => { const r = piezasMosaico(pat, 1, 1), k = r.sx / r.sy; return k > 1.3 ? Math.round(n * k) : n; };
  // Cada pieza del mosaico es una copia (la pieza o su reflejo) desplazada. Se eligen las que tienen el centro dentro de
  // un rectángulo de columnas × filas, con el paso horizontal y vertical de la red de la pieza.
  function piezasMosaico(pat, cols, filas) {
    const M = CARAS.copias(pat), B = CARAS.bordes(pat), D = CARAS.desplazamientos(pat, 3 * Math.max(cols, filas) * GEO.len(pat.rep.v1) + 6);
    const cen = b => { const v = b.v; return GEO.P(v.reduce((s, p) => s + p.x, 0) / v.length, v.reduce((s, p) => s + p.y, 0) / v.length); };
    const todas = []; for (const d of D) M.forEach((m, k) => { const c = GEO.add(cen(B[k]), d); todas.push({ d, k, c }); });
    const c0 = cen(B[0]), rel = todas.map(t => ({ ...t, x: t.c.x - c0.x, y: t.c.y - c0.y }));
    const pos = v => v > 1e-6;
    const sx = Math.min(...rel.filter(t => Math.abs(t.y) < 1e-6 && pos(t.x)).map(t => t.x));
    const sy = Math.min(...rel.filter(t => pos(t.y)).map(t => t.y));
    const e = 1e-6, lista = rel.filter(t => t.x > -sx / 2 - e && t.x < (cols - 0.5) * sx - e && t.y > -e && t.y < filas * sy - e);
    return { lista, sx, sy };
  }
  // Forma del mosaico: «piezas» (columnas × filas de piezas enteras) o «rombo» (rosetas en rombo, recortado por las figuras)
  const corte = pat => { const c = PP(pat.id).corte; return c && c.forma === 'rombo' ? { forma: 'rombo', a: c.a || 2, b: c.b || 2, vuelta: !!c.vuelta } : null; };
  const recorte = pat => { const c = corte(pat); return c ? RECORTE.calcular(pat, c.a, c.b, c.vuelta) : null; };
  const vbCaja = (k, m) => { m = m == null ? 0.06 * Math.max(k[1] - k[0], k[3] - k[2]) : m; return `${f(k[0] - m)} ${f(-k[3] - m)} ${f(k[1] - k[0] + 2 * m)} ${f(k[3] - k[2] + 2 * m)}`; };
  function teselar(pat) {
    const st = PP(pat.id), refl = !!pat.rep.copias;
    // Si las filas van al tresbolillo (medio paso), se empieza con las filas que hacen el dibujo más o menos cuadrado
    const red = piezasMosaico(pat, 1, 1);
    let cols = st.tsC || 3, filas = st.tsF || Math.max(3, Math.min(10, Math.round(3 * red.sx / red.sy))), marcar = st.tsM !== false, simet = !!st.tsSim;
    const c0 = corte(pat) || { forma: 'piezas', a: 2, b: 2, vuelta: false };
    let forma = c0.forma, ra = c0.a, rb = c0.b, vuelta = c0.vuelta;
    const guardarCorte = () => { st.corte = { forma, a: ra, b: rb, vuelta }; guardar(); };
    // Módulo (1.11): la pieza del pack, el bloque (se repite sin girar ni reflejar) o el módulo mínimo
    const MD = MODULOS.de(pat), opciones = ['pieza', ...(MD.bloque ? ['bloque'] : []), ...(MD.minimo ? ['minimo'] : [])];
    let modulo = opciones.includes(st.modulo) ? st.modulo : 'pieza';
    const NOMBRE_MOD = { pieza: 'La pieza del pack', bloque: MD.bloque && !refl ? 'El cuadrado en punta (bloque)' : 'La pieza y su reflejo (bloque)', minimo: MD.minimo ? `El módulo mínimo (${MD.minimo.frac === 2 ? 'media pieza' : '1/' + MD.minimo.frac + ' de la pieza'})` : '' };
    const notaMod = !MD.minimo ? 'Esta pieza no tiene simetrías por dentro (ni espejos ni giros): ella misma es el módulo mínimo.' : !MD.bloque ? 'Aquí la pieza ya se repite sin girarla ni darle la vuelta: es también el bloque.' : '';
    // «Cómo se forma» (1.15): el módulo y sus copias, una a una, hasta llenar la pieza (o la pieza y su reflejo, en Samarcanda)
    const FM = MODULOS.formacion(pat), NF = FM.ops.length;
    let ver = st.tsVer === 'formar' ? 'formar' : 'mosaico', nf = Math.max(1, Math.min(NF, st.tsN || 1)), reloj = null;
    $('etapa').innerHTML = `
      <div class="cz">
        <div class="lienzo fijo" id="lz"><svg class="dib" id="dib" role="img"></svg></div>
        <div class="panel">
          <section class="tarj"><h2 style="margin-top:0">Teselar</h2>
            <p>${refl ? `Esta pieza se repite <b>reflejada</b>: la de al lado es su imagen en un espejo (das la vuelta al papel vegetal). La pieza y su reflejo, juntas, se repiten desplazándolas, sin girarlas.` : `La pieza se repite <b>desplazándola</b>, sin girarla ni darle la vuelta (por traslación).`} Así cubre la pared sin dejar huecos: eso es teselar. Las líneas pasan de una pieza a la siguiente.</p>
            <fieldset class="ts-forma"><legend>Ver</legend>
              <label class="fila"><input type="radio" name="ts-ver" value="mosaico"> El mosaico</label>
              <label class="fila"><input type="radio" name="ts-ver" value="formar"> Cómo se forma ${FM.que} con ${FM.unidad}</label>
            </fieldset>
            <div id="ts-form">
              <p class="muted" style="margin:0 0 8px">${MD.minimo ? `El módulo es ${MD.minimo.frac === 2 ? 'media pieza' : `1/${MD.minimo.frac} de la pieza`}. Cálcalo en papel vegetal y, copia a copia, gíralo o dale la vuelta alrededor del centro de la pieza (la cruz) hasta llenarla. En «En papel» tienes su plantilla.` : `Esta pieza no tiene simetrías por dentro: ella misma es el módulo mínimo. Junto a su reflejo forma el bloque, que se repite desplazándolo.`}</p>
              <div class="ex-rep"><div><span id="ts-nl">Copias</span><div class="paso"><button data-nf="-1" aria-label="Una copia menos">−</button><output id="ts-n" aria-labelledby="ts-nl" aria-live="polite"></output><button data-nf="1" aria-label="Una copia más">+</button></div></div></div>
              <div class="ops mt"><button id="ts-play">▶ Ver todas, una a una</button><button id="ts-otra">Empezar de nuevo</button></div>
              <p id="ts-paso" aria-live="polite" style="margin:8px 0 0"></p>
            </div>
            <div id="ts-mos">
              <fieldset class="ts-forma"><legend>Forma del mosaico</legend>
                <label class="fila"><input type="radio" name="ts-forma" value="piezas"> Piezas en filas y columnas</label>
                <label class="fila"><input type="radio" name="ts-forma" value="rombo"> Rosetas en rombo (recortado por las figuras)</label>
              </fieldset>
              <div id="ts-piezas">
                <div class="ex-rep">
                  <div><span id="ts-cl">Columnas</span><div class="paso"><button data-ts="c" data-d="-1" aria-label="Una columna menos">−</button><output id="ts-c" aria-labelledby="ts-cl" aria-live="polite"></output><button data-ts="c" data-d="1" aria-label="Una columna más">+</button></div></div>
                  <div><span id="ts-rl">Filas</span><div class="paso"><button data-ts="r" data-d="-1" aria-label="Una fila menos">−</button><output id="ts-r" aria-labelledby="ts-rl" aria-live="polite"></output><button data-ts="r" data-d="1" aria-label="Una fila más">+</button></div></div>
                </div>
                <p style="margin:8px 0 4px" id="ts-rap-l">Rápido</p>
                <div class="ops" role="group" aria-labelledby="ts-rap-l" id="ts-rap">${RAPIDO.map(n => `<button data-n="${n}" aria-label="${n} × ${n}: ${n} ${n === 1 ? 'columna' : 'columnas'} y ${filasRap(pat, n)} ${filasRap(pat, n) === 1 ? 'fila' : 'filas'}">${n} × ${n}</button>`).join('')}</div>
                ${filasRap(pat, 2) !== 2 ? `<p class="muted" style="margin:4px 0 0">Aquí las filas van al tresbolillo (cada una avanza media pieza): «2 × 2» pone 2 columnas y ${filasRap(pat, 2)} filas, para que salga tan alto como ancho.</p>` : ''}
              </div>
              <div id="ts-rombo">
                <p class="muted" style="margin:0 0 8px">Como en los cuadros: se eligen rosetas en rombo y se dibujan solo las figuras que las rodean. El borde va por las líneas del dibujo. Colorear y la imagen salen también así.</p>
                <div class="ex-rep">
                  <div><span id="ts-al">Rosetas a la izquierda</span><div class="paso"><button data-rb="a" data-d="-1" aria-label="Una roseta menos a la izquierda">−</button><output id="ts-a" aria-labelledby="ts-al" aria-live="polite"></output><button data-rb="a" data-d="1" aria-label="Una roseta más a la izquierda">+</button></div></div>
                  <div><span id="ts-bl">Rosetas a la derecha</span><div class="paso"><button data-rb="b" data-d="-1" aria-label="Una roseta menos a la derecha">−</button><output id="ts-b" aria-labelledby="ts-bl" aria-live="polite"></output><button data-rb="b" data-d="1" aria-label="Una roseta más a la derecha">+</button></div></div>
                </div>
                <label class="fila mt"><input type="checkbox" id="ts-vuelta"> Una vuelta más de figuras alrededor</label>
              </div>
              <fieldset class="ts-forma mt" id="ts-mod"><legend>Módulo</legend>
                ${opciones.map(o => `<label class="fila"><input type="radio" name="ts-mod" value="${o}"> ${NOMBRE_MOD[o]}</label>`).join('')}
              </fieldset>
              <p class="muted" id="ts-mod-txt" style="margin:0 0 8px"></p>
              <label class="fila"><input type="checkbox" id="ts-marcar"> Marcar las piezas</label>
              <label class="fila"><input type="checkbox" id="ts-sim"> Ver las simetrías (espejos y centros de giro)</label>
              <ul class="ts-ley" id="ts-ley"></ul>
              <p class="muted" id="ts-sim-txt" style="margin:8px 0 0" hidden></p>
            </div>
            ${controlGiro('ts-giro')}
            <p class="muted" style="margin:4px 0 0">El giro vale también para Colorear, la imagen y la plantilla del mosaico.</p>
            <p class="muted" id="ts-cuenta" aria-live="polite" style="margin:8px 0 0"></p>
            <div class="ops mt"><button id="ts-ant">‹ Trazar</button><button class="prim" id="ts-sig">Siguiente: colorear ›</button></div>
          </section>
        </div>
      </div>`;
    const dib = $('dib'); fijar($('lz')); DIBUJO.zoomable($('lz'));
    const defsRayado = s => '<defs><pattern id="ts-rayado" patternUnits="userSpaceOnUse" width="' + f(s / 14) + '" height="' + f(s / 14) + '" patternTransform="rotate(45)"><rect width="' + f(s / 28) + '" height="' + f(s / 14) + '" fill="var(--d-marca)" fill-opacity=".22"/></pattern></defs>';
    const ponerVB = (pts, g) => { const [x0, x1, y0, y1] = cajaPts(pts.map(q => girar(q, g))), m = 0.08 * Math.max(x1 - x0, y1 - y0); dib.setAttribute('viewBox', `${f(x0 - m)} ${f(-y1 - m)} ${f(x1 - x0 + 2 * m)} ${f(y1 - y0 + 2 * m)}`); };
    // Las marcas de pieza, bloque o módulo de una lista de piezas {d, k, x, y}
    function marcas(lista) {
      const B = CARAS.bordes(pat), M = CARAS.copias(pat);
      let bordes = '', finas = '', nU = 0, nR = 0;
      const en0 = t => Math.abs(t.x) < 1e-6 && Math.abs(t.y) < 1e-6, hay0 = d => lista.some(u => u.k === 0 && GEO.dist(u.d, d) < 1e-6);
      lista.forEach(t => {
        const bv = B[t.k].v.map(q => GEO.add(q, t.d));
        if (modulo === 'pieza') {
          const espejo = refl && t.k === 1 && Math.abs(t.y) < 1e-6 && t.x > 0 && t.x < 1.01 * Math.min(...lista.filter(u => u.x > 1e-6 && Math.abs(u.y) < 1e-6).map(u => u.x));
          bordes += el(GEO.poli(bv, true), en0(t) ? 'ts-pieza' : espejo ? 'ts-espejo' : 'borde');
          return;
        }
        // Con bloque o módulo, la pieza del pack queda con línea fina
        finas += el(GEO.poli(bv, true), 'ts-fina');
        if (modulo === 'minimo') MD.minimo.ops.forEach((op, j) => {
          const m = MODULOS.comp(M[t.k], op), w = MD.minimo.v.map(q => GEO.add(CARAS.aplica(m, q), t.d)), r = MODULOS.det(m) < 0;
          nU++; if (r) nR++;
          bordes += el(GEO.poli(w, true), en0(t) && j === 0 ? 'ts-pieza' : r ? 'ts-espejo' : 'borde');
        });
        else if (refl) {
          // La pieza y su reflejo forman un bloque; un reflejo sin su pieza (en el borde del mosaico) va solo
          if (t.k === 0) { nU++; bordes += el(GEO.poli(MD.bloque.v.map(q => GEO.add(q, t.d)), true), en0(t) ? 'ts-pieza' : 'borde'); }
          else if (!hay0(t.d)) bordes += el(GEO.poli(bv, true), 'borde');
        } else { nU++; bordes += el(GEO.poli(MD.bloque.v.map(q => GEO.add(q, t.d)), true), en0(t) ? 'ts-pieza' : 'borde'); }
      });
      return { svg: finas + bordes, nU, nR };
    }
    // Simetrías (1.15): espejos (raya y punto) y centros de giro (óvalo, triángulo, cuadrado o hexágono según el giro)
    const FORMA_C = { 2: 'óvalo: media vuelta', 3: 'triángulo: un tercio de vuelta', 4: 'cuadrado: un cuarto de vuelta', 6: 'hexágono: un sexto de vuelta' };
    function simetrias(caja, s) {
      const S = MODULOS.simetrias(pat, caja);
      const marca = c => c.n === 2 ? `<ellipse class="ts-cgiro" cx="${f(c.p.x)}" cy="${f(-c.p.y)}" rx="${f(s)}" ry="${f(s * 0.55)}"/>` : `<polygon class="ts-cgiro" points="${[...Array(c.n)].map((_, k) => { const a = 2 * Math.PI * k / c.n + Math.PI / 2; return f(c.p.x + s * Math.cos(a)) + ',' + f(-(c.p.y + s * Math.sin(a))); }).join(' ')}"/>`;
      return { svg: S.espejos.map(e => el(GEO.seg(e.a, e.b), 'ts-sim')).join('') + S.centros.map(marca).join(''), S };
    }
    function textoSim(S) {
      const dirs = new Set(S.espejos.map(e => Math.round(e.ang) % 180)).size, ords = [...new Set(S.centros.map(c => c.n))].sort();
      return `${dirs ? `Espejos en ${dirs === 1 ? 'una dirección' : dirs + ' direcciones'}` : 'Sin espejos'}${ords.length ? `; centros de giro de ${ords.map(n => ({ 2: 'media vuelta', 3: 'un tercio', 4: 'un cuarto', 6: 'un sexto' })[n] || '1/' + n).join(', ')}` : '; sin centros de giro'}. Al doblar el papel por un espejo, las dos mitades casan; al girar el papel alrededor de un centro, el dibujo queda igual.`;
    }
    function leyenda(S) {
      const sv = (r, extra) => `<svg viewBox="0 0 34 16" aria-hidden="true">${extra || ''}${r}</svg>`;
      const lleno = '<rect x="3" y="2" width="28" height="12" fill="var(--d-marca)" fill-opacity=".15" stroke="var(--d-marca)" stroke-width="2.5"/>';
      const rayado = '<rect x="3" y="2" width="28" height="12" fill="url(#ts-ley-r)" stroke="var(--d-marca)" stroke-width="2.5" stroke-dasharray="2 3"/>', defR = '<defs><pattern id="ts-ley-r" patternUnits="userSpaceOnUse" width="5" height="5" patternTransform="rotate(45)"><rect width="2.5" height="5" fill="var(--d-marca)" fill-opacity=".45"/></pattern></defs>';
      const rayas = '<rect x="3" y="2" width="28" height="12" fill="none" stroke="var(--d-marca)" stroke-width="1.5" stroke-dasharray="5 4"/>', fina = '<rect x="3" y="2" width="28" height="12" fill="none" stroke="var(--d-marca)" stroke-width="1" stroke-opacity=".55"/>';
      const ley = !marcar ? [] : modulo === 'pieza' ? [[lleno, 'La pieza que has dibujado'], ...(refl ? [[rayado, 'Su reflejo (rayado y a puntos)', defR]] : []), [rayas, 'Las demás piezas (a rayas)']]
        : modulo === 'minimo' ? [[lleno, 'El módulo'], [rayado, 'Sus copias reflejadas (rayado y a puntos)', defR], [rayas, 'Las demás copias (a rayas)'], [fina, 'Borde de la pieza del pack (línea fina)']]
        : [[lleno, 'Un bloque'], [rayas, 'Los demás bloques (a rayas)'], [fina, 'Borde de la pieza del pack (línea fina)']];
      if (S) {
        if (S.espejos.length) ley.push(['<line x1="1" y1="8" x2="33" y2="8" stroke="var(--ink)" stroke-width="2.5" stroke-dasharray="7 3 2 3"/>', 'Espejo (raya y punto)']);
        [...new Set(S.centros.map(c => c.n))].sort().forEach(n => ley.push([n === 2 ? '<ellipse cx="17" cy="8" rx="7" ry="4" fill="var(--d-marca)" stroke="var(--card)" stroke-width="1.5"/>' : `<polygon points="${[...Array(n)].map((_, k) => { const a = 2 * Math.PI * k / n - Math.PI / 2; return (17 + 7 * Math.cos(a)).toFixed(1) + ',' + (8 + 7 * Math.sin(a)).toFixed(1); }).join(' ')}" fill="var(--d-marca)" stroke="var(--card)" stroke-width="1.5"/>`, 'Centro de giro, ' + (FORMA_C[n] || n)]));
      }
      $('ts-ley').innerHTML = ley.map(([r, t, d]) => `<li>${sv(r, d)}${t}</li>`).join('');
      $('ts-ley').hidden = !ley.length;
      $('ts-sim-txt').hidden = !S; if (S) $('ts-sim-txt').textContent = textoSim(S);
    }
    function pintarRombo() {
      const R = RECORTE.calcular(pat, ra, rb, vuelta), g = giroDe(pat), k = R.caja;
      dib.setAttribute('viewBox', vbCaja(g ? cajaPts(R.lista.flatMap(t => t.v.map(q => girar(q, g)))) : k));
      // Las piezas que tocan el rombo, para marcarlas recortadas por sus figuras (1.15)
      const B = CARAS.bordes(pat), C = CARAS.copias(pat), Rr = Math.hypot(Math.max(Math.abs(k[0]), Math.abs(k[1])), Math.max(Math.abs(k[2]), Math.abs(k[3]))) + 2 * Math.max(GEO.len(pat.rep.v1), GEO.len(pat.rep.v2));
      const cen = b => GEO.P(b.v.reduce((s, p) => s + p.x, 0) / b.v.length, b.v.reduce((s, p) => s + p.y, 0) / b.v.length), q0 = cen(B[0]), lista = [];
      for (const d of CARAS.desplazamientos(pat, Rr)) C.forEach((m, kk) => {
        const v = B[kk].v.map(q => GEO.add(q, d)), [x0, x1, y0, y1] = cajaPts(v);
        if (x1 < k[0] || x0 > k[1] || y1 < k[2] || y0 > k[3]) return;
        const c = GEO.add(cen(B[kk]), d); lista.push({ d, k: kk, x: c.x - q0.x, y: c.y - q0.y });
      });
      const mk = marcar ? marcas(lista) : { svg: '', nU: 0, nR: 0 }, s = 0.025 * Math.max(k[1] - k[0], k[3] - k[2]), sim = simet ? simetrias(k, s) : null;
      const clip = `<clipPath id="ts-clip">${R.lista.map(t => `<path d="M${t.v.map(p => f(p.x) + ' ' + f(-p.y)).join('L')}Z"/>`).join('')}</clipPath>`;
      dib.innerHTML = defsRayado(red.sx).replace('</defs>', clip + '</defs>') + gGiro(g, R.lista.map(t => el(GEO.poli(t.v, true), 't0')).join('') + `<g clip-path="url(#ts-clip)">${mk.svg}${sim ? sim.svg : ''}</g>`);
      const n = R.centros.length, modTxt = !marcar || modulo === 'pieza' ? '' : modulo === 'minimo' ? `${mk.nU} módulos (${mk.nR} reflejados)` : `${mk.nU} bloques`;
      dib.setAttribute('aria-label', `${pat.nombre}: ${n === 1 ? 'una roseta' : `${n} rosetas en rombo, ${ra} por ${rb}`}, recortadas por el contorno de sus figuras${vuelta ? ', con una vuelta más alrededor' : ''}${marcar ? `; marcadas ${modulo === 'pieza' ? 'las piezas' : modulo === 'minimo' ? 'los módulos' : 'los bloques'}, recortadas` : ''}${sim ? '; con las simetrías: ' + textoSim(sim.S) : ''}${g ? `; girado ${textoGiro(g)}` : ''}.`);
      $('ts-a').textContent = ra; $('ts-b').textContent = rb;
      $('ts-cuenta').textContent = `${n === 1 ? '1 roseta' : n + ' rosetas'} y ${R.lista.length} figuras.${modTxt ? ` Se ven trozos de ${modTxt.replace(/^\d+ /, '')}.` : ''}`;
      leyenda(sim && sim.S);
    }
    function pintarFormar() {
      const g = giroDe(pat), dets = FM.ops.map(o => MODULOS.det(o) < 0);
      let o = el(GEO.poli(FM.marco, true), 'ts-fina'), t = '', b = '';
      for (let j = 0; j < nf; j++) {
        const m = FM.ops[j], w = FM.v.map(q => CARAS.aplica(m, q)), act = j === nf - 1;
        t += FM.tinta.map(([a, c]) => el(GEO.seg(CARAS.aplica(m, a), CARAS.aplica(m, c)), act ? 't1' : 't0')).join('');
        b += el(GEO.poli(w, true), act ? 'ts-pieza' : dets[j] ? 'ts-espejo' : 'borde');
        if (act && dets[j]) b += `<path d="M${w.map(p => f(p.x) + ' ' + f(-p.y)).join('L')}Z" fill="url(#ts-rayado)" stroke="none"/>`;
      }
      // El centro de la pieza, alrededor del que se gira (una cruz)
      const s = 0.06 * Math.max(...FM.marco.map(p => Math.hypot(p.x, p.y)));
      const cruz = `<path class="ts-centro" d="M${f(-s)} 0H${f(s)}M0 ${f(-s)}V${f(s)}"/>`;
      ponerVB(FM.marco, g);
      dib.innerHTML = defsRayado(red.sx) + gGiro(g, o + b + t + cruz);
      $('ts-n').textContent = `${nf} de ${NF}`;
      const desc = MODULOS.describe(FM.ops[nf - 1]), nr = dets.slice(0, nf).filter(Boolean).length;
      $('ts-paso').textContent = nf === 1 ? `${FM.unidad.charAt(0).toUpperCase() + FM.unidad.slice(1)}, como está (relleno y con borde grueso).` : `Copia ${nf}: ${desc}.${nf === NF ? ` Ya está: con ${NF} copias (${nr} dadas la vuelta) se forma ${FM.que}.` : ''}`;
      $('ts-cuenta').textContent = `${nf} de ${NF} copias de ${FM.unidad}${nr ? `, ${nr} reflejadas (rayadas)` : ''}.`;
      dib.setAttribute('aria-label', `${pat.nombre}: cómo se forma ${FM.que}. ${$('ts-paso').textContent}${g ? ` Girado ${textoGiro(g)}.` : ''}`);
      $('ts-play').textContent = reloj ? '⏸ Parar' : '▶ Ver todas, una a una';
      $('ts-form').querySelector('[data-nf="-1"]').disabled = nf <= 1; $('ts-form').querySelector('[data-nf="1"]').disabled = nf >= NF;
    }
    function pintar() {
      $('ts-form').hidden = ver !== 'formar'; $('ts-mos').hidden = ver === 'formar';
      if (ver === 'formar') return pintarFormar();
      $('ts-piezas').hidden = forma !== 'piezas'; $('ts-rombo').hidden = forma !== 'rombo';
      $('ts-mod-txt').textContent = modulo === 'pieza' ? notaMod : MD[modulo].texto;
      if (forma === 'rombo') return pintarRombo();
      const { lista } = piezasMosaico(pat, cols, filas), B = CARAS.bordes(pat), M = CARAS.copias(pat), base = CARAS.tintaDe(pat);
      let o = '', pts = [];
      lista.forEach(t => {
        const mueve = q => GEO.add(CARAS.aplica(M[t.k], q), t.d);
        o += base.map(([a, b]) => el(GEO.seg(mueve(a), mueve(b)), 't0')).join('');
        pts.push(...B[t.k].v.map(q => GEO.add(q, t.d)));
      });
      const mk = marcar ? marcas(lista) : { svg: '', nU: 0, nR: 0 }, caja = cajaPts(pts), sim = simet ? simetrias(caja, red.sx / 22) : null;
      const gi = giroDe(pat); ponerVB(pts, gi);
      dib.innerHTML = defsRayado(red.sx) + gGiro(gi, o + mk.svg + (sim ? sim.svg : ''));
      const piezasTxt = `${lista.length} piezas${refl ? ` (${lista.filter(t => t.k === 0).length} sin reflejar y ${lista.filter(t => t.k !== 0).length} reflejadas)` : ''}`;
      const modTxt = !marcar || modulo === 'pieza' ? '' : modulo === 'minimo' ? `${mk.nU} módulos (${mk.nR} reflejados)` : `${mk.nU} bloques`;
      dib.setAttribute('aria-label', `${pat.nombre}: ${lista.length} piezas repetidas, ${cols} columnas por ${filas} filas${refl ? ', alternando la pieza y su reflejo' : ''}${modTxt ? `; marcados ${modTxt}` : ''}${sim ? '; con las simetrías: ' + textoSim(sim.S) : ''}${gi ? `; girado ${textoGiro(gi)}` : ''}.`);
      $('ts-c').textContent = cols; $('ts-r').textContent = filas;
      $('ts-rap').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.n === cols && filas === filasRap(pat, cols)));
      $('ts-cuenta').textContent = modTxt ? `${modTxt} en ${piezasTxt}.` : `${piezasTxt}.`;
      leyenda(sim && sim.S);
    }
    const parar = () => { if (reloj) { clearInterval(reloj); reloj = null; } };
    $('etapa').querySelectorAll('[name="ts-ver"]').forEach(r => { r.checked = r.value === ver; r.onchange = () => { parar(); ver = st.tsVer = r.value; guardar(); pintar(); }; });
    $('ts-form').querySelector('.ex-rep').onclick = e => { const b = e.target.closest('[data-nf]'); if (!b) return; parar(); nf = st.tsN = Math.max(1, Math.min(NF, nf + +b.dataset.nf)); guardar(); pintar(); };
    $('ts-otra').onclick = () => { parar(); nf = st.tsN = 1; guardar(); pintar(); };
    $('ts-play').onclick = () => {
      if (reloj) { parar(); pintar(); return; }
      if (nf >= NF) nf = 1;
      reloj = setInterval(() => { if (!document.body.contains(dib) || ver !== 'formar') return parar(); if (nf >= NF) { parar(); } else { nf = st.tsN = nf + 1; guardar(); } pintar(); }, REDUCIR.matches ? 1400 : 800);
      pintar();
    };
    $('etapa').querySelectorAll('[name="ts-forma"]').forEach(r => { r.checked = r.value === forma; r.onchange = () => { forma = r.value; guardarCorte(); pintar(); }; });
    $('etapa').querySelectorAll('[name="ts-mod"]').forEach(r => { r.checked = r.value === modulo; r.onchange = () => { modulo = st.modulo = r.value; if (modulo !== 'pieza' && !marcar) { marcar = st.tsM = true; $('ts-marcar').checked = true; } guardar(); pintar(); }; });
    $('ts-marcar').checked = marcar; $('ts-marcar').onchange = e => { marcar = st.tsM = e.target.checked; guardar(); pintar(); };
    $('ts-sim').checked = simet; $('ts-sim').onchange = e => { simet = st.tsSim = e.target.checked; guardar(); pintar(); };
    $('ts-vuelta').checked = vuelta; $('ts-vuelta').onchange = e => { vuelta = e.target.checked; guardarCorte(); pintar(); };
    $('ts-piezas').querySelector('.ex-rep').onclick = e => { const b = e.target.closest('[data-ts]'); if (!b) return; const v = Math.max(1, Math.min(10, (b.dataset.ts === 'c' ? cols : filas) + +b.dataset.d)); if (b.dataset.ts === 'c') cols = st.tsC = v; else filas = st.tsF = v; guardar(); pintar(); };
    $('ts-rap').onclick = e => { const b = e.target.closest('[data-n]'); if (!b) return; const n = +b.dataset.n; cols = st.tsC = n; filas = st.tsF = filasRap(pat, n); guardar(); pintar(); };
    $('ts-rombo').querySelector('.ex-rep').onclick = e => { const b = e.target.closest('[data-rb]'); if (!b) return; const v = Math.max(1, Math.min(6, (b.dataset.rb === 'a' ? ra : rb) + +b.dataset.d)); if (b.dataset.rb === 'a') ra = v; else rb = v; guardarCorte(); pintar(); };
    enlazarGiro('ts-giro', pat, () => pintar());
    $('ts-ant').onclick = () => { parar(); location.hash = '#e/' + pat.id + '/trazar'; };
    $('ts-sig').onclick = () => { parar(); location.hash = '#e/' + pat.id + '/colorear'; };
    pintar();
  }
  // El mosaico para colorear: cada pieza se dibuja en todas sus copias (todas llevan el mismo número y se pintan a la vez)
  // Reflejos más oscuros (1.15): las piezas que son la imagen en un espejo de otra salen un 22 % más oscuras (misma tinta, menos luz)
  const oscurecer = hex => { const m = /^#?([0-9a-f]{6})$/i.exec(hex || ''); if (!m) return hex; const n = parseInt(m[1], 16), k = 0.78; return '#' + [16, 8, 0].map(b => Math.round(((n >> b) & 255) * k).toString(16).padStart(2, '0')).join(''); };
  const colorDe = (pat, cols, i) => { const c = cols[i]; if (!c) return '#fffdf8'; return PP(pat.id).reflOscuro && MODULOS.reflejadas(pat)[i] ? oscurecer(c) : c; };
  function svgColor(pat, cols, lin, sel, h, aqui) {
    h = h || pat.vistaRep;
    const { caras } = CARAS.calcular(pat), L = LINEAS[lin] || LINEAS.tinta, Rc = recorte(pat), g = giroDe(pat), hv = g ? h * Math.SQRT2 : h;
    // Recortado en rombo (Teselar): solo las figuras de dentro, y sus contornos como líneas
    if (Rc) {
      const mismo = d => aqui && Math.abs(aqui.x - d.x) < 1e-6 && Math.abs(aqui.y - d.y) < 1e-6;
      return gGiro(g, Rc.lista.map(t => `<path class="cara${t.i === sel ? (mismo(t.d) ? ' sel aqui' : ' sel') : ''}" data-i="${t.i}" d="M${t.v.map(p => f(p.x) + ' ' + f(-p.y)).join('L')}Z" fill="${colorDe(pat, cols, t.i)}"/>`).join('')
        + `<g style="--d-tinta:${L[1]}">${Rc.lista.map(t => el(GEO.poli(t.v, true), 't0')).join('')}</g>`);
    }
    const D = CARAS.desplazamientos(pat, h * 1.5 + 1.5), fondo = `<rect x="${f(-h)}" y="${f(-h)}" width="${f(2 * h)}" height="${f(2 * h)}" fill="none"/>`;
    let o = '';
    for (const d of D) caras.forEach((c, i) => {
      if (!cajaVe([c.caja[0] + d.x, c.caja[1] + d.x, c.caja[2] + d.y, c.caja[3] + d.y], hv)) return;
      o += `<path class="cara${i === sel ? (aqui && Math.abs(aqui.x - d.x) < 1e-6 && Math.abs(aqui.y - d.y) < 1e-6 ? ' sel aqui' : ' sel') : ''}" data-i="${i}" d="M${c.v.map(p => f(p.x + d.x) + ' ' + f(-(p.y + d.y))).join('L')}Z" fill="${colorDe(pat, cols, i)}"/>`;
    });
    return fondo + gGiro(g, o + `<g style="--d-tinta:${L[1]}">${mosaico(pat, h, { giro: !!g })}</g>`);
  }
  // ---------- 3 · Colorear (la etapa entera es del kit de dibujo; «Otro color» activado) ----------
  function colorear(pat) {
    const st = PP(pat.id), { caras, ngrupos } = CARAS.calcular(pat), H = pat.vistaRep;
    // Teclado: las flechas llevan a la pieza de al lado en esa dirección (una copia concreta, la «aquí»)
    const centro = c => GEO.P(c.v.reduce((s, p) => s + p.x, 0) / c.v.length, c.v.reduce((s, p) => s + p.y, 0) / c.v.length);
    const CEN = caras.map(centro), Rc = recorte(pat), DV = CARAS.desplazamientos(pat, H * 1.5 + 1.5);
    // Con el recorte en rombo, solo se va a las figuras de dentro
    const gC = giroDe(pat), cajaR = Rc && (gC ? cajaPts(Rc.lista.flatMap(t => t.v.map(q => girar(q, gC)))) : Rc.caja);
    const kR = (i, d) => i + '|' + f(d.x) + ',' + f(d.y), SR = Rc && new Set(Rc.lista.map(t => kR(t.i, t.d))), dentroR = (i, d) => !Rc || SR.has(kR(i, d));
    const DVR = Rc ? [...new Map(Rc.lista.map(t => [f(t.d.x) + ',' + f(t.d.y), t.d])).values()] : DV;
    const medio = Rc ? GEO.P((Rc.caja[0] + Rc.caja[1]) / 2, (Rc.caja[2] + Rc.caja[3]) / 2) : GEO.P(0, 0), HR = Rc ? 1e9 : H;
    const nav = {
      inicio() { let m = 1e9, s = -1, a = null; for (const d of DVR) CEN.forEach((c, i) => { if (!dentroR(i, d)) return; const r = Math.hypot(c.x + d.x - medio.x, c.y + d.y - medio.y); if (r < m) { m = r; s = i; a = d; } }); return [s, a]; },
      vecina(sel, aqui, [dx, dy]) {
        // en pantalla la y va hacia abajo: con «abajo» se busca una y menor
        // con el mosaico girado, las direcciones son las de la pantalla: se comparan los centros ya girados
        const yo = girar(GEO.add(CEN[sel], aqui), gC); let mejor = null, d0 = 1e9;
        for (const d of DVR) CEN.forEach((c, i) => {
          const q = girar(GEO.add(c, d), gC), x = q.x, y = q.y; if (Math.abs(x) > HR || Math.abs(y) > HR || !dentroR(i, d) || (i === sel && Math.abs(d.x - aqui.x) < 1e-6 && Math.abs(d.y - aqui.y) < 1e-6)) return;
          const ex = x - yo.x, ey = -(y - yo.y), a = ex * dx + ey * dy; if (a <= 1e-6) return;
          const lat = Math.abs(ex * dy - ey * dx); if (lat > a * 1.2) return;
          const s = a + 2 * lat; if (s < d0) { d0 = s; mejor = [i, d]; }
        });
        return mejor;
      }
    };
    const nRefl = MODULOS.reflejadas(pat).filter(Boolean).length;
    const api = DIBUJO.colorear({
      masOpciones: nRefl ? `<label class="fila" style="margin-bottom:8px"><input type="checkbox" id="refl-osc"> Reflejos un poco más oscuros: las ${nRefl} piezas que son la imagen en un espejo de otra (como en algunos alicatados)</label>` : '',
      cont: $('etapa'), st, prefs: EST, guardar, caras, ngrupos, nombre: pat.nombre,
      app: { nombre: 'Rosetas', web: 'indalo-apps.github.io/rosetas' },
      textos: { todo: 'el mosaico entero', pinta: 'Pinta el mosaico', pintada: 'Mosaico pintado' },
      aria: `Mosaico para colorear${Rc ? `, recortado en rombo con ${Rc.centros.length === 1 ? 'una roseta' : Rc.centros.length + ' rosetas'}` : ''}: ${caras.length} piezas distintas, que se repiten. Toca una pieza para pintarla con el color elegido; se pinta en todas sus copias. Con el teclado, flechas para ir a la pieza de al lado e Intro para pintarla.`,
      svg: (cols, lin, sel, aqui) => svgColor(pat, cols, lin, sel, 0, aqui),
      vb: () => Rc ? vbCaja(cajaR) : vb(H),
      imagen: () => ({ cuerpo: svgColor(pat, st.colores, st.lineas, -1, H), vb: Rc ? vbCaja(cajaR) : vb(H), nombre: `mosaico-${pat.id}.png` }),
      papel: '#e/' + pat.id + '/papel',
      nav, otroColor: true, vecinas: caras.map(c => c.vec),
      mini: cols => `<svg viewBox="${Rc ? vbCaja(cajaR) : vb(H * 0.7)}" aria-hidden="true" focusable="false">${svgColor(pat, cols, st.lineas, -1, H * 0.7)}</svg>`
    });
    if (nRefl) { $('refl-osc').checked = !!st.reflOscuro; $('refl-osc').onchange = e => { st.reflOscuro = e.target.checked; guardar(); api.pintar(); }; }
  }

  // ---------- 4 · En papel (el papel, la plantilla y las hojas A4 son del kit de dibujo) ----------
  const papelElegido = () => DIBUJO.papelElegido(EST);
  // Lados distintos del borde de la pieza (en radios), de menor a mayor
  const ladosPieza = pat => [...new Set(pat.borde.v.map((p, i) => GEO.dist(p, pat.borde.v[(i + 1) % pat.borde.v.length]).toFixed(6)))].map(Number).sort((a, b) => a - b);
  const nombreLado = (pat, i, n) => n > 1 ? `Lado ${i ? 'largo' : 'corto'} de la pieza (${pat.pieza})` : `Lado de la pieza (${pat.pieza})`;
  // Paso horizontal (sx) y vertical (sy) de la red de la pieza, en radios: los mismos que en Teselar
  const RED = {}, red = pat => RED[pat.id] || (RED[pat.id] = piezasMosaico(pat, 1, 1));
  // Tamaño de la pieza: por el radio (cm), por el lado (cm), por las columnas que caben a lo ancho o la más grande que quepa
  const MODOS = { radio: 'Radio', lado: 'Lado', columnas: 'Columnas', hoja: 'La más grande' };
  const tamPieza = pat => { const st = PP(pat.id), t = st.tam; return t && (MODOS[t.modo] || t.modo === 'mos') ? t : { modo: 'radio', v: +st.radioMos || pat.radio }; };
  function medidas(pat) {
    const P = papelElegido(), { w, h, m } = DIBUJO.tamPapel(P), uw = Math.max(0, w - 2 * m), uh = Math.max(0, h - 2 * m), Rmax = Math.min(uw, uh) / 2 / pat.vista;
    // Sin elegir nada: el radio de Samira Mian, o menos si así no cabe la pieza en el papel
    const t = PP(pat.id).tam || PP(pat.id).radioMos ? tamPieza(pat) : { modo: 'radio', v: Math.max(0.5, Math.min(pat.radio, Math.floor(Rmax * 2) / 2)), auto: true };
    const v = +t.v || 0, { sx, sy } = red(pat);
    let R = t.modo === 'lado' ? v / ladosPieza(pat)[0] : t.modo === 'columnas' ? uw / (Math.max(1, Math.round(v)) * sx) : t.modo === 'hoja' ? Rmax : t.modo === 'mos' ? (c => Math.min(uw / (c[1] - c[0]), uh / (c[3] - c[2])))(bloqueNxN(pat, nDe(t)).caja) : v;
    if (!(R > 0)) R = pat.radio;
    R = Math.min(60, Math.max(0.3, R));
    return { w, h, m, R, Rmax, t, cabe: R <= Rmax + 1e-9, cols: Math.floor(uw / (R * sx) + 1e-9), filas: Math.floor(uh / (R * sy) + 1e-9), ok: Rmax > 0.3 && uw > 1 && uh > 1, cx: w / 2, cy: h / 2, P };
  }
  const nombrePapel = M => DIBUJO.nombrePapel(M.P, M.w, M.h);
  // Recorta el tramo a-b al rectángulo [x0,x1]×[y0,y1] (Liang-Barsky); null si queda fuera
  function recortar(a, b, x0, x1, y0, y1) {
    let t0 = 0, t1 = 1; const dx = b.x - a.x, dy = b.y - a.y;
    for (const [p, q] of [[-dx, a.x - x0], [dx, x1 - a.x], [-dy, a.y - y0], [dy, y1 - a.y]]) {
      if (Math.abs(p) < 1e-12) { if (q < 0) return null; continue; }
      const r = q / p; if (p < 0) { if (r > t1) return null; if (r > t0) t0 = r; } else { if (r < t0) return null; if (r < t1) t1 = r; }
    }
    return [GEO.P(a.x + dx * t0, a.y + dy * t0), GEO.P(a.x + dx * t1, a.y + dy * t1)];
  }
  // Tramos del mosaico en cm sobre el papel (tinta y bordes de las piezas), dentro del margen
  // Mosaico de n × n piezas (las mismas que en Teselar), en radios y ya girado: tinta, bordes y su caja
  const BLQ = {};
  function bloqueNxN(pat, n) {
    const g = giroDe(pat), k = pat.id + '|' + n + '|' + g; if (BLQ[k]) return BLQ[k];
    const { lista } = piezasMosaico(pat, n, filasRap(pat, n)), B = CARAS.bordes(pat), Mc = CARAS.copias(pat), base = CARAS.tintaDe(pat), tinta = [], bordes = [], pts = [];
    lista.forEach(t => {
      const mueve = q => girar(GEO.add(CARAS.aplica(Mc[t.k], q), t.d), g);
      base.forEach(([a, b]) => tinta.push([mueve(a), mueve(b)]));
      const bv = B[t.k].v.map(q => girar(GEO.add(q, t.d), g)); pts.push(...bv);
      bv.forEach((q, i) => bordes.push([q, bv[(i + 1) % bv.length]]));
    });
    return (BLQ[k] = { tinta, bordes, caja: cajaPts(pts), piezas: lista.length });
  }
  const nDe = t => Math.max(1, Math.min(RAPIDO[RAPIDO.length - 1], Math.round(+t.v || 1)));
  function mosaicoPapel(pat, M, Rm) {
    if (M.t.modo === 'mos') {
      // Solo las n × n piezas, centradas en el papel
      const Bq = bloqueNxN(pat, nDe(M.t)), [a0, a1, b0, b1] = Bq.caja, mx = (a0 + a1) / 2, my = (b0 + b1) / 2;
      const aCm = q => GEO.P(M.w / 2 + (q.x - mx) * Rm, M.h / 2 - (q.y - my) * Rm), cm2 = ([a, b]) => [aCm(a), aCm(b)];
      const g = giroDe(pat), wx = (a1 - a0) / 2 * Rm + 1e-6, wy = (b1 - b0) / 2 * Rm + 1e-6, okB = c => Math.abs(c.x - M.w / 2) <= wx && Math.abs(c.y - M.h / 2) <= wy;
      return { tinta: Bq.tinta.map(cm2), bordes: Bq.bordes.map(cm2), ...guiasDe(pat, Bq.bordes.flatMap(r => r), Math.hypot(a1 - a0, b1 - b0) + Math.hypot(mx, my) + 2, q => girar(q, g), aCm, okB) };
    }
    const x0 = M.m, x1 = M.w - M.m, y0 = M.m, y1 = M.h - M.m, cx = M.w / 2, cy = M.h / 2;
    const g = giroDe(pat), aCm = q => { q = girar(q, g); return GEO.P(cx + q.x * Rm, cy - q.y * Rm); }, D = CARAS.desplazamientos(pat, Math.hypot(M.w, M.h) / 2 / Rm + 2);
    const tinta = [], bordes = [], base = CARAS.motivo(pat), bv = CARAS.bordes(pat).flatMap(CARAS.segsDe);
    for (const d of D) {
      for (const [a, b] of base) { const r = recortar(aCm(GEO.add(a, d)), aCm(GEO.add(b, d)), x0, x1, y0, y1); if (r) tinta.push(r); }
      for (const [a, b] of bv) { const r = recortar(aCm(GEO.add(a, d)), aCm(GEO.add(b, d)), x0, x1, y0, y1); if (r) bordes.push(r); }
    }
    const dentroP = c => c.x > x0 + 1e-6 && c.x < x1 - 1e-6 && c.y > y0 + 1e-6 && c.y < y1 - 1e-6;
    const vs = D.flatMap(d => CARAS.bordes(pat).flatMap(b => b.v.map(q => GEO.add(q, d))));
    return { tinta, bordes, ...guiasDe(pat, vs, Math.hypot(M.w, M.h) / 2 / Rm + 2, q => q, aCm, dentroP) };
  }
  // Marcas para calcar (1.15): una cruz pequeña en cada esquina de pieza y un círculo con cruz en el centro de cada roseta.
  // vs: esquinas de pieza; mapa: lo que se hace a un centro de roseta antes de pasarlo a cm; aCm: a cm del papel; ok: si un punto (en cm) va
  function guiasDe(pat, vs, alcance, mapa, aCm, ok) {
    const vistas = new Map(); vs.forEach(q => vistas.set(q.x.toFixed(4) + ',' + q.y.toFixed(4), q));
    const esquinas = [...vistas.values()].map(aCm).filter(ok), rosetas = [];
    const R = RECORTE.red(pat), n = Math.ceil(alcance / Math.min(GEO.len(R.a), GEO.len(R.b))) + 2;
    for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) { const c = aCm(mapa(GEO.add(R.c0, GEO.add(GEO.mul(R.a, i), GEO.mul(R.b, j))))); if (ok(c)) rosetas.push(c); }
    return { esquinas, rosetas };
  }
  // Dibuja las marcas para calcar (en cm del papel) con las funciones de línea y círculo que se le den
  function pintarGuias(T, linea, circulo) {
    for (const p of T.esquinas || []) { linea(p.x - 0.25, p.y, p.x + 0.25, p.y); linea(p.x, p.y - 0.25, p.x, p.y + 0.25); }
    for (const p of T.rosetas || []) { circulo(p.x, p.y, 0.22); linea(p.x - 0.4, p.y, p.x + 0.4, p.y); linea(p.x, p.y - 0.4, p.x, p.y + 0.4); }
  }
  // Distancia (en radios) del punto p a la esquina más cercana de su lado de la pieza; null si p no está en el borde
  function enBorde(pat, p) {
    const v = pat.borde.v;
    for (let i = 0; i < v.length; i++) {
      const a = v[i], b = v[(i + 1) % v.length], ab = GEO.sub(b, a), L = GEO.len(ab), u = GEO.dot(GEO.sub(p, a), ab) / L / L;
      if (u < -1e-6 || u > 1 + 1e-6 || GEO.dist(p, GEO.add(a, GEO.mul(ab, u))) > 1e-5) continue;
      return Math.min(u, 1 - u) * L;
    }
    return null;
  }
  const mismo = (p, q) => GEO.dist(p, q) < 1e-6;
  const esLado = (pat, e) => e.t === 'l' && pat.borde.v.some((a, i) => { const b = pat.borde.v[(i + 1) % pat.borde.v.length]; return (mismo(e.a, a) && mismo(e.b, b)) || (mismo(e.a, b) && mismo(e.b, a)); });
  const radiosDe = p => (p.cons || []).filter(e => e.t === 'c' || e.t === 'k').map(e => e.r);
  const lista = vs => { const s = [...new Set(vs.filter(x => x >= 0.05).sort((a, b) => a - b).map(x => x.toFixed(1).replace('.', ',')))]; return s.length ? s.join(' · ') + '\u00a0cm' : ''; };
  // Medidas en cm de un paso (paso 1 = k 0): [qué, cuánto]. Sale en Trazar y en «En papel».
  function medidasDe(pat, k, M) {
    const p = pat.pasos[k] || {}, o = [], cons = p.cons || [];
    if (k === 0) return [['Radio de la circunferencia', cm(M.R)]];
    // Abertura del compás (circunferencias, arcos y marcas de este paso)
    let antes = null; for (let j = k - 1; j >= 0 && antes === null; j--) { const r = radiosDe(pat.pasos[j]); if (r.length) antes = r[r.length - 1]; }
    [...new Set(radiosDe(p).map(r => r.toFixed(6)))].map(Number).forEach(r => o.push([Math.abs(r - (antes ?? -9)) < 1e-6 ? 'Abertura del compás (la misma)' : 'Abertura del compás', cm(r * M.R)]));
    // Lados de la pieza, si se dibujan en este paso
    const ls = cons.filter(e => esLado(pat, e)), yaLados = pat.pasos.slice(0, k).some(q => (q.cons || []).filter(e => esLado(pat, e)).length >= 2);
    if (ls.length >= 2 && !yaLados) { const L = ladosPieza(pat); L.forEach((l, i) => o.push([nombreLado(pat, i, L.length), cm(l * M.R)])); }
    // Líneas que van de lado a lado: dónde cortan los lados, medido desde la esquina más cercana
    const ds = cons.filter(e => e.t === 'l' && !esLado(pat, e)).flatMap(e => { const a = enBorde(pat, e.a), b = enBorde(pat, e.b); return a === null || b === null ? [] : [a, b]; }).map(d => d * M.R);
    const t = lista(ds); if (t) o.push(['Marcas en los lados, desde la esquina más cercana', t]);
    return o;
  }
  // El papel con la circunferencia de partida en su sitio (paso 1 de Trazar)
  function figuraPartida(M) {
    const s = 130 / Math.max(M.w, M.h), W = M.w * s, H = M.h * s, cx = M.cx * s, cy = M.cy * s, R = M.R * s, mm = M.m * s, f2 = v => +v.toFixed(1);
    return `<div class="papel-vista mt"><svg viewBox="-3 -3 ${f2(W + 6)} ${f2(H + 6)}" width="${f2(W + 6)}" height="${f2(H + 6)}" role="img" aria-label="Dónde va la circunferencia en tu papel: en el centro, con radio ${cm(M.R)}${M.cabe ? '' : '; la pieza no cabe entera'}">
      <rect width="${f2(W)}" height="${f2(H)}" fill="#fff" stroke="#8a8478"/><rect x="${f2(mm)}" y="${f2(mm)}" width="${f2(Math.max(0, W - 2 * mm))}" height="${f2(Math.max(0, H - 2 * mm))}" fill="none" stroke="#b9b2a5" stroke-dasharray="3 2"/>
      <circle cx="${f2(cx)}" cy="${f2(cy)}" r="${f2(R)}" fill="none" stroke="#1f1d1a" stroke-width="1.2"/><path d="M${f2(cx - 4)} ${f2(cy)}h8M${f2(cx)} ${f2(cy - 4)}v8" stroke="#b3261e" stroke-width="1.2"/>
      <line x1="0" y1="${f2(cy)}" x2="${f2(cx - 5)}" y2="${f2(cy)}" stroke="#b3261e" stroke-dasharray="2 2"/><line x1="${f2(cx)}" y1="0" x2="${f2(cx)}" y2="${f2(cy - 5)}" stroke="#b3261e" stroke-dasharray="2 2"/></svg></div>`;
  }
  // Medidas rotuladas sobre el dibujo de Trazar (1.15): el radio de cada circunferencia o arco del paso, con su abertura en cm,
  // y los lados de la pieza la primera vez que se trazan. Coordenadas del dibujo (radios); el texto, en cm de tu papel.
  function rotulosMedidas(pat, k, M) {
    const p = pat.pasos[k] || {}, cons = p.cons || [], fs = 0.055 * pat.vista, o = [], vistos = new Set();
    const txt = (q, t, ang) => `<text class="med" x="${f(q.x)}" y="${f(-q.y)}" style="font-size:${f(fs)}px;stroke-width:${f(fs * 0.28)}px" text-anchor="middle" dominant-baseline="middle"${ang ? ` transform="rotate(${f(ang)} ${f(q.x)} ${f(-q.y)})"` : ''}>${t}</text>`;
    let n = 0;
    cons.filter(e => e.t === 'c' || e.t === 'k').forEach(e => {
      const key = e.c.x.toFixed(4) + ',' + e.c.y.toFixed(4) + ',' + e.r.toFixed(4); if (vistos.has(key) || e.r < 0.03) return; vistos.add(key);
      // Ángulo de la raya del radio: en un arco, su mitad; en una circunferencia, a 45° (y luego girando para no taparse)
      const a = e.t === 'k' ? (e.a1 + e.a2) / 2 : 45 + 35 * n++, q = GEO.add(e.c, GEO.pol(e.r, a)), m = GEO.mul(GEO.add(e.c, q), 0.5);
      const off = GEO.pol(fs * 0.9, a + 90), ang = ((-a % 180) + 180) % 180, rot = ang > 90 ? ang - 180 : ang;
      const rk = e.r.toFixed(4), dicho = vistos.has('r' + rk); vistos.add('r' + rk);
      o.push(el(GEO.seg(e.c, q), 'med-l') + (dicho ? '' : txt(GEO.add(m, off), cm(e.r * M.R), rot)));
    });
    const ls = cons.filter(e => esLado(pat, e)), yaLados = pat.pasos.slice(0, k).some(q => (q.cons || []).filter(e => esLado(pat, e)).length >= 2);
    if (ls.length >= 2 && !yaLados) {
      const v = pat.borde.v, hechos = new Set();
      v.forEach((a, i) => {
        const b = v[(i + 1) % v.length], L = GEO.dist(a, b).toFixed(4); if (hechos.has(L)) return; hechos.add(L);
        const m = GEO.mul(GEO.add(a, b), 0.5), fuera = GEO.mul(m, 1 + 1.6 * fs / Math.max(GEO.len(m), 1e-6)), ang = Math.atan2(b.y - a.y, b.x - a.x) / GEO.R, r = ((-ang % 180) + 180) % 180;
        o.push(txt(fuera, cm(GEO.dist(a, b) * M.R), r > 90 ? r - 180 : r));
      });
    }
    return o.length ? `<g class="medidas-dib" aria-hidden="true">${o.join('')}</g>` : '';
  }
  // Tarjeta «Medidas en tu papel» de cada paso de Trazar
  function tarjetaMedidas(pat, k) {
    if (k < 0) return '';
    const M = medidas(pat); if (!M.ok) return '';
    const L = medidasDe(pat, k, M); if (!L.length) return '';
    if (k === 0) L.push(['Centro: desde el borde izquierdo', cm(M.cx)], ['Centro: desde el borde de arriba', cm(M.cy)]);
    return `<h3 style="margin-top:0">Medidas en tu papel</h3><p class="muted" style="margin:0">${nombrePapel(M)}, pieza de radio ${cm(M.R)}.</p>
      ${M.cabe ? '' : `<p class="aviso">⚠️ La pieza entera no cabe en este papel: como mucho, radio ${cm(M.Rmax)}.</p>`}
      <ul class="medidas">${L.map(([a, b]) => `<li><span>${a}</span><b${/·/.test(b) ? ' class="largo"' : ''}>${b}</b></li>`).join('')}</ul>${k === 0 ? figuraPartida(M) : ''}
      <p style="margin:8px 0 0"><a href="#e/${pat.id}/papel">Cambiar el papel o el tamaño de la pieza ›</a></p>`;
  }
  function papel(pat) {
    const st = PP(pat.id), MDp = MODULOS.de(pat);
    $('etapa').innerHTML = `
      <div class="cz">
        <div class="panel" style="order:2">
          ${DIBUJO.tarjetaPapel()}
          <section class="tarj"><h2 style="margin-top:0">Tamaño de la pieza</h2>
            <p style="margin:0 0 4px">Elegir por</p><div class="ops" role="group" aria-label="Elegir el tamaño de la pieza por" id="pt">${Object.entries(MODOS).map(([k, n]) => `<button data-v="${k}">${n}</button>`).join('')}</div>
            <p style="margin:12px 0 4px" id="pn-l">O que quepa justo un mosaico de</p><div class="ops" role="group" aria-labelledby="pn-l" id="pn">${RAPIDO.map(n => `<button data-n="${n}" aria-label="${n} × ${n} piezas">${n} × ${n}</button>`).join('')}</div>
            <label class="campo mt" id="pv-f"><span id="pv-l"></span><input type="number" id="pv" inputmode="decimal"></label>
            <p id="pt-txt" style="margin:8px 0 0"></p>
            <div class="aviso" id="pt-aviso" hidden><p style="margin:0" id="pt-aviso-t"></p><div class="ops mt"><button id="pt-max">Usar la más grande que quepa</button></div></div>
            <p class="muted" style="margin:8px 0 0">Samira Mian propone un radio de ${String(pat.radio).replace('.', ',')} cm para un mosaico en A3.</p>
            <div class="ops mt"><button id="pt-sm">Usar el radio de Samira Mian</button></div>
          </section>
          <section class="tarj"><h2 style="margin-top:0">Medidas para dibujarla</h2><ul class="medidas" id="lista"></ul></section>
          ${DIBUJO.tarjetaPlantilla([['lapiz', 'Líneas de lápiz de la pieza'], ['dibujo', 'Pieza terminada en gris'], ...(MDp.minimo ? [['modulo', 'Módulo para calcar']] : []), ['mosaico', 'Mosaico repetido']], '', '<div id="pmos"><p class="muted" id="pmos-t" style="margin:8px 0 0">La plantilla llena tu hoja con la pieza repetida, del tamaño elegido; el borde de cada pieza va a rayas finas.</p><label class="fila mt"><input type="checkbox" id="pt-guias"> Marcas para calcar: una cruz en cada esquina de pieza y un círculo en el centro de cada roseta</label>' + controlGiro('pt-giro') + '</div><p class="muted" id="pmod" style="margin:8px 0 0" hidden>' + (MDp.minimo ? `El módulo es ${MDp.minimo.frac === 2 ? 'media pieza' : `1/${MDp.minimo.frac} de la pieza`}, a tamaño real, con el borde de la pieza a puntos y una cruz en su centro. Cálcalo en papel vegetal y, copia a copia, gíralo o dale la vuelta alrededor de la cruz hasta llenar la pieza (en Teselar › «Cómo se forma» ves en qué orden).` : '') + '</p>')}
        </div>
        <div class="lienzo" style="order:1"><div class="papel-vista" id="vista"></div></div>
      </div>`;
    let que = ['lapiz', 'dibujo', 'mosaico', ...(MDp.minimo ? ['modulo'] : [])].includes(st.plantilla) ? st.plantilla : 'mosaico';
    // Tamaño de la pieza: al cambiar de modo, el valor nuevo da la misma pieza que había
    const LADOS = ladosPieza(pat);
    const ponerTam = (modo, v) => { st.tam = { modo, v }; delete st.radioMos; guardar(); };
    const valorEn = (modo, M) => modo === 'radio' ? +M.R.toFixed(1) : modo === 'lado' ? +(M.R * LADOS[0]).toFixed(1) : modo === 'columnas' ? Math.max(1, M.cols) : 0;
    const campoTam = () => {
      const M = medidas(pat), t = M.t, col = t.modo === 'columnas';
      $('pv-f').hidden = t.modo === 'hoja' || t.modo === 'mos';
      $('pv-l').textContent = t.modo === 'radio' ? 'Radio de la circunferencia (cm)' : t.modo === 'lado' ? (LADOS.length > 1 ? `Lado corto del ${pat.pieza} (cm)` : `Lado del ${pat.pieza} (cm)`) : 'Piezas a lo ancho del papel (columnas)';
      Object.assign($('pv'), col ? { min: 1, max: 40, step: 1 } : { min: 0.5, max: 60, step: 0.1 });
      $('pv').value = t.modo === 'hoja' ? '' : col ? Math.max(1, Math.round(+t.v || 1)) : +(+t.v || valorEn(t.modo, M)).toFixed(1);
    };
    $('pt').onclick = e => { const b = e.target.closest('button'); if (!b) return; const M = medidas(pat); ponerTam(b.dataset.v, valorEn(b.dataset.v, M)); campoTam(); pintar(); };
    $('pv').oninput = e => { const v = parseFloat(String(e.target.value).replace(',', '.')); if (!isNaN(v) && v > 0) { ponerTam(medidas(pat).t.modo, v); pintar(); } };
    $('pn').onclick = e => { const b = e.target.closest('[data-n]'); if (!b) return; ponerTam('mos', +b.dataset.n); que = st.plantilla = 'mosaico'; guardar(); campoTam(); pintar(); };
    $('pt-max').onclick = () => { ponerTam('hoja', 0); campoTam(); pintar(); $('pt').querySelector('[data-v="hoja"]').focus(); };
    $('pt-sm').onclick = () => { ponerTam('radio', pat.radio); campoTam(); pintar(); };
    campoTam();
    $('hecho').checked = !!st.enPapel; $('hecho').onchange = e => { st.enPapel = e.target.checked; guardar(); };
    DIBUJO.enlazarPapel(EST, guardar, () => pintar());
    $('pq').onclick = e => { const b = e.target.closest('button'); if (b) { que = st.plantilla = b.dataset.v; guardar(); pintar(); } };
    enlazarGiro('pt-giro', pat, () => pintar());
    $('pt-guias').checked = st.guias !== false; $('pt-guias').onchange = e => { st.guias = e.target.checked; guardar(); pintar(); };
    function pintar() {
      const M = medidas(pat), Q = M.P;
      DIBUJO.pintarPapel(Q);
      $('pq').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === que));
      $('pmos').hidden = que !== 'mosaico'; $('pmod').hidden = que !== 'modulo';
      $('pmos-t').textContent = M.t.modo === 'mos' ? `La plantilla lleva solo ${(n => n === 1 ? 'la pieza' : `las ${n} piezas`)(bloqueNxN(pat, nDe(M.t)).piezas)} del mosaico de ${nDe(M.t)} × ${nDe(M.t)}, centradas en tu hoja; el borde de cada pieza va a rayas finas.` : 'La plantilla llena tu hoja con la pieza repetida, del tamaño elegido; el borde de cada pieza va a rayas finas.';
      const mos = que === 'mosaico', Rd = M.R, ok = M.ok;
      $('pt').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === M.t.modo));
      const nn = M.t.modo === 'mos' ? nDe(M.t) : 0, Bq = nn && bloqueNxN(pat, nn), tamB = Bq ? [(Bq.caja[1] - Bq.caja[0]) * M.R, (Bq.caja[3] - Bq.caja[2]) * M.R] : null;
      $('pn').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.n === nn));
      $('pt-txt').textContent = ok ? `${nn ? `Mosaico de ${nn} × ${nn} (${Bq.piezas === 1 ? '1 pieza' : Bq.piezas + ' piezas'}): ${cm(tamB[0]).replace(' cm', '')} × ${cm(tamB[1])}. ` : ''}Radio ${cm(M.R)} · ${LADOS.map((l, i) => (LADOS.length > 1 ? (i ? 'lado largo ' : 'lado corto ') : 'lado ') + cm(l * M.R)).join(' · ')}. ${M.cols && M.filas ? `En tu papel caben unas ${M.cols} ${M.cols === 1 ? 'columna' : 'columnas'} y ${M.filas} ${M.filas === 1 ? 'fila' : 'filas'} de piezas.` : 'En tu papel no cabe ni una pieza entera.'}` : '';
      $('pt-aviso').hidden = !ok || M.cabe;
      $('pt-aviso-t').textContent = `⚠️ La pieza entera no cabe en este papel: como mucho, radio ${cm(M.Rmax)}. La plantilla del mosaico sí se puede hacer.`;
      $('lista').innerHTML = ok ? [
        ['Papel', `${cm(M.w).replace(' cm', '')} × ${cm(M.h)}`],
        ...(mos && nn ? [[`Mosaico de ${nn} × ${nn}`, `${cm(tamB[0]).replace(' cm', '')} × ${cm(tamB[1])}`], ['Mosaico: desde el borde izquierdo', cm((M.w - tamB[0]) / 2)], ['Mosaico: desde el borde de arriba', cm((M.h - tamB[1]) / 2)]] : []),
        [mos ? 'Radio de la circunferencia de cada pieza' : 'Radio de la circunferencia de partida', cm(Rd)],
        ...(mos ? [] : [['Centro: desde el borde izquierdo', cm(M.cx)], ['Centro: desde el borde de arriba', cm(M.cy)]]),
        ...LADOS.map((l, i) => [nombreLado(pat, i, LADOS.length), cm(l * Rd)]),
        ...pat.pasos.flatMap((p, k) => k ? medidasDe(pat, k, M).filter(([a]) => !/^Lado/.test(a)).map(([a, b]) => [`Paso ${k + 1}: ${a.charAt(0).toLowerCase() + a.slice(1)}`, b]) : [])
      ].map(([a, b]) => `<li><span>${a}</span><b${/·/.test(b) ? ' class="largo"' : ''}>${b}</b></li>`).join('') : '<li>El margen es demasiado grande para este papel.</li>';
      const puede = ok && (mos || M.cabe);
      $('pdf').disabled = !puede; DIBUJO.avisoA4(M, puede);
      // Vista del papel a escala
      const g = ok && !mos ? capasPapel(pat, que) : '';
      $('vista').innerHTML = DIBUJO.vistaPapel(M, `Vista del papel ${Q.p === 'medida' ? 'a medida' : Q.p}, ${mos ? `con ${nn ? `un mosaico de ${nn} × ${nn} (${Bq.piezas === 1 ? '1 pieza' : Bq.piezas + ' piezas'})` : 'el mosaico repetido'}${giroDe(pat) ? `, girado ${textoGiro(giroDe(pat))}` : ''}; radio de cada pieza ${cm(Rd)}` : `con la circunferencia de radio ${cm(M.R)}`}`, s => {
        const cx = M.cx * s, cy = M.cy * s, R = M.R * s;
        if (ok && mos) {
          const T = mosaicoPapel(pat, M, Rd), ln = (r, a) => `<line x1="${f(r[0].x * s)}" y1="${f(r[0].y * s)}" x2="${f(r[1].x * s)}" y2="${f(r[1].y * s)}" ${a}/>`;
          let gu = ''; if (st.guias !== false) pintarGuias(T, (a, b, c, d) => { gu += `<line x1="${f(a * s)}" y1="${f(b * s)}" x2="${f(c * s)}" y2="${f(d * s)}"/>`; }, (x, y, r) => { gu += `<circle cx="${f(x * s)}" cy="${f(y * s)}" r="${f(r * s)}"/>`; });
          return T.bordes.map(r => ln(r, 'stroke="#c9c2b6" stroke-width=".6" stroke-dasharray="2 2"')).join('') + T.tinta.map(r => ln(r, 'stroke="#1f1d1a" stroke-width="1.1" stroke-linecap="round"')).join('') + (gu ? `<g class="guias" fill="none" stroke="#b3261e" stroke-width=".9">${gu}</g>` : '');
        }
        if (!ok) return '';
        return `<g transform="translate(${cx} ${cy}) scale(${R})" style="--d-cons:#a39d91;--d-tinta:#1f1d1a" class="dib">${g}</g>
        <path d="M${cx - 6} ${cy}h12M${cx} ${cy - 6}v12" stroke="#b3261e" stroke-width="1.5"/>` + DIBUJO.radioEnVista(cx, cy, R, `R ${cm(M.R)}`);
      });
    }
    // La plantilla, en cm del papel: el mosaico repetido o la pieza en el centro
    function dibujar(doc, M) {
      if (que === 'mosaico') {
        const T = mosaicoPapel(pat, M, M.R);
        T.bordes.forEach(([a, b]) => doc.linea(a.x, a.y, b.x, b.y, 0.75, 0.15, [1.5, 1.5]));
        T.tinta.forEach(([a, b]) => doc.linea(a.x, a.y, b.x, b.y, 0.35, 0.35));
        if (st.guias !== false) pintarGuias(T, (a, b, c, d) => doc.linea(a, b, c, d, 0.2, 0.2), (x, y, r) => doc.circulo(x, y, r, 0.2, 0.2));
        return;
      }
      if (que === 'modulo') {
        // El módulo a tamaño real, con la pieza a puntos y la cruz del centro (alrededor de la que se gira)
        const X = p => M.cx + p.x * M.R, Y = p => M.cy - p.y * M.R, FMp = MODULOS.formacion(pat), mv = MDp.minimo.v;
        CARAS.segsDe(pat.borde).forEach(([a, b]) => doc.linea(X(a), Y(a), X(b), Y(b), 0.75, 0.15, [0.4, 1]));
        mv.forEach((a, i) => { const b = mv[(i + 1) % mv.length]; doc.linea(X(a), Y(a), X(b), Y(b), 0.45, 0.25, [1.5, 1]); });
        FMp.tinta.forEach(([a, b]) => doc.linea(X(a), Y(a), X(b), Y(b), 0, 0.4));
        doc.linea(M.cx - 0.5, M.cy, M.cx + 0.5, M.cy, 0, 0.3); doc.linea(M.cx, M.cy - 0.5, M.cx, M.cy + 0.5, 0, 0.3);
        doc.texto(M.cx + 0.6, M.cy + 0.9, 'centro de la pieza', 8, 0.3);
        doc.texto(M.m + 0.2, M.m + 0.6, `Módulo: ${MDp.minimo.frac === 2 ? 'media pieza' : `1/${MDp.minimo.frac} de la pieza`} (${MDp.minimo.ops.length} copias forman la pieza).`, 9, 0.25);
        doc.texto(M.m + 0.2, M.m + 1.1, 'Cálcalo y gíralo o dale la vuelta alrededor de la cruz.', 9, 0.25);
        return;
      }
      const X = p => M.cx + p.x * M.R, Y = p => M.cy - p.y * M.R, poner = (e, g, w) => DIBUJO.poner(doc, e, X, Y, M.R, g, w), ps = pat.pasos;
      if (que === 'lapiz') ps.forEach(p => (p.cons || []).forEach(e => poner(e, 0.6, 0.2)));
      else { (ps[0].cons || []).forEach(e => poner(e, 0.8, 0.15)); CARAS.segsDe(pat.borde).forEach(([a, b]) => doc.linea(X(a), Y(a), X(b), Y(b), 0.6, 0.15, [1.5, 1.5])); ps.forEach(p => (p.tinta || []).forEach(e => poner(e, 0.6, 0.35))); }
      doc.linea(M.cx - 0.3, M.cy, M.cx + 0.3, M.cy, 0, 0.3); doc.linea(M.cx, M.cy - 0.3, M.cx, M.cy + 0.3, 0, 0.3);
    }
    const titulo = M => que === 'modulo' ? `${pat.nombre} · módulo para calcar, radio de la pieza ${cm(M.R)} · Rosetas (Samira Mian, ${pat.pack})` : que === 'mosaico' ? `${pat.nombre} · mosaico${M.t.modo === 'mos' ? ` de ${nDe(M.t)} × ${nDe(M.t)}` : ''}, radio de la pieza ${cm(M.R)} · Rosetas (Samira Mian, ${pat.pack})` : `${pat.nombre} · radio ${cm(M.R)} · Rosetas (Samira Mian, ${pat.pack})`;
    const nombre = M => `${que === 'modulo' ? 'modulo' : que === 'mosaico' ? 'mosaico' + (M.t.modo === 'mos' ? `-${nDe(M.t)}x${nDe(M.t)}` : '') : 'pieza'}-${pat.id}-${M.P.p}`;
    const hacer = async a4 => {
      const M = medidas(pat);
      if (que !== 'mosaico' && !M.cabe) { $('pdf-msg').textContent = 'La pieza no cabe en este papel.'; return; }
      $('pdf-msg').textContent = await DIBUJO.entregar((a4 ? DIBUJO.pdfA4 : DIBUJO.pdfPapel)(M, doc => dibujar(doc, M), titulo(M)), `${nombre(M)}${a4 ? '-hojas-A4' : ''}.pdf`);
    };
    $('pdf').onclick = () => hacer(false); $('pdf-a4').onclick = () => hacer(true);
    pintar();
  }
  function capasPapel(pat, que) {
    const ps = pat.pasos, ch = s => s.replace(/class="t0"/g, 'class="t0" style="stroke-width:1.2"');
    if (que === 'modulo') { const F = MODULOS.formacion(pat); return el(pat.borde, 'ts-fina') + el(GEO.poli(F.v, true), 'borde') + ch(F.tinta.map(([a, b]) => el(GEO.seg(a, b), 't0')).join('')); }
    if (que === 'lapiz') return ps.flatMap(p => (p.cons || []).filter(e => e.t !== 'x').map(e => el(e, 'c0'))).join('');
    return (ps[0].cons || []).map(e => el(e, 'c0')).join('') + el(pat.borde, 'borde') + ch(tintaFinal(pat));
  }

  window.ROSETAS.ocupado = () => false;
  window.ROSETAS.ruta = ruta;
  ruta.antes = false; ruta();
})();
