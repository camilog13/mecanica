// Servidor de la app: entrega la API de guías y la interfaz compilada (dist/).
// Escrito en CommonJS y sin await de nivel superior para que funcione con el
// gestor de procesos de Hostinger, que carga el archivo de entrada con require().
const express = require('express');
const fs = require('node:fs');
const path = require('node:path');
const { crearNucleo, validarDatos, resolverGuia, motivoNoAplica } = require('./nucleo');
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
  return validarDatos({ sistemas, vehiculos, motores, guias });
}

const datos = cargarDatos();
const { contexto, responder } = crearNucleo(datos);

const app = express();
app.disable('x-powered-by');

app.get('/api/salud', (_req, res) => res.json({ ok: true, interfaz: fs.existsSync(path.join(dirDist, 'index.html')) }));
app.get(/^\/api(\/.*)$/, (req, res) => {
  const { estado, cuerpo } = responder(req.params[0], req.query);
  res.status(estado).json(cuerpo);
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
