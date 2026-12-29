(function () {
  'use strict';
  const B = window.Betty, { esc, precio, num, disp, foto, llano, TIENDAS, SECCIONES, PERMISOS, DISP } = B;
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const main = $('#contenido'), hoja = $('#hoja'), estado = $('#estado'), vista = $('#vista'), grande = matchMedia('(min-width:1240px)');
  const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const ICO = {
    productos: svg('<path d="M5 8h14l1 13H4L5 8Z"/><path d="M8.5 10.5V7a3.5 3.5 0 0 1 7 0v3.5"/>'),
    campanas: svg('<rect x="3.5" y="4.5" width="17" height="15"/><path d="m4 16.5 4.7-4.7 4 4 2.6-2.6 5 5"/><circle cx="15.7" cy="8.8" r="1.3"/>'),
    equipo: svg('<circle cx="9" cy="8.5" r="3.5"/><path d="M2.5 20c.4-4 2.900-6 6.500-6s6.100 2 6.500 6M15.500 5.300a3.500 3.500 0 0 1 0 6.400M18 14.600c2 .8 3.200 2.600 3.500 5.400"/>'),
    historial: svg('<path d="M4 4.500v5h5"/><path d="M4.400 9.500A8.200 8.200 0 1 1 3.800 13"/><path d="M12 8v4.600l3 1.900"/>'),
    mas: svg('<path d="M12 5v14M5 12h14"/>'), cerrar: svg('<path d="M5 5l14 14M19 5 5 19"/>')
  };
  const SEC = { productos: 'Productos', campanas: 'Campañas', equipo: 'Equipo', historial: 'Historial' };

  let D = B.leer(), quien = '', sec = 'productos', fil = { q: '', t: '', e: '' }, deQuien = '';
  let previo = null, previoDe = '', pend = null, nueva = {}, xl = null;
  try { quien = sessionStorage.getItem('betty-panel') || ''; } catch (e) { /* sin permiso */ }

  const yo = () => D.equipo.find(e => e.id === quien);
  const puede = k => { const y = yo(); return !!y && (y.id === 'betty' || !!y.permisos[k]); };
  const entra = s => s === 'productos' || puede(s);
  const prod = id => D.productos.find(p => p.id === id);
  const cuantos = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;
  const enStock = n => n ? `${n} en stock` : 'Agotado';
  /** "2.450", "2450,50", "Bs 1,250" → número. Un punto o coma seguido de tres cifras separa miles. */
  function aNumero(s) {
    if (typeof s === 'number') return s;
    s = String(s || '').replace(/[^\d.,-]/g, ''); if (!s) return NaN;
    const u = Math.max(s.lastIndexOf('.'), s.lastIndexOf(',')); if (u < 0) return +s;
    const miles = s.length - u - 1 === 3 && !(s.includes('.') && s.includes(',')), e = s.slice(0, miles ? undefined : u).replace(/[.,]/g, '');
    return miles ? +e : +(e + '.' + s.slice(u + 1));
  }

  // ---------- cambios: se guardan, quedan en el historial y se pueden deshacer
  const anotar = notas => { [].concat(notas || []).forEach(n => D.historial.unshift(Object.assign({ id: B.nuevoId('h'), cuando: new Date().toISOString(), quien: yo().nombre, antes: '', despues: '' }, n))); D.historial.length = Math.min(D.historial.length, 400); };
  function cambiar(fn, notas, texto, ver, fila) {
    cerrarStock(); D = B.leer(); const antes = JSON.stringify(D); fn(D); anotar(notas); B.guardar(D);
    previo = antes; previoDe = [].concat(notas)[0].sobre; decir(texto, ver); if (fila) refrescar(fila); else pintar();
  }
  function decir(texto, ver, sinDeshacer) {
    estado.innerHTML = `<p>${esc(texto)}</p><button type="button" class="cerrar" data-ok aria-label="Cerrar el aviso">${ICO.cerrar}</button>${sinDeshacer && !ver ? '' : `<div>${sinDeshacer ? '' : '<button type="button" data-deshacer>Deshacer</button>'}${ver ? `<a href="index.html${ver}" data-mirar>Ver en la página</a>` : ''}</div>`}`;
  }
  function deshacer() {
    if (!previo) return; const h = B.leer().historial; D = JSON.parse(previo); D.historial = h; previo = null;
    anotar({ accion: 'deshizo un cambio en', sobre: previoDe }); B.guardar(D); pintar(); decir('Quedó como estaba antes.', '', true);
  }
  const notaPrecio = (p, de, a, verbo) => ({ accion: verbo || 'cambió el precio de', sobre: p.nombre, antes: precio(de, p.moneda), despues: precio(a, p.moneda), ref: p.id, campo: 'precio', de, a });
  const notaStock = (p, de, a, verbo) => ({ accion: verbo || (a ? 'cambió el stock de' : 'marcó como agotado'), sobre: p.nombre, antes: enStock(de), despues: a ? enStock(a) : '', ref: p.id, campo: 'stock', de, a });
  const verProd = p => `#/${p.tienda}/p/${p.id}`;

  // varios toques seguidos en + o − quedan como un solo cambio
  function tocarStock(id, n) {
    if (pend && pend.id !== id) cerrarStock();
    D = B.leer(); const p = prod(id); if (!p) return; n = Math.max(0, Math.min(9999, Math.round(n) || 0));
    if (!pend) pend = { id, de: p.stock, antes: JSON.stringify(D) };
    if (n !== p.stock) { p.stock = n; B.guardar(D); } refrescar(id); clearTimeout(pend.t); pend.t = setTimeout(cerrarStock, 1000);
  }
  function cerrarStock() {
    if (!pend) return; const x = pend; pend = null; clearTimeout(x.t); D = B.leer(); const p = prod(x.id); if (!p || p.stock === x.de) return;
    anotar(notaStock(p, x.de, p.stock)); B.guardar(D); previo = x.antes; previoDe = p.nombre; decir(p.stock ? `${p.nombre}: ${enStock(p.stock)}.` : `${p.nombre} quedó ${DISP[disp(p)].toLowerCase()}.`, verProd(p));
  }
  addEventListener('pagehide', cerrarStock);
  function ponerPrecio(i) {
    const p = prod(i.dataset.precio), n = Math.round(aNumero(i.value) * 100) / 100, mal = !(n > 0); if (!p) return;
    i.closest('.p-precio').classList.toggle('mal', mal); i.toggleAttribute('aria-invalid', mal);
    if (mal) return decir('El precio tiene que ser un número mayor a cero.', '', true);
    if (n === p.precio) { i.value = num(n); return; }
    cambiar(d => { d.productos.find(x => x.id === p.id).precio = n; }, notaPrecio(p, p.precio, n), `${p.nombre}: ahora ${precio(n, p.moneda)}.`, verProd(p), p.id);
  }

  // ---------- productos
  const img = (p, sizes) => String(p.foto).startsWith('blob:') ? `src="${p.foto}"` : foto(p.foto, sizes);
  const que = p => `<div class="p-que"><h2>${esc(p.nombre)}</h2><p>${[p.marca, p.cat].filter(Boolean).map(esc).join(', ')}</p>${disp(p) === 'stock' ? '' : `<p class="p-est">${DISP[disp(p)]}</p>`}${p.foto ? '' : '<p class="p-est">Falta la foto</p>'}</div>`;
  const fila = p => { const n = esc(p.nombre), id = esc(p.id); return `<li class="p-fila" data-id="${id}" data-t="${p.tienda}"><img ${foto(p.foto, '78px')} alt="" loading="lazy" width="78" height="98">${que(p)}
    ${puede('productos') ? `<button type="button" class="p-editar" data-editar="${id}" aria-label="Editar ${n}">Editar</button>` : ''}
    <div class="p-campos">${puede('precios') ? `<label class="p-precio"><span class="oculto">Precio de ${n}</span><span>${p.moneda === 'USD' ? 'US$' : 'Bs'}</span><input data-precio="${id}" value="${num(p.precio)}" inputmode="decimal" enterkeyhint="done" autocomplete="off"></label>` : `<p class="p-fijo">${precio(p.precio, p.moneda)}</p>`}
    ${puede('stock') ? `<div class="p-stock" role="group" aria-label="Stock de ${n}"><button type="button" data-menos="${id}" aria-label="Quitar uno">−</button><input data-cuanto="${id}" value="${p.stock}" inputmode="numeric" enterkeyhint="done" autocomplete="off" aria-label="Cantidad"><button type="button" data-suma="${id}" aria-label="Sumar uno">+</button></div>` : `<p>${enStock(p.stock)}</p>`}</div></li>`; };
  function filtrados() {
    const q = llano(fil.q).split(/\s+/).filter(Boolean);
    return D.productos.filter(p => (!fil.t || p.tienda === fil.t) && (!fil.e || (fil.e === 'sinfoto' ? !p.foto : disp(p) === fil.e)) && q.every(x => llano([p.nombre, p.marca, p.cat, p.id].join(' ')).includes(x)));
  }
  const lista = () => { const ps = filtrados(); return ps.length ? `<ul>${ps.map(fila).join('')}</ul>` : `<div class="p-vacio"><p>No hay productos con esa búsqueda.</p><button type="button" class="boton linea" data-limpiar>Ver todos</button></div>`; };
  const chips = () => { const ps = D.productos.filter(p => !fil.t || p.tienda === fil.t), n = e => ps.filter(p => e === 'sinfoto' ? !p.foto : disp(p) === e).length; return [['', 'Todos', ps.length], ['stock', 'Entrega inmediata', n('stock')], ['encargo', 'Por encargo', n('encargo')], ['agotado', 'Agotados', n('agotado')], ['sinfoto', 'Sin foto', n('sinfoto')]].filter(x => x[0] !== 'sinfoto' || x[2] || fil.e === 'sinfoto').map(([v, t, c]) => `<li><button type="button" data-estado="${v || 'todos'}" aria-pressed="${fil.e === v}">${t} ${c}</button></li>`).join(''); };
  function refrescar(id) {
    const li = $(`[data-id="${CSS.escape(id)}"]`, main), p = prod(id); if (!li || !p) return;
    const t = document.createElement('div'); t.innerHTML = que(p); $('.p-que', li).replaceWith(t.firstChild); $('.p-chips').innerHTML = chips();
    const a = $('[data-precio]', li), b = $('[data-cuanto]', li); if (a && a !== document.activeElement) a.value = num(p.precio); if (b) b.value = p.stock;
  }

  // ---------- campañas: se dibujan con el mismo código de la portada
  const TAM = { 'logo-ps': [1000, 298], 'logo-bb1': [1000, 163], 'logo-bb2': [1000, 213], 'logo-bb3': [1000, 315] };
  const mini = c => { const l = c.tienda === 'ps' ? 'logo-ps' : 'logo-bb' + D.logo; return `<div class="p-mini" data-t="${c.tienda}" aria-hidden="true"><div class="p-real cuarto-${c.tienda}${c.foto === 'hero-' + c.tienda ? '' : ' velo'}"><img class="cuarto-foto" ${img(c, '200px')} alt=""><img class="cuarto-logo" src="${B.RUTA}${l}.webp" alt="" width="${TAM[l][0]}" height="${TAM[l][1]}"><div class="campana"><h2>${esc(c.titulo)}</h2><p>${esc(c.texto)}</p>${c.boton ? `<span class="boton">${esc(c.boton)}</span>` : ''}</div></div></div>`; };
  const tarjetaC = c => `<article class="p-campana">${mini(c)}<h3>${esc(c.titulo)}</h3><p class="p-est${c.activa ? '' : ' no'}">${c.activa ? 'En la página' : 'Guardada'}</p><div><button type="button" class="p-enlace" data-campana="${esc(c.id)}">Editar</button>${c.activa ? '' : `<button type="button" class="p-enlace" data-publicar="${esc(c.id)}">Publicar</button>`}</div></article>`;
  const tapa = v => String(v.archivo).startsWith('m:') ? `<video muted playsinline preload="metadata" data-medio-video="${esc(v.archivo)}"></video>` : `<img src="${B.RUTA}${esc(v.archivo)}.webp" alt="" loading="lazy" width="56" height="84">`;
  const filaV = v => { const p = prod(v.producto); return `<li class="p-video">${tapa(v)}<div><h3>${esc(v.titulo)}</h3><p class="t-marca">${p ? esc(p.nombre) : 'Sin producto'}</p><button type="button" class="p-enlace" data-editar-video="${esc(v.id)}" aria-label="Editar el video ${esc(v.titulo)}">Editar</button></div><label class="p-llave"><span class="oculto">Mostrar ${esc(v.titulo)} en la página</span><input type="checkbox" role="switch" data-video="${esc(v.id)}"${v.visible ? ' checked' : ''}></label></li>`; };

  // ---------- secciones
  const cara = e => `<span class="p-cara" aria-hidden="true">${esc(e.nombre[0].toUpperCase())}</span>`;
  const CORTO = { precios: 'los precios', stock: 'el stock', productos: 'los productos', campanas: 'las campañas', historial: 'el historial', equipo: 'el equipo' };
  const resumen = e => { if (e.id === 'betty') return 'Maneja todo'; const l = Object.keys(CORTO).filter(k => e.permisos[k]).map(k => CORTO[k]); return l.length ? 'Maneja ' + (l.length > 1 ? l.slice(0, -1).join(', ') + ' y ' : '') + l[l.length - 1] : 'Solo mira los productos'; };
  const V = {
    entrar: () => `<div class="p-entrar"><img src="${B.RUTA}logo-ps.webp" alt="Betty Terceros Personal Shopper" width="1000" height="298"><h1>¿Quién entra?</h1><p>En la página final cada persona entra con su usuario y su contraseña. Acá elegí a alguien y mirá qué puede hacer.</p><ul>${D.equipo.map(e => `<li><button type="button" data-entrar="${esc(e.id)}">${cara(e)}<b>${esc(e.nombre)}, ${esc(e.rol.toLowerCase())}</b><span>${resumen(e)}</span></button></li>`).join('')}</ul><button type="button" class="p-enlace" data-empezar="1">Volver la demostración al inicio</button></div>`,
    productos: () => `<div class="p-tit"><h1>Productos</h1>${puede('productos') ? '<div class="p-acc"><button type="button" class="boton" data-nuevo="1">Agregar producto</button><button type="button" class="boton linea" data-excel="1">Subir Excel</button></div>' : `<p>${esc(yo().nombre)} puede cambiar ${['precios', 'stock'].filter(puede).map(k => CORTO[k]).join(' y ') || 'nada todavía'}.</p>`}</div>
      <search class="p-busca"><input type="search" id="q" aria-label="Buscar por nombre, marca o categoría" placeholder="Buscar producto o marca" value="${esc(fil.q)}" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="search"></search>
      <fieldset class="p-tiendas"><legend class="oculto">Tienda</legend>${[['', 'Todas'], ['ps', 'Personal Shopper'], ['bb', 'Beauty Shop']].map(([v, t]) => `<label><input type="radio" name="tienda-fil" value="${v}"${fil.t === v ? ' checked' : ''}><span>${t}</span></label>`).join('')}</fieldset>
      <ul class="p-chips" aria-label="Filtrar por disponibilidad">${chips()}</ul><div id="lista">${lista()}</div>`,
    campanas: () => `<div class="p-tit"><h1>Campañas</h1><p>La portada de cada tienda. Podés dejar varias listas y publicar la que toca.</p></div>${['ps', 'bb'].map(t => `<section class="p-casa" data-t="${t}"><h2>${TIENDAS[t].nombre}</h2><div class="p-campanas">${D.campanas.filter(c => c.tienda === t).sort((a, b) => b.activa - a.activa).map(tarjetaC).join('')}<button type="button" class="p-nueva" data-campana-nueva="${t}">${ICO.mas}Nueva campaña</button></div>
      <div class="p-videos"><h3>Videos</h3><ul>${D.videos.filter(v => v.tienda === t).map(filaV).join('')}</ul><button type="button" class="boton linea" data-video-nuevo="${t}">Subir un video</button></div></section>`).join('')}`,
    equipo: () => `<div class="p-tit"><h1>Equipo</h1><p>Cada persona ve y cambia solo lo que tiene prendido.</p><div class="p-acc"><button type="button" class="boton" data-persona="1">Agregar persona</button></div></div><div class="p-gente">${D.equipo.map(e => { const d = e.id === 'betty', id = esc(e.id), n = esc(e.nombre); return `<section class="p-persona" aria-labelledby="p-${id}"><div class="p-persona-cab">${cara(e)}<div><h2 id="p-${id}">${n}</h2><p class="t-marca">${esc(e.rol)}</p></div>${e.id === quien ? '' : `<button type="button" class="p-enlace" data-entrar="${id}">Entrar como ${n}</button>`}</div>${d ? '<p>Es la dueña de la cuenta: siempre puede todo.</p>' : `<fieldset><legend class="oculto">Permisos de ${n}</legend>${Object.keys(PERMISOS).map(k => `<label class="p-llave"><span>${PERMISOS[k]}</span><input type="checkbox" role="switch" data-permiso="${id}:${k}"${e.permisos[k] ? ' checked' : ''}${e.id === quien ? ' disabled' : ''}></label>`).join('')}</fieldset>${e.id === quien ? '' : `<button type="button" class="p-enlace" data-quitar="${id}">Quitar a ${n}</button>`}`}</section>`; }).join('')}</div>`,
    historial() {
      const hs = D.historial.filter(h => !deQuien || h.quien === deQuien), dias = new Map(), hoy = new Date().toDateString(), ayer = new Date(Date.now() - 864e5).toDateString();
      hs.forEach(h => { const f = new Date(h.cuando), k = f.toDateString(), t = k === hoy ? 'Hoy' : k === ayer ? 'Ayer' : f.toLocaleDateString('es-BO', { weekday: 'long', day: 'numeric', month: 'long' }); if (!dias.has(t)) dias.set(t, []); dias.get(t).push(h); });
      const it = h => { const p = h.campo && prod(h.ref), se = p && puede(h.campo === 'precio' ? 'precios' : 'stock') && p[h.campo] !== h.de, val = se && (h.campo === 'precio' ? precio(h.de, p.moneda) : h.de ? enStock(h.de) : 'agotado');
        return `<li><time datetime="${esc(h.cuando)}">${new Date(h.cuando).toLocaleTimeString('es-BO', { hour: '2-digit', minute: '2-digit', hour12: false })}</time><div><p><b style="font-weight:500">${esc(h.quien)}</b> ${esc(h.accion)} ${esc(h.sobre)}</p>${h.antes && h.despues ? `<p class="t-marca">De ${esc(h.antes)} a ${esc(h.despues)}</p>` : h.antes || h.despues ? `<p class="t-marca">${h.antes ? 'Antes: ' + esc(h.antes) : esc(h.despues)}</p>` : ''}</div>${se ? `<button type="button" class="p-enlace" data-volver="${esc(h.id)}">Volver a ${esc(val)}</button>` : ''}</li>`; };
      const gente = [...new Set(D.historial.map(h => h.quien))];
      return `<div class="p-tit"><h1>Historial</h1><p>Quién cambió qué, y cuándo. Un precio o un stock se puede volver atrás desde acá.</p></div><ul class="p-chips" aria-label="Filtrar por persona">${['', ...gente].map(g => `<li><button type="button" data-de="${esc(g || 'todos')}" aria-pressed="${deQuien === g}">${esc(g || 'Todos')}</button></li>`).join('')}</ul><div class="p-hist">${[...dias].map(([t, l]) => `<h2>${esc(t[0].toUpperCase() + t.slice(1))}</h2><ol>${l.map(it).join('')}</ol>`).join('') || '<p class="p-vacio">Todavía no hay cambios.</p>'}</div>`;
    }
  };

  const firma = el => { if (!el || !main.contains(el)) return ''; if (el.id) return '#' + CSS.escape(el.id); const a = [...el.attributes].find(x => x.name.startsWith('data-') && x.value); return a ? `[${a.name}="${CSS.escape(a.value)}"]` : ''; };
  async function videosPropios(r) { for (const v of $$('[data-medio-video]', r)) { const id = v.dataset.medioVideo; v.removeAttribute('data-medio-video'); try { v.src = await B.medios.url(id) + '#t=0.1'; } catch (e) { /* no está */ } } }
  function pintar() {
    const y = yo(), f = firma(document.activeElement), una = Object.keys(SEC).filter(entra).length < 2; document.body.classList.toggle('p-fuera', !y); document.body.classList.toggle('p-sola', !!y && una); document.body.dataset.logoBb = D.logo;
    if (!y) { $('#cabeza').innerHTML = ''; $('#nav').innerHTML = ''; estado.innerHTML = ''; main.innerHTML = V.entrar(); mostrarVista(); return; }
    if (!entra(sec)) sec = 'productos';
    $('#cabeza').innerHTML = `<a href="index.html" data-mirar aria-label="Ver la página"><img src="${B.RUTA}logo-ps.webp" alt="" width="1000" height="298"></a><a class="p-ver" href="index.html" data-mirar>Ver la página</a><button type="button" class="p-quien" data-salir="1">${cara(y)}${esc(y.nombre)}<span class="oculto">, cambiar de persona</span></button>`;
    $('#nav').innerHTML = una ? '' : Object.keys(SEC).filter(entra).map(s => `<a href="#${s}"${s === sec ? ' aria-current="page"' : ''}>${ICO[s]}${SEC[s]}</a>`).join('');
    main.innerHTML = V[sec](); document.title = SEC[sec] + ', panel de Betty (demostración)'; B.hidratar(main); videosPropios(main); mostrarVista();
    const el = f && $(f, main); if (el) el.focus({ preventScroll: true });
  }
  function mostrarVista() {
    vista.hidden = !(grande.matches && yo()); if (vista.hidden || $('iframe', vista)) return;
    vista.innerHTML = '<div><h2>La página, en vivo</h2><a href="index.html" target="_blank">Abrir aparte</a></div><iframe src="index.html" title="Vista previa de la página"></iframe>';
  }
  function irA(s) { cerrarStock(); sec = SEC[s] && entra(s) ? s : 'productos'; pintar(); scrollTo(0, 0); main.focus({ preventScroll: true }); }

  // ---------- hojas
  function abrirHoja(titulo, cuerpo) {
    hoja.innerHTML = `<div class="p-hoja-cab"><h2 id="hoja-t">${titulo}</h2><button type="button" class="cerrar" data-cierra aria-label="Cerrar">${ICO.cerrar}</button></div><div class="p-cuerpo">${cuerpo}</div>`;
    B.hidratar(hoja); videosPropios(hoja); if (!hoja.open) hoja.showModal(); hoja.scrollTop = 0;
  }
  hoja.addEventListener('close', () => { hoja.innerHTML = ''; if (nueva.url) URL.revokeObjectURL(nueva.url); nueva = {}; xl = null; });
  const campo = (n, etiqueta, valor, attr, ayuda) => `<div class="campo"><label for="f-${n}">${etiqueta}</label><input id="f-${n}" name="${n}" value="${esc(valor)}" autocomplete="off" aria-describedby="${ayuda ? `a-${n} ` : ''}e-${n}" ${attr || ''}>${ayuda ? `<small id="a-${n}">${ayuda}</small>` : ''}<p class="p-error" id="e-${n}"></p></div>`;
  const radios = (n, leyenda, ops, va, no) => `<fieldset class="p-grupo"><legend>${leyenda}</legend><div class="p-opc">${ops.map(([v, t]) => `<label><input type="radio" name="${n}" value="${v}"${v === va ? ' checked' : ''}${no ? ' disabled' : ''}><span>${t}</span></label>`).join('')}</div></fieldset>`;
  const check = (n, v, t, si) => `<label class="p-check"><input type="checkbox" name="${n}" value="${v}"${si ? ' checked' : ''}><span>${t}</span></label>`;
  const cats = (t, va) => `<option value="">Elegí una</option>${TIENDAS[t].cats.map(c => `<option${c === va ? ' selected' : ''}>${esc(c)}</option>`).join('')}`;
  const ANCLAS = ['novedades', 'vendidos', 'favoritos', 'lanzamientos'];
  function fallas(f, e) { // muestra cada error al lado de su campo y lleva al primero
    $$('.p-error', f).forEach(x => { x.textContent = ''; }); $$('[aria-invalid]', f).forEach(x => x.removeAttribute('aria-invalid'));
    const ks = Object.keys(e); ks.forEach(k => { const c = $('#f-' + k, f), m = $('#e-' + k, f); if (c) c.setAttribute('aria-invalid', 'true'); if (m) m.textContent = e[k]; }); if (ks.length) { const c = $('#f-' + ks[0], f); if (c) c.focus(); } return ks.length > 0;
  }

  function formProducto(id) {
    const p = id ? prod(id) : { id: '', tienda: fil.t || 'bb', nombre: '', marca: '', cat: '', precio: '', moneda: 'BOB', stock: 1, antes: null, encargo: false, desc: '', opciones: [], secciones: ['novedades'], foto: '' }; if (!p) return;
    const fp = id && !puede('precios'), fs = id && !puede('stock');
    abrirHoja(id ? 'Editar producto' : 'Agregar producto', `<form id="f-producto" data-id="${esc(id || '')}" novalidate>
      <div class="p-foto"><img id="f-img" ${foto(p.foto, '112px')} alt="Foto del producto"><div><label class="boton linea p-archivo">${p.foto ? 'Cambiar la foto' : 'Poner una foto'}<input type="file" name="archivo" accept="image/*"></label><p class="p-error" id="e-archivo"></p></div></div>
      ${campo('nombre', 'Nombre', p.nombre, 'required enterkeyhint="next"')}
      ${campo('marca', 'Marca', p.marca, 'list="f-marcas" enterkeyhint="next"')}<datalist id="f-marcas">${B.MARCAS.map(m => `<option value="${esc(m)}">`).join('')}</datalist>
      ${radios('tienda', 'Tienda', [['ps', 'Personal Shopper'], ['bb', 'Beauty Shop']], p.tienda)}
      <div class="campo"><label for="f-cat">Categoría</label><select id="f-cat" name="cat" aria-describedby="e-cat">${cats(p.tienda, p.cat)}</select><p class="p-error" id="e-cat"></p></div>
      <div class="p-dos">${campo('precio', 'Precio', p.precio === '' ? '' : num(p.precio), `inputmode="decimal" ${fp ? 'readonly' : ''}`)}${radios('moneda', 'Moneda', [['BOB', 'Bs'], ['USD', 'US$']], p.moneda, fp)}</div>
      <div class="p-dos">${campo('antes', 'Precio anterior', p.antes ? num(p.antes) : '', `inputmode="decimal" ${fp ? 'readonly' : ''}`, 'Si lo llenás, sale en Promociones.')}${campo('stock', 'Stock', p.stock, `inputmode="numeric" ${fs ? 'readonly' : ''}`)}</div>
      <div class="p-grupo">${check('encargo', '1', 'Se puede pedir por encargo cuando no hay stock', p.encargo)}</div>
      ${campo('opciones', 'Tonos, tallas o tamaños', p.opciones.join(', '), '', 'Separalos con coma. Por ejemplo: Rosa, Durazno.')}
      <div class="campo"><label for="f-desc">Descripción</label><textarea id="f-desc" name="desc" rows="3">${esc(p.desc)}</textarea></div>
      <fieldset class="p-grupo"><legend>Mostrarlo también en</legend>${ANCLAS.map(k => check('sec', k, SECCIONES[k], p.secciones.includes(k))).join('')}</fieldset>
      ${id ? '<button type="button" class="p-borrar" data-borrar="1">Borrar este producto</button>' : ''}
      <div class="p-pie"><button type="submit" class="boton">${id ? 'Guardar cambios' : 'Agregar producto'}</button></div></form>`);
  }
  async function guardarProducto(f) {
    const id = f.dataset.id, b = id ? prod(id) : null, v = n => String(f.elements[n].value || '').trim(), pr = aNumero(v('precio')), an = v('antes') ? aNumero(v('antes')) : null, st = v('stock') === '' ? 0 : aNumero(v('stock')), e = {};
    if (!v('nombre')) e.nombre = 'Poné el nombre del producto.'; if (!v('cat')) e.cat = 'Elegí una categoría.'; if (!(pr > 0)) e.precio = 'Poné un precio mayor a cero.';
    if (an !== null && !(an > pr)) e.antes = 'Tiene que ser mayor al precio de ahora.'; if (!(st >= 0) || st % 1) e.stock = 'Poné un número entero.';
    if (fallas(f, e)) return;
    const p = { id: id || B.nuevoId('p'), tienda: v('tienda'), nombre: v('nombre'), marca: v('marca'), cat: v('cat'), precio: pr, moneda: b && !puede('precios') ? b.moneda : v('moneda'), stock: st, antes: an, encargo: f.elements.encargo.checked, desc: v('desc'),
      opciones: v('opciones').split(',').map(x => x.trim()).filter(Boolean), secciones: $$('[name=sec]:checked', f).map(x => x.value).concat(an ? 'promos' : []), foto: b ? b.foto : '' };
    if (nueva.blob) { try { p.foto = await B.medios.guardar(nueva.blob); } catch (x) { return void fallas(f, { archivo: 'Este navegador no deja guardar la foto. Probá sin el modo privado.' }); } }
    const notas = [];
    if (!b) notas.push({ accion: 'agregó', sobre: p.nombre, despues: precio(p.precio, p.moneda) });
    else {
      const NOM = { nombre: 'nombre', marca: 'marca', tienda: 'tienda', cat: 'categoría', moneda: 'moneda', antes: 'precio anterior', encargo: 'pedido por encargo', desc: 'descripción', opciones: 'tonos o tallas', secciones: 'secciones', foto: 'foto' };
      const otros = Object.keys(NOM).filter(k => JSON.stringify(k === 'secciones' ? [...p[k]].sort() : p[k]) !== JSON.stringify(k === 'secciones' ? [...b[k]].sort() : b[k]));
      if (otros.length) notas.push({ accion: 'editó', sobre: p.nombre, despues: 'Cambió: ' + otros.map(k => NOM[k]).join(', ') });
      if (p.stock !== b.stock) notas.push(notaStock(p, b.stock, p.stock)); if (p.precio !== b.precio) notas.push(notaPrecio(p, b.precio, p.precio));
      if (!notas.length) return hoja.close();
    }
    hoja.close(); cambiar(d => { const i = d.productos.findIndex(x => x.id === p.id); if (i < 0) d.productos.unshift(p); else d.productos[i] = p; }, notas, b ? `Guardaste ${p.nombre}.` : `${p.nombre} ya está en la página.`, verProd(p));
  }
  /** Achica la foto antes de guardarla: las del celular pesan demasiado para una página */
  async function achicar(archivo) {
    const u = URL.createObjectURL(archivo);
    try {
      const i = new Image(); i.src = u; await i.decode(); const k = Math.min(1, 1400 / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement('canvas');
      c.width = Math.round(i.naturalWidth * k); c.height = Math.round(i.naturalHeight * k); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height);
      const w = await new Promise(ok => c.toBlob(ok, 'image/webp', .85)); return w && w.type === 'image/webp' ? w : await new Promise(ok => c.toBlob(ok, 'image/jpeg', .87));
    } finally { URL.revokeObjectURL(u); }
  }
  async function elegirFoto(input) {
    const a = input.files[0], f = input.form; if (!a) return;
    try { nueva.blob = await achicar(a); } catch (e) { fallas(f, { archivo: 'No se pudo leer esa foto. Probá con una en JPG o PNG.' }); return; }
    fallas(f, {}); if (nueva.url) URL.revokeObjectURL(nueva.url); nueva.url = URL.createObjectURL(nueva.blob);
    if (f.id === 'f-producto') { const i = $('#f-img'); i.removeAttribute('srcset'); i.src = nueva.url; } else { $$('[name=foto]', f).forEach(x => { x.checked = false; }); previa(f); }
  }

  // ---------- campañas y videos
  const destinos = (t, va) => { const o = (v, n) => `<option value="${esc(v)}"${v === va ? ' selected' : ''}>${esc(n)}</option>`, ms = [...new Set(D.productos.filter(p => p.tienda === t).map(p => p.marca).filter(Boolean))].sort(); return o('todo', 'Todo el catálogo') + ANCLAS.concat('promos').map(k => o(k, SECCIONES[k])).join('') + `<optgroup label="Categorías">${TIENDAS[t].cats.map(c => o('cat:' + c, c)).join('')}</optgroup><optgroup label="Marcas">${ms.map(m => o('marca:' + m, m)).join('')}</optgroup>`; };
  const leerCampana = f => ({ tienda: f.dataset.t, titulo: f.elements.titulo.value.trim(), texto: f.elements.texto.value.trim(), boton: f.elements.boton.value.trim(), destino: f.elements.destino.value, foto: nueva.url || (f.elements.foto.value || f.dataset.foto) });
  const previa = f => { $('.p-previa', f).innerHTML = mini(leerCampana(f)); B.hidratar($('.p-previa', f)); };
  function formCampana(id, t) {
    const c = id ? D.campanas.find(x => x.id === id) : { id: '', tienda: t, titulo: '', texto: '', boton: 'Ver novedades', destino: 'novedades', foto: 'hero-' + t, activa: false }; if (!c) return;
    const fs = ['hero-ps', 'c1-ps', 'hero-bb', 'c2-bb'].sort((a, b) => b.endsWith(c.tienda) - a.endsWith(c.tienda)); if (!fs.includes(c.foto)) fs.splice(0, 0, c.foto);
    abrirHoja(id ? 'Editar campaña' : 'Nueva campaña', `<form id="f-campana" data-id="${esc(c.id)}" data-t="${c.tienda}" data-foto="${esc(c.foto)}" novalidate><div class="p-previa">${mini(c)}</div>
      <fieldset class="p-grupo"><legend>Foto</legend><div class="p-fotos">${fs.slice(0, 4).map((x, i) => `<label><input type="radio" name="foto" value="${esc(x)}" aria-label="Foto ${i + 1}"${x === c.foto ? ' checked' : ''}><img ${foto(x, '90px')} alt=""></label>`).join('')}</div><label class="boton linea p-archivo" style="margin-top:12px">Subir otra foto<input type="file" name="archivo" accept="image/*"></label><p class="p-error" id="e-archivo"></p></fieldset>
      ${campo('titulo', 'Título', c.titulo, 'required maxlength="42" enterkeyhint="next"')}${campo('texto', 'Texto', c.texto, 'maxlength="80" enterkeyhint="next"')}
      <div class="p-dos">${campo('boton', 'Botón', c.boton, 'maxlength="22"')}<div class="campo"><label for="f-destino">El botón lleva a</label><select id="f-destino" name="destino">${destinos(c.tienda, c.destino)}</select></div></div>
      ${id && !c.activa ? '<button type="button" class="p-borrar" data-borrar-campana="1">Borrar esta campaña</button>' : ''}
      <div class="p-pie">${c.activa ? '<button type="submit" class="boton" value="guardar">Guardar cambios</button>' : '<button type="submit" class="boton linea" value="guardar">Guardar</button><button type="submit" class="boton" value="publicar">Publicar ahora</button>'}</div></form>`);
  }
  async function guardarCampana(f, publicar) {
    const c = leerCampana(f); if (fallas(f, c.titulo ? {} : { titulo: 'Poné un título.' })) return;
    if (nueva.blob) { try { c.foto = await B.medios.guardar(nueva.blob); } catch (x) { return void fallas(f, { archivo: 'Este navegador no deja guardar la foto. Probá sin el modo privado.' }); } }
    c.id = f.dataset.id || B.nuevoId('c'); const va = D.campanas.find(x => x.id === c.id); c.activa = publicar || !!(va && va.activa);
    hoja.close(); cambiar(d => { const i = d.campanas.findIndex(x => x.id === c.id); if (i < 0) d.campanas.push(c); else d.campanas[i] = c; if (publicar) d.campanas.forEach(x => { if (x.tienda === c.tienda) x.activa = x.id === c.id; }); }, { accion: publicar ? 'publicó la campaña' : va ? 'editó la campaña' : 'guardó la campaña', sobre: c.titulo }, publicar ? `“${c.titulo}” ya está en la portada.` : `Guardaste “${c.titulo}”.`, c.activa ? '#/' + c.tienda : '');
  }
  const publicar = id => { const c = D.campanas.find(x => x.id === id); cambiar(d => d.campanas.forEach(x => { if (x.tienda === c.tienda) x.activa = x.id === id; }), { accion: 'publicó la campaña', sobre: c.titulo }, `“${c.titulo}” ya está en la portada.`, '#/' + c.tienda); };
  function formVideo(id, t) {
    const v = id ? D.videos.find(x => x.id === id) : { id: '', tienda: t, titulo: '', producto: '', archivo: '', visible: true }; if (!v) return;
    abrirHoja(id ? 'Editar video' : 'Subir un video', `<form id="f-video" data-id="${esc(v.id)}" data-t="${v.tienda}" novalidate>
      ${id ? '' : '<div class="campo"><label class="boton linea p-archivo">Elegir el video<input type="file" id="f-video-a" name="video" accept="video/*" aria-describedby="a-video e-video"></label><small id="a-video">Vertical queda mejor. Hasta 80 MB.</small><p class="p-error" id="e-video"></p></div>'}
      ${campo('titulo', 'Título', v.titulo, 'required maxlength="50"')}<div class="campo"><label for="f-prod">Producto que se compra desde el video</label><select id="f-prod" name="producto"><option value="">Ninguno</option>${D.productos.filter(p => p.tienda === v.tienda).map(p => `<option value="${esc(p.id)}"${p.id === v.producto ? ' selected' : ''}>${esc(p.nombre)}</option>`).join('')}</select></div>
      ${id ? '<button type="button" class="p-borrar" data-borrar-video="1">Borrar este video</button>' : ''}<div class="p-pie"><button type="submit" class="boton">${id ? 'Guardar cambios' : 'Publicar el video'}</button></div></form>`);
  }
  async function guardarVideo(f) {
    const id = f.dataset.id, a = f.elements.video && f.elements.video.files[0], e = {}; let archivo = '';
    if (!id && !a) e.video = 'Elegí un video de tu celular.'; else if (a && a.size > 80 * 1048576) e.video = 'Pesa más de 80 MB. Probá con uno más corto.'; if (!f.elements.titulo.value.trim()) e.titulo = 'Poné un título corto.';
    if (fallas(f, e)) return;
    if (a) { try { archivo = await B.medios.guardar(a); } catch (x) { return void fallas(f, { video: 'Este navegador no deja guardar el video. Probá sin el modo privado.' }); } }
    const t = f.dataset.t, titulo = f.elements.titulo.value.trim(), producto = f.elements.producto.value; hoja.close();
    cambiar(d => { const v = d.videos.find(x => x.id === id); if (v) Object.assign(v, { titulo, producto }); else d.videos.unshift({ id: B.nuevoId('v'), tienda: t, titulo, producto, archivo, visible: true }); }, { accion: id ? 'editó el video' : 'subió el video', sobre: titulo }, id ? `Guardaste “${titulo}”.` : `“${titulo}” ya está en la página.`, '#/' + t);
  }

  // ---------- Excel
  const libs = {}, lib = n => libs[n] || (libs[n] = new Promise((ok, no) => { const s = document.createElement('script'); s.src = `assets/lib/${n}.min.js`; s.onload = ok; s.onerror = () => { delete libs[n]; no(new Error('red')); }; document.head.append(s); }));
  const COL = { codigo: ['Código', 'sku'], tienda: ['Tienda'], nombre: ['Nombre', 'producto'], marca: ['Marca'], cat: ['Categoría'], precio: ['Precio'], moneda: ['Moneda'], antes: ['Precio anterior'], stock: ['Stock', 'cantidad'], encargo: ['Por encargo', 'encargo'], desc: ['Descripción'], opciones: ['Opciones', 'tonos', 'tallas'], secciones: ['Secciones', 'seccion'], foto: ['Foto', 'fotos'] };
  const limpio = x => llano(x == null ? '' : x).replace(/[*:]/g, '').trim(), esCol = (k, x) => COL[k].some(a => llano(a) === limpio(x));
  const FOTOS = new Set(D.productos.map(p => p.foto).concat('ps-lentes-negros', 'ps-panuelo-marfil', 'bb-set', 'bb-crema-noche'));
  function interpretar(filas) {
    const i = filas.findIndex(f => Object.keys(COL).filter(k => f.some(x => esCol(k, x))).length >= 3); if (i < 0) throw new Error('No encontramos las columnas. Usá la plantilla y no borres la primera fila.');
    const donde = {}; Object.keys(COL).forEach(k => { donde[k] = filas[i].findIndex(x => esCol(k, x)); });
    return filas.slice(i + 1).map((f, j) => [f, i + j + 2]).filter(([f]) => f.some(x => x != null && String(x).trim() !== '')).map(([f, n]) => unaFila(k => { const x = donde[k] < 0 ? null : f[donde[k]]; return x == null ? '' : typeof x === 'number' ? x : String(x).trim(); }, n));
  }
  function unaFila(c, fila) {
    const nom = String(c('nombre')), cod = llano(c('codigo')).replace(/[^a-z0-9-]+/g, '-'), tt = llano(c('tienda')), t = tt.includes('beauty') ? 'bb' : tt.includes('personal') ? 'ps' : '';
    const v = (cod && prod(cod)) || D.productos.find(p => nom && llano(p.nombre) === llano(nom) && (!t || p.tienda === t)), r = { fila, nombre: nom || (v && v.nombre) || 'Sin nombre' }, mal = error => Object.assign(r, { tipo: 'error', error });
    if (!v && !nom) return mal('Falta el nombre.');
    const p = v ? JSON.parse(JSON.stringify(v)) : { id: cod || '', tienda: '', nombre: '', marca: '', cat: '', precio: 0, moneda: 'BOB', stock: 0, antes: null, encargo: false, desc: '', opciones: [], secciones: [], foto: '' }, hay = k => c(k) !== '', cambios = [];
    if (nom) p.nombre = nom; if (t) p.tienda = t; if (!p.tienda) return mal('Falta la tienda: Personal Shopper o Beauty Shop.'); if (hay('marca')) p.marca = String(c('marca')); if (hay('desc')) p.desc = String(c('desc'));
    if (hay('cat')) { const k = TIENDAS[p.tienda].cats.find(x => llano(x) === llano(c('cat'))); if (!k) return mal(`La categoría “${c('cat')}” no existe en ${TIENDAS[p.tienda].nombre}.`); p.cat = k; } if (!p.cat) return mal('Falta la categoría.');
    if (!v || puede('precios')) {
      if (hay('precio')) { const n = aNumero(c('precio')); if (!(n > 0)) return mal(`El precio “${c('precio')}” no es un número.`); p.precio = n; } if (!p.precio) return mal('Falta el precio.');
      if (hay('moneda')) p.moneda = /us|\$|dol/.test(llano(c('moneda'))) ? 'USD' : 'BOB'; if (hay('antes')) { const n = aNumero(c('antes')); p.antes = n > p.precio ? n : null; }
    }
    if (!v || puede('stock')) { if (hay('stock')) { const n = aNumero(c('stock')); if (!(n >= 0) || n % 1) return mal(`El stock “${c('stock')}” no es un número entero.`); p.stock = n; } if (hay('encargo')) p.encargo = /^(si|x|1|true|verdadero)/.test(llano(c('encargo'))); }
    if (hay('opciones')) p.opciones = String(c('opciones')).split(',').map(x => x.trim()).filter(Boolean);
    if (hay('secciones')) p.secciones = String(c('secciones')).split(',').map(llano).map(x => ANCLAS.find(k => llano(SECCIONES[k]).includes(x.trim()) && x.trim())).filter(Boolean);
    p.secciones = p.secciones.filter(x => x !== 'promos').concat(p.antes ? 'promos' : []);
    if (hay('foto')) { const n = llano(c('foto')).replace(/\.(jpe?g|png|webp|heic)$/, ''); if (FOTOS.has(n)) p.foto = n; else r.falta = n; } else if (!v) r.falta = llano(p.nombre);
    if (v) {
      if (p.precio !== v.precio || p.moneda !== v.moneda) cambios.push(`Precio: de ${precio(v.precio, v.moneda)} a ${precio(p.precio, p.moneda)}`); if (p.stock !== v.stock) cambios.push(`Stock: de ${v.stock} a ${p.stock}`);
      const otros = { nombre: 'nombre', marca: 'marca', cat: 'categoría', antes: 'precio anterior', encargo: 'por encargo', desc: 'descripción', opciones: 'opciones', secciones: 'secciones', foto: 'foto' }, o = Object.keys(otros).filter(k => JSON.stringify([].concat(p[k]).sort()) !== JSON.stringify([].concat(v[k]).sort())).map(k => otros[k]); if (o.length) cambios.push('Cambia: ' + o.join(', '));
    }
    return Object.assign(r, { tipo: !v ? 'nuevo' : cambios.length ? 'cambio' : 'igual', p, v, cambios });
  }
  function hojaExcel() {
    xl = null; abrirHoja('Subir productos con Excel', `<div class="p-pasos">
      <section class="p-bajar"><h3>1. Bajá la planilla</h3><p>Una fila por producto. Las listas de tienda, categoría y moneda ya vienen armadas.</p><a class="boton linea" href="assets/plantilla-productos.xlsx" download>Planilla vacía</a><button type="button" class="boton linea" data-bajar="1">Planilla con tus productos de ahora</button></section>
      <section><h3>2. Subila cuando esté llena</h3><p>Antes de guardar te mostramos qué va a cambiar.</p><label class="boton p-archivo">Elegir el archivo<input type="file" id="f-excel" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"></label><p class="p-error" id="e-excel" role="alert"></p></section>
      <section><h3>¿Querés probar ahora?</h3><p>Tenemos una planilla de ejemplo con productos nuevos, cambios de precio y un error a propósito.</p><button type="button" class="boton linea" data-ejemplo="1">Usar la planilla de ejemplo</button></section></div>`);
  }
  async function abrirExcel(archivo, nombre) {
    const err = t => { const e = $('#e-excel'); if (e) e.textContent = t; }; err('');
    if (!/\.xlsx$/i.test(nombre)) return err('Ese archivo no es .xlsx. En Excel: Archivo, Guardar como, Libro de Excel (.xlsx).');
    try {
      await lib('read-excel-file'); const r = await window.readXlsxFile(archivo), h = Array.isArray(r) && r[0] && r[0].data ? r[0].data : r; D = B.leer();
      xl = { nombre, filas: interpretar(h), fotos: new Map() }; if (!xl.filas.length) return err('La planilla está vacía. Llená una fila por producto.'); revisarExcel();
    } catch (e) { err(/columnas/.test(e.message) ? e.message : 'No se pudo leer el archivo. Abrilo en Excel, guardalo de nuevo y probá otra vez.'); }
  }
  function revisarExcel() {
    const n = t => xl.filas.filter(f => f.tipo === t).length, nuevos = n('nuevo'), cambian = n('cambio'), mal = n('error'), van = nuevos + cambian, faltan = xl.filas.filter(f => f.falta && !(f.p && f.p.foto) && !xl.fotos.has(f.falta)).length;
    const li = f => f.tipo === 'error' ? `<li><span class="p-cual" aria-hidden="true">${f.fila}</span><div><b>${esc(f.nombre)}</b><p class="mal">Fila ${f.fila}: ${esc(f.error)}</p></div></li>`
      : `<li><img ${xl.fotos.has(f.falta) ? `src="${xl.fotos.get(f.falta).url}"` : foto(f.p.foto, '52px')} alt=""><div><b>${esc(f.p.nombre)}</b><p>${f.tipo === 'nuevo' ? `Nuevo en ${TIENDAS[f.p.tienda].nombre}, ${precio(f.p.precio, f.p.moneda)}, ${f.p.stock || !f.p.encargo ? enStock(f.p.stock).toLowerCase() : 'por encargo'}` : f.tipo === 'igual' ? 'Sin cambios' : f.cambios.map(esc).join('<br>')}</p></div></li>`;
    const orden = { error: 0, nuevo: 1, cambio: 2, igual: 3 };
    abrirHoja('Revisá antes de cargar', `<p style="margin-bottom:16px">${esc(xl.nombre)}</p><dl class="p-cuenta"><div><dt>${nuevos === 1 ? 'nuevo' : 'nuevos'}</dt><dd>${nuevos}</dd></div><div><dt>con cambios</dt><dd>${cambian}</dd></div><div class="mal${mal ? '' : ' cero'}"><dt>con error</dt><dd>${mal}</dd></div></dl>${mal ? `<p style="margin-bottom:14px">${mal === 1 ? 'La fila con error no se carga' : 'Las filas con error no se cargan'}. Podés corregirla en Excel y subirla después.</p>` : ''}
      ${faltan ? `<div class="p-grupo"><label class="boton linea p-archivo">Agregar las fotos (faltan ${faltan})<input type="file" id="f-fotos" accept="image/*" multiple></label><small>Elegilas todas juntas. Se acomodan solas si el archivo se llama igual que en la columna Foto.</small></div>` : ''}
      <ul class="p-filas">${[...xl.filas].sort((a, b) => orden[a.tipo] - orden[b.tipo]).map(li).join('')}</ul><div class="p-pie"><button type="button" class="boton linea" data-excel="1">Elegir otro</button>${van ? `<button type="button" class="boton" data-cargar="1">Cargar ${cuantos(van, 'producto', 'productos')}</button>` : ''}</div>`);
  }
  async function fotosExcel(archivos) { for (const a of archivos) { const n = llano(a.name).replace(/\.[a-z0-9]+$/, ''); if (!xl.filas.some(f => f.falta === n)) continue; try { const blob = await achicar(a); xl.fotos.set(n, { blob, url: URL.createObjectURL(blob) }); } catch (e) { /* esa foto no se pudo leer */ } } revisarExcel(); }
  async function cargarExcel() {
    const fs = xl.filas.filter(f => f.tipo === 'nuevo' || f.tipo === 'cambio'), fotos = xl.fotos, nuevos = fs.filter(f => f.tipo === 'nuevo').length, cambian = fs.length - nuevos, notas = [];
    for (const f of fs) { if (!f.p.id) f.p.id = B.nuevoId('p'); if (fotos.has(f.falta)) { try { f.p.foto = await B.medios.guardar(fotos.get(f.falta).blob); } catch (e) { /* queda sin foto */ } } if (f.v && f.p.stock !== f.v.stock) notas.push(notaStock(f.p, f.v.stock, f.p.stock)); if (f.v && f.p.precio !== f.v.precio) notas.push(notaPrecio(f.p, f.v.precio, f.p.precio)); }
    const que2 = [nuevos && cuantos(nuevos, 'producto nuevo', 'productos nuevos'), cambian && cuantos(cambian, 'con cambios', 'con cambios')].filter(Boolean).join(' y '); notas.push({ accion: 'subió un Excel:', sobre: que2 });
    hoja.close(); fil = { q: '', t: '', e: '' }; cambiar(d => { [...fs].reverse().forEach(f => { const i = d.productos.findIndex(x => x.id === f.p.id); if (i < 0) d.productos.unshift(f.p); else d.productos[i] = f.p; }); }, notas, `Excel cargado: ${que2}.`, nuevos ? `#/${fs.find(f => f.tipo === 'nuevo').p.tienda}/ver?sec=novedades` : ''); previoDe = 'la carga de Excel'; scrollTo(0, 0);
  }
  async function bajarInventario(b) {
    const t = b.textContent; b.textContent = 'Armando la planilla';
    try {
      await lib('write-excel-file'); const ks = Object.keys(COL), val = { codigo: p => p.id, tienda: p => TIENDAS[p.tienda].nombre, moneda: p => p.moneda === 'USD' ? 'US$' : 'Bs', encargo: p => p.encargo ? 'Sí' : 'No', opciones: p => p.opciones.join(', '), secciones: p => p.secciones.filter(k => ANCLAS.includes(k)).map(k => SECCIONES[k]).join(', '), foto: p => p.foto.startsWith('m:') ? '' : p.foto };
      const data = [ks.map(k => ({ value: COL[k][0], fontWeight: 'bold', textColor: '#FFFFFF', backgroundColor: '#991C30' })), ...D.productos.map(p => ks.map(k => { const x = val[k] ? val[k](p) : p[k]; return x === '' || x == null ? null : x; }))];
      const blob = await window.writeXlsxFile([{ sheet: 'Productos', data, columns: [16, 18, 30, 18, 18, 10, 9, 15, 8, 12, 40, 30, 28, 18].map(width => ({ width })), stickyRowsCount: 1 }]).toBlob(), a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = 'productos-betty.xlsx'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    } catch (e) { $('#e-excel').textContent = 'No se pudo armar la planilla. Revisá tu conexión y probá de nuevo.'; } b.textContent = t;
  }

  // ---------- equipo
  const formPersona = () => abrirHoja('Agregar persona', `<form id="f-persona" novalidate>${campo('nombre', 'Nombre', '', 'required maxlength="24"')}${campo('rol', 'Qué hace', '', 'maxlength="24"', 'Por ejemplo: Ventas, Redes o Inventario.')}<fieldset class="p-grupo"><legend>Qué puede hacer</legend>${Object.keys(PERMISOS).map(k => check('perm', k, PERMISOS[k], k === 'stock')).join('')}</fieldset><div class="p-pie"><button type="submit" class="boton">Agregar persona</button></div></form>`);
  function guardarPersona(f) {
    const n = f.elements.nombre.value.trim(); if (fallas(f, !n ? { nombre: 'Poné el nombre.' } : D.equipo.some(e => llano(e.nombre) === llano(n)) ? { nombre: 'Ya hay alguien con ese nombre.' } : {})) return;
    const si = $$('[name=perm]:checked', f).map(x => x.value), rol = f.elements.rol.value.trim() || 'Equipo'; hoja.close();
    cambiar(d => { d.equipo.push({ id: B.nuevoId('e'), nombre: n, rol, permisos: Object.fromEntries(Object.keys(PERMISOS).map(k => [k, si.includes(k)])) }); }, { accion: 'agregó al equipo a', sobre: n }, `${n} ya es parte del equipo.`);
  }
  function entrarComo(id) { cerrarStock(); quien = id; previo = null; fil = { q: '', t: '', e: '' }; estado.innerHTML = ''; try { if (id) sessionStorage.setItem('betty-panel', id); else sessionStorage.removeItem('betty-panel'); } catch (e) { /* sin permiso */ } sec = 'productos'; if (location.hash) history.replaceState(null, '', location.pathname); pintar(); scrollTo(0, 0); main.focus({ preventScroll: true }); }

  // ---------- eventos
  document.addEventListener('click', e => {
    const x = s => e.target.closest(s); let b;
    if (x('[data-cierra]')) return hoja.close();
    if ((b = x('[data-entrar]'))) return entrarComo(b.dataset.entrar);
    if (x('[data-salir]')) return entrarComo('');
    if ((b = x('[data-empezar]'))) { // pide un segundo toque: esto no se puede deshacer
      if (!b.dataset.seguro) { b.dataset.seguro = '1'; b.textContent = 'Tocá de nuevo para borrar todo lo que cambiaste'; return; }
      return void B.reiniciar().catch(() => {}).then(() => { D = B.leer(); previo = null; pintar(); $('[data-empezar]').textContent = 'Listo, quedó como al principio'; });
    }
    if (x('[data-ok]')) { estado.innerHTML = ''; return; }
    if (x('[data-deshacer]')) return deshacer();
    if ((b = x('[data-menos]'))) return tocarStock(b.dataset.menos, prod(b.dataset.menos).stock - 1);
    if ((b = x('[data-suma]'))) return tocarStock(b.dataset.suma, prod(b.dataset.suma).stock + 1);
    if ((b = x('[data-editar]'))) { cerrarStock(); return formProducto(b.dataset.editar); }
    if (x('[data-nuevo]')) return formProducto();
    if (x('[data-borrar]')) { const p = prod($('#f-producto').dataset.id); hoja.close(); return cambiar(d => { d.productos = d.productos.filter(y => y.id !== p.id); }, { accion: 'borró', sobre: p.nombre }, `Borraste ${p.nombre}.`); }
    if ((b = x('[data-estado]'))) { fil.e = b.dataset.estado === 'todos' ? '' : b.dataset.estado; return pintar(); }
    if (x('[data-limpiar]')) { fil = { q: '', t: '', e: '' }; return pintar(); }
    if (x('[data-excel]')) return hojaExcel();
    if (x('[data-ejemplo]')) { fetch('assets/ejemplo-productos.xlsx').then(r => { if (!r.ok) throw 0; return r.blob(); }).then(z => abrirExcel(z, 'ejemplo-productos.xlsx')).catch(() => { $('#e-excel').textContent = 'No se pudo abrir el ejemplo. Revisá tu conexión.'; }); return; }
    if ((b = x('[data-bajar]'))) return bajarInventario(b);
    if ((b = x('[data-cargar]'))) { b.disabled = true; return cargarExcel(); }
    if ((b = x('[data-campana]'))) return formCampana(b.dataset.campana);
    if ((b = x('[data-campana-nueva]'))) return formCampana('', b.dataset.campanaNueva);
    if ((b = x('[data-publicar]'))) return publicar(b.dataset.publicar);
    if (x('[data-borrar-campana]')) { const c = D.campanas.find(y => y.id === $('#f-campana').dataset.id); hoja.close(); return cambiar(d => { d.campanas = d.campanas.filter(y => y.id !== c.id); }, { accion: 'borró la campaña', sobre: c.titulo }, `Borraste “${c.titulo}”.`); }
    if ((b = x('[data-editar-video]'))) return formVideo(b.dataset.editarVideo);
    if ((b = x('[data-video-nuevo]'))) return formVideo('', b.dataset.videoNuevo);
    if (x('[data-borrar-video]')) { const v = D.videos.find(y => y.id === $('#f-video').dataset.id); hoja.close(); return cambiar(d => { d.videos = d.videos.filter(y => y.id !== v.id); }, { accion: 'borró el video', sobre: v.titulo }, `Borraste “${v.titulo}”.`); }
    if (x('[data-persona]')) return formPersona();
    if ((b = x('[data-quitar]'))) { const p = D.equipo.find(y => y.id === b.dataset.quitar); return cambiar(d => { d.equipo = d.equipo.filter(y => y.id !== p.id); }, { accion: 'quitó del equipo a', sobre: p.nombre }, `${p.nombre} ya no puede entrar.`); }
    if ((b = x('[data-de]'))) { deQuien = b.dataset.de === 'todos' ? '' : b.dataset.de; return pintar(); }
    if ((b = x('[data-volver]'))) {
      const h = D.historial.find(y => y.id === b.dataset.volver), p = prod(h.ref), va = p[h.campo], f = h.campo === 'precio' ? notaPrecio : notaStock;
      return cambiar(d => { d.productos.find(y => y.id === p.id)[h.campo] = h.de; }, f(p, va, h.de, h.campo === 'precio' ? 'volvió atrás el precio de' : 'volvió atrás el stock de'), `${p.nombre}: otra vez ${h.campo === 'precio' ? precio(h.de, p.moneda) : enStock(h.de).toLowerCase()}.`, verProd(p));
    }
    if ((b = x('[data-mirar]'))) { cerrarStock(); const m = $('iframe', vista), h = b.getAttribute('href').split('#')[1]; if (!vista.hidden && m) { e.preventDefault(); m.contentWindow.location.hash = h || '/ps'; } return; }
    if ((b = x('#nav a'))) { e.preventDefault(); const s = b.getAttribute('href').slice(1); if (s !== sec) history.pushState(null, '', '#' + s); irA(s); }
  });
  document.addEventListener('change', e => {
    const i = e.target; let k;
    if (i.dataset.precio) return ponerPrecio(i);
    if (i.dataset.cuanto) { const n = aNumero(i.value); return tocarStock(i.dataset.cuanto, n >= 0 ? n : prod(i.dataset.cuanto).stock); }
    if (i.name === 'tienda-fil') { fil.t = i.value; $('.p-chips').innerHTML = chips(); $('#lista').innerHTML = lista(); return void B.hidratar(main); }
    if (i.name === 'tienda') { $('#f-cat').innerHTML = cats(i.value, ''); return; }
    if (i.name === 'archivo') return void elegirFoto(i);
    if (i.name === 'video') { const a = i.files[0], l = i.closest('label').firstChild; if (a) l.textContent = a.name; return; }
    if (i.name === 'foto') { if (nueva.url) URL.revokeObjectURL(nueva.url); nueva = {}; return previa(i.form); }
    if (i.id === 'f-excel') { const a = i.files[0]; i.value = ''; if (a) abrirExcel(a, a.name); return; }
    if (i.id === 'f-fotos') return void fotosExcel([...i.files]);
    if ((k = i.dataset.permiso)) { const [id, p] = k.split(':'), g = D.equipo.find(y => y.id === id); return cambiar(d => { d.equipo.find(y => y.id === id).permisos[p] = i.checked; }, { accion: i.checked ? 'le dio un permiso a' : 'le quitó un permiso a', sobre: g.nombre, despues: PERMISOS[p] }, `${g.nombre} ${i.checked ? 'ahora puede' : 'ya no puede'} ${PERMISOS[p].toLowerCase().replace('subir excel', 'subir Excel')}.`); }
    if ((k = i.dataset.video)) { const v = D.videos.find(y => y.id === k); return cambiar(d => { d.videos.find(y => y.id === k).visible = i.checked; }, { accion: i.checked ? 'mostró el video' : 'escondió el video', sobre: v.titulo }, i.checked ? `“${v.titulo}” se ve en la página.` : `“${v.titulo}” ya no se ve en la página.`, '#/' + v.tienda); }
  });
  document.addEventListener('input', e => { if (e.target.id === 'q') { fil.q = e.target.value; $('#lista').innerHTML = lista(); B.hidratar($('#lista')); } if (e.target.form && e.target.form.id === 'f-campana' && e.target.type !== 'file' && e.target.name !== 'foto') previa(e.target.form); });
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.target.dataset.precio || e.target.dataset.cuanto)) { e.preventDefault(); e.target.blur(); } });
  document.addEventListener('focusin', e => { if (e.target.dataset && (e.target.dataset.precio || e.target.dataset.cuanto)) e.target.select(); });
  document.addEventListener('submit', e => { e.preventDefault(); const f = e.target; if (f.id === 'f-producto') guardarProducto(f); if (f.id === 'f-campana') guardarCampana(f, !!e.submitter && e.submitter.value === 'publicar'); if (f.id === 'f-video') guardarVideo(f); if (f.id === 'f-persona') guardarPersona(f); });
  addEventListener('popstate', () => irA(location.hash.slice(1) || 'productos'));
  addEventListener('storage', e => { if ((e.key === B.CLAVE || e.key === null) && !hoja.open) { D = B.leer(); pintar(); } });
  grande.addEventListener('change', mostrarVista);

  if (SEC[location.hash.slice(1)]) sec = location.hash.slice(1);
  if (!yo()) quien = '';
  pintar();
})();
