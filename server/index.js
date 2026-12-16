// Servidor de la app: entrega la API de guías y la interfaz compilada (dist/).
// Escrito en CommonJS y sin await de nivel superior para que funcione con el
// gestor de procesos de Hostinger, que carga el archivo de entrada con require().
const express = require('express');
const fs = require('node:fs');
const path = require('node:path');

const raiz = path.resolve(__dirname, '..');
const dirDatos = path.join(raiz, 'data');
const dirDist = path.join(raiz, 'dist');
const PORT = process.env.PORT || 3000;

const leerJson = (archivo) => JSON.parse(fs.readFileSync(archivo, 'utf8'));

function cargarDatos() {
  const sistemas = leerJson(path.join(dirDatos, 'sistemas.json'));
  const vehiculos = leerJson(path.join(dirDatos, 'vehiculos.json'));
  const dirGuias = path.join(dirDatos, 'guias');
  const guias = fs
    .readdirSync(dirGuias)
    .filter((f) => f.endsWith('.json'))
    .map((f) => leerJson(path.join(dirGuias, f)));
  return { sistemas, vehiculos, guias };
}

const datos = cargarDatos();
const resumenGuia = ({ id, titulo, sistema, pieza, dificultad, tiempoMin, estado, aplicaA, pasos, notasVehiculo }) => ({
  id, titulo, sistema, pieza, dificultad, tiempoMin, estado, aplicaA,
  nPasos: pasos.length,
  vehiculosConNotas: Object.keys(notasVehiculo || {}),
});
const aplica = (g, vid) =>
  !(g.excluye || []).includes(vid) && (g.aplicaA === 'todos' || (Array.isArray(g.aplicaA) && g.aplicaA.includes(vid)));

const app = express();
app.disable('x-powered-by');

app.get('/api/salud', (_req, res) => res.json({ ok: true, interfaz: fs.existsSync(path.join(dirDist, 'index.html')) }));
app.get('/api/sistemas', (_req, res) => res.json(datos.sistemas));
app.get('/api/vehiculos', (_req, res) => res.json(datos.vehiculos));
app.get('/api/vehiculos/:id', (req, res) => {
  const v = datos.vehiculos.find((x) => x.id === req.params.id);
  if (!v) return res.status(404).json({ error: 'Vehículo no encontrado' });
  res.json({ ...v, guias: datos.guias.filter((g) => aplica(g, v.id)).map(resumenGuia) });
});
app.get('/api/guias', (req, res) => {
  const { vehiculo } = req.query;
  const lista = vehiculo ? datos.guias.filter((g) => aplica(g, String(vehiculo))) : datos.guias;
  res.json(lista.map(resumenGuia));
});
app.get('/api/guias/:id', (req, res) => {
  const g = datos.guias.find((x) => x.id === req.params.id);
  if (!g) return res.status(404).json({ error: 'Guía no encontrada' });
  res.json(g);
});
app.use('/api', (_req, res) => res.status(404).json({ error: 'Ruta no encontrada' }));

app.use(express.static(dirDist, { maxAge: '1h', index: false }));
app.get(/.*/, (_req, res) => {
  const indice = path.join(dirDist, 'index.html');
  if (!fs.existsSync(indice)) {
    return res.status(503).send('La interfaz no está compilada. Ejecuta "npm run build" antes de iniciar el servidor.');
  }
  res.sendFile(indice);
});

app.listen(PORT, () => console.log(`Mecánica Paso a Paso escuchando en el puerto ${PORT}`));

module.exports = app;
