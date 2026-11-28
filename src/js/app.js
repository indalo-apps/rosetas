/* ===== Rosetas · pantallas (© 2026 Carlos Moreno Otto) ===== */
(function () {
  const $ = id => document.getElementById(id), main = $('principal');
  const store = { get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } } };
  const EST = store.get('rosetas-v1', {}); EST.p = EST.p || {};
  const guardar = () => store.set('rosetas-v1', EST);
  const PP = id => EST.p[id] || (EST.p[id] = { paso: 0, colores: {}, lineas: 'tinta' });
  const porId = id => PATRONES.find(p => p.id === id);
  const DIF = ['', 'Fácil', 'Media', 'Difícil'], PUN = ['', '●○○', '●●○', '●●●'];
  const REDUCIR = matchMedia('(prefers-reduced-motion: reduce)');
  const TACTIL = matchMedia('(pointer: coarse)').matches;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const cm = v => v.toFixed(1).replace('.', ',') + ' cm';
  const anunciar = t => { const a = $('anuncio'); a.textContent = ''; setTimeout(() => a.textContent = t, 40); };
  window.ROSETAS = { ocupado: () => false };

  // ---------- Dibujo en SVG ----------
  const f = v => (+v).toFixed(4);
  function el(e, cls, extra) {
    extra = extra || '';
    if (e.t === 'l') return `<line class="${cls}" x1="${f(e.a.x)}" y1="${f(-e.a.y)}" x2="${f(e.b.x)}" y2="${f(-e.b.y)}"${extra}/>`;
    if (e.t === 'c') return `<circle class="${cls}" cx="${f(e.c.x)}" cy="${f(-e.c.y)}" r="${f(e.r)}"${extra}/>`;
    if (e.t === 'k') { const R = Math.PI / 180, p1 = GEO.pol(e.r, e.a1), p2 = GEO.pol(e.r, e.a2); return `<path class="${cls}" d="M${f(e.c.x + p1.x)} ${f(-(e.c.y + p1.y))}A${f(e.r)} ${f(e.r)} 0 ${e.a2 - e.a1 > 180 ? 1 : 0} 0 ${f(e.c.x + p2.x)} ${f(-(e.c.y + p2.y))}"${extra}/>`; }
    if (e.t === 'x') { const q = GEO.add(e.p, GEO.pol(0.1, e.d)); return `<text class="rot" x="${f(q.x)}" y="${f(-q.y + 0.04)}" font-size=".11" text-anchor="middle">${e.s}</text>`; }
    return `<${e.z ? 'polygon' : 'polyline'} class="${cls}" points="${e.v.map(p => f(p.x) + ',' + f(-p.y)).join(' ')}"${extra}/>`;
  }
  const vb = h => `${f(-h)} ${f(-h)} ${f(2 * h)} ${f(2 * h)}`;
  const VB = vb(1.17);
  // Mosaico: la tinta de la pieza repetida alrededor (solo lo que cae en la vista de ±h)
  const dentro = (q, h) => Math.abs(q.x) <= h && Math.abs(q.y) <= h;
  const cajaVe = (c, h) => c[1] >= -h && c[0] <= h && c[3] >= -h && c[2] <= h;
  function mosaico(pat, h, o) {
    o = o || {};
    const segs = CARAS.motivo(pat), bs = CARAS.bordes(pat), D = CARAS.desplazamientos(pat, h * 1.5 + 1.5), M = GEO.mapE;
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
  function capasDe(pasos, i, o) {
    o = o || {};
    const cur = pasos[i] || {}, anim = o.anim && !REDUCIR.matches ? ' pathLength="1"' : '';
    let c = '', t = '';
    for (let k = 0; k < i; k++) { if (o.lapiz !== false) (pasos[k].cons || []).forEach(e => { if (e.t !== 'x') c += el(e, 'c0'); }); (pasos[k].tinta || []).forEach(e => t += el(e, 't0')); }
    if (cur.fin) { if (o.lapiz === false) c = ''; return c + t; }
    let c1 = '', t1 = '';
    (cur.cons || []).forEach(e => c1 += el(e, 'c1' + (anim ? ' nuevo' : ''), anim));
    (cur.tinta || []).forEach(e => t1 += el(e, 't1' + (anim ? ' nuevo' : ''), anim));
    let m = '';
    // Dónde empieza y acaba cada tramo de rotulador de este paso (extremos que no siguen en otro tramo del mismo paso)
    const ext = [];
    (cur.tinta || []).forEach(e => { if (e.t === 'l') ext.push(e.a, e.b); else if (e.t === 'p' && !e.z) ext.push(e.v[0], e.v[e.v.length - 1]); });
    const usos = q => (cur.tinta || []).reduce((n, e) => n + (e.t === 'l' ? [e.a, e.b] : e.t === 'p' ? (e.z ? e.v.concat(e.v) : e.v.slice(1, -1).concat(e.v.slice(1, -1), [e.v[0], e.v[e.v.length - 1]])) : []).filter(p => GEO.dist(p, q) < 1e-4).length, 0);
    const vistos = [];
    ext.forEach(q => { if (vistos.some(v => GEO.dist(v, q) < 1e-4)) return; vistos.push(q); if (usos(q) === 1) m += `<rect class="mt" x="${f(q.x - .02)}" y="${f(-q.y - .02)}" width=".04" height=".04"/>`; });
    (cur.cuadros || []).forEach(q => m += `<rect class="mc" x="${f(q.x - .028)}" y="${f(-q.y - .028)}" width=".056" height=".056"/>`);
    (cur.compas || []).forEach(q => m += `<circle class="mc" cx="${f(q.x)}" cy="${f(-q.y)}" r=".04"/><circle class="mp" cx="${f(q.x)}" cy="${f(-q.y)}" r=".012"/>`);
    return c + c1 + t + t1 + m;
  }
  const tintaFinal = pat => { let t = ''; pat.pasos.forEach(p => (p.tinta || []).forEach(e => t += el(e, 't0'))); return t; };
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
    $('volver').hidden = !volver; $('marca').hidden = !!volver;
    if (volver) { $('volver-t').textContent = volver.t; $('volver-sr').textContent = ''; $('volver').setAttribute('aria-label', 'Volver a ' + volver.t); $('volver').onclick = () => { location.hash = volver.h; }; }
  }
  function ruta() {
    const h = location.hash.replace(/^#/, ''), m = h.match(/^e\/([\w-]+)(?:\/(trazar|teselar|colorear|papel))?$/);
    if (m && porId(m[1])) verEstrella(porId(m[1]), m[2] || 'trazar'); else verInicio();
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
    cabecera(null); document.title = 'Rosetas';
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

  // Dibujo fijo arriba en el móvil (como mucho un tercio de la pantalla)
  function fijar(lz) {
    const poner = () => document.documentElement.style.setProperty('--fijo', (lz.classList.contains('fijo') && getComputedStyle(lz).position === 'sticky' ? lz.offsetHeight : 0) + 'px');
    try { new ResizeObserver(poner).observe(lz); } catch (e) { } poner();
  }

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
            <label class="fila mt" id="fila-lapiz" hidden><input type="checkbox" id="ver-lapiz"> Ver las líneas de lápiz</label>
            <label class="fila" id="fila-hecho" hidden><input type="checkbox" id="hecho-papel"> Lo he dibujado en papel</label>
          </section>
          <section class="tarj" id="med-paso" hidden></section>
        </div>
      </div>`;
    const dib = $('dib'), lz = $('lz'); fijar(lz);
    $('ver-lapiz').checked = lapiz;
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
      dib.innerHTML = objetivo ? mosaico(pat, pat.vistaRep, { bordes: true }) : p.rep ? mosaico(pat, pat.vistaRep, { bordes: true, resaltar: true, anim }) : capas(pat, pos - 1, { anim, lapiz: fin ? lapiz : true }) + (fin ? el(pat.borde, 'borde') : '');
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
    lz.addEventListener('touchend', e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null; if (Math.abs(dx) > 50 && Math.abs(dx) > 1.5 * Math.abs(dy)) ir(dx < 0 ? 1 : -1); }, { passive: true });
    teclas = e => { if (pantalla !== 'trazar' || document.querySelector('.dlg:not([hidden])') || /INPUT|SELECT|TEXTAREA/.test((document.activeElement || {}).tagName)) return; if (e.key === 'ArrowRight') { ir(1); e.preventDefault(); } else if (e.key === 'ArrowLeft') { ir(-1); e.preventDefault(); } };
    pintar(false);
  }
  let teclas = null; addEventListener('keydown', e => teclas && teclas(e));

  // ---------- 2 · Colorear ----------
  // Paletas: las de Estrellas y las de Mosaicos (con nombre para cada color). Las cartas de acuarela van aparte (1.5), como en Estrellas
  const PALETAS = [
    { g: 'Estrellas', n: 'Azulejo', c: [['Blanco hueso', '#f4eddc'], ['Azul cobalto', '#1f4e9c'], ['Turquesa', '#2a9d8f'], ['Ocre', '#d9a441'], ['Verde', '#3f7d3a'], ['Negro', '#222120']] },
    { g: 'Estrellas', n: 'Tierra', c: [['Marfil', '#f2e8d0'], ['Arena', '#d8b98a'], ['Terracota', '#b85a35'], ['Oliva', '#7a7a3a'], ['Marrón', '#5b3a24'], ['Granate', '#7d2330']] },
    { g: 'Estrellas', n: 'Noche', c: [['Crema', '#efe3c2'], ['Oro', '#c9a13b'], ['Azul noche', '#1b2a4a'], ['Pizarra', '#4a5866'], ['Azul cielo', '#7fa7d6'], ['Granate', '#8a2a3a']] },
    { g: 'Estrellas', n: 'Claros y oscuros', c: [['Blanco', '#ffffff'], ['Gris muy claro', '#dcdcdc'], ['Gris claro', '#b0b0b0'], ['Gris medio', '#7d7d7d'], ['Gris oscuro', '#4a4a4a'], ['Negro', '#1a1a1a']] },
    { g: 'Mosaicos', n: 'Alcázar', c: [['Blanco roto', '#f6f3ec'], ['Negro', '#171615'], ['Verde azulado', '#2a5c62'], ['Melado', '#b8772f'], ['Verde', '#2d6a51'], ['Azul', '#2c55a8']] },
    { g: 'Mosaicos', n: 'Alhambra', c: [['Blanco roto', '#f6f3ec'], ['Azul cobalto', '#2f4fa3'], ['Melado', '#c98b2b'], ['Negro', '#161616'], ['Verde', '#3d7a62']] },
    { g: 'Mosaicos', n: 'Cobalto', c: [['Blanco roto', '#f2efe8'], ['Azul noche', '#1d2a55'], ['Cobalto', '#2f4fa3'], ['Melado', '#c98b2b']] },
    { g: 'Mosaicos', n: 'Azul y blanco', c: [['Blanco', '#ffffff'], ['Azul oscuro', '#1e3a78'], ['Azul medio', '#3d63a8'], ['Azul claro', '#9ab6dc']] },
    { g: 'Mosaicos', n: 'Terracota', c: [['Crema', '#fbf4ec'], ['Terracota oscura', '#7a3b26'], ['Terracota', '#b8694d'], ['Rosa teja', '#d98e6e'], ['Salmón', '#e8b49a']] },
    { g: 'Mosaicos', n: 'Verde y oro', c: [['Crema', '#f8f3e6'], ['Verde botella', '#0f3b36'], ['Verde agua', '#2f7a6d'], ['Oro', '#d4a83c']] },
    { g: 'Mosaicos', n: 'Verde y melado', c: [['Crema', '#fbf4ec'], ['Verde azulado', '#1f5f5b'], ['Negro', '#161616'], ['Melado', '#c98b2b']] },
    { g: 'Mosaicos', n: 'Yesería', c: [['Yeso', '#efe4cc'], ['Arena clara', '#e0cfa8'], ['Arena', '#d6c398'], ['Ocre claro', '#cdb88a']] },
    { g: 'Mosaicos', n: 'Grises', c: [['Blanco', '#ffffff'], ['Gris claro', '#e8e8e8'], ['Gris medio', '#9a9a9a'], ['Gris oscuro', '#555555']] }];
  const GRUPOS = [...new Set(PALETAS.map(p => p.g))];
  const LINEAS = { tinta: ['Negras', '#1f1d1a'], blanca: ['Blancas', '#ffffff'], oro: ['Doradas', '#b8902f'] };
  // ---------- 2 · Teselar: la pieza repetida, columnas × filas ----------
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
  function teselar(pat) {
    const st = PP(pat.id), refl = !!pat.rep.copias;
    // Si las filas van al tresbolillo (medio paso), se empieza con las filas que hacen el dibujo más o menos cuadrado
    const red = piezasMosaico(pat, 1, 1);
    let cols = st.tsC || 3, filas = st.tsF || Math.max(3, Math.min(10, Math.round(3 * red.sx / red.sy))), marcar = st.tsM !== false;
    $('etapa').innerHTML = `
      <div class="cz">
        <div class="lienzo fijo" id="lz"><svg class="dib" id="dib" role="img"></svg></div>
        <div class="panel">
          <section class="tarj"><h2 style="margin-top:0">Teselar</h2>
            <p>${refl ? `Esta pieza se repite <b>reflejada</b>: la de al lado es su imagen en un espejo (das la vuelta al papel vegetal). La pieza y su reflejo, juntas, se repiten desplazándolas, sin girarlas.` : `La pieza se repite <b>desplazándola</b>, sin girarla ni darle la vuelta (por traslación).`} Así cubre la pared sin dejar huecos: eso es teselar. Las líneas pasan de una pieza a la siguiente.</p>
            <div class="ex-rep">
              <div><span id="ts-cl">Columnas</span><div class="paso"><button data-ts="c" data-d="-1" aria-label="Una columna menos">−</button><output id="ts-c" aria-labelledby="ts-cl" aria-live="polite"></output><button data-ts="c" data-d="1" aria-label="Una columna más">+</button></div></div>
              <div><span id="ts-rl">Filas</span><div class="paso"><button data-ts="r" data-d="-1" aria-label="Una fila menos">−</button><output id="ts-r" aria-labelledby="ts-rl" aria-live="polite"></output><button data-ts="r" data-d="1" aria-label="Una fila más">+</button></div></div>
            </div>
            <label class="fila mt"><input type="checkbox" id="ts-marcar"> Marcar las piezas</label>
            <ul class="ts-ley" id="ts-ley">
              <li><svg viewBox="0 0 34 16" aria-hidden="true"><rect x="3" y="2" width="28" height="12" fill="var(--d-marca)" fill-opacity=".15" stroke="var(--d-marca)" stroke-width="2.5"/></svg>La pieza que has dibujado</li>
              ${refl ? '<li><svg viewBox="0 0 34 16" aria-hidden="true"><defs><pattern id="ts-ley-r" patternUnits="userSpaceOnUse" width="5" height="5" patternTransform="rotate(45)"><rect width="2.5" height="5" fill="var(--d-marca)" fill-opacity=".45"/></pattern></defs><rect x="3" y="2" width="28" height="12" fill="url(#ts-ley-r)" stroke="var(--d-marca)" stroke-width="2.5" stroke-dasharray="2 3"/></svg>Su reflejo (rayado y a puntos)</li>' : ''}
              <li><svg viewBox="0 0 34 16" aria-hidden="true"><rect x="3" y="2" width="28" height="12" fill="none" stroke="var(--d-marca)" stroke-width="1.5" stroke-dasharray="5 4"/></svg>Las demás piezas (a rayas)</li>
            </ul>
            <p class="muted" id="ts-cuenta" aria-live="polite" style="margin:8px 0 0"></p>
            <div class="ops mt"><button id="ts-ant">‹ Trazar</button><button class="prim" id="ts-sig">Siguiente: colorear ›</button></div>
          </section>
        </div>
      </div>`;
    const dib = $('dib'); fijar($('lz'));
    function pintar() {
      const { lista } = piezasMosaico(pat, cols, filas), B = CARAS.bordes(pat), M = CARAS.copias(pat), base = CARAS.tintaDe(pat);
      let o = '', bordes = '', pts = [];
      lista.forEach((t, i) => {
        const mueve = q => GEO.add(CARAS.aplica(M[t.k], q), t.d);
        o += base.map(([a, b]) => el(GEO.seg(mueve(a), mueve(b)), 't0')).join('');
        const bv = B[t.k].v.map(q => GEO.add(q, t.d)); pts.push(...bv);
        const esta = Math.abs(t.x) < 1e-6 && Math.abs(t.y) < 1e-6, espejo = refl && t.k === 1 && Math.abs(t.y) < 1e-6 && t.x > 0 && t.x < 1.01 * Math.min(...lista.filter(u => u.x > 1e-6 && Math.abs(u.y) < 1e-6).map(u => u.x));
        if (marcar) bordes += el(GEO.poli(bv, true), esta ? 'ts-pieza' : espejo ? 'ts-espejo' : 'borde');
      });
      const xs = pts.map(p => p.x), ys = pts.map(p => p.y), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), m = 0.08 * Math.max(x1 - x0, y1 - y0);
      dib.setAttribute('viewBox', `${f(x0 - m)} ${f(-y1 - m)} ${f(x1 - x0 + 2 * m)} ${f(y1 - y0 + 2 * m)}`);
      dib.innerHTML = '<defs><pattern id="ts-rayado" patternUnits="userSpaceOnUse" width="' + f(red.sx / 14) + '" height="' + f(red.sx / 14) + '" patternTransform="rotate(45)"><rect width="' + f(red.sx / 28) + '" height="' + f(red.sx / 14) + '" fill="var(--d-marca)" fill-opacity=".22"/></pattern></defs>' + o + bordes;
      dib.setAttribute('aria-label', `${pat.nombre}: ${lista.length} piezas repetidas, ${cols} columnas por ${filas} filas${refl ? ', alternando la pieza y su reflejo' : ''}.`);
      $('ts-c').textContent = cols; $('ts-r').textContent = filas;
      $('ts-cuenta').textContent = `${lista.length} piezas${refl ? ` (${lista.filter(t => t.k === 0).length} sin reflejar y ${lista.filter(t => t.k !== 0).length} reflejadas)` : ''}.`;
      $('ts-ley').hidden = !marcar;
    }
    $('ts-marcar').checked = marcar; $('ts-marcar').onchange = e => { marcar = st.tsM = e.target.checked; guardar(); pintar(); };
    $('etapa').querySelector('.ex-rep').onclick = e => { const b = e.target.closest('[data-ts]'); if (!b) return; const v = Math.max(1, Math.min(10, (b.dataset.ts === 'c' ? cols : filas) + +b.dataset.d)); if (b.dataset.ts === 'c') cols = st.tsC = v; else filas = st.tsF = v; guardar(); pintar(); };
    $('ts-ant').onclick = () => { location.hash = '#e/' + pat.id + '/trazar'; };
    $('ts-sig').onclick = () => { location.hash = '#e/' + pat.id + '/colorear'; };
    pintar();
  }
  // El mosaico para colorear: cada pieza se dibuja en todas sus copias (todas llevan el mismo número y se pintan a la vez)
  function svgColor(pat, cols, lin, sel, h, aqui) {
    h = h || pat.vistaRep;
    const { caras } = CARAS.calcular(pat), L = LINEAS[lin] || LINEAS.tinta, D = CARAS.desplazamientos(pat, h * 1.5 + 1.5);
    let o = `<rect x="${f(-h)}" y="${f(-h)}" width="${f(2 * h)}" height="${f(2 * h)}" fill="none"/>`;
    for (const d of D) caras.forEach((c, i) => {
      if (!cajaVe([c.caja[0] + d.x, c.caja[1] + d.x, c.caja[2] + d.y, c.caja[3] + d.y], h)) return;
      o += `<path class="cara${i === sel ? (aqui && Math.abs(aqui.x - d.x) < 1e-6 && Math.abs(aqui.y - d.y) < 1e-6 ? ' sel aqui' : ' sel') : ''}" data-i="${i}" d="M${c.v.map(p => f(p.x + d.x) + ' ' + f(-(p.y + d.y))).join('L')}Z" fill="${cols[i] || '#fffdf8'}"/>`;
    });
    return o + `<g style="--d-tinta:${L[1]}">${mosaico(pat, h)}</g>`;
  }
  function colorear(pat) {
    const st = PP(pat.id), { caras } = CARAS.calcular(pat);
    st.colores = st.colores || {}; let pal = PALETAS[st.paleta] ? st.paleta : 0, sel = -1, aqui = null, deshacer = [];
    const carta = () => (CARTAS[EST.carta] ? EST.carta : '');
    const aPintura = h => { const r = ACUARELA.pintura(carta(), h); return r ? r[0][3] : h; };
    // Colores del pincel: los de la paleta o, con una marca elegida, toda su carta de claro a oscuro
    const pincel = () => carta() ? ACUARELA.ordenada(carta()).map(c => [ACUARELA.nombre(c), c[3].toLowerCase()]) : PALETAS[pal].c;
    let col = st.color || PALETAS[pal].c[1][1];
    const igual = () => st.igual !== false;
    const tira = c => `<span class="pal-tira" aria-hidden="true">${c.map(x => `<i style="background:${x[1]}"></i>`).join('')}</span>`;
    $('etapa').innerHTML = `
      <div class="cz">
        <div class="lienzo fijo" id="lz"><svg class="dib" id="dib" viewBox="${vb(pat.vistaRep)}" role="application" tabindex="0" aria-label="Mosaico para colorear: ${caras.length} piezas distintas, que se repiten. Toca una pieza para pintarla con el color elegido; se pinta en todas sus copias. Con el teclado, flechas para ir a la pieza de al lado e Intro para pintarla." aria-describedby="col-estado"></svg>
          <div class="sobre"><button class="redondo" id="desh" aria-label="Deshacer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg></button></div></div>
        <div class="panel">
          <section class="tarj"><h2 style="margin-top:0">Paletas</h2>
            <p class="muted" style="margin:0 0 6px">Toca una paleta y se pinta el mosaico entero: el primer color de la tira va a las piezas más grandes. Luego puedes cambiar las piezas que quieras.</p>
            <div id="paletas">${GRUPOS.map((g, k) => `<p class="grupo-pal" id="gp-${k}">Paletas de ${g}</p><div class="paletas" role="group" aria-labelledby="gp-${k}">${PALETAS.map((p, i) => p.g === g ? `<button data-p="${i}"><span class="pal-n">${p.n}</span>${tira(p.c)}</button>` : '').join('')}</div>`).join('')}</div>
            <div class="ops mt"><button id="otro">🎨 Otro color</button><button id="borrar">Borrar colores</button></div>
          </section>
          <section class="tarj"><h3 style="margin-top:0">Retocar pieza a pieza</h3>
            <p class="muted" id="col-estado" aria-live="polite" style="margin:0 0 8px"></p>
            <div class="muestras" role="group" aria-label="Colores del pincel" id="muestras"></div>
            <label class="fila mt"><input type="checkbox" id="igual"> Pintar a la vez todas las piezas iguales</label>
          </section>
          <section class="tarj"><h3 style="margin-top:0" id="h-carta">Carta de acuarela</h3>
            <div class="ops" role="group" aria-labelledby="h-carta" id="cartas"><button data-cv="">Ninguna</button>${Object.entries(CARTAS).map(([k, v]) => `<button data-cv="${k}">${v.nombre}${k === 'wn' ? ' (W&amp;N)' : ''}</button>`).join('')}</div>
            <p class="muted mt" style="margin-bottom:0">Elige la marca con la que vas a pintar: los colores del mosaico pasan a sus pinturas, con el nombre y la referencia de cada una, y el pincel muestra su carta. En pantalla los colores son aproximados.</p>
            <div id="con-que" hidden><h4 class="mt" style="margin-bottom:4px">Con qué pintar</h4><p class="muted" id="carta-marca" style="margin:0 0 6px"></p><ul class="pinturas" id="lista-pint"></ul>
              <div class="ops"><button id="compra">🛒 Lista de la compra</button></div></div>
          </section>
          <section class="tarj"><h3 style="margin-top:0">Más opciones</h3>
            <p style="margin:0 0 4px">Líneas</p><div class="ops" role="group" aria-label="Color de las líneas" id="lineas">${Object.entries(LINEAS).map(([k, v]) => `<button data-l="${k}">${v[0]}</button>`).join('')}</div>
            <div class="ops mt"><button id="bajar">⬇️ Guardar imagen</button><button class="prim" id="a-papel">Siguiente: en papel ›</button></div>
            <p class="msg" id="col-msg" role="status" aria-live="polite"></p>
          </section>
        </div>
      </div>`;
    const dib = $('dib'); fijar($('lz'));
    $('igual').checked = igual(); $('igual').onchange = e => { st.igual = e.target.checked; guardar(); };
    const nombreDe = hex => {
      const r = ACUARELA.pintura(carta(), hex); if (r) return (r[1] ? '' : '≈ ') + ACUARELA.nombre(r[0]);
      for (const p of [PALETAS[pal], ...PALETAS]) for (const [n, h] of p.c) if (h === hex) return n; return 'color';
    };
    // Pinturas que usa el coloreado: [pintura, exacta, piezas distintas]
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
      caja.setAttribute('aria-label', carta() ? 'Colores de la carta ' + CARTAS[carta()].nombre : 'Colores de ' + PALETAS[pal].n);
      caja.innerHTML = P.map(([n, h]) => `<button data-c="${h}" aria-pressed="${h === col}"><i style="background:${h}"></i>${esc(n)}</button>`).join('');
      caja.scrollTop = sc;
      $('lineas').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === (st.lineas || 'tinta')));
      $('cartas').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.cv === carta()));
    }
    function pintar() {
      dib.innerHTML = svgColor(pat, st.colores, st.lineas, sel, 0, aqui); const n = Object.keys(st.colores).length;
      $('col-estado').textContent = `Pincel: ${nombreDe(col)}. ${n ? `Pintadas ${n} de ${caras.length} piezas.` : 'Aún no has pintado ninguna pieza.'}`; $('desh').disabled = !deshacer.length;
      $('con-que').hidden = !carta();
      if (carta()) {
        const K = CARTAS[carta()], L = lista();
        $('carta-marca').textContent = `${K.marca === K.nombre ? K.nombre : K.nombre + ' (' + K.marca + ')'} · ${K.colores.length} colores. ≈ quiere decir que es la pintura más parecida.`;
        $('lista-pint').innerHTML = L.length ? L.map(e => `<li><i style="background:${e.c[3]}" aria-hidden="true"></i><span>${e.exacta ? '' : '≈ '}<b>${esc(ACUARELA.nombre(e.c))}</b> · ${e.n} ${e.n === 1 ? 'pieza' : 'piezas'}</span></li>`).join('') : '<li class="muted">Pinta el mosaico y aquí saldrán las pinturas que usas.</li>';
        $('compra').disabled = !L.length;
      }
    }
    const recordar = () => { deshacer.push(JSON.stringify(st.colores)); if (deshacer.length > 40) deshacer.shift(); };
    function pintarPieza(i) {
      recordar();
      const g = caras[i].g; caras.forEach((c, k) => { if (k === i || (igual() && c.g === g)) st.colores[k] = col; });
      guardar(); pintar();
    }
    // Una paleta pinta el mosaico entero, como en Mosaicos: cada tipo de pieza un color, de la más grande a la más pequeña,
    // y procurando que dos tipos de pieza que se tocan no lleven el mismo color.
    function conPaleta(c) {
      const k = p => p.x.toFixed(4) + ',' + p.y.toFixed(4), lados = new Map(), area = [], vec = [];
      caras.forEach(x => { area[x.g] = (area[x.g] || 0) + x.A; vec[x.g] = vec[x.g] || new Set(); x.v.forEach((p, i) => { const q = x.v[(i + 1) % x.v.length], e = [k(p), k(q)].sort().join('|'); (lados.get(e) || lados.set(e, []).get(e)).push(x.g); }); });
      for (const gs of lados.values()) for (const a of gs) for (const b of gs) if (a !== b) vec[a].add(b);
      const orden = area.map((A, g) => g).sort((a, b) => area[b] - area[a]), porG = [], usos = c.map(() => 0);
      for (const g of orden) {
        const cerca = new Set([...vec[g]].filter(h => porG[h] !== undefined).map(h => porG[h]));
        let i = c.findIndex((x, j) => !cerca.has(j) && usos[j] === Math.min(...usos.filter((u, m) => !cerca.has(m))));
        if (i < 0) i = usos.indexOf(Math.min(...usos));
        porG[g] = i; usos[i]++;
      }
      const r = {}; caras.forEach((x, n) => r[n] = aPintura(c[porG[x.g]])); return r;
    }
    // Combinación al azar: pocos colores de la paleta repartidos por tipos de pieza; así aparecen figuras nuevas
    function alAzar() {
      const P = [...new Set(PALETAS[pal].c.map(x => x[1]))], ng = CARAS.calcular(pat).ngrupos, n = Math.min(P.length, 2 + Math.floor(Math.random() * 3));
      const el = P.sort(() => Math.random() - .5).slice(0, n), porG = []; for (let g = 0; g < ng; g++) porG[g] = el[Math.floor(Math.random() * n)];
      if (ng >= 2 && new Set(porG).size < 2) porG[0] = el.find(x => x !== porG[1]) || porG[0];
      const r = {}; caras.forEach((x, k) => r[k] = aPintura(porG[x.g])); return r;
    }
    $('paletas').onclick = e => {
      const b = e.target.closest('button'); if (!b) return; pal = st.paleta = +b.dataset.p;
      recordar(); st.colores = conPaleta(PALETAS[pal].c.map(x => x[1])); col = st.color = aPintura(PALETAS[pal].c[1][1]);
      anunciar(`Mosaico pintado con la paleta ${PALETAS[pal].n}. Puedes deshacerlo.`);
      guardar(); muestras(); pintar();
    };
    $('muestras').onclick = e => { const b = e.target.closest('button'); if (!b) return; col = st.color = b.dataset.c; guardar(); muestras(); pintar(); };
    $('lineas').onclick = e => { const b = e.target.closest('button'); if (!b) return; st.lineas = b.dataset.l; guardar(); muestras(); pintar(); };
    $('cartas').onclick = e => {
      const b = e.target.closest('button'); if (!b) return; EST.carta = b.dataset.cv;
      if (carta()) { recordar(); for (const k in st.colores) st.colores[k] = aPintura(st.colores[k]); col = st.color = aPintura(col); anunciar(`Colores pasados a la carta ${CARTAS[carta()].nombre}.`); }
      guardar(); muestras(); pintar();
    };
    // Lista de la compra: se comparte (móvil) o se copia, con casillas para ir marcando
    $('compra').onclick = async () => {
      const K = CARTAS[carta()], L = lista();
      const t = `🛒 Lista de la compra · Rosetas\n${pat.nombre}\n${K.marca === K.nombre ? K.nombre : K.nombre + ' (' + K.marca + ')'} · acuarela · ${L.length} ${L.length === 1 ? 'tubo' : 'tubos'}\n\n` +
        L.map(e => `☐ ${ACUARELA.nombre(e.c)}${e.exacta ? '' : ' (≈)'} — ${e.n} ${e.n === 1 ? 'pieza' : 'piezas'}`).join('\n') + '\n\nColores aproximados · indalo-apps.github.io/rosetas';
      if (TACTIL && navigator.share) { try { await navigator.share({ title: 'Lista de la compra', text: t }); $('col-msg').textContent = 'Listo.'; return; } catch (err) { if (err.name === 'AbortError') return; } }
      try { await navigator.clipboard.writeText(t); $('col-msg').textContent = 'Lista copiada: pégala en una nota o un mensaje.'; } catch (err) { $('col-msg').textContent = 'No se ha podido copiar la lista.'; }
    };
    // ---- Otro color: el mismo mosaico pintado de varias maneras, para comparar y elegir ----
    let OPC = [];
    const mini = cols => `<svg viewBox="${vb(pat.vistaRep * 0.7)}" aria-hidden="true" focusable="false">${svgColor(pat, cols, st.lineas, -1, pat.vistaRep * 0.7)}</svg>`;
    function opciones(nuevas) {
      if (!nuevas || !OPC.length) OPC = [{ n: 'El tuyo', cols: { ...st.colores } }, ...PALETAS.map(p => ({ n: p.n, cols: conPaleta(p.c.map(x => x[1])) }))];
      OPC = OPC.filter(o => !o.azar); for (let i = 1; i <= 4; i++) OPC.push({ n: 'Combinación ' + i, cols: alAzar(), azar: true });
      $('cmp-grid').innerHTML = OPC.map((o, i) => `<button class="cmp-op" data-i="${i}" aria-pressed="${i === 0}">${mini(o.cols)}<small>${o.n}</small></button>`).join('');
    }
    $('otro').onclick = () => { $('cmp-sub').textContent = `Las combinaciones al azar usan los colores de la paleta ${PALETAS[pal].n}${carta() ? ', pasados a la carta ' + CARTAS[carta()].nombre : ''}.`; opciones(false); abrirDlg('dlg-comparar'); };
    $('cmp-otras').onclick = () => opciones(true);
    $('cmp-x').onclick = $('cmp-cerrar').onclick = () => cerrarDlg('dlg-comparar');
    $('cmp-grid').onclick = e => {
      const b = e.target.closest('.cmp-op'); if (!b) return; const o = OPC[+b.dataset.i];
      recordar(); st.colores = { ...o.cols }; guardar(); muestras(); pintar();
      $('cmp-grid').querySelectorAll('.cmp-op').forEach(x => x.setAttribute('aria-pressed', x === b));
      anunciar(`Elegido: ${o.n}.`);
    };
    // ---- Teclado: las flechas llevan a la pieza de al lado en esa dirección (también la de la pieza vecina) ----
    const centro = c => GEO.P(c.v.reduce((s, p) => s + p.x, 0) / c.v.length, c.v.reduce((s, p) => s + p.y, 0) / c.v.length);
    const CEN = caras.map(centro), DV = CARAS.desplazamientos(pat, pat.vistaRep * 1.5 + 1.5), H = pat.vistaRep;
    function vecina(dx, dy) {
      // en pantalla la y va hacia abajo: con «abajo» se busca una y menor
      const yo = GEO.add(CEN[sel], aqui); let mejor = null, d0 = 1e9;
      for (const d of DV) CEN.forEach((c, i) => {
        const x = c.x + d.x, y = c.y + d.y; if (Math.abs(x) > H || Math.abs(y) > H || (i === sel && Math.abs(d.x - aqui.x) < 1e-6 && Math.abs(d.y - aqui.y) < 1e-6)) return;
        const ex = x - yo.x, ey = -(y - yo.y), a = ex * dx + ey * dy; if (a <= 1e-6) return;
        const lat = Math.abs(ex * dy - ey * dx); if (lat > a * 1.2) return;
        const s = a + 2 * lat; if (s < d0) { d0 = s; mejor = [i, d]; }
      });
      return mejor;
    }
    function elegirCentro() { let m = 1e9; for (const d of DV) CEN.forEach((c, i) => { const r = Math.hypot(c.x + d.x, c.y + d.y); if (r < m) { m = r; sel = i; aqui = d; } }); }
    const decir = () => anunciar(`Pieza ${sel + 1} de ${caras.length}${st.colores[sel] ? ', pintada de ' + nombreDe(st.colores[sel]) : ', sin pintar'}`);
    dib.addEventListener('click', e => { const p = e.target.closest('.cara'); if (p) { sel = -1; aqui = null; pintarPieza(+p.dataset.i); } });
    dib.addEventListener('keydown', e => {
      const dir = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[e.key];
      if (dir) {
        e.preventDefault();
        if (sel < 0) elegirCentro(); else { const v = vecina(...dir); if (!v) { anunciar('No hay más piezas en esa dirección.'); return; } [sel, aqui] = v; }
        pintar(); decir();
      } else if ((e.key === 'Enter' || e.key === ' ') && sel >= 0) { e.preventDefault(); pintarPieza(sel); anunciar(`Pieza ${sel + 1} pintada de ${nombreDe(col)}`); }
    });
    dib.addEventListener('blur', () => { if (sel >= 0) { sel = -1; aqui = null; pintar(); } });
    $('desh').onclick = () => { if (!deshacer.length) return; st.colores = JSON.parse(deshacer.pop()); guardar(); muestras(); pintar(); };
    $('borrar').onclick = () => { recordar(); st.colores = {}; guardar(); muestras(); pintar(); };
    $('bajar').onclick = async () => {
      $('col-msg').textContent = 'Preparando la imagen…';
      try { const b = await imagen(svgColor(pat, st.colores, st.lineas, -1, pat.vistaRep), pat.vistaRep); $('col-msg').textContent = await entregar(b, `mosaico-${pat.id}.png`); } catch (e) { $('col-msg').textContent = 'No se ha podido crear la imagen.'; }
    };
    $('a-papel').onclick = () => { location.hash = '#e/' + pat.id + '/papel'; };
    muestras(); pintar();
  }
  // SVG → PNG de 2000 px (con los colores escritos, sin variables)
  function imagen(cuerpo, h) {
    const css = getComputedStyle(document.documentElement), v = n => css.getPropertyValue(n).trim();
    const s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb(h)}" width="2000" height="2000"><rect x="${f(-h)}" y="${f(-h)}" width="${f(2 * h)}" height="${f(2 * h)}" fill="#fffdf8"/>` +
      cuerpo.replace(/var\(--d-tinta\)/g, v('--d-tinta')).replace(/class="t0"/g, `fill="none" stroke-width="${f(0.012 * h / 1.17)}" stroke-linejoin="round" stroke-linecap="round" stroke="currentColor" class="t0"`)
        .replace(/<g style="--d-tinta:([^"]+)">/, '<g style="color:$1">').replace(/vector-effect="non-scaling-stroke"/g, '').replace(/stroke-width="1.5"/g, 'stroke-width="0.008"') + '</svg>';
    return new Promise((ok, mal) => {
      const img = new Image(); img.onload = () => { const c = document.createElement('canvas'); c.width = c.height = 2000; const x = c.getContext('2d'); x.drawImage(img, 0, 0, 2000, 2000); c.toBlob(b => b ? ok(b) : mal(), 'image/png'); };
      img.onerror = mal; img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
    });
  }
  async function entregar(blob, nombre) {
    const file = new File([blob], nombre, { type: blob.type });
    if (TACTIL && navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file] }); return 'Listo.'; } catch (e) { if (e.name === 'AbortError') return ''; } }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nombre; a.textContent = nombre; a.hidden = true; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
    return 'Descargado: ' + nombre;
  }

  // ---------- 4 · En papel ----------
  const PAPELES = { A5: [14.8, 21], A4: [21, 29.7], A3: [29.7, 42] };
  const papelElegido = () => Object.assign({ p: 'A4', o: 'v', m: 2, w: 30, h: 30 }, EST.papel || {});
  // Lados distintos del borde de la pieza (en radios), de menor a mayor
  const ladosPieza = pat => [...new Set(pat.borde.v.map((p, i) => GEO.dist(p, pat.borde.v[(i + 1) % pat.borde.v.length]).toFixed(6)))].map(Number).sort((a, b) => a - b);
  const nombreLado = (pat, i, n) => n > 1 ? `Lado ${i ? 'largo' : 'corto'} de la pieza (${pat.pieza})` : `Lado de la pieza (${pat.pieza})`;
  // Paso horizontal (sx) y vertical (sy) de la red de la pieza, en radios: los mismos que en Teselar
  const RED = {}, red = pat => RED[pat.id] || (RED[pat.id] = piezasMosaico(pat, 1, 1));
  // Tamaño de la pieza: por el radio (cm), por el lado (cm), por las columnas que caben a lo ancho o la más grande que quepa
  const MODOS = { radio: 'Radio', lado: 'Lado', columnas: 'Columnas', hoja: 'La más grande' };
  const tamPieza = pat => { const st = PP(pat.id), t = st.tam; return t && MODOS[t.modo] ? t : { modo: 'radio', v: +st.radioMos || pat.radio }; };
  function medidas(pat) {
    const P = papelElegido(); let [w, h] = P.p === 'medida' ? [+P.w || 30, +P.h || 30] : PAPELES[P.p];
    if (P.p !== 'medida' && P.o === 'h') [w, h] = [h, w];
    const m = Math.max(0, +P.m || 0), uw = Math.max(0, w - 2 * m), uh = Math.max(0, h - 2 * m), Rmax = Math.min(uw, uh) / 2 / pat.vista;
    // Sin elegir nada: el radio de Samira Mian, o menos si así no cabe la pieza en el papel
    const t = PP(pat.id).tam || PP(pat.id).radioMos ? tamPieza(pat) : { modo: 'radio', v: Math.max(0.5, Math.min(pat.radio, Math.floor(Rmax * 2) / 2)), auto: true };
    const v = +t.v || 0, { sx, sy } = red(pat);
    let R = t.modo === 'lado' ? v / ladosPieza(pat)[0] : t.modo === 'columnas' ? uw / (Math.max(1, Math.round(v)) * sx) : t.modo === 'hoja' ? Rmax : v;
    if (!(R > 0)) R = pat.radio;
    R = Math.min(60, Math.max(0.3, R));
    return { w, h, m, R, Rmax, t, cabe: R <= Rmax + 1e-9, cols: Math.floor(uw / (R * sx) + 1e-9), filas: Math.floor(uh / (R * sy) + 1e-9), ok: Rmax > 0.3 && uw > 1 && uh > 1, cx: w / 2, cy: h / 2, P };
  }
  const nombrePapel = M => M.P.p === 'medida' ? `papel de ${String(+M.w.toFixed(1)).replace('.', ',')} × ${cm(M.h)}` : `${M.P.p} ${M.P.o === 'h' ? 'horizontal' : 'vertical'}`;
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
  function mosaicoPapel(pat, M, Rm) {
    const x0 = M.m, x1 = M.w - M.m, y0 = M.m, y1 = M.h - M.m, cx = M.w / 2, cy = M.h / 2;
    const aCm = q => GEO.P(cx + q.x * Rm, cy - q.y * Rm), D = CARAS.desplazamientos(pat, Math.hypot(M.w, M.h) / 2 / Rm + 2);
    const tinta = [], bordes = [], base = CARAS.motivo(pat), bv = CARAS.bordes(pat).flatMap(CARAS.segsDe);
    for (const d of D) {
      for (const [a, b] of base) { const r = recortar(aCm(GEO.add(a, d)), aCm(GEO.add(b, d)), x0, x1, y0, y1); if (r) tinta.push(r); }
      for (const [a, b] of bv) { const r = recortar(aCm(GEO.add(a, d)), aCm(GEO.add(b, d)), x0, x1, y0, y1); if (r) bordes.push(r); }
    }
    return { tinta, bordes };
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
    const P = papelElegido(), st = PP(pat.id);
    $('etapa').innerHTML = `
      <div class="cz">
        <div class="panel" style="order:2">
          <section class="tarj"><h2 style="margin-top:0">Tu papel</h2>
            <p style="margin:0 0 4px">Tamaño</p><div class="ops" role="group" aria-label="Tamaño del papel" id="pp">${['A5', 'A4', 'A3', 'medida'].map(k => `<button data-v="${k}">${k === 'medida' ? 'A medida' : k}</button>`).join('')}</div>
            <div class="campos mt" id="pmed"><label class="campo">Ancho (cm)<input type="number" id="pw" min="5" max="200" step="0.1" inputmode="decimal"></label><label class="campo">Alto (cm)<input type="number" id="ph" min="5" max="200" step="0.1" inputmode="decimal"></label></div>
            <div id="pori"><p class="mt" style="margin-bottom:4px">Orientación</p><div class="ops" role="group" aria-label="Orientación" id="po"><button data-v="v">Vertical</button><button data-v="h">Horizontal</button></div></div>
            <label class="campo mt">Margen alrededor (cm)<input type="number" id="pm" min="0" max="20" step="0.5" inputmode="decimal"></label>
          </section>
          <section class="tarj"><h2 style="margin-top:0">Tamaño de la pieza</h2>
            <p style="margin:0 0 4px">Elegir por</p><div class="ops" role="group" aria-label="Elegir el tamaño de la pieza por" id="pt">${Object.entries(MODOS).map(([k, n]) => `<button data-v="${k}">${n}</button>`).join('')}</div>
            <label class="campo mt" id="pv-f"><span id="pv-l"></span><input type="number" id="pv" inputmode="decimal"></label>
            <p id="pt-txt" style="margin:8px 0 0"></p>
            <div class="aviso" id="pt-aviso" hidden><p style="margin:0" id="pt-aviso-t"></p><div class="ops mt"><button id="pt-max">Usar la más grande que quepa</button></div></div>
            <p class="muted" style="margin:8px 0 0">Samira Mian propone un radio de ${String(pat.radio).replace('.', ',')} cm para un mosaico en A3.</p>
            <div class="ops mt"><button id="pt-sm">Usar el radio de Samira Mian</button></div>
          </section>
          <section class="tarj"><h2 style="margin-top:0">Medidas para dibujarla</h2><ul class="medidas" id="lista"></ul></section>
          <section class="tarj"><h2 style="margin-top:0">Plantilla a tamaño real</h2>
            <p class="muted" style="margin-top:0">Un PDF de tu papel para imprimir al 100 % (sin «ajustar a la página»). Lleva una raya de 5 cm para comprobar la escala.</p>
            <div class="ops" role="group" aria-label="Qué lleva la plantilla" id="pq"><button data-v="lapiz">Líneas de lápiz de la pieza</button><button data-v="dibujo">Pieza terminada en gris</button><button data-v="mosaico">Mosaico repetido</button></div>
            <p class="muted" id="pmos" style="margin:8px 0 0">La plantilla llena tu hoja con la pieza repetida, del tamaño elegido; el borde de cada pieza va a rayas finas.</p>
            <div class="ops mt"><button class="prim" id="pdf">📄 Descargar el PDF</button></div>
            <p class="msg" id="pdf-msg" role="status" aria-live="polite"></p>
            <label class="fila"><input type="checkbox" id="hecho"> Lo he dibujado en papel</label>
          </section>
        </div>
        <div class="lienzo" style="order:1"><div class="papel-vista" id="vista"></div></div>
      </div>`;
    let que = ['lapiz', 'dibujo', 'mosaico'].includes(st.plantilla) ? st.plantilla : 'mosaico';
    // Tamaño de la pieza: al cambiar de modo, el valor nuevo da la misma pieza que había
    const LADOS = ladosPieza(pat);
    const ponerTam = (modo, v) => { st.tam = { modo, v }; delete st.radioMos; guardar(); };
    const valorEn = (modo, M) => modo === 'radio' ? +M.R.toFixed(1) : modo === 'lado' ? +(M.R * LADOS[0]).toFixed(1) : modo === 'columnas' ? Math.max(1, M.cols) : 0;
    const campoTam = () => {
      const M = medidas(pat), t = M.t, col = t.modo === 'columnas';
      $('pv-f').hidden = t.modo === 'hoja';
      $('pv-l').textContent = t.modo === 'radio' ? 'Radio de la circunferencia (cm)' : t.modo === 'lado' ? (LADOS.length > 1 ? `Lado corto del ${pat.pieza} (cm)` : `Lado del ${pat.pieza} (cm)`) : 'Piezas a lo ancho del papel (columnas)';
      Object.assign($('pv'), col ? { min: 1, max: 40, step: 1 } : { min: 0.5, max: 60, step: 0.1 });
      $('pv').value = t.modo === 'hoja' ? '' : col ? Math.max(1, Math.round(+t.v || 1)) : +(+t.v || valorEn(t.modo, M)).toFixed(1);
    };
    $('pt').onclick = e => { const b = e.target.closest('button'); if (!b) return; const M = medidas(pat); ponerTam(b.dataset.v, valorEn(b.dataset.v, M)); campoTam(); pintar(); };
    $('pv').oninput = e => { const v = parseFloat(String(e.target.value).replace(',', '.')); if (!isNaN(v) && v > 0) { ponerTam(medidas(pat).t.modo, v); pintar(); } };
    $('pt-max').onclick = () => { ponerTam('hoja', 0); campoTam(); pintar(); $('pt').querySelector('[data-v="hoja"]').focus(); };
    $('pt-sm').onclick = () => { ponerTam('radio', pat.radio); campoTam(); pintar(); };
    campoTam();
    $('pw').value = P.w; $('ph').value = P.h; $('pm').value = P.m;
    $('hecho').checked = !!st.enPapel; $('hecho').onchange = e => { st.enPapel = e.target.checked; guardar(); };
    const cambiar = (k, v) => { EST.papel = Object.assign(papelElegido(), { [k]: v }); guardar(); pintar(); };
    $('pp').onclick = e => { const b = e.target.closest('button'); if (b) cambiar('p', b.dataset.v); };
    $('po').onclick = e => { const b = e.target.closest('button'); if (b) cambiar('o', b.dataset.v); };
    $('pq').onclick = e => { const b = e.target.closest('button'); if (b) { que = st.plantilla = b.dataset.v; guardar(); pintar(); } };
    [['pw', 'w'], ['ph', 'h'], ['pm', 'm']].forEach(([id, k]) => $(id).oninput = e => { const v = parseFloat(String(e.target.value).replace(',', '.')); if (!isNaN(v)) cambiar(k, v); });
    function pintar() {
      const M = medidas(pat), Q = M.P;
      $('pp').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === Q.p));
      $('po').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === Q.o));
      $('pq').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === que));
      $('pmed').hidden = Q.p !== 'medida'; $('pori').hidden = Q.p === 'medida'; $('pmos').hidden = que !== 'mosaico';
      const mos = que === 'mosaico', Rd = M.R, ok = M.ok;
      $('pt').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === M.t.modo));
      $('pt-txt').textContent = ok ? `Radio ${cm(M.R)} · ${LADOS.map((l, i) => (LADOS.length > 1 ? (i ? 'lado largo ' : 'lado corto ') : 'lado ') + cm(l * M.R)).join(' · ')}. ${M.cols && M.filas ? `En tu papel caben unas ${M.cols} ${M.cols === 1 ? 'columna' : 'columnas'} y ${M.filas} ${M.filas === 1 ? 'fila' : 'filas'} de piezas.` : 'En tu papel no cabe ni una pieza entera.'}` : '';
      $('pt-aviso').hidden = !ok || M.cabe;
      $('pt-aviso-t').textContent = `⚠️ La pieza entera no cabe en este papel: como mucho, radio ${cm(M.Rmax)}. La plantilla del mosaico sí se puede hacer.`;
      $('lista').innerHTML = ok ? [
        ['Papel', `${cm(M.w).replace(' cm', '')} × ${cm(M.h)}`],
        [mos ? 'Radio de la circunferencia de cada pieza' : 'Radio de la circunferencia de partida', cm(Rd)],
        ...(mos ? [] : [['Centro: desde el borde izquierdo', cm(M.cx)], ['Centro: desde el borde de arriba', cm(M.cy)]]),
        ...LADOS.map((l, i) => [nombreLado(pat, i, LADOS.length), cm(l * Rd)]),
        ...pat.pasos.flatMap((p, k) => k ? medidasDe(pat, k, M).filter(([a]) => !/^Lado/.test(a)).map(([a, b]) => [`Paso ${k + 1}: ${a.charAt(0).toLowerCase() + a.slice(1)}`, b]) : [])
      ].map(([a, b]) => `<li><span>${a}</span><b${/·/.test(b) ? ' class="largo"' : ''}>${b}</b></li>`).join('') : '<li>El margen es demasiado grande para este papel.</li>';
      $('pdf').disabled = !ok || (!mos && !M.cabe);
      // Vista del papel a escala
      const s = 300 / Math.max(M.w, M.h), W = M.w * s, H = M.h * s, cx = M.cx * s, cy = M.cy * s, R = M.R * s;
      const g = ok && !mos ? capasPapel(pat, que) : '';
      let gm = '';
      if (ok && mos) { const T = mosaicoPapel(pat, M, Rd), ln = (r, a) => `<line x1="${f(r[0].x * s)}" y1="${f(r[0].y * s)}" x2="${f(r[1].x * s)}" y2="${f(r[1].y * s)}" ${a}/>`; gm = T.bordes.map(r => ln(r, 'stroke="#c9c2b6" stroke-width=".6" stroke-dasharray="2 2"')).join('') + T.tinta.map(r => ln(r, 'stroke="#1f1d1a" stroke-width="1.1" stroke-linecap="round"')).join(''); }
      $('vista').innerHTML = `<svg viewBox="-4 -4 ${W + 8} ${H + 8}" width="${W + 8}" height="${H + 8}" role="img" aria-label="Vista del papel ${Q.p === 'medida' ? 'a medida' : Q.p}, ${mos ? `con el mosaico repetido; radio de cada pieza ${cm(Rd)}` : `con la circunferencia de radio ${cm(M.R)}`}">
        <rect x="0" y="0" width="${W}" height="${H}" fill="#fff" stroke="#8a8478"/>
        <rect x="${M.m * s}" y="${M.m * s}" width="${Math.max(0, W - 2 * M.m * s)}" height="${Math.max(0, H - 2 * M.m * s)}" fill="none" stroke="#b9b2a5" stroke-dasharray="4 3"/>
        ${gm}${ok && !mos ? `<g transform="translate(${cx} ${cy}) scale(${R})" style="--d-cons:#a39d91;--d-tinta:#1f1d1a" class="dib">${g}</g>
        <line x1="${cx}" y1="${cy}" x2="${cx - R * 0.7071}" y2="${cy - R * 0.7071}" stroke="#b3261e" stroke-width="1.5"/>
        <path d="M${cx - 6} ${cy}h12M${cx} ${cy - 6}v12" stroke="#b3261e" stroke-width="1.5"/>
        <text x="${cx - R * 0.36}" y="${cy - R * 0.36 - 8}" font-size="13" font-family="Inter,sans-serif" fill="#b3261e" text-anchor="middle" transform="rotate(45 ${cx - R * 0.36} ${cy - R * 0.36 - 8})" paint-order="stroke" stroke="#fff" stroke-width="4">R ${cm(M.R)}</text>` : ''}
      </svg>`;
    }
    $('pdf').onclick = async () => {
      const M = medidas(pat), doc = PDFS.pagina(M.w, M.h), X = p => M.cx + p.x * M.R, Y = p => M.cy - p.y * M.R;
      if (que !== 'mosaico' && !M.cabe) { $('pdf-msg').textContent = 'La pieza no cabe en este papel.'; return; }
      if (que === 'mosaico') {
        const Rd = M.R, T = mosaicoPapel(pat, M, Rd);
        T.bordes.forEach(([a, b]) => doc.linea(a.x, a.y, b.x, b.y, 0.75, 0.15, [1.5, 1.5]));
        T.tinta.forEach(([a, b]) => doc.linea(a.x, a.y, b.x, b.y, 0.35, 0.35));
        const yb = M.h - Math.max(0.6, Math.min(M.m, 2) / 2);
        doc.linea(1, yb, 6, yb, 0, 0.4); doc.linea(1, yb - 0.15, 1, yb + 0.15, 0, 0.4); doc.linea(6, yb - 0.15, 6, yb + 0.15, 0, 0.4);
        doc.texto(6.3, yb + 0.12, '5 cm', 8);
        doc.texto(1, Math.max(0.7, Math.min(M.m, 2) / 2 + 0.2), `${pat.nombre} · mosaico, radio de la pieza ${cm(Rd)} · Rosetas (Samira Mian, ${pat.pack})`, 8);
        $('pdf-msg').textContent = await entregar(doc.blob(), `mosaico-${pat.id}-${M.P.p}.pdf`);
        return;
      }
      const poner = (e, g, w) => {
        if (e.t === 'l') doc.linea(X(e.a), Y(e.a), X(e.b), Y(e.b), g, w);
        else if (e.t === 'c') doc.circulo(X(e.c), Y(e.c), e.r * M.R, g, w);
        else if (e.t === 'k') { const n = 24; for (let i = 0; i < n; i++) { const p1 = GEO.add(e.c, GEO.pol(e.r, e.a1 + (e.a2 - e.a1) * i / n)), p2 = GEO.add(e.c, GEO.pol(e.r, e.a1 + (e.a2 - e.a1) * (i + 1) / n)); doc.linea(X(p1), Y(p1), X(p2), Y(p2), g, w); } }
        else if (e.t === 'x') return;
        else for (let i = 0; i < e.v.length - (e.z ? 0 : 1); i++) { const a = e.v[i], b = e.v[(i + 1) % e.v.length]; doc.linea(X(a), Y(a), X(b), Y(b), g, w); }
      };
      const ps = pat.pasos;
      if (que === 'lapiz') ps.forEach(p => (p.cons || []).forEach(e => poner(e, 0.6, 0.2)));
      else { (ps[0].cons || []).forEach(e => poner(e, 0.8, 0.15)); CARAS.segsDe(pat.borde).forEach(([a, b]) => doc.linea(X(a), Y(a), X(b), Y(b), 0.6, 0.15, [1.5, 1.5])); ps.forEach(p => (p.tinta || []).forEach(e => poner(e, 0.6, 0.35))); }
      doc.linea(M.cx - 0.3, M.cy, M.cx + 0.3, M.cy, 0, 0.3); doc.linea(M.cx, M.cy - 0.3, M.cx, M.cy + 0.3, 0, 0.3);
      const yb = M.h - Math.max(0.6, Math.min(M.m, 2) / 2);
      doc.linea(1, yb, 6, yb, 0, 0.4); doc.linea(1, yb - 0.15, 1, yb + 0.15, 0, 0.4); doc.linea(6, yb - 0.15, 6, yb + 0.15, 0, 0.4);
      doc.texto(6.3, yb + 0.12, '5 cm', 8);
      doc.texto(1, Math.max(0.7, Math.min(M.m, 2) / 2 + 0.2), `${pat.nombre} · radio ${cm(M.R)} · Rosetas (Samira Mian, ${pat.pack})`, 8);
      $('pdf-msg').textContent = await entregar(doc.blob(), `pieza-${pat.id}-${M.P.p}.pdf`);
    };
    pintar();
  }
  function capasPapel(pat, que) {
    const ps = pat.pasos, ch = s => s.replace(/class="t0"/g, 'class="t0" style="stroke-width:1.2"');
    if (que === 'lapiz') return ps.flatMap(p => (p.cons || []).filter(e => e.t !== 'x').map(e => el(e, 'c0'))).join('');
    return (ps[0].cons || []).map(e => el(e, 'c0')).join('') + el(pat.borde, 'borde') + ch(tintaFinal(pat));
  }

  window.ROSETAS.ocupado = () => false;
  window.ROSETAS.ruta = ruta;
  ruta.antes = false; ruta();
})();
