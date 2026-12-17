// Etiquetas para buscadores y redes: título, descripción, URL canónica y datos estructurados (schema.org)
// para cada ruta. Se insertan en el HTML antes de enviarlo, así quien llega en frío o un buscador ve
// el contenido correcto sin ejecutar JavaScript.
const marca = require('./marca');

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const recortar = (s, n = 158) => { const t = String(s || '').replace(/\s+/g, ' ').trim(); return t.length > n ? `${t.slice(0, n - 1).replace(/\s\S*$/, '')}…` : t; };
const rango = (a) => (a[1] ? `${a[0]} a ${a[1]}` : `${a[0]} a hoy`);
const duracion = (min) => `PT${Math.floor(min / 60) ? `${Math.floor(min / 60)}H` : ''}${min % 60 ? `${min % 60}M` : ''}`;

/** Indexar solo cuando se pide (dominio definitivo). En el dominio temporal queda fuera de buscadores. */
const indexar = () => process.env.INDEXAR === '1';

function etiquetas({ titulo, descripcion, url, jsonld = [] }) {
  const t = titulo ? `${titulo} | ${marca.nombre}` : `${marca.nombre}: guías de mecánica paso a paso`;
  const d = recortar(descripcion || marca.descripcion);
  const base = [
    `<title>${esc(t)}</title>`,
    `<meta name="description" content="${esc(d)}" />`,
    `<meta name="robots" content="${indexar() ? 'index, follow' : 'noindex, nofollow'}" />`,
    `<meta property="og:title" content="${esc(t)}" />`,
    `<meta property="og:description" content="${esc(d)}" />`,
  ];
  if (url) base.push(`<link rel="canonical" href="${esc(url)}" />`, `<meta property="og:url" content="${esc(url)}" />`);
  for (const j of jsonld) base.push(`<script type="application/ld+json">${JSON.stringify(j).replace(/</g, '\\u003c')}</script>`);
  return base.join('\n    ');
}

/** Arma las etiquetas de la ruta pedida. `ayuda` trae datos y funciones del servidor. */
function paraRuta(ruta, consulta, origen, ayuda) {
  const { datos, contexto, resolverGuia, motivoNoAplica } = ayuda;
  const url = `${origen}${ruta}`;
  const sitio = { '@type': 'Organization', name: marca.nombre, url: `${origen}/`, logo: `${origen}/iconos/icono-512.png` };
  const miga = (items) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map(([name, u], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${origen}${u}` })) });

  let m = ruta.match(/^\/v\/([^/]+)\/guia\/([^/]+)\/?$/) || ruta.match(/^\/guia\/([^/]+)\/?$/);
  if (m) {
    const [vid, gid] = m.length === 3 ? [m[1], m[2]] : [undefined, m[1]];
    const g = datos.guias.find((x) => x.id === gid);
    if (g) {
      const ctx = contexto(vid, consulta.motor, consulta.caja);
      const q = new URLSearchParams();
      if (vid && ctx.motor && consulta.motor) q.set('motor', ctx.motor.id);
      if (vid && ctx.caja && consulta.caja) q.set('caja', ctx.caja.id);
      const urlGuia = q.size ? `${url}?${q}` : url;
      const r = resolverGuia(g, ctx);
      const v = ctx.vehiculo;
      const nombreV = v ? `${v.marca} ${v.modelo}${ctx.motor ? ` ${ctx.motor.nombre}` : ''}` : '';
      const titulo = v ? `${g.titulo} en ${nombreV}` : g.titulo;
      const aplica = !v || !motivoNoAplica(g, ctx);
      const jsonld = [];
      if (aplica) {
        jsonld.push({
          '@context': 'https://schema.org', '@type': 'HowTo', name: titulo, description: recortar(r.resumen, 300), inLanguage: 'es-CL',
          totalTime: duracion(g.tiempoMin), publisher: sitio,
          tool: (r.herramientas || []).map((name) => ({ '@type': 'HowToTool', name })),
          supply: (r.repuestos || []).map((name) => ({ '@type': 'HowToSupply', name })),
          step: r.pasos.map((p, i) => ({ '@type': 'HowToStep', position: i + 1, name: p.titulo, text: (p.detalle || []).join(' '), url: `${url}#paso-${i + 1}` })),
          ...(v ? { about: { '@type': 'Vehicle', name: `${v.marca} ${v.modelo}`, brand: { '@type': 'Brand', name: v.marca }, model: v.modelo } } : {}),
        });
      }
      jsonld.push(miga(v ? [['Vehículos', '/'], [`${v.marca} ${v.modelo}`, `/v/${v.id}`], [g.pieza, ruta]] : [['Guías', '/guias'], [g.pieza, ruta]]));
      return etiquetas({ titulo, descripcion: v ? `${g.resumen} Paso a paso para ${nombreV}.` : g.resumen, url: urlGuia, jsonld });
    }
  }
  m = ruta.match(/^\/v\/([^/]+)\/?$/);
  if (m) {
    const v = datos.vehiculos.find((x) => x.id === m[1]);
    if (v) {
      const titulo = `${v.marca} ${v.modelo} ${v.generacion || ''}`.trim() + ': guías de mantención y reparación';
      const descripcion = `Guías paso a paso para ${v.marca} ${v.modelo} (${rango(v.anios)}): frenos, motor, suspensión, refrigeración y más, adaptadas a su motor y caja.`;
      return etiquetas({ titulo, descripcion, url, jsonld: [miga([['Vehículos', '/'], [`${v.marca} ${v.modelo}`, ruta]])] });
    }
  }
  if (/^\/guias\/?$/.test(ruta)) return etiquetas({ titulo: 'Todas las guías de mecánica', descripcion: 'Catálogo completo de guías de mecánica paso a paso para autos, camionetas y camiones.', url });
  if (/^\/privacidad\/?$/.test(ruta)) return etiquetas({ titulo: 'Política de privacidad', descripcion: `Qué datos usa ${marca.nombre} y cuáles no.`, url });
  if (/^\/metodo\/?$/.test(ruta)) return etiquetas({ titulo: 'Cómo hacemos las guías', descripcion: `De dónde salen los datos de ${marca.nombre}, cómo se adapta cada guía a su vehículo y cómo se revisa.`, url });
  return etiquetas({
    url: ruta === '/' ? url : undefined,
    jsonld: ruta === '/' ? [{ '@context': 'https://schema.org', '@type': 'WebSite', name: marca.nombre, url: `${origen}/`, inLanguage: 'es-CL', description: marca.descripcion, publisher: sitio }] : [],
  });
}

/** Reemplaza el bloque de etiquetas del HTML compilado por las de la ruta. */
function inyectar(html, etiquetasHtml) {
  return html
    .replace(/<title>[\s\S]*?<\/title>\s*/, '')
    .replace(/<meta name="description"[^>]*>\s*/, '')
    .replace(/<meta name="robots"[^>]*>\s*/, '')
    .replace('</head>', `    ${etiquetasHtml}\n  </head>`);
}

function robots(origen) {
  return indexar() ? `User-agent: *\nAllow: /\n\nSitemap: ${origen}/sitemap.xml\n` : 'User-agent: *\nDisallow: /\n';
}

function sitemap(origen, datos) {
  const urls = ['/', '/guias', '/metodo', '/privacidad', ...datos.vehiculos.map((v) => `/v/${v.id}`), ...datos.guias.map((g) => `/guia/${g.id}`)];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${esc(origen + u)}</loc></url>`).join('\n')}\n</urlset>\n`;
}

module.exports = { paraRuta, inyectar, robots, sitemap };
