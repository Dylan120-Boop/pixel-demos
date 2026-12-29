(function () {
  'use strict';
  const B = window.Betty, { esc, precio, disp, foto, TIENDAS, DISP } = B;
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const calma = matchMedia('(prefers-reduced-motion: reduce)'), ancha = matchMedia('(min-width:900px)');
  const cuerpo = $('#cuerpo'), portada = $('.portada'), costura = $('.costura'), voz = $('#voz'), html = document.documentElement;
  const otra = t => t === 'ps' ? 'bb' : 'ps';
  const ICO = {
    mas: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    listo: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
    cerrar: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg>',
    izq: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14.5 5-7 7 7 7"/></svg>',
    der: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9.5 5 7 7-7 7"/></svg>'
  };

  if (window.top !== window) html.classList.add('marco'); // vista previa dentro del panel
  let D = B.leer(), bolsa = B.leerBolsa();
  let T = 'ps', vista = 'inicio', F = {};           // tienda, vista y filtros actuales
  let videosPausados = false;

  const prod = id => D.productos.find(p => p.id === id);
  const deTienda = t => D.productos.filter(p => p.tienda === t);
  const enSeccion = (t, s) => deTienda(t).filter(p => p.secciones.includes(s));
  const wa = texto => 'https://wa.me/?text=' + encodeURIComponent(texto);
  const logo = (t, claro) => t === 'ps' ? `logo-ps${claro ? '-claro' : ''}` : `logo-bb${D.logo}${claro ? '-claro' : ''}`;
  const TAM = { 'logo-ps': [1000, 298], 'logo-bb1': [1000, 163], 'logo-bb2': [1000, 213], 'logo-bb3': [1000, 315] };
  const imgLogo = (t, clase) => { const n = logo(t), [w, h] = TAM[n]; return `<img class="${clase || ''}" src="${B.RUTA}${n}.webp" alt="${TIENDAS[t].largo}" width="${w}" height="${h}">`; };

  // ---------- piezas
  const link = p => `#/${p.tienda}/p/${p.id}`;
  const precios = p => precio(p.precio, p.moneda) + (p.antes > p.precio ? ` <s><span class="oculto">Antes </span>${precio(p.antes, p.moneda)}</s>` : '');
  const mas = p => `<button type="button" class="t-mas" data-agregar="${esc(p.id)}" aria-label="${disp(p) === 'agotado' ? 'Ver' : 'Agregar'} ${esc(p.nombre)}">${ICO.mas}</button>`;
  const info = p => `<div class="t-info"><h3><a href="${link(p)}" data-ver="${esc(p.id)}">${esc(p.nombre)}</a></h3>${p.marca ? `<p class="t-marca">${esc(p.marca)}</p>` : ''}<p class="t-precio">${precios(p)}</p>${disp(p) !== 'stock' ? `<p class="t-estado">${DISP[disp(p)]}</p>` : ''}</div>`;
  const marco = (p, sizes, boton) => `<div class="t-marco"><a class="t-foto" href="${link(p)}" data-ver="${esc(p.id)}" tabindex="-1" aria-hidden="true"><img ${foto(p.foto, sizes)} alt="" loading="lazy" width="800" height="1000"></a>${boton === false ? '' : mas(p)}</div>`;
  const tarjeta = (p, sizes, extra) => `<article class="t ${disp(p)}">${marco(p, sizes || '(min-width:600px) 260px, 46vw')}${extra || ''}${info(p)}</article>`;
  const cabecera = (id, titulo, der) => `<div class="bloque-cab"><h2 class="tit" id="${id}">${titulo}</h2><div class="der">${der || ''}</div></div>`;
  const flechas = '<div class="flechas"><button type="button" data-mueve="-1" aria-label="Anterior">' + ICO.izq + '</button><button type="button" data-mueve="1" aria-label="Siguiente">' + ICO.der + '</button></div>';
  const bloque = (sec, clase, adentro) => `<section class="bloque ${clase || ''}" id="${sec}" aria-labelledby="${sec}-t">${adentro}</section>`;

  const S = {
    viajes() {
      const marco = (texto, clase) => `<div class="hueco ${clase || ''}"><span>${texto}</span></div>`;
      const viaje = (lugar, cuando) => `<li><div><b>${lugar}</b><span>${cuando}</span></div><a class="boton linea" target="_blank" rel="noopener" href="${esc(wa(`Hola Betty, quiero encargar algo de su viaje a ${lugar}.`))}">Encargar</a></li>`;
      return `<section class="bloque viajes" id="viajes" aria-labelledby="viajes-t">
        ${marco('Acá va una foto de Betty de viaje', 'retrato')}
        <div class="viajes-texto"><h2 class="tit" id="viajes-t">Del mundo a tus manos</h2><p>Soy Betty. Viajo todo el año, visito boutiques, miro qué se está usando y elijo yo misma cada cosa que traigo para mis clientas.</p></div>
        <h3>Próximos viajes de compras</h3><ul class="agenda">${viaje('Miami', 'Marzo')}${viaje('Nueva York', 'Mayo')}${viaje('París', 'Septiembre')}</ul>
        <p class="ejemplo">Los destinos y las fechas son de ejemplo.</p>
        <h3>Las boutiques que visito</h3><div class="pista">${marco('Foto en una boutique')}${marco('Foto de una vidriera')}${marco('Video del viaje')}${marco('Foto de la compra')}</div>
      </section>`;
    },
    confianza() {
      return `<section class="bloque confianza" aria-labelledby="confianza-t"><h2 class="tit" id="confianza-t">Casi diez años comprando para mis clientas</h2>
        <dl><div><dt>Compro en la tienda</dt><dd>Las ventas son en vivo, así ves cada pieza antes de que la traiga.</dd></div>
        <div><dt>Tu factura</dt><dd>Si la querés, pedila al hacer tu encargo.</dd></div>
        <div><dt>Originales</dt><dd>Según la marca, la cartera trae un microchip que se puede verificar en sus boutiques.</dd></div></dl></section>`;
    },
    directorio(t) {
      return `<nav class="directorio" aria-label="Categorías">${TIENDAS[t].cats.map(c => {
        const ps = deTienda(t).filter(p => p.cat === c); if (!ps.length) return '';
        return `<a href="#/${t}/ver?cat=${encodeURIComponent(c)}"><div><b>${esc(c)}</b><small>${ps.length} ${ps.length === 1 ? 'producto' : 'productos'}</small></div><span><img ${foto(ps[0].foto, '(min-width:600px) 340px, 34vw')} alt="" loading="lazy"></span></a>`;
      }).join('')}</nav>`;
    },
    novedades(t) {
      const ps = enSeccion(t, 'novedades'); if (!ps.length) return '';
      return bloque('novedades', 'carrusel', cabecera('novedades-t', 'Novedades', `<a class="ver" href="#/${t}/ver?sec=novedades">Ver todo</a>${flechas}`) + `<div class="pista">${ps.map(p => tarjeta(p, '(min-width:460px) 340px, 74vw')).join('')}</div>`);
    },
    encargo(t) {
      const ps = enSeccion(t, 'lanzamientos');
      return `<section class="bloque encargo" aria-labelledby="encargo-t" id="encargo"><img class="encargo-foto" ${foto('c1-ps', '100vw')} alt="Mujer caminando con traje marfil y cartera burgundy" loading="lazy" width="1200" height="1500">
        <div class="pedido"><h2 class="tit" id="encargo-t">Si no está acá, te lo traemos</h2><p>Contanos qué producto buscás y te respondemos por WhatsApp.</p>
        <form id="form-encargo"><label class="campo"><span>¿Qué buscás?</span><input name="que" required autocomplete="off" enterkeyhint="next"></label>
        <label class="campo"><span>Marca, si ya la tenés pensada</span><input name="marca" autocomplete="off" list="marcas-lista" enterkeyhint="next"></label>
        <label class="campo"><span>¿Cuánto querés gastar?</span><input name="gasto" autocomplete="off" enterkeyhint="send"></label>
        <datalist id="marcas-lista">${B.MARCAS.map(m => `<option value="${esc(m)}">`).join('')}</datalist>
        <button class="boton ancho" type="submit">Pedir por WhatsApp</button></form></div></section>` +
        (ps.length ? bloque('lanzamientos', 'pocos', cabecera('lanzamientos-t', 'Lanzamientos', flechas) + `<div class="pista">${ps.map(p => tarjeta(p, '(min-width:460px) 340px, 74vw')).join('')}</div>`) : '');
    },
    lanzamientos(t) {
      const ps = enSeccion(t, 'lanzamientos'); if (!ps.length) return '';
      return bloque('lanzamientos', 'carrusel', cabecera('lanzamientos-t', 'Lanzamientos', ps.length > 1 ? flechas : '') + `<div class="pista">${ps.map(p => tarjeta(p, '(min-width:460px) 340px, 74vw')).join('')}</div>`);
    },
    favoritos() {
      const a = enSeccion('ps', 'favoritos'), b = enSeccion('bb', 'favoritos'), n = Math.min(a.length, b.length); if (!n) return '';
      const lado = p => `<div><p><a href="${link(p)}" data-ver="${esc(p.id)}">${esc(p.nombre)}</a></p><p class="t-precio">${precios(p)}</p></div>`;
      const ft = p => `<a href="${link(p)}" data-ver="${esc(p.id)}" tabindex="-1" aria-hidden="true"><img ${foto(p.foto, '(min-width:600px) 220px, 43vw')} alt="" loading="lazy" width="800" height="1000"></a>`;
      return bloque('favoritos', 'carrusel', cabecera('favoritos-t', 'Favoritos de Betty', n > 1 ? flechas : '') + `<div class="pista">${Array.from({ length: n }, (_, i) => `<article class="par"><div class="par-fotos">${ft(a[i])}${ft(b[i])}</div><div class="par-textos">${lado(a[i])}${lado(b[i])}</div><button type="button" class="boton linea ancho" data-par="${esc(a[i].id)},${esc(b[i].id)}">Agregar los dos</button></article>`).join('')}</div>`);
    },
    vendidos(t) {
      const ps = enSeccion(t, 'vendidos').slice(0, t === 'ps' ? 5 : 6); if (!ps.length) return '';
      const cab = cabecera('vendidos-t', 'Los más vendidos');
      if (t === 'ps') return bloque('vendidos', '', cab + `<ol class="ranking">${ps.map((p, i) => `<li class="${disp(p)}"><span class="ranking-n">${i + 1}</span><a class="t-foto" href="${link(p)}" data-ver="${esc(p.id)}" tabindex="-1" aria-hidden="true"><img ${foto(p.foto, '(min-width:900px) 240px, 92px')} alt="" loading="lazy"></a>${info(p)}${mas(p)}</li>`).join('')}</ol>`);
      return bloque('vendidos', '', cab + `<div class="escalera">${ps.slice(0, ps.length - ps.length % 2).map((p, i) => tarjeta(p, '(min-width:600px) 25vw, 46vw', `<span class="escalera-n" aria-hidden="true">${i + 1}</span>`)).join('')}</div>`);
    },
    promos(t) {
      const ps = enSeccion(t, 'promos').filter(p => p.antes > p.precio); if (!ps.length) return '';
      return bloque('promos', 'carrusel', cabecera('promos-t', 'Promociones', ps.length > 2 ? flechas : '') + `<div class="pista">${ps.map(p => `<article class="promo t"><a class="t-foto" href="${link(p)}" data-ver="${esc(p.id)}" tabindex="-1" aria-hidden="true"><img ${foto(p.foto, '190px')} alt="" loading="lazy"></a><div class="promo-info"><h3>${esc(p.nombre)}</h3>${p.marca ? `<p class="t-marca">${esc(p.marca)}</p>` : ''}<p class="promo-antes">Antes <s>${precio(p.antes, p.moneda)}</s></p><strong>${precio(p.precio, p.moneda)}</strong><button type="button" class="boton" data-agregar="${esc(p.id)}" data-texto>${disp(p) === 'agotado' ? 'Agotado' : 'Agregar'}</button></div></article>`).join('')}</div>`);
    },
    virales(t) {
      const vs = D.videos.filter(v => v.tienda === t && v.visible); if (!vs.length) return '';
      const cab = cabecera('virales-t', t === 'ps' ? 'En video' : 'Virales', `${calma.matches ? '' : `<button type="button" class="ver" id="pausa">${videosPausados ? 'Reproducir' : 'Pausar'}</button>`}${vs.length > 1 ? flechas : ''}`);
      const v1 = v => { const p = prod(v.producto); return `<button type="button" class="video" data-video="${esc(v.id)}"><span class="oculto">Ver el video ${esc(v.titulo)}. </span>${etVideo(v)}${p ? `<span class="video-ficha"><b>${esc(p.nombre)}</b>${precio(p.precio, p.moneda)}</span>` : ''}</button>`; };
      return bloque('virales', 'carrusel', cab + (vs.length > 1 ? `<div class="pista">${vs.map(v1).join('')}</div>` : `<div class="videos-uno">${v1(vs[0])}</div>`));
    },
    paleta(t) {
      const pan = { Maquillaje: 'pan-maquillaje', Skincare: 'pan-skincare', Cuerpo: 'pan-cuerpo', Perfumes: 'pan-perfumes' };
      return `<nav class="bloque" aria-label="Categorías"><div class="paleta">${TIENDAS[t].cats.map(c => `<a href="#/${t}/ver?cat=${encodeURIComponent(c)}"><span><img src="${B.RUTA}${pan[c]}.webp" alt="" loading="lazy" width="420" height="420"></span>${esc(c)}</a>`).join('')}</div></nav>`;
    },
    look() {
      const pts = [['bb-iluminador', 58, 33.5], ['bb-rubor', 71, 41], ['bb-labial', 38, 46.5]].filter(x => prod(x[0])); if (!pts.length) return '';
      return `<section class="bloque look" aria-labelledby="look-t"><figure><img ${foto('c2-bb', '(min-width:900px) 55vw, 100vw')} alt="Retrato de una mujer con los ojos cerrados y labial burgundy" loading="lazy" width="1200" height="1500">${pts.map(([id, x, y]) => `<a class="punto" style="left:${x}%;top:${y}%" href="#/bb/p/${id}" data-ver="${id}" aria-label="${esc(prod(id).nombre)}"></a>`).join('')}</figure>
        <div class="look-lista"><h2 class="tit" id="look-t">Los productos de esta foto</h2><ul>${pts.map(([id]) => { const p = prod(id); return `<li class="${disp(p)}"><a class="t-foto" href="${link(p)}" data-ver="${id}" tabindex="-1" aria-hidden="true"><img ${foto(p.foto, '56px')} alt="" loading="lazy"></a>${info(p)}${mas(p)}</li>`; }).join('')}</ul></div></section>`;
    },
    marcas(t) {
      const ms = [...new Set(deTienda(t).map(p => p.marca).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'es')); if (!ms.length) return '';
      return bloque('marcas', '', `<h2 class="oculto" id="marcas-t">Marcas</h2><ul class="marcas">${ms.map(m => `<li><a href="#/${t}/ver?marca=${encodeURIComponent(m)}">${esc(m)}</a></li>`).join('')}</ul>`);
    },
    puerta(t) {
      const o = otra(t);
      return `<a class="puerta cuarto-${o}" style="clip-path:none" data-a="${o}" data-t="${o}" href="#/${o}"><img class="cuarto-foto" ${foto('hero-' + o, '100vw')} alt="" loading="lazy">${imgLogo(o, 'cuarto-logo')}<span class="boton">Pasar a ${TIENDAS[o].nombre}</span></a>`;
    },
    pie() {
      return `<footer class="pie"><h2>Esto es una demostración</h2><p>Los productos, los precios y las fotos son de ejemplo. En la página final van los de Betty, con su dirección, horarios, envíos y formas de pago en esta parte.</p><div class="fila"><a href="panel.html">Abrir el panel</a><button type="button" id="reiniciar">Volver la demostración al inicio</button></div><p>Página demo creada por Pixel Studio Bolivia.</p></footer>`;
    }
  };
  const ORDEN = {
    ps: ['viajes', 'confianza', 'directorio', 'novedades', 'encargo', 'favoritos', 'vendidos', ['virales', 'promos'], 'marcas', 'puerta', 'pie'],
    bb: ['virales', 'paleta', 'novedades', 'look', 'vendidos', ['promos', 'lanzamientos'], 'favoritos', 'marcas', 'puerta', 'pie']
  };
  const armar = (k, t) => Array.isArray(k) ? `<div class="dupla">${k.map(x => S[x](t)).join('')}</div>` : S[k](t);

  // ---------- videos
  function etVideo(v, propio) {
    const mio = String(v.archivo).startsWith('m:');
    return `<video ${propio ? '' : 'muted'} loop playsinline preload="none" ${mio ? `data-medio-video="${esc(v.archivo)}"` : `poster="${B.RUTA}${esc(v.archivo)}.webp" data-src="assets/video/${esc(v.archivo)}.mp4"`}></video>`;
  }
  async function cargarVideo(el) {
    if (el.dataset.src) { el.src = el.dataset.src; delete el.dataset.src; }
    if (el.dataset.medioVideo) { const id = el.dataset.medioVideo; delete el.dataset.medioVideo; try { el.src = await B.medios.url(id); el.load(); } catch (e) { /* no está */ } }
  }
  const ojo = new IntersectionObserver(es => es.forEach(async e => {
    const v = e.target; await cargarVideo(v);
    if (e.intersectionRatio > .45 && !videosPausados && !calma.matches) v.play().catch(() => {}); else v.pause();
  }), { threshold: [0, .45, .6] });

  // ---------- portada
  const campanaDe = t => D.campanas.find(c => c.tienda === t && c.activa) || D.campanas.find(c => c.tienda === t);
  function hrefDestino(t, d) {
    if (!d || d === 'todo') return `#/${t}/ver`;
    const [k, v] = d.split(/:(.*)/);
    return k === 'cat' ? `#/${t}/ver?cat=${encodeURIComponent(v)}` : k === 'marca' ? `#/${t}/ver?marca=${encodeURIComponent(v)}` : k === 'p' ? `#/${t}/p/${v}` : `#/${t}/ver?sec=${d}`;
  }
  function pintarPortada() {
    for (const t of ['ps', 'bb']) {
      const q = $('.portada .cuarto-' + t), c = campanaDe(t), im = $('.cuarto-foto', q), marca = `${c.foto}|${c.titulo}|${c.texto}|${c.boton}|${c.destino}|${t === 'bb' ? D.logo : ''}`;
      if (q.dataset.va === marca) continue;
      const primera = !q.dataset.va && c.foto === 'hero-' + t; q.dataset.va = marca;
      if (!primera) { const tmp = document.createElement('div'); tmp.innerHTML = `<img ${foto(c.foto, '(min-width:900px) 64vw, 125vw')}>`; const n = tmp.firstChild; ['srcset', 'sizes', 'data-medio', 'src'].forEach(a => n.hasAttribute(a) ? im.setAttribute(a, n.getAttribute(a)) : im.removeAttribute(a)); im.alt = c.titulo; }
      q.classList.toggle('velo', c.foto !== 'hero-' + t);
      $('h2', q).textContent = c.titulo; $('.campana p', q).textContent = c.texto; const b = $('.boton', q); b.textContent = c.boton; b.href = hrefDestino(t, c.destino); b.hidden = !c.boton;
      if (t === 'bb') { const l = $('.cuarto-logo', q), n = logo('bb'), [w, h] = TAM[n]; l.src = `${B.RUTA}${n}.webp`; l.width = w; l.height = h; }
    }
    B.hidratar(portada);
  }
  function pintarMarco() { // lo que depende de la tienda y no se vuelve a crear
    document.body.dataset.t = T; document.body.dataset.logoBb = D.logo;
    $('main h1').textContent = TIENDAS[T].largo; document.title = TIENDAS[T].largo + ' (demostración)';
    const l = $('.cabeza-logo'); l.href = '#/' + T; const n = logo(T); $('img', l).src = `${B.RUTA}${n}.webp`; $('img', l).width = TAM[n][0]; $('img', l).height = TAM[n][1];
    $$('.muelle-t').forEach(a => a.dataset.ir === T ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    $('.costura-texto').textContent = TIENDAS[otra(T)].nombre; costura.setAttribute('aria-label', 'Pasar a ' + TIENDAS[otra(T)].nombre);
    $('.cuarto-ps', portada).inert = T !== 'ps'; $('.cuarto-bb', portada).inert = T !== 'bb' && !ancha.matches;
    $$('.aviso [data-logo]').forEach(b => b.setAttribute('aria-pressed', b.dataset.logo == D.logo));
  }
  function pintarCuerpo() {
    ojo.disconnect();
    portada.hidden = vista !== 'inicio';
    cuerpo.innerHTML = vista === 'inicio' ? ORDEN[T].map(k => armar(k, T)).join('') : catalogo();
    B.hidratar(cuerpo); $$('video', cuerpo).forEach(v => ojo.observe(v)); cabeza();
  }
  const pintar = () => { pintarMarco(); pintarPortada(); pintarCuerpo(); pintarBolsa(); };

  // ---------- catálogo
  const claves = ['cat', 'marca', 'estado', 'orden', 'sec'];
  const hashVer = (t, f) => { const q = claves.filter(k => f[k]).map(k => k + '=' + encodeURIComponent(f[k])).join('&'); return `#/${t}/ver${q ? '?' + q : ''}`; };
  function filtrar(t, f) {
    let ps = deTienda(t).filter(p => (!f.cat || p.cat === f.cat) && (!f.marca || p.marca === f.marca) && (!f.sec || p.secciones.includes(f.sec)) && (!f.estado || disp(p) === f.estado));
    const v = p => p.moneda === 'USD' ? p.precio * 1e4 : p.precio;
    if (f.orden === 'menor') ps = [...ps].sort((a, b) => v(a) - v(b)); if (f.orden === 'mayor') ps = [...ps].sort((a, b) => v(b) - v(a));
    if (!f.orden) ps = [...ps].sort((a, b) => (disp(a) === 'agotado') - (disp(b) === 'agotado'));
    return ps;
  }
  function catalogo() {
    const f = F, cats = TIENDAS[T].cats, marcas = [...new Set(deTienda(T).filter(p => !f.cat || p.cat === f.cat).map(p => p.marca).filter(Boolean))].sort();
    if (f.marca && !marcas.includes(f.marca)) marcas.push(f.marca);
    const titulo = f.sec ? B.SECCIONES[f.sec] || 'Catálogo' : f.marca && !f.cat ? f.marca : f.cat || 'Catálogo';
    const bt = (k, v, tx) => `<li><button type="button" data-filtro="${k}" data-valor="${esc(v)}" aria-pressed="${(f[k] || '') === v}">${esc(tx || v)}</button></li>`;
    return `<section class="catalogo"><h2 class="tit">${esc(titulo)}</h2><div class="filtros"><ul class="cats" aria-label="Categorías">${bt('cat', '', 'Todo')}${cats.map(c => bt('cat', c)).join('')}</ul><ul aria-label="Marcas">${bt('marca', '', 'Todas las marcas')}${marcas.map(m => bt('marca', m)).join('')}</ul></div><div id="lista">${lista()}</div></section>${S.puerta(T)}${S.pie()}`;
  }
  function lista() {
    const f = F, ps = filtrar(T, f), o = otra(T), alla = f.marca ? deTienda(o).filter(p => p.marca === f.marca).length : 0;
    const op = (k, nombre, l) => `<label><span>${nombre}</span><select data-filtro="${k}">${l.map(([v, tx]) => `<option value="${v}"${(f[k] || '') === v ? ' selected' : ''}>${tx}</option>`).join('')}</select></label>`;
    return `<div class="orden"><p role="status">${ps.length} ${ps.length === 1 ? 'producto' : 'productos'}</p>${op('estado', 'Disponibilidad', [['', 'Toda'], ['stock', 'Entrega inmediata'], ['encargo', 'Por encargo']])}${op('orden', 'Orden', [['', 'Destacados'], ['menor', 'Menor precio'], ['mayor', 'Mayor precio']])}</div>` +
      (ps.length ? `<div class="rejilla">${ps.map(p => tarjeta(p)).join('')}</div>` : `<div class="nada"><p>No hay productos con esos filtros. Podés quitarlos o pedirlo por encargo.</p><button type="button" class="boton" data-limpiar>Quitar filtros</button></div>`) +
      (alla ? `<a class="cruce" data-t="${o}" href="#/${o}/ver?marca=${encodeURIComponent(f.marca)}">${esc(f.marca)} también está en ${TIENDAS[o].nombre}. <u>Ver ${alla} ${alla === 1 ? 'producto' : 'productos'}</u></a>` : '');
  }
  function aplicarFiltro(k, v) {
    F = Object.assign({}, F, { [k]: v }); if (k === 'cat') { delete F.marca; delete F.sec; } if (k === 'marca') delete F.sec;
    history.replaceState(history.state, '', hashVer(T, F));
    const x = $$('.filtros ul').map(u => u.scrollLeft); cuerpo.innerHTML = catalogo(); B.hidratar(cuerpo); $$('.filtros ul').forEach((u, i) => { u.scrollLeft = x[i]; });
    const b = $$(`[data-filtro="${k}"]`).find(e => e.tagName === 'SELECT' || e.dataset.valor === v); if (b) b.focus({ preventScroll: true });
    const y = $('.filtros').getBoundingClientRect().top; if (y < 56) scrollBy(0, $('#lista').getBoundingClientRect().top - 56 - $('.filtros').offsetHeight);
  }

  // ---------- rutas
  function leerRuta(h) {
    const m = /^#\/(ps|bb)(?:\/(ver|p)(?:\/([^?]+))?)?(?:\?(.*))?$/.exec(h || ''); if (!m) return null;
    const q = new URLSearchParams(m[4] || ''), f = {}; claves.forEach(k => { if (q.get(k)) f[k] = q.get(k); });
    return { t: m[1], v: m[2] === 'ver' ? 'ver' : 'inicio', f, p: m[2] === 'p' ? decodeURIComponent(m[3] || '') : '' };
  }
  function pasar(izq, hacer) {
    if (!document.startViewTransition || calma.matches || document.hidden) { hacer(); return; }
    html.classList.add('paso'); html.classList.toggle('izq', izq);
    document.startViewTransition(hacer).finished.catch(() => {}).finally(() => html.classList.remove('paso', 'izq'));
  }
  function mostrar(r, y) {
    const cambia = r.t !== T, enPortada = vista === 'inicio' && r.v === 'inicio' && scrollY < 60 && !(y > 60);
    const poner = () => { T = r.t; vista = r.v; F = r.f; pintarMarco(); pintarCuerpo(); scrollTo(0, y || 0); if (!r.p) $('#contenido').focus({ preventScroll: true }); };
    if (!cambia) { if (vista !== r.v || r.v === 'ver') poner(); else if (y == null) scrollTo({ top: 0, behavior: calma.matches ? 'auto' : 'smooth' }); }
    else if (enPortada && !calma.matches) { // ya se ven las dos paredes: solo corre la costura
      html.classList.remove('intro'); portada.classList.add('sola'); T = r.t; vista = r.v; F = r.f; pintarCuerpo(); requestAnimationFrame(() => { portada.style.removeProperty('--costura'); pintarMarco(); });
      $('#contenido').focus({ preventScroll: true });
    } else pasar(r.t === 'ps', () => { portada.classList.remove('sola'); poner(); });
    if (r.p) abrirFicha(r.p);
  }
  function ir(hash) {
    const r = leerRuta(hash); if (!r) return;
    $$('dialog[open]').forEach(d => d.close());
    if (r.p) { if (r.t === T) return abrirFicha(r.p); }
    history.replaceState({ y: scrollY }, ''); history.pushState({}, '', r.p ? `#/${r.t}` : hash); mostrar(r);
  }
  addEventListener('popstate', e => { const r = leerRuta(location.hash) || { t: 'ps', v: 'inicio', f: {} }; $$('dialog[open]').forEach(d => d.close()); mostrar(r, (e.state && e.state.y) || 0); });

  // ---------- la costura se arrastra con el dedo
  let g = null, arrastro = false;
  const lineaX = () => $('i', costura).getBoundingClientRect().left - portada.getBoundingClientRect().left;
  portada.addEventListener('pointerdown', e => {
    if (e.button || !e.isPrimary) return; if (e.target.closest('a')) return; arrastro = false;
    const w = portada.clientWidth, m = ancha.matches ? w * .37 : 40; g = { x: e.clientX, y: e.clientY, id: e.pointerId, base: lineaX(), min: m, max: w - m, t: e.timeStamp, on: false };
  });
  portada.addEventListener('pointermove', e => {
    if (!g || e.pointerId !== g.id) return; const dx = e.clientX - g.x, dy = e.clientY - g.y;
    if (!g.on) { if (Math.abs(dx) < 9 || Math.abs(dx) < Math.abs(dy) * 1.2) return; g.on = arrastro = true; html.classList.remove('intro'); portada.setPointerCapture(g.id); portada.classList.remove('sola'); portada.classList.add('arrastra'); }
    g.u = Math.min(g.max, Math.max(g.min, g.base + dx)); portada.style.setProperty('--costura', g.u + 'px');
  });
  function soltar(e) {
    if (!g || e.pointerId !== g.id) return; const k = g; g = null; if (!k.on) return; portada.classList.remove('arrastra');
    const va = (k.u - k.base) / (k.max - k.min), rapido = (e.clientX - k.x) / Math.max(1, e.timeStamp - k.t);
    const pasa = e.type !== 'pointercancel' && (T === 'ps' ? va < -.3 || (rapido < -.45 && va < -.06) : va > .3 || (rapido > .45 && va > .06));
    if (pasa) ir('#/' + otra(T)); else { portada.classList.add('sola'); requestAnimationFrame(() => portada.style.removeProperty('--costura')); }
  }
  portada.addEventListener('pointerup', soltar); portada.addEventListener('pointercancel', soltar);
  portada.addEventListener('dragstart', e => e.preventDefault());
  costura.addEventListener('click', () => { if (arrastro) { arrastro = false; return; } ir('#/' + otra(T)); });
  portada.addEventListener('transitionend', e => { if (e.propertyName === '--costura') portada.classList.remove('sola'); });

  // ---------- bolsa
  const claveL = (id, op) => id + '|' + (op || '');
  const unidades = () => bolsa.reduce((n, l) => n + (prod(l.id) ? l.n : 0), 0);
  const tope = p => disp(p) === 'encargo' ? 20 : p.stock;
  function sumar(id, op, n) {
    const p = prod(id), l = bolsa.find(x => claveL(x.id, x.op) === claveL(id, op)); if (!p) return false;
    const ya = l ? l.n : 0, va = Math.max(0, Math.min(tope(p), ya + n)); if (va === ya) return false;
    if (l) l.n = va; else bolsa.push({ id, op: op || '', n: va }); bolsa = bolsa.filter(x => x.n > 0); B.guardarBolsa(bolsa); pintarBolsa(); return true;
  }
  function volar(img) {
    const a = $('.muelle-bolsa'); if (calma.matches || !img || !img.animate) return;
    const r = img.getBoundingClientRect(), z = a.getBoundingClientRect(), c = document.createElement('img'); c.src = img.currentSrc || img.src; c.alt = ''; c.className = 'vuela';
    c.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`; if ('popover' in c) c.popover = 'manual'; document.body.append(c); if (c.showPopover) c.showPopover();
    const dx = z.left + z.width / 2 - (r.left + r.width / 2), dy = z.top + z.height / 2 - (r.top + r.height / 2), k = 30 / r.width;
    c.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${dx * .35}px,${dy * .2}px) scale(${.5 + k / 2})`, opacity: 1, offset: .4 }, { transform: `translate(${dx}px,${dy}px) scale(${k})`, opacity: .5 }], { duration: 620, easing: 'cubic-bezier(.5,0,.3,1)' }).onfinish = () => { c.remove(); a.animate([{ scale: 1 }, { scale: 1.12 }, { scale: 1 }], { duration: 260 }); };
  }
  function agregar(id, op, boton, img) {
    const p = prod(id); if (!p) return;
    if (disp(p) === 'agotado' || (p.opciones.length && op == null)) return abrirFicha(id);
    const ok = sumar(id, op, 1); volar(ok && img); const n = unidades();
    voz.textContent = ok ? `${p.nombre} agregado. ${n} ${n === 1 ? 'producto' : 'productos'} en tu bolsa.` : `Ya tenés en la bolsa todo el stock de ${p.nombre}.`;
    if (boton) { const antes = boton.innerHTML; boton.classList.add('listo'); boton.innerHTML = boton.classList.contains('t-mas') ? ICO.listo : ok ? 'Agregado' : 'No queda más stock'; setTimeout(() => { boton.classList.remove('listo'); boton.innerHTML = antes; }, 1500); }
    return ok;
  }
  const suma = (ls, m) => ls.reduce((s, l) => { const p = prod(l.id); return s + (p && p.moneda === m ? p.precio * l.n : 0); }, 0);
  const totales = ls => [suma(ls, 'BOB') && precio(suma(ls, 'BOB'), 'BOB'), suma(ls, 'USD') && precio(suma(ls, 'USD'), 'USD')].filter(Boolean).join(' y ');
  function pintarBolsa() {
    const n = unidades(), a = $('.muelle-bolsa'), b = $('b', a); b.textContent = n; b.hidden = !n; a.setAttribute('aria-label', n ? `Tu bolsa, ${n} ${n === 1 ? 'producto' : 'productos'}` : 'Tu bolsa, vacía');
    const d = $('#bolsa'); if (d.open) dibujarBolsa();
  }
  function dibujarBolsa() {
    const d = $('#bolsa'), ls = bolsa.filter(l => prod(l.id)), nom = d.querySelector('[name=nombre]'), nota = d.querySelector('[name=nota]'), y = d.scrollTop, v = [nom && nom.value, nota && nota.value];
    const cab = `<div class="bolsa-cab"><h2 id="bolsa-t">Tu bolsa</h2><button type="button" class="cerrar" data-cierra aria-label="Cerrar">${ICO.cerrar}</button></div>`;
    if (!ls.length) { d.innerHTML = cab + `<div class="vacio"><p>Todavía no agregaste nada. Podés juntar productos de las dos tiendas en un solo pedido.</p><a class="boton" href="#/${T}/ver">Ver el catálogo</a></div>`; return; }
    const grupo = t => { const g = ls.filter(l => prod(l.id).tienda === t); return g.length ? `<section class="grupo" data-t="${t}"><h3>${TIENDAS[t].nombre}</h3>${g.map(l => { const p = prod(l.id), k = esc(claveL(l.id, l.op)); return `<div class="renglon"><img ${foto(p.foto, '68px')} alt=""><div><p>${esc(p.nombre)}${l.op ? `, ${esc(l.op)}` : ''}</p><p class="t-precio">${precio(p.precio * l.n, p.moneda)}</p>${disp(p) === 'encargo' ? '<p class="t-estado">Por encargo</p>' : ''}</div><div class="cantidad"><button type="button" data-cant="-1" data-k="${k}" aria-label="Quitar uno de ${esc(p.nombre)}">−</button><span>${l.n}</span><button type="button" data-cant="1" data-k="${k}" aria-label="Sumar uno de ${esc(p.nombre)}"${l.n >= tope(p) ? ' disabled style="opacity:.3"' : ''}>+</button></div></div>`; }).join('')}</section>` : ''; };
    const bs = suma(ls, 'BOB'), us = suma(ls, 'USD');
    d.innerHTML = cab + grupo('ps') + grupo('bb') + `<dl class="totales">${bs ? `<div><dt>${us ? 'Total en bolivianos' : 'Total'}</dt><dd>${precio(bs, 'BOB')}</dd></div>` : ''}${us ? `<div><dt>${bs ? 'Total en dólares' : 'Total'}</dt><dd>${precio(us, 'USD')}</dd></div>` : ''}</dl>
      <form id="form-pedido"><label class="campo"><span>Tu nombre</span><input name="nombre" autocomplete="name" enterkeyhint="next"></label><label class="campo"><span>Algo que tengamos que saber</span><textarea name="nota" rows="2"></textarea></label><button type="submit" class="boton ancho">Enviar pedido por WhatsApp</button><p class="nota">En la demostración vos elegís a quién mandarlo. En la página final llega directo al WhatsApp de Betty.</p></form>`;
    if (v[0]) d.querySelector('[name=nombre]').value = v[0]; if (v[1]) d.querySelector('[name=nota]').value = v[1]; d.scrollTop = y; B.hidratar(d);
  }
  function textoPedido(nombre, nota) {
    const ls = bolsa.filter(l => prod(l.id)), r = ['Hola, quiero hacer este pedido:'];
    for (const t of ['ps', 'bb']) { const gr = ls.filter(l => prod(l.id).tienda === t); if (gr.length) { r.push('', TIENDAS[t].nombre); gr.forEach(l => { const p = prod(l.id); r.push(`${l.n} x ${p.nombre}${p.marca ? ` (${p.marca})` : ''}${l.op ? `, ${l.op}` : ''}${disp(p) === 'encargo' ? ', por encargo' : ''}: ${precio(p.precio * l.n, p.moneda)}`); }); } }
    r.push('', 'Total: ' + totales(ls)); if (nombre) r.push('Nombre: ' + nombre); if (nota) r.push('Nota: ' + nota); return r.join('\n');
  }

  // ---------- ficha del producto
  function abrir(d) { if (!d.open) d.showModal(); d.scrollTop = 0; }
  function abrirFicha(id) {
    const p = prod(id), d = $('#ficha'); if (!p) return; d.dataset.t = p.tienda; const e = disp(p);
    const par = enSeccion(otra(p.tienda), 'favoritos').concat(enSeccion(otra(p.tienda), 'novedades')).find(x => disp(x) !== 'agotado');
    d.innerHTML = `<div class="ficha-foto"><img ${foto(p.foto, '(min-width:600px) 480px, 100vw')} alt="${esc(p.nombre)}" width="800" height="1000"><button type="button" class="compartir" data-compartir="${esc(id)}">Compartir</button><button type="button" class="cerrar" data-cierra aria-label="Cerrar" autofocus>${ICO.cerrar}</button></div>
      <div class="ficha-info"><h2 id="ficha-t">${esc(p.nombre)}</h2>${p.marca ? `<p class="t-marca"><a href="#/${p.tienda}/ver?marca=${encodeURIComponent(p.marca)}">${esc(p.marca)}</a></p>` : ''}<p class="ficha-precio">${precios(p)}</p><p class="ficha-disp ${e}">${DISP[e]}${e === 'stock' && p.stock <= 2 ? `, ${p.stock === 1 ? 'queda 1' : 'quedan 2'}` : ''}</p>${p.desc ? `<p class="ficha-desc">${esc(p.desc)}</p>` : ''}
      ${p.opciones.length ? `<fieldset class="opciones"><legend>Elegí una opción</legend><div>${p.opciones.map((o, i) => `<label><input type="radio" name="op" value="${esc(o)}"${i ? '' : ' checked'}><span>${esc(o)}</span></label>`).join('')}</div></fieldset>` : ''}</div>
      ${par ? `<a class="combina" data-t="${par.tienda}" href="${link(par)}" data-ver="${esc(par.id)}"><img ${foto(par.foto, '104px')} alt=""><div>De ${TIENDAS[par.tienda].nombre}<b>${esc(par.nombre)}</b>${precio(par.precio, par.moneda)}</div></a>` : ''}
      <div class="ficha-pie">${e === 'agotado' ? `<a class="boton ancho" target="_blank" rel="noopener" href="${wa(`Hola, ¿me avisan cuando vuelva a entrar ${p.nombre}${p.marca ? ' de ' + p.marca : ''}?`)}">Avisarme cuando vuelva</a>` : `<button type="button" class="boton ancho" data-poner="${esc(id)}">Agregar a la bolsa</button>`}</div>`;
    B.hidratar(d); abrir(d);
  }

  // ---------- menú, búsqueda y visor
  function dibujarMenu() {
    const lado = (t, extra) => `<div class="menu-lado" data-t="${t}"><a href="#/${t}">${imgLogo(t)}</a><ul>${TIENDAS[t].cats.map(c => `<li><a href="#/${t}/ver?cat=${encodeURIComponent(c)}">${esc(c)}</a></li>`).join('')}</ul><ul>${extra}</ul><i class="menu-foto" aria-hidden="true"></i></div>`;
    const it = (t, s, n) => `<li><a href="#/${t}/ver?sec=${s}">${n}</a></li>`;
    $('#menu').innerHTML = `<button type="button" class="cerrar" data-cierra aria-label="Cerrar el menú">${ICO.cerrar}</button><nav class="menu-casa" aria-label="Las dos tiendas">${lado('ps', '<li><a href="#viajes" data-seccion="ps:viajes">Mis viajes</a></li>' + it('ps', 'novedades', 'Novedades') + it('ps', 'lanzamientos', 'Lanzamientos') + it('ps', 'promos', 'Promociones') + '<li><a href="#encargo" data-seccion="ps:encargo">Pedir por encargo</a></li>')}${lado('bb', '<li><a href="#virales" data-seccion="bb:virales">Virales</a></li>' + it('bb', 'novedades', 'Novedades') + it('bb', 'vendidos', 'Los más vendidos') + it('bb', 'promos', 'Promociones'))}</nav>`;
  }
  function resultados(q) {
    const ps = B.llano(q).split(/\s+/).filter(Boolean); if (!ps.length) return null;
    return D.productos.filter(p => { const t = B.llano([p.nombre, p.marca, p.cat, p.opciones.join(' '), p.desc, TIENDAS[p.tienda].nombre].join(' ')); return ps.every(x => t.includes(x)); });
  }
  function dibujarBusqueda(q) {
    const r = resultados(q), c = $('#res'); if (!c) return;
    if (!r) { c.innerHTML = `<div class="sugerencias"><h2>Por marca</h2><div class="chips">${B.MARCAS.map(m => `<button type="button" data-sug="${esc(m)}">${esc(m)}</button>`).join('')}</div></div><div class="sugerencias"><h2>Por categoría</h2><div class="chips">${['ps', 'bb'].flatMap(t => TIENDAS[t].cats.map(x => `<a href="#/${t}/ver?cat=${encodeURIComponent(x)}">${esc(x)}</a>`)).join('')}</div></div>`; return; }
    if (!r.length) { c.innerHTML = `<div class="sugerencias"><h2>No encontramos “${esc(q)}” en ninguna de las dos tiendas.</h2><a class="boton" target="_blank" rel="noopener" href="${wa(`Hola, estoy buscando ${q}. ¿Lo pueden traer?`)}">Pedirlo por encargo</a></div>`; return; }
    const orden = [T, otra(T)];
    c.innerHTML = orden.map(t => { const g2 = r.filter(p => p.tienda === t); return g2.length ? `<section class="res" data-t="${t}"><h2>${TIENDAS[t].nombre}</h2><ul>${g2.map(p => `<li><a href="${link(p)}" data-ver="${esc(p.id)}"><img ${foto(p.foto, '62px')} alt=""><span>${esc(p.nombre)}${p.marca ? `<br><span class="t-marca">${esc(p.marca)}</span>` : ''}</span><span>${disp(p) === 'agotado' ? 'Agotado' : precio(p.precio, p.moneda)}</span></a></li>`).join('')}</ul></section>` : ''; }).join(''); B.hidratar(c);
  }
  function abrirBusqueda() {
    const d = $('#buscar'); d.innerHTML = `<search><form class="buscar-cab" id="form-buscar"><input type="search" name="q" aria-label="Buscar productos y marcas" placeholder="Buscar en las dos tiendas" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="search" autofocus><button type="button" class="cerrar" data-cierra aria-label="Cerrar la búsqueda">${ICO.cerrar}</button></form></search><div id="res" aria-live="polite"></div>`; dibujarBusqueda(''); abrir(d);
  }
  let ojoVisor = null;
  function abrirVisor(id) {
    const v0 = D.videos.find(v => v.id === id), vs = D.videos.filter(v => v.tienda === v0.tienda && v.visible), d = $('#visor');
    d.innerHTML = `<button type="button" class="cerrar" data-cierra aria-label="Cerrar los videos">${ICO.cerrar}</button><div class="visor-pista" tabindex="0" aria-label="Deslizá para ver el siguiente">${vs.map(v => { const p = prod(v.producto); return `<section class="visor-uno" data-v="${esc(v.id)}" aria-label="${esc(v.titulo)}">${etVideo(v)}<div class="visor-pie"><h2>${esc(v.titulo)}</h2>${p ? `<img ${foto(p.foto, '60px')} alt=""><p>${esc(p.nombre)}<br><b style="font-weight:500">${precio(p.precio, p.moneda)}</b></p><button type="button" class="boton" data-ver="${esc(p.id)}">Ver</button>` : ''}</div></section>`; }).join('')}</div>`;
    B.hidratar(d); $$('.video video').forEach(v => v.pause()); d.showModal(); const pista = $('.visor-pista', d); pista.scrollTop = vs.indexOf(v0) * pista.clientHeight;
    if (ojoVisor) ojoVisor.disconnect();
    ojoVisor = new IntersectionObserver(es => es.forEach(async e => { const v = $('video', e.target); await cargarVideo(v); if (calma.matches) v.controls = true; if (e.intersectionRatio > .6 && !calma.matches) v.play().catch(() => {}); else v.pause(); }), { root: pista, threshold: [0, .6, 1] });
    $$('.visor-uno', d).forEach(s => ojoVisor.observe(s));
  }
  $('#visor').addEventListener('close', () => { if (ojoVisor) ojoVisor.disconnect(); $('#visor').innerHTML = ''; if (!videosPausados && !calma.matches) $$('.video video').forEach(v => { ojo.unobserve(v); ojo.observe(v); }); });

  async function compartir(id, b) {
    const p = prod(id), url = location.href.split('#')[0] + link(p);
    try { if (navigator.share) return await navigator.share({ title: p.nombre, text: `${p.nombre}, ${precio(p.precio, p.moneda)}`, url }); await navigator.clipboard.writeText(url); b.textContent = 'Link copiado'; } catch (e) { if (e.name !== 'AbortError') b.textContent = 'No se pudo compartir'; }
  }

  // ---------- un solo oyente para todos los toques
  document.addEventListener('click', e => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const x = s => e.target.closest(s); let b;
    if ((b = x('[data-cierra]'))) return b.closest('dialog').close();
    if ((b = x('[data-abre]'))) { const q = b.dataset.abre; if (q === 'menu') { dibujarMenu(); $('#menu').showModal(); } else if (q === 'buscar') abrirBusqueda(); else { dibujarBolsa(); abrir($('#bolsa')); dibujarBolsa(); } return; }
    if ((b = x('[data-poner]'))) { const op = $('#ficha [name=op]:checked'), im = $('#ficha .ficha-foto img'), ok = agregar(b.dataset.poner, op ? op.value : '', b, im); if (ok) $('#ficha').close(); return; }
    if ((b = x('[data-agregar]'))) { const t = b.closest('.t,li'); agregar(b.dataset.agregar, null, b, t && $('img', t)); return; }
    if ((b = x('[data-par]'))) { const im = $$('img', b.closest('.par')), ids = b.dataset.par.split(','); let n = 0; ids.forEach((id, i) => { const p = prod(id); if (p && disp(p) !== 'agotado' && sumar(id, p.opciones[0] || '', 1)) { n++; setTimeout(() => volar(im[i]), i * 120); } }); const antes = 'Agregar los dos'; b.textContent = n === 2 ? 'Agregados' : n ? 'Agregamos el que queda' : 'No queda más stock'; voz.textContent = `${unidades()} productos en tu bolsa.`; setTimeout(() => { b.textContent = antes; }, 1700); return; }
    if ((b = x('[data-cant]'))) { const [id, op] = b.dataset.k.split('|'); sumar(id, op, +b.dataset.cant); return; }
    if ((b = x('[data-compartir]'))) return compartir(b.dataset.compartir, b);
    if ((b = x('[data-ver]'))) { e.preventDefault(); $$('dialog[open]').forEach(d => { if (d.id !== 'ficha') d.close(); }); return abrirFicha(b.dataset.ver); }
    if ((b = x('[data-video]'))) return abrirVisor(b.dataset.video);
    if ((b = x('button[data-filtro]'))) return aplicarFiltro(b.dataset.filtro, b.dataset.valor);
    if (x('[data-limpiar]')) { F = {}; history.replaceState(history.state, '', hashVer(T, F)); return pintarCuerpo(); }
    if ((b = x('[data-sug]'))) { const i = $('#buscar input'); i.value = b.dataset.sug; dibujarBusqueda(i.value); return i.focus(); }
    if ((b = x('[data-logo]'))) { D = B.leer(); D.logo = +b.dataset.logo; B.guardar(D); pintarMarco(); pintarPortada(); const l = $('.puerta[data-a=bb] .cuarto-logo'); if (l) l.outerHTML = imgLogo('bb', 'cuarto-logo'); return; }
    if ((b = x('[data-mueve]'))) { const p = $('.pista', b.closest('section')), a = p.firstElementChild.getBoundingClientRect().width + 12; p.scrollBy({ left: a * b.dataset.mueve * Math.max(1, Math.floor(p.clientWidth / a / 2)), behavior: calma.matches ? 'auto' : 'smooth' }); return; }
    if (x('#pausa')) { videosPausados = !videosPausados; $('#pausa').textContent = videosPausados ? 'Reproducir' : 'Pausar'; $$('.video video').forEach(v => { if (videosPausados) v.pause(); else { ojo.unobserve(v); ojo.observe(v); } }); return; }
    if ((b = x('#reiniciar'))) { // pide un segundo toque: esto no se puede deshacer
      if (!b.dataset.seguro) { b.dataset.seguro = '1'; b.textContent = 'Tocá de nuevo para borrar todo lo que cambiaste'; return; }
      B.reiniciar().catch(() => {}).then(() => { location.hash = ''; location.reload(); }); return; }
    if ((b = x('[data-seccion]'))) { e.preventDefault(); const [t, s] = b.dataset.seccion.split(':'); $$('dialog[open]').forEach(d => d.close()); const baja = () => { const el = document.getElementById(s); if (el) el.scrollIntoView({ behavior: 'auto', block: 'start' }); }; if (t !== T || vista !== 'inicio') { history.replaceState({ y: scrollY }, ''); history.pushState({}, '', '#/' + t); T = t; vista = 'inicio'; F = {}; pasar(t === 'ps', () => { pintarMarco(); pintarCuerpo(); baja(); }); } else baja(); return; }
    if ((b = x('a[href^="#"]'))) { e.preventDefault(); const h = b.getAttribute('href'); if (h.startsWith('#/')) return ir(h); const el = document.getElementById(h.slice(1)); if (el) el.scrollIntoView({ behavior: calma.matches ? 'auto' : 'smooth' }); }
  });
  document.addEventListener('change', e => { const s = e.target.closest('select[data-filtro]'); if (s) aplicarFiltro(s.dataset.filtro, s.value); });
  document.addEventListener('input', e => { if (e.target.matches('#form-buscar input')) dibujarBusqueda(e.target.value); });
  document.addEventListener('submit', e => {
    e.preventDefault(); const f = e.target, v = n => (f.elements[n] ? f.elements[n].value.trim() : '');
    if (f.id === 'form-encargo') window.open(wa(`Hola, quiero pedir por encargo:\n${v('que')}${v('marca') ? '\nMarca: ' + v('marca') : ''}${v('gasto') ? '\nPresupuesto: ' + v('gasto') : ''}`), '_blank', 'noopener');
    if (f.id === 'form-pedido') window.open(wa(textoPedido(v('nombre'), v('nota'))), '_blank', 'noopener');
    if (f.id === 'form-buscar') f.elements.q.blur();
  });
  // cerrar tocando afuera, donde el navegador todavía no lo hace solo
  if (!('closedBy' in HTMLDialogElement.prototype)) $$('dialog[closedby=any]').forEach(d => {
    const fuera = e => { const r = d.getBoundingClientRect(); return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom; }; let p = false;
    d.addEventListener('pointerdown', e => { p = e.target === d && fuera(e); }); d.addEventListener('pointerup', e => { if (p && fuera(e)) d.close(); });
  });

  // ---------- cabecera, cambios del panel y arranque
  function cabeza() { $('.cabeza').classList.toggle('firme', vista !== 'inicio' || scrollY > portada.offsetTop + portada.offsetHeight - 120); }
  let pend = false; addEventListener('scroll', () => { if (!pend) { pend = true; requestAnimationFrame(() => { pend = false; cabeza(); }); } }, { passive: true });
  const refrescar = () => { D = B.leer(); bolsa = B.leerBolsa(); const y = scrollY; pintar(); scrollTo(0, y); };
  addEventListener('storage', e => { if (e.key === B.BOLSA) { bolsa = B.leerBolsa(); pintarBolsa(); } else if (e.key === B.CLAVE || e.key === null) refrescar(); });
  addEventListener('pageshow', e => { if (e.persisted) refrescar(); });
  ancha.addEventListener('change', pintarMarco);

  history.scrollRestoration = 'manual';
  const r0 = leerRuta(location.hash) || { t: 'ps', v: 'inicio', f: {}, p: '' }; T = r0.t; vista = r0.v; F = r0.f; pintar();
  if (r0.p) { history.replaceState({}, '', '#/' + T); abrirFicha(r0.p); }
  if (html.classList.contains('intro')) { // la única animación de entrada: las dos paredes a la mitad y la costura se corre
    if (T !== 'ps' || vista !== 'inicio' || r0.p) html.classList.remove('intro');
    else { const listo = () => setTimeout(() => { if (!html.classList.contains('intro')) return; portada.classList.add('sola'); requestAnimationFrame(() => html.classList.remove('intro')); }, 900); const im = $$('.cuarto-foto', portada); Promise.all(im.map(i => i.decode ? i.decode().catch(() => {}) : 0)).then(listo); }
    try { sessionStorage.setItem('betty-intro', '1'); } catch (e) { /* sin permiso */ }
  }
})();
