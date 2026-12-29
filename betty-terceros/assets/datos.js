/* Datos compartidos entre la tienda y el panel.
   En la demo todo se guarda en este navegador. En la página final va a una base de datos. */
(function () {
  'use strict';
  const CLAVE = 'betty-demo-v1', BOLSA = 'betty-demo-bolsa';

  const TIENDAS = {
    ps: { nombre: 'Personal Shopper', largo: 'Betty Terceros Personal Shopper', cats: ['Carteras', 'Accesorios', 'Artículos de lujo', 'Tecnología'] },
    bb: { nombre: 'Beauty Shop', largo: 'Betty Beauty Shop', cats: ['Maquillaje', 'Skincare', 'Cuerpo', 'Perfumes'] }
  };
  const MARCAS = ['Chanel', 'Charlotte Tilbury', 'Coach', 'Dior', 'Sol de Janeiro', 'Tory Burch', 'YSL'];
  const SECCIONES = {
    novedades: 'Novedades', vendidos: 'Los más vendidos', favoritos: 'Favoritos de Betty',
    lanzamientos: 'Lanzamientos', promos: 'Promociones'
  };
  const PERMISOS = {
    precios: 'Cambiar precios', stock: 'Cambiar stock y marcar agotado', productos: 'Agregar y editar productos, subir Excel',
    campanas: 'Banners, campañas y videos', historial: 'Ver el historial', equipo: 'Manejar el equipo'
  };

  // id, tienda, nombre, marca, categoría, precio, moneda, stock, extras
  const P = (id, tienda, nombre, marca, cat, precio, moneda, stock, x) => Object.assign({
    id, tienda, nombre, marca, cat, precio, moneda, stock, antes: null, encargo: false, desc: '', opciones: [], secciones: [], foto: id
  }, x);

  const productos = () => [
    P('ps-cartera', 'ps', 'Cartera de mano burgundy', 'Coach', 'Carteras', 320, 'USD', 1, { secciones: ['novedades', 'favoritos'], desc: 'Cuero liso, asa corta y broche dorado. Entra una agenda, la billetera y el celular.' }),
    P('ps-tote', 'ps', 'Tote de cuero caramelo', 'Tory Burch', 'Carteras', 2450, 'BOB', 0, { encargo: true, secciones: ['novedades', 'lanzamientos'], desc: 'Cuero granulado con asas largas. Entra una laptop de 14 pulgadas.' }),
    P('ps-lentes', 'ps', 'Lentes de sol burgundy', 'Chanel', 'Accesorios', 240, 'USD', 2, { secciones: ['novedades', 'favoritos'], desc: 'Marco grande de acetato y lente degradado.' }),
    P('ps-hombro', 'ps', 'Bolso de hombro media luna', 'Coach', 'Carteras', 1890, 'BOB', 3, { secciones: ['vendidos', 'novedades'], desc: 'Cuero negro, correa regulable y cierre dorado.' }),
    P('ps-panuelo', 'ps', 'Pañuelo de seda', 'Dior', 'Accesorios', 980, 'BOB', 4, { secciones: ['vendidos'], desc: 'Seda estampada con borde enrollado a mano. 90 por 90 cm.' }),
    P('ps-aretes', 'ps', 'Aretes gota dorados', 'Tory Burch', 'Accesorios', 620, 'BOB', 5, { secciones: ['vendidos'], desc: 'Baño de oro pulido. Livianos para usar todo el día.' }),
    P('ps-mini', 'ps', 'Mini bag rosa nude', 'Dior', 'Artículos de lujo', 690, 'USD', 0, { encargo: true, secciones: ['lanzamientos', 'favoritos'], desc: 'Cuero rosa nude con asa metálica redonda.' }),
    P('ps-billetera', 'ps', 'Billetera plegable', 'Coach', 'Accesorios', 890, 'BOB', 2, { antes: 1090, secciones: ['promos', 'vendidos'], desc: 'Cuero burgundy con seis ranuras para tarjetas y broche.' }),
    P('ps-reloj', 'ps', 'Reloj con correa burgundy', 'Coach', 'Artículos de lujo', 1650, 'BOB', 0, { secciones: ['vendidos'], desc: 'Caja dorada, esfera clara y correa de cuero.' }),
    P('ps-audifonos', 'ps', 'Audífonos inalámbricos marfil', '', 'Tecnología', 1480, 'BOB', 2, { antes: 1690, secciones: ['promos'], desc: 'Cancelación de ruido y almohadillas suaves.' }),

    P('bb-serum', 'bb', 'Sérum hidratante', 'Dior', 'Skincare', 780, 'BOB', 6, { secciones: ['vendidos', 'novedades'], desc: 'Textura liviana que se absorbe rápido. 30 ml.' }),
    P('bb-labial', 'bb', 'Labial satinado', 'Charlotte Tilbury', 'Maquillaje', 290, 'BOB', 9, { opciones: ['Burgundy', 'Rosa antiguo', 'Nude', 'Coral'], secciones: ['vendidos', 'favoritos'], desc: 'Color intenso con terminado satinado.' }),
    P('bb-rubor', 'bb', 'Rubor en crema', 'Charlotte Tilbury', 'Maquillaje', 340, 'BOB', 4, { opciones: ['Rosa', 'Durazno'], secciones: ['vendidos', 'novedades'], desc: 'Se difumina con los dedos y se puede ir sumando color.' }),
    P('bb-crema', 'bb', 'Crema facial', 'Charlotte Tilbury', 'Skincare', 690, 'BOB', 3, { secciones: ['vendidos'], desc: 'Crema densa para usar antes del maquillaje. 50 ml.' }),
    P('bb-perfume', 'bb', 'Perfume floral', 'YSL', 'Perfumes', 1150, 'BOB', 2, { opciones: ['50 ml', '90 ml'], secciones: ['favoritos', 'novedades'], desc: 'Flores blancas y vainilla.' }),
    P('bb-gloss', 'bb', 'Gloss con brillo', 'Dior', 'Maquillaje', 320, 'BOB', 7, { opciones: ['Cereza', 'Rosa', 'Transparente'], secciones: ['novedades'], desc: 'Brillo sin pegote.' }),
    P('bb-corporal', 'bb', 'Crema corporal', 'Sol de Janeiro', 'Cuerpo', 380, 'BOB', 5, { antes: 450, secciones: ['promos', 'vendidos', 'favoritos'], desc: 'Manteca corporal de textura cremosa. 240 ml.' }),
    P('bb-bruma', 'bb', 'Bruma perfumada', 'Sol de Janeiro', 'Perfumes', 290, 'BOB', 8, { antes: 340, secciones: ['promos'], desc: 'Para cuerpo y pelo. 90 ml.' }),
    P('bb-iluminador', 'bb', 'Iluminador líquido', 'Dior', 'Maquillaje', 460, 'BOB', 0, { secciones: ['novedades'], desc: 'Brillo rosado para pómulos, párpados y clavícula.' }),
    P('bb-paleta', 'bb', 'Paleta de nueve sombras', 'YSL', 'Maquillaje', 620, 'BOB', 0, { encargo: true, secciones: ['lanzamientos'], desc: 'Nueve tonos entre nude y burgundy, mates y con brillo.' })
  ];

  const campanas = () => [
    { id: 'c-ps-1', tienda: 'ps', titulo: 'Burgundy de temporada', texto: 'Carteras y accesorios que recién llegaron.', boton: 'Ver novedades', destino: 'novedades', foto: 'hero-ps', activa: true },
    { id: 'c-ps-2', tienda: 'ps', titulo: 'Regalos para mamá', texto: 'Elegí antes y llegás a tiempo.', boton: 'Ver accesorios', destino: 'cat:Accesorios', foto: 'c1-ps', activa: false },
    { id: 'c-bb-1', tienda: 'bb', titulo: 'Skincare recién llegado', texto: 'Sérums y cremas con entrega inmediata.', boton: 'Ver skincare', destino: 'cat:Skincare', foto: 'hero-bb', activa: true },
    { id: 'c-bb-2', tienda: 'bb', titulo: 'Semana del labial', texto: 'Todos los tonos de labial y gloss.', boton: 'Ver maquillaje', destino: 'cat:Maquillaje', foto: 'c2-bb', activa: false }
  ];
  const videos = () => [
    { id: 'v1', tienda: 'bb', titulo: 'Rubor en crema con los dedos', producto: 'bb-rubor', archivo: 'v-rubor', visible: true },
    { id: 'v2', tienda: 'bb', titulo: 'Cómo se ven los cuatro tonos', producto: 'bb-labial', archivo: 'v-tonos', visible: true },
    { id: 'v3', tienda: 'bb', titulo: 'El sérum de más cerca', producto: 'bb-serum', archivo: 'v-agua', visible: true },
    { id: 'v4', tienda: 'bb', titulo: 'Dos gotas alcanzan', producto: 'bb-serum', archivo: 'v-gotas', visible: true },
    { id: 'v5', tienda: 'ps', titulo: 'Abriendo la caja', producto: 'ps-cartera', archivo: 'v-caja', visible: true }
  ];
  const todo = v => Object.fromEntries(Object.keys(PERMISOS).map(k => [k, v]));
  const equipo = () => [
    { id: 'betty', nombre: 'Betty', rol: 'Dueña', permisos: todo(true) },
    { id: 'ana', nombre: 'Ana', rol: 'Ventas', permisos: Object.assign(todo(false), { stock: true }) },
    { id: 'carla', nombre: 'Carla', rol: 'Inventario', permisos: Object.assign(todo(false), { precios: true, stock: true, productos: true }) }
  ];
  const historial = () => {
    const h = m => new Date(Date.now() - m * 60000).toISOString();
    return [
      { id: 'h1', cuando: h(38), quien: 'Carla', accion: 'cambió el precio de', sobre: 'Bruma perfumada', antes: 'Bs 340', despues: 'Bs 290', ref: 'bb-bruma', campo: 'precio', de: 340, a: 290 },
      { id: 'h2', cuando: h(95), quien: 'Ana', accion: 'marcó como agotado', sobre: 'Reloj con correa burgundy', antes: '1 en stock', despues: '', ref: 'ps-reloj', campo: 'stock', de: 1, a: 0 },
      { id: 'h3', cuando: h(60 * 26), quien: 'Betty', accion: 'publicó la campaña', sobre: 'Burgundy de temporada', antes: '', despues: '' }
    ];
  };
  const semilla = () => ({ v: 1, logo: 1, productos: productos(), campanas: campanas(), videos: videos(), equipo: equipo(), historial: historial() });

  // ---------- guardar y leer
  let memoria = null;
  function leer() {
    try { const d = JSON.parse(localStorage.getItem(CLAVE)); if (d && d.v === 1) return d; } catch (e) { if (memoria) return memoria; }
    return memoria || semilla();
  }
  function guardar(d) {
    memoria = d;
    try { localStorage.setItem(CLAVE, JSON.stringify(d)); } catch (e) { /* navegación privada: queda en memoria */ }
  }
  function leerBolsa() { try { const b = JSON.parse(localStorage.getItem(BOLSA)); return Array.isArray(b) ? b : []; } catch (e) { return []; } }
  function guardarBolsa(b) { try { localStorage.setItem(BOLSA, JSON.stringify(b)); } catch (e) { /* sin permiso */ } }

  // ---------- fotos y videos subidos desde el celular (IndexedDB)
  const abrir = () => new Promise((ok, no) => {
    const r = indexedDB.open('betty-demo', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('medios');
    r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
  });
  const urls = new Map();
  const medios = {
    async guardar(blob) {
      const id = 'm:' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7), db = await abrir();
      await new Promise((ok, no) => { const t = db.transaction('medios', 'readwrite'); t.objectStore('medios').put(blob, id); t.oncomplete = ok; t.onerror = () => no(t.error); });
      return id;
    },
    async url(id) {
      if (urls.has(id)) return urls.get(id);
      const db = await abrir();
      const blob = await new Promise((ok, no) => { const r = db.transaction('medios').objectStore('medios').get(id); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
      const u = blob ? URL.createObjectURL(blob) : ''; if (u) urls.set(id, u); return u;
    },
    async vaciar() { try { const db = await abrir(); db.transaction('medios', 'readwrite').objectStore('medios').clear(); urls.clear(); } catch (e) { /* nada guardado */ } }
  };
  function reiniciar() {
    memoria = null;
    try { localStorage.removeItem(CLAVE); localStorage.removeItem(BOLSA); } catch (e) { /* sin permiso */ }
    return medios.vaciar();
  }

  // ---------- utilidades
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const llano = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const num = n => { const [e, d] = (Math.round(n * 100) / 100).toString().split('.'); return e.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (d ? ',' + d.padEnd(2, '0') : ''); };
  const precio = (n, m) => (m === 'USD' ? 'US$ ' : 'Bs ') + num(n);
  const disp = p => p.stock > 0 ? 'stock' : p.encargo ? 'encargo' : 'agotado'; // lo que hay se entrega ya; lo que no, por encargo si se puede
  const DISP = { stock: 'Entrega inmediata', encargo: 'Por encargo', agotado: 'Agotado' };
  const ANCHOS = { 'hero-ps': [640, 1080], 'hero-bb': [640, 1080], 'c1-ps': [720, 1200], 'c2-bb': [720, 1200] };
  const RUTA = 'assets/img/';
  /** Atributos de una foto: las de la demo tienen dos tamaños; las subidas se cargan después con hidratar() */
  function foto(ref, sizes) {
    if (!ref) return 'src="' + RUTA + 'sin-foto.svg"';
    if (ref.startsWith('m:')) return 'data-medio="' + esc(ref) + '" src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=="';
    const a = ANCHOS[ref] || [360, 800];
    return `src="${RUTA}${ref}-${a[1]}.webp" srcset="${RUTA}${ref}-${a[0]}.webp ${a[0]}w, ${RUTA}${ref}-${a[1]}.webp ${a[1]}w" sizes="${sizes || '50vw'}"`;
  }
  async function hidratar(raiz) {
    for (const el of (raiz || document).querySelectorAll('[data-medio]')) {
      const id = el.dataset.medio; el.removeAttribute('data-medio');
      try { const u = await medios.url(id); if (u) { el.removeAttribute('srcset'); el.src = u; } } catch (e) { /* no se pudo leer */ }
    }
  }
  const nuevoId = pre => pre + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);

  window.Betty = {
    TIENDAS, MARCAS, SECCIONES, PERMISOS, DISP, CLAVE, BOLSA, leer, guardar, leerBolsa, guardarBolsa, reiniciar, medios,
    esc, llano, num, precio, disp, foto, hidratar, nuevoId, RUTA
  };
})();
