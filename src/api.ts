import { useEffect, useState } from 'react';

const cache = new Map<string, unknown>();

export function useApi<T>(ruta: string | null) {
  const [estado, setEstado] = useState<{ datos?: T; error?: string; cargando: boolean }>(() =>
    ruta && cache.has(ruta) ? { datos: cache.get(ruta) as T, cargando: false } : { cargando: !!ruta },
  );
  useEffect(() => {
    if (!ruta) return;
    if (cache.has(ruta)) { setEstado({ datos: cache.get(ruta) as T, cargando: false }); return; }
    let vivo = true;
    setEstado({ cargando: true });
    fetch(`/api${ruta}`)
      .then(async (r) => {
        if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error ?? `Error ${r.status}`);
        return r.json();
      })
      .then((d) => { cache.set(ruta, d); if (vivo) setEstado({ datos: d, cargando: false }); })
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
export const CARROCERIA: Record<string, string> = { hatchback: 'Hatchback', sedan: 'Sedán', suv: 'SUV', pickup: 'Camioneta', van: 'Furgón o van' };
export const SUSPENSION: Record<string, string> = { mcpherson: 'McPherson', 'doble-horquilla': 'doble horquilla', 'eje-rigido': 'eje rígido', multibrazo: 'multibrazo' };
export const conMotor = (ruta: string, motor?: string | null) => (motor ? `${ruta}?motor=${encodeURIComponent(motor)}` : ruta);
