export interface Sistema { id: string; nombre: string; icono: string; piezas: string[] }
export interface Vehiculo {
  id: string; marca: string; modelo: string; generacion?: string;
  anios: [number, number?]; motores: string[]; traccion?: string;
}
export interface Torque { componente: string; valor: string; verificar: boolean }
export interface Paso {
  titulo: string; detalle: string[]; herramientas?: string[];
  torque?: Torque; advertencia?: string; consejo?: string;
}
export interface Guia {
  id: string; titulo: string; sistema: string; pieza: string; escena: string;
  dificultad: 1 | 2 | 3; tiempoMin: number; estado: 'verificada' | 'revision' | 'generada';
  aplicaA: 'todos' | string[]; excluye?: string[]; fuentes?: { titulo: string; url?: string }[]; resumen: string; cuandoCambiar: string[];
  herramientas: string[]; repuestos: string[]; seguridad: string[]; torques: Torque[];
  pasos: Paso[]; notasVehiculo?: Record<string, string>;
}
export interface ResumenGuia {
  id: string; titulo: string; sistema: string; pieza: string; dificultad: 1 | 2 | 3;
  tiempoMin: number; estado: Guia['estado']; nPasos: number; vehiculosConNotas: string[];
}
export type VehiculoConGuias = Vehiculo & { guias: ResumenGuia[] };
