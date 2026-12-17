// Versión de la API que corre dentro de la app nativa: los datos van empaquetados
// y las guías se resuelven en el teléfono, así funciona en el taller sin señal.
// @ts-expect-error módulo CommonJS compartido con el servidor
import { crearNucleo, validarDatos } from '../server/nucleo.js';
import sistemas from '../data/sistemas.json';
import vehiculos from '../data/vehiculos.json';
import motores from '../data/motores.json';

const guias = Object.values(import.meta.glob('../data/guias/*.json', { eager: true, import: 'default' }));
const nucleo = crearNucleo(validarDatos({ sistemas, vehiculos, motores, guias }));

/** Igual que fetch(`/api${ruta}`) pero local: devuelve el cuerpo o lanza el error. */
export function consultar(ruta: string): unknown {
  const [camino, busqueda = ''] = ruta.split('?');
  const q = Object.fromEntries(new URLSearchParams(busqueda));
  const { estado, cuerpo } = nucleo.responder(camino, q);
  if (estado !== 200) throw new Error(cuerpo.error ?? `Error ${estado}`);
  return cuerpo;
}
