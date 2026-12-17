export interface Usuario { id: string; email: string; nombre: string }
export interface EstadoPlan {
  pro: boolean;
  vence?: string | null;
  /** Mes en curso, AAAA-MM. */
  mes: string;
  /** Vehículos (id) ya usados este mes. */
  usados: string[];
}
export interface Proveedor {
  modo: 'supabase' | 'prueba';
  sesion(): Promise<Usuario | null>;
  alCambiar(cb: (u: Usuario | null) => void): () => void;
  registrar(nombre: string, email: string, clave: string): Promise<{ confirmar: boolean }>;
  entrar(email: string, clave: string): Promise<void>;
  recuperar(email: string): Promise<void>;
  nuevaClave(clave: string): Promise<void>;
  salir(): Promise<void>;
  borrarCuenta(): Promise<void>;
  estado(): Promise<EstadoPlan>;
  usarVehiculo(vid: string): Promise<EstadoPlan>;
  /** Solo modo de prueba: simula la suscripción. */
  simularPro?(activo: boolean): Promise<void>;
}
export interface Oferta { id: string; titulo: string; precio: string; periodo: 'mensual' | 'anual'; detalle?: string }
export const mesActual = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
