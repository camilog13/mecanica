export interface Sistema { id: string; nombre: string; icono: string; piezas: string[]; piezasCamion?: string[] }
export interface Fuente { titulo: string; url?: string }
export type Ficha = Record<string, Record<string, string>>;
export interface Motor {
  id: string; nombre: string; fabricante?: string; combustible: 'bencina' | 'diesel' | 'hibrido' | 'electrico';
  cilindros: number; cilindradaCc?: number; distribucion?: string;
  ficha?: Record<string, Record<string, string>>; fuentes?: Fuente[];
  culata?: Culata;
}
export type Etapa = { tipo: 'torque'; nm: string } | { tipo: 'angulo'; grados: string } | { tipo: 'soltar' };
export interface Culata { etapas: Etapa[]; pernos: string; orden: string; fuente: Fuente }
export type TipoCaja = 'mecanica' | 'automatica' | 'cvt' | 'doble-embrague' | 'amt' | 'hibrida' | 'reductor';
export interface Caja { id: string; tipo: TipoCaja; nombre: string; motores?: string[] }
export interface Vehiculo {
  id: string; marca: string; modelo: string; generacion?: string;
  anios: [number, number?]; motores: Motor[]; traccion?: string;
  carroceria?: string; suspensionDelantera?: string; frenoTrasero?: 'tambor' | 'disco';
  cajas?: Caja[];
  tipo?: 'auto' | 'camion'; clase?: 'liviano' | 'mediano' | 'pesado';
  frenos?: 'hidraulico' | 'aire'; voltaje?: 12 | 24;
}
export interface Torque { componente: string; valor: string; verificar: boolean; dato?: string; delVehiculo?: boolean }
export interface Paso {
  titulo: string; detalle: string[]; herramientas?: string[];
  torque?: Torque; advertencia?: string; consejo?: string;
  estadoEscena?: number; variante?: boolean; apriete?: 'culata' | 'pernos';
}
export interface Guia {
  id: string; titulo: string; sistema: string; pieza: string; escena: string;
  dificultad: 1 | 2 | 3; tiempoMin: number; estado: 'verificada' | 'revision' | 'generada';
  fuentes?: Fuente[]; resumen: string; cuandoCambiar: string[];
  herramientas: string[]; repuestos: string[]; seguridad: string[]; torques: Torque[];
  pasos: Paso[];
  notas?: string[]; noAplica?: string | null; alternativa?: { id: string; titulo: string } | null; necesitaMotor?: boolean; motor?: Motor | null;
  caja?: Caja | null; necesitaCaja?: boolean;
  ficha?: Ficha | null; fuentesFicha?: Fuente[];
}
export interface ResumenGuia {
  id: string; titulo: string; sistema: string; pieza: string; dificultad: 1 | 2 | 3;
  tiempoMin: number; estado: Guia['estado']; nPasos: number; noAplica?: string | null; alternativa?: { id: string; titulo: string } | null; adaptada?: boolean;
  para?: string[];
}
export type VehiculoConGuias = Vehiculo & { guias: ResumenGuia[]; motorElegido: string | null; cajaElegida: string | null; fichaElegida?: { ficha: Ficha; fuentes: Fuente[] } };
/** Cajas que existen para ese motor (todas si aún no se elige motor). */
export const cajasDe = (v: { cajas?: Caja[] } | undefined, motor?: string | null) => (v?.cajas ?? []).filter((c) => !motor || !c.motores || c.motores.includes(motor));
