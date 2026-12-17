// Estado de la cuenta para toda la app: usuario, plan y vehículos usados en el mes.
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { PLAN, SUPABASE_CLAVE, SUPABASE_URL } from './config';
import { proveedorPrueba } from './prueba';
import { modoPagos, proEnTienda, vincularPagos, type ModoPagos } from './pagos';
import type { EstadoPlan, Proveedor, Usuario } from './tipos';

interface Cuenta {
  listo: boolean;
  usuario: Usuario | null;
  plan: EstadoPlan | null;
  proveedor: Proveedor;
  pagos: ModoPagos;
  /** true si puede abrir guías de ese vehículo sin gastar un cupo. */
  tieneAcceso(vid: string): boolean;
  quedan: number;
  usarVehiculo(vid: string): Promise<void>;
  refrescar(): Promise<void>;
}
const Ctx = createContext<Cuenta | null>(null);

let proveedorElegido: Promise<Proveedor> | null = null;
const elegirProveedor = () => (proveedorElegido ??= SUPABASE_URL && SUPABASE_CLAVE
  ? import('./supabase').then((m) => m.proveedorSupabase)
  : Promise.resolve(proveedorPrueba));

export function CuentaProvider({ children }: { children: ReactNode }) {
  const [proveedor, setProveedor] = useState<Proveedor>(proveedorPrueba);
  const [listo, setListo] = useState(false);
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [plan, setPlan] = useState<EstadoPlan | null>(null);

  const cargarPlan = useCallback(async (p: Proveedor, u: Usuario | null) => {
    if (!u) { setPlan(null); return; }
    try {
      const [e, tienda] = await Promise.all([p.estado(), proEnTienda().catch(() => false)]);
      setPlan({ ...e, pro: e.pro || tienda });
    } catch { setPlan(null); }
  }, []);

  useEffect(() => {
    let vivo = true; let soltar = () => {};
    elegirProveedor().then(async (p) => {
      if (!vivo) return;
      setProveedor(p);
      const u = await p.sesion();
      await vincularPagos(u).catch(() => undefined);
      if (!vivo) return;
      setUsuario(u); await cargarPlan(p, u); setListo(true);
      soltar = p.alCambiar((nu) => {
        setUsuario(nu);
        vincularPagos(nu).catch(() => undefined).finally(() => cargarPlan(p, nu));
      });
    });
    return () => { vivo = false; soltar(); };
  }, [cargarPlan]);

  const valor = useMemo<Cuenta>(() => ({
    listo, usuario, plan, proveedor, pagos: modoPagos(proveedor),
    tieneAcceso: (vid) => !!plan && (plan.pro || plan.usados.includes(vid)),
    quedan: plan ? Math.max(0, PLAN.limiteGratis - plan.usados.length) : PLAN.limiteGratis,
    async usarVehiculo(vid) { setPlan(await proveedor.usarVehiculo(vid)); },
    async refrescar() { await cargarPlan(proveedor, usuario); },
  }), [listo, usuario, plan, proveedor, cargarPlan]);

  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>;
}

export function useCuenta() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useCuenta fuera de CuentaProvider');
  return c;
}
