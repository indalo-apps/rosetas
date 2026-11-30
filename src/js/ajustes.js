/* ===== Ajustes, novedades y actualización automática (Guía común de indalo-apps) ===== */
(function(){
  const q=s=>document.querySelector(s);
  const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
  const VERSION=(q('meta[name="app-version"]')||{}).content||'dev';
  const NOVEDADES=[
    ["1.17",["🏛️ Rosetas ya está dentro de Mosaicos, con el Alcázar, la Alhambra y las Estrellas de Eric Broug: indalo-apps.github.io/mosaicos. Esta app ya no se actualiza; tus colores y tu progreso siguen allí"]],
    ["1.16",["🔷 Teselar › Rosetas en rombo ya sale bien en la Alcazaba de Málaga: la roseta es la estrella con su marco y se unen por las figuras de en medio"]],
    ["1.15",["📐 Trazar: medidas en cm sobre el dibujo (abertura del compás en cada circunferencia o arco y los lados de la pieza), que se pueden quitar","🧩 Teselar › «Cómo se forma»: el módulo y sus copias, una a una o todas seguidas, diciendo cómo se gira o se da la vuelta cada una","🪞 Teselar › «Ver las simetrías»: espejos (raya y punto) y centros de giro (óvalo, triángulo, cuadrado o hexágono según el giro)","◇ El módulo y el bloque también con «Rosetas en rombo», recortados por las figuras","📄 En papel: «Módulo para calcar» a tamaño real y marcas para calcar el mosaico (cruz en cada esquina de pieza y círculo en cada roseta)","🎨 Colorear: reflejos un poco más oscuros (las piezas que son la imagen en un espejo de otra)"]],
    ["1.14",["🎨 Las paletas dicen si cumplen con el patrón la regla del alicatado (dos piezas que se tocan no llevan el mismo color) y lo reparten sin choques. Arriba, cuántos colores hacen falta como mínimo; abajo, «Solo las paletas que cumplen» cuando a alguna le faltan colores.","＋ «Completar la paleta» añade el color que falta (de la carta de acuarela o de otras paletas), el que más se distingue en claridad; también avisa si dos colores vecinos son muy parecidos.","🖌️ Al retocar, elige qué pasa si dos piezas vecinas quedan del mismo color: Permitir, Avisar (se marca con un borde grueso a rayas) o No dejar (el pincel tacha los colores que chocan).","👁 «Ver choques» marca los sitios con vecinas del mismo color y «🩹 Arreglar choques» los quita cambiando las menos piezas posibles. En Samarcanda, donde hay piezas iguales que se tocan, eliges qué regla manda."]],
    ["1.13",["🔲 Mosaicos rápidos: en Teselar, los botones 1 × 1, 2 × 2, 3 × 3 y 4 × 4 ponen las columnas y las filas de una vez (si las filas van al tresbolillo, las que lo hacen tan alto como ancho)","📏 En papel: «O que quepa justo un mosaico de 2 × 2» (o 1 × 1, 3 × 3, 4 × 4) calcula el tamaño de la pieza para tu papel, da la medida del mosaico y dónde empezarlo, y la plantilla lleva solo esas piezas, centradas"]],
    ["1.12",["🔄 Girar el mosaico: en Teselar y en «En papel» (de 15° en 15°, un cuarto de vuelta o recto). El mismo giro sale en Colorear, en la imagen y en la plantilla del mosaico; con el teclado, las flechas siguen yendo a la pieza de al lado en la pantalla"]],
    ["1.11",["🧩 Teselar › Módulo, en todos los patrones: la pieza del pack, el bloque que se repite sin girarlo ni darle la vuelta (la pieza y su reflejo, o en el Magreb el cuadrado en punta, media pieza) y el módulo mínimo (en Shah Jahan y Karakhanid media pieza; en los demás un triángulo), con sus copias reflejadas rayadas"]],
    ["1.10",["✂️ Teselar en rombo: elige rosetas en rombo y el mosaico sale recortado por el contorno de sus figuras, como en los cuadros; Colorear y la imagen salen también así."]],
    ["1.9",["🔆 Trazar: «Mantener la pantalla encendida mientras trazo», como en Estrellas","🧩 En papel: si tu papel no cabe en un A4, la plantilla (también la del mosaico) se puede imprimir en hojas A4 para pegar","🔍 Zoom en Trazar, Teselar y Colorear: con dos dedos, con Ctrl y la rueda o con los botones + y −","🎨 Colorear con el kit de dibujo común con Estrellas: las diez paletas históricas (con su consejo), volver a tocar una paleta cambia sus colores de sitio, «Otra combinación» y consejos para elegir los colores"]],
    ["1.8",["🧭 El Cairo y el Magreb ya se construyen con compás, paso a paso como en sus packs: El Cairo en 30 pasos (con la roseta de doce) y el Magreb en 28 (método de la pieza entera), en lugar de las líneas guía medidas","📐 Las líneas tienen ahora las medidas exactas de la construcción, y en El Cairo las esquinas de las estrellas salen en punta, como en el pack"]],
    ["1.7",["🧭 Lisboa a Rabat ya se construye con compás, paso a paso como en el pack (construcción B): 30 pasos en lugar de las líneas guía medidas","📐 La pieza tiene ahora las proporciones exactas del pack: con 7 cm de radio, un mosaico de 2 × 2 piezas mide 24 cm, como dice Samira Mian"]],
    ["1.6",["📏 Medidas en cada paso de Trazar: radio y centro en el paso 1 (con tu papel dibujado), la abertura del compás, los lados de la pieza y, en las líneas guía, dónde cortan los lados, medido desde la esquina más cercana","📐 Tamaño de la pieza en «En papel»: por el radio, por el lado, por las columnas que caben a lo ancho o la más grande que quepa. Sirve para Trazar, la plantilla de la pieza y la del mosaico, y avisa si la pieza no cabe"]],
    ["1.5",["🎨 Colorear como en Mosaicos: cada paleta enseña su tira de colores, y el nuevo botón «Otro color» abre el mismo mosaico pintado de muchas maneras (con cada paleta y con combinaciones al azar) para elegir la que más te guste.","🖌️ «Carta de acuarela» aparte (Van Gogh, Daniel Smith o Cotman): los colores del mosaico pasan a la pintura más parecida, el pincel muestra la carta y «Con qué pintar» dice qué pinturas usas y en cuántas piezas, con la lista de la compra para compartir o copiar.","⌨️ Con el teclado, las flechas llevan a la pieza de al lado en esa dirección (también la de la pieza vecina), marcada con un borde grueso."]],
    ["1.4",["✨ Al elegir una paleta en Colorear se pinta el mosaico entero con ella, como en Mosaicos (cada tipo de pieza un color, sin repetir color en piezas que se tocan cuando se puede). Se puede deshacer y luego cambiar las piezas que quieras."]],
    ["1.3",["✨ Nueva etapa «Teselar»: ves la pieza repetida por columnas y filas, con la pieza que has dibujado y su reflejo marcados (no solo por el color). En Colorear están ahora también las paletas de Mosaicos y las cartas de acuarela (Van Gogh, Daniel Smith y Cotman)."]],
    ["1.2",["🔷 Tres patrones nuevos de Samira Mian: el de doce y seis de la mezquita de Al-Rifa'i (El Cairo), el «Mystery Maghrebi» de cuatro y el de ocho de Lisboa a Rabat","📏 En estos tres, las líneas guía vienen medidas del pack, en lugar de toda la construcción con compás","✅ Ya están los ocho packs"]],
    ["1.1",["🔷 Dos patrones nuevos de Samira Mian: el de seis de los mausoleos karajánidas de Uzgen (Kirguistán) y el de doce de la ventana del imán Bujari en Samarcanda","🪞 Los dos, como Thatta, se dibujan en un rectángulo que se repite reflejado"]],
    ["1.0",["🔷 Tres mosaicos de los Tutorial Packs de Samira Mian, paso a paso con regla y compás: el de seis de la Alcazaba de Málaga, el de ocho de la sala de la Barca de la Alhambra y el de diez de la mezquita de Shah Jahan en Thatta","✏️ Trazar la pieza: primero el objetivo; en cada paso, lo nuevo en azul y más grueso, los cruces importantes y dónde pinchar el compás; al final, la pieza repetida","🎨 Colorear el mosaico entero: cada pieza se pinta en todas sus repeticiones; paletas con nombre, deshacer, probar colores e imagen PNG","📄 En papel: medidas para tu hoja y plantilla en PDF a tamaño real, también con el mosaico repetido a la medida de la hoja"]],
  ];
  const verCmp=(a,b)=>{const x=String(a).split('.').map(Number),y=String(b).split('.').map(Number);for(let i=0;i<3;i++){const d=(x[i]||0)-(y[i]||0);if(d)return d}return 0};
  const EN_WEB=/\.github\.io$/.test(location.hostname)||location.hostname==='localhost';
  // ---- Preferencias: letra y tema ----
  const PREF=Object.assign({letra:'normal',tema:'auto'},store.get('rosetas-pref-v1',{}));
  function aplicarPref(){
    const r=document.documentElement;
    if(PREF.letra==='normal')r.removeAttribute('data-letra');else r.setAttribute('data-letra',PREF.letra);
    // Tamaño de texto del sistema (Dynamic Type en iPhone/iPad): 17 pt por defecto
    try{const t=document.createElement('span');t.style.font='-apple-system-body';if(t.style.font){t.style.position='absolute';t.style.visibility='hidden';document.body.appendChild(t);const fs=parseFloat(getComputedStyle(t).fontSize);t.remove();
      if(fs>0)r.style.setProperty('--esc-sis',Math.min(1.9,Math.max(1.2,fs/14.2)).toFixed(3));}}catch(e){}
    if(PREF.tema==='auto')r.removeAttribute('data-tema');else r.setAttribute('data-tema',PREF.tema);
    document.querySelectorAll('meta[name="theme-color"]').forEach((m,i)=>m.setAttribute('content',PREF.tema==='claro'?'#24466e':PREF.tema==='oscuro'?'#13171d':(i?'#13171d':'#24466e')));
    document.querySelectorAll('[data-op]').forEach(g=>g.querySelectorAll('button').forEach(b=>{const on=b.dataset.val===PREF[g.dataset.op];b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)}));
  }
  document.querySelectorAll('[data-op]').forEach(g=>g.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const antes=PREF[g.dataset.op];PREF[g.dataset.op]=b.dataset.val;store.set('rosetas-pref-v1',PREF);aplicarPref();
    void antes;}));
  aplicarPref();
  // ---- Ventanas ----
  let foco=null;
  window.abrirDlg=id=>abrir(id);window.cerrarDlg=id=>cerrar(id);
  function abrir(id){foco=document.activeElement;q('#'+id).hidden=false;q('#'+id+' .x').focus()}
  function cerrar(id){q('#'+id).hidden=true;if(foco&&foco.focus)try{foco.focus()}catch(e){}}
  q('#aj-ver').textContent=VERSION;q('#aj-ver2').textContent=VERSION;
  q('#btn-version').textContent='Ajustes · Versión '+VERSION+' · Novedades';
  q('#btn-ajustes').onclick=()=>abrir('dlg-ajustes');
  q('#btn-version').onclick=()=>abrir('dlg-ajustes');
  ['aj-x','aj-cerrar'].forEach(id=>q('#'+id).onclick=()=>cerrar('dlg-ajustes'));
  ['nov-x','nov-cerrar'].forEach(id=>q('#'+id).onclick=()=>cerrar('dlg-novedades'));
  q('#aj-instalar').onclick=()=>IK.abrirInstalar();
  q('#aj-buscar').onclick=()=>IK.buscar(q('#aj-buscar'),q('#aj-upd-msg'));
  q('#aj-novedades').onclick=()=>{cerrar('dlg-ajustes');verNovedades(null)};
  q('#aj-contacto').onclick=()=>{try{window.open('https://github.com/indalo-apps/rosetas/issues','_blank','noopener')}catch(e){}};
  q('#aj-privacidad').onclick=()=>{cerrar('dlg-ajustes');abrir('dlg-privacidad')};
  ['priv-x','priv-cerrar'].forEach(id=>q('#'+id).onclick=()=>{cerrar('dlg-privacidad');abrir('dlg-ajustes')});
  document.querySelectorAll('.dlg').forEach(d=>d.addEventListener('click',e=>{if(e.target===d)cerrar(d.id)}));
  document.addEventListener('keydown',e=>{
    const d=[...document.querySelectorAll('.dlg')].find(x=>!x.hidden);if(!d)return;
    if(e.key==='Escape'){cerrar(d.id);return}
    if(e.key!=='Tab')return;const f=[...d.querySelectorAll('button:not([hidden]),input')].filter(x=>!x.closest('[hidden]'));const a=f[0],z=f[f.length-1];
    if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}
  });
  // Arrastrar la ventana hacia abajo para cerrarla
  document.querySelectorAll('.hoja').forEach(h=>{let y0=null;
    h.addEventListener('touchstart',e=>{y0=h.scrollTop<=0?e.touches[0].clientY:null},{passive:true});
    h.addEventListener('touchmove',e=>{if(y0==null)return;const dy=e.touches[0].clientY-y0;if(dy>0)h.style.transform=`translateY(${dy}px)`},{passive:true});
    h.addEventListener('touchend',e=>{if(y0==null)return;const dy=e.changedTouches[0].clientY-y0;h.style.transform='';y0=null;if(dy>90)cerrar(h.parentNode.id)});
  });
  // ---- Novedades ----
  function verNovedades(desde){
    const todas=NOVEDADES.filter(([v])=>!desde||verCmp(v,desde)>0);if(!todas.length)return;
    const lista=todas.slice(0,4),mas=todas.length-lista.length;
    q('#nov-titulo').textContent=desde?tr('¡La app se ha actualizado!','The app has been updated!'):tr('Novedades','What’s new');
    q('#nov-lista').innerHTML=lista.map(([v,items])=>`<h4>${tr('Versión','Version')} ${v}</h4><ul>${items.map(t=>`<li>${t}</li>`).join('')}</ul>`).join('')
      +(mas>0?`<p class="muted">${tr(`…y ${mas} ${mas===1?'versión':'versiones'} más.`,`…and ${mas} more ${mas===1?'version':'versions'}.`)}</p>`:'');
    abrir('dlg-novedades');
  }
  (function(){const vista=store.get('rosetas-version',null);store.set('rosetas-version',VERSION);if(vista&&verCmp(VERSION,vista)>0)setTimeout(()=>verNovedades(vista),700)})();
  // ---- Actualización automática ----
  // No se recarga con una ventana abierta; el coloreado y el paso ya están guardados en el móvil
  let pulsando=false;
  addEventListener('pointerdown',()=>pulsando=true,true);addEventListener('pointerup',()=>pulsando=false,true);addEventListener('pointercancel',()=>pulsando=false,true);
  const seguroRecargar=()=>!document.querySelector('.dlg:not([hidden])')&&!document.getElementById('ik-sheet')&&!pulsando&&!(document.activeElement&&document.activeElement.type==='color');
  let pendiente=false;
  function actualizar(){
    if(!seguroRecargar()){pendiente=true;return}
    pendiente=false;q('#barra-act').hidden=false;
    setTimeout(()=>location.replace(location.pathname+'?u='+Date.now()+location.hash),900);
  }
  if(/[?&]u=\d/.test(location.search))history.replaceState(null,'',location.pathname+location.search.replace(/[?&]u=\d+/,'').replace(/^&/,'?')+location.hash);
  async function buscarVersion(){const v=await IK.versionPublicada();if(v&&verCmp(v,VERSION)>0)actualizar()}
  new MutationObserver(()=>{if(pendiente&&seguroRecargar())actualizar()}).observe(document.body,{subtree:true,attributes:true,childList:true,attributeFilter:['hidden']});
  addEventListener('pointerup',()=>setTimeout(()=>{if(pendiente&&seguroRecargar())actualizar()},300));
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')buscarVersion()});
  addEventListener('focus',buscarVersion);
  setInterval(buscarVersion,90*1000);
  setTimeout(buscarVersion,3000);
  IK.init({nombre:'Rosetas',clave:'rosetas',version:VERSION,onNueva:()=>actualizar(),esInicio:()=>!document.querySelector('.dlg:not([hidden])')});
  if(EN_WEB&&'serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').then(r=>r.update()).catch(()=>{}));
})();
