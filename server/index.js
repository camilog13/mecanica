// Servidor de la app: entrega la API de guías y la interfaz compilada (dist/).
import express from 'express';
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dirDatos = path.join(raiz, 'data');
const dirDist = path.join(raiz, 'dist');
const PORT = process.env.PORT || 3000;

const leerJson = async (archivo) => JSON.parse(await readFile(archivo, 'utf8'));

async function cargarDatos() {
  const [sistemas, vehiculos] = await Promise.all([
    leerJson(path.join(dirDatos, 'sistemas.json')),
    leerJson(path.join(dirDatos, 'vehiculos.json')),
  ]);
  const archivos = (await readdir(path.join(dirDatos, 'guias'))).filter((f) => f.endsWith('.json'));
  const guias = await Promise.all(archivos.map((f) => leerJson(path.join(dirDatos, 'guias', f))));
  return { sistemas, vehiculos, guias };
}

const datos = await cargarDatos();
const resumenGuia = ({ id, titulo, sistema, pieza, dificultad, tiempoMin, estado, aplicaA, pasos, notasVehiculo }) => ({
  id, titulo, sistema, pieza, dificultad, tiempoMin, estado, aplicaA,
  nPasos: pasos.length,
  vehiculosConNotas: Object.keys(notasVehiculo ?? {}),
});
const aplica = (g, vid) => g.aplicaA === 'todos' || (Array.isArray(g.aplicaA) && g.aplicaA.includes(vid));

const app = express();
app.disable('x-powered-by');

app.get('/api/salud', (_req, res) => res.json({ ok: true }));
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
app.get(/.*/, (_req, res) => res.sendFile(path.join(dirDist, 'index.html')));

app.listen(PORT, () => console.log(`Mecánica Paso a Paso escuchando en el puerto ${PORT}`));
