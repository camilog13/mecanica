import { useEffect, useState } from 'react';

const cache = new Map<string, unknown>();

/** En la app nativa (VITE_NATIVA=1) los datos van adentro; en la web se piden al servidor. */
const pedir = (ruta: string): Promise<unknown> =>
  import.meta.env.VITE_NATIVA
    ? import('./apiLocal').then((m) => m.consultar(ruta))
    : fetch(`/api${ruta}`).then(async (r) => {
        if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error ?? `Error ${r.status}`);
        return r.json();
      });

export function useApi<T>(ruta: string | null) {
  const [estado, setEstado] = useState<{ datos?: T; error?: string; cargando: boolean }>(() =>
    ruta && cache.has(ruta) ? { datos: cache.get(ruta) as T, cargando: false } : { cargando: !!ruta },
  );
  useEffect(() => {
    if (!ruta) return;
    if (cache.has(ruta)) { setEstado({ datos: cache.get(ruta) as T, cargando: false }); return; }
    let vivo = true;
    setEstado({ cargando: true });
    pedir(ruta)
      .then((d) => { cache.set(ruta, d); if (vivo) setEstado({ datos: d as T, cargando: false }); })
      .catch((e: Error) => vivo && setEstado({ error: e.message, cargando: false }));
    return () => { vivo = false; };
  }, [ruta]);
  return estado;
}

export const DIFICULTAD = { 1: 'Fácil', 2: 'Media', 3: 'Avanzada' } as const;
export const tiempo = (m: number) => (m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}`);
export const nombreVehiculo = (v: { marca: string; modelo: string }) => `${v.marca} ${v.modelo}`;
export const rangoAnios = (a: [number, number?]) => `${a[0]} a ${a[1] ?? 'hoy'}`;
export const COMBUSTIBLE = { bencina: 'Bencina', diesel: 'Diésel', hibrido: 'Híbrido', electrico: 'Eléctrico' } as const;
export const CARROCERIA: Record<string, string> = { hatchback: 'Hatchback', sedan: 'Sedán', suv: 'SUV', pickup: 'Camioneta', van: 'Furgón o van', descapotable: 'Descapotable', camion: 'Camión', coupe: 'Coupé' };
export const CLASE_CAMION: Record<string, string> = { liviano: 'Camión liviano', mediano: 'Camión mediano', pesado: 'Camión pesado' };
export const SUSPENSION: Record<string, string> = { mcpherson: 'McPherson', 'doble-horquilla': 'doble horquilla', 'eje-rigido': 'eje rígido', multibrazo: 'multibrazo' };
export const TIPO_CAJA: Record<string, string> = {
  mecanica: 'Mecánica', automatica: 'Automática', cvt: 'CVT', 'doble-embrague': 'Doble embrague',
  amt: 'Automatizada', hibrida: 'Híbrida', reductor: 'Eléctrica',
};
/** Agrega a la ruta el motor y la caja elegidos, si los hay. */
export const conMotor = (ruta: string, motor?: string | null, caja?: string | null) => {
  const q = new URLSearchParams();
  if (motor) q.set('motor', motor);
  if (caja) q.set('caja', caja);
  return q.size ? `${ruta}?${q}` : ruta;
};
