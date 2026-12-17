// Servidor de la app: entrega la API de guías y la interfaz compilada (dist/).
// Escrito en CommonJS y sin await de nivel superior para que funcione con el
// gestor de procesos de Hostinger, que carga el archivo de entrada con require().
const express = require('express');
const fs = require('node:fs');
const path = require('node:path');
const { resolverGuia, motivoNoAplica, cumple, fichaDe, esDeOtroTipo } = require('./resolver');
const seo = require('./seo');
const marca = require('./marca');

const raiz = path.resolve(__dirname, '..');
const dirDatos = path.join(raiz, 'data');
const dirDist = path.join(raiz, 'dist');
const PORT = process.env.PORT || 3000;

const leerJson = (archivo) => JSON.parse(fs.readFileSync(archivo, 'utf8'));

function cargarDatos() {
  const sistemas = leerJson(path.join(dirDatos, 'sistemas.json'));
  const vehiculos = leerJson(path.join(dirDatos, 'vehiculos.json'));
  const motores = leerJson(path.join(dirDatos, 'motores.json'));
  const dirGuias = path.join(dirDatos, 'guias');
  const guias = fs
    .readdirSync(dirGuias)
    .filter((f) => f.endsWith('.json'))
    .map((f) => leerJson(path.join(dirGuias, f)));
    for (const v of vehiculos) {
    for (const mid of v.motores) if (!motores.some((m) => m.id === mid)) throw new Error(`Motor ${mid} de ${v.id} no existe en motores.json`);
    for (const c of v.cajas || []) for (const mid of c.motores || []) if (!v.motores.includes(mid)) throw new Error(`Caja ${c.id} de ${v.id} usa un motor ajeno: ${mid}`);
  }
  return { sistemas, vehiculos, motores, guias };
}

const datos = cargarDatos();
const motorPorId = (id) => datos.motores.find((m) => m.id === id);

/** Cajas del vehículo que existen con ese motor (o todas si no hay motor elegido). */
const cajasPara = (vehiculo, motor) => (vehiculo?.cajas || []).filter((c) => !motor || !c.motores || c.motores.includes(motor.id));

/** Contexto de vehículo, motor y caja a partir de la consulta (?vehiculo=&motor=&caja=). */
function contexto(vid, mid, cid) {
  const vehiculo = vid ? datos.vehiculos.find((v) => v.id === vid) : undefined;
  const motoresVehiculo = vehiculo ? vehiculo.motores.map(motorPorId) : [];
  let motor = mid ? motorPorId(mid) : undefined;
  if (motor && vehiculo && !vehiculo.motores.includes(motor.id)) motor = undefined;
  if (!motor && motoresVehiculo.length === 1) motor = motoresVehiculo[0];
  const cajasVehiculo = cajasPara(vehiculo, motor);
  let caja = cid ? cajasVehiculo.find((c) => c.id === cid) : undefined;
  if (!caja && cajasVehiculo.length === 1) caja = cajasVehiculo[0];
  return { vehiculo, motor, motoresVehiculo, caja, cajasVehiculo };
}

/** Si la guía no aplica, la primera guía alternativa que sí aplica a este vehículo y motor. */
function alternativaDe(g, ctx) {
  if (!ctx || !motivoNoAplica(g, ctx)) return null;
  for (const id of g.alternativas || []) {
    const alt = datos.guias.find((x) => x.id === id);
    if (alt && !motivoNoAplica(alt, ctx)) return { id: alt.id, titulo: alt.titulo };
  }
  return null;
}

const resumenGuia = (g, ctx) => ({
  id: g.id, titulo: g.titulo, sistema: g.sistema, pieza: g.pieza, dificultad: g.dificultad, para: g.para || ['auto'],
  tiempoMin: g.tiempoMin, estado: g.estado, nPasos: g.pasos.length,
  noAplica: ctx ? motivoNoAplica(g, ctx) : null,
  alternativa: alternativaDe(g, ctx),
  adaptada: ctx ? [...(g.variantes || []), ...Object.keys(g.notasVehiculo || {}).map((vid) => ({ si: { vehiculos: [vid] } }))]
    .some((v) => cumple(v.si, ctx) && (v.si.vehiculos || v.si.vehiculo || v.si.caja || ctx.motor)) : false,
});

