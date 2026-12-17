// Preferencias del usuario, guardadas en el equipo.
import { useSyncExternalStore } from 'react';

export interface Ajustes {
  /** Mostrar torques solo en N·m o también en lb·pie. */
  torque: 'nm' | 'ambos';
  /** Segundos por paso en modo automático. */
  segundosAuto: 6 | 9 | 14;
  texto: 'normal' | 'grande';
  /** Recordar el último vehículo elegido en la portada. */
  recordarVehiculo: boolean;
}
const CLAVE = 'appriete.ajustes';
const BASE: Ajustes = { torque: 'nm', segundosAuto: 9, texto: 'normal', recordarVehiculo: true };
let actual: Ajustes = { ...BASE, ...(typeof localStorage !== 'undefined' ? JSON.parse(localStorage.getItem(CLAVE) || '{}') : {}) };
const oyentes = new Set<() => void>();

function aplicar() {
  if (typeof document !== 'undefined') document.documentElement.dataset.texto = actual.texto;
}
aplicar();

export function cambiarAjuste<K extends keyof Ajustes>(k: K, v: Ajustes[K]) {
  actual = { ...actual, [k]: v };
  localStorage.setItem(CLAVE, JSON.stringify(actual));
  aplicar();
  oyentes.forEach((f) => f());
}
export const useAjustes = () => useSyncExternalStore((f) => { oyentes.add(f); return () => oyentes.delete(f); }, () => actual, () => BASE);
export const ajustes = () => actual;

const LB_PIE = 0.737562;
/** Agrega el equivalente en lb·pie a cada valor en N·m del texto ("40 a 50 N·m" pasa a "40 a 50 N·m (30 a 37 lb·pie)"). */
export function conLbPie(texto: string) {
  if (texto.includes('lb·pie')) return texto;
  return texto.replace(/(\d+(?:[.,]\d+)?)(\s*(?:a|-|–)\s*(\d+(?:[.,]\d+)?))?\s*N·m(?!\s*\()/g, (todo, a: string, _r, b?: string) => {
    const lb = (x: string) => Math.round(parseFloat(x.replace(',', '.')) * LB_PIE);
    return `${todo} (${lb(a)}${b ? ` a ${lb(b)}` : ''} lb·pie)`;
  });
}
