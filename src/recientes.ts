import { ajustes } from './ajustes';
// Últimos vehículos abiertos en este equipo, para la pestaña "Mis vehículos".
export interface Reciente { vid: string; nombre: string; motor?: string | null; caja?: string | null; fecha: number }
const CLAVE = 'appriete.recientes';
export const recientes = (): Reciente[] => JSON.parse(localStorage.getItem(CLAVE) || '[]');
export function anotarReciente(r: Omit<Reciente, 'fecha'>) {
  if (!ajustes().recordarVehiculo) return;
  const lista = [{ ...r, fecha: Date.now() }, ...recientes().filter((x) => x.vid !== r.vid)].slice(0, 12);
  localStorage.setItem(CLAVE, JSON.stringify(lista));
}
export const borrarRecientes = () => { localStorage.removeItem(CLAVE); localStorage.removeItem('mecanica:recientes'); };