const app = express();
app.disable('x-powered-by');

app.get('/api/salud', (_req, res) => res.json({ ok: true, interfaz: fs.existsSync(path.join(dirDist, 'index.html')) }));
app.get('/api/sistemas', (_req, res) => res.json(datos.sistemas));
app.get('/api/vehiculos', (_req, res) => res.json(datos.vehiculos.map((v) => ({ ...v, motores: v.motores.map(motorPorId) }))));
app.get('/api/motores', (_req, res) => res.json(datos.motores));
app.get('/api/vehiculos/:id', (req, res) => {
  const ctx = contexto(req.params.id, req.query.motor, req.query.caja);
  if (!ctx.vehiculo) return res.status(404).json({ error: 'Vehículo no encontrado' });
  res.json({
    ...ctx.vehiculo,
    motores: ctx.motoresVehiculo,
    motorElegido: ctx.motor?.id ?? null,
    cajas: ctx.vehiculo.cajas || [],
    cajaElegida: ctx.caja?.id ?? null,
    fichaElegida: fichaDe(ctx),
    guias: datos.guias.filter((g) => !esDeOtroTipo(g, ctx)).map((g) => resumenGuia(g, ctx)),
  });
});
app.get('/api/guias', (_req, res) => res.json(datos.guias.map((g) => resumenGuia(g))));
app.get('/api/guias/:id', (req, res) => {
  const g = datos.guias.find((x) => x.id === req.params.id);
  if (!g) return res.status(404).json({ error: 'Guía no encontrada' });
  const ctx = contexto(req.query.vehiculo, req.query.motor, req.query.caja);
  res.json({ ...resolverGuia(g, ctx), alternativa: req.query.vehiculo ? alternativaDe(g, ctx) : null });
});
app.use('/api', (_req, res) => res.status(404).json({ error: 'Ruta no encontrada' }));

/** Origen público (https://dominio) para URLs canónicas; se puede fijar con URL_PUBLICA. */
const origenDe = (req) => (process.env.URL_PUBLICA || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
app.set('trust proxy', true);
app.get('/robots.txt', (req, res) => res.type('text/plain').send(seo.robots(origenDe(req))));
app.get('/sitemap.xml', (req, res) => res.type('application/xml').send(seo.sitemap(origenDe(req), datos)));

app.use(express.static(dirDist, {
  maxAge: '1h',
  index: false,
  setHeaders(res, ruta) {
    if (/[\\/](sw\.js|manifest\.webmanifest)$/.test(ruta)) res.setHeader('Cache-Control', 'no-cache');
    else if (/[\\/]assets[\\/]/.test(ruta)) res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  },
}));
let plantilla = null;
app.get(/.*/, (req, res) => {
  const indice = path.join(dirDist, 'index.html');
  if (!fs.existsSync(indice)) {
    return res.status(503).send('La interfaz no está compilada. Ejecuta "npm run build" antes de iniciar el servidor.');
  }
  if (!plantilla) plantilla = fs.readFileSync(indice, 'utf8');
  let html = plantilla;
  try {
    html = seo.inyectar(plantilla, seo.paraRuta(req.path, req.query, origenDe(req), { datos, contexto, resolverGuia, motivoNoAplica }));
  } catch (e) {
    console.error('No se pudieron armar las etiquetas de la ruta', req.path, e.message);
  }
  res.set('Cache-Control', 'no-cache').type('html').send(html);
});

app.listen(PORT, () => console.log(`${marca.nombre} escuchando en el puerto ${PORT}`));

module.exports = app;
