export interface Sistema { id: string; nombre: string; icono: string; piezas: string[] }
export interface Fuente { titulo: string; url?: string }
export interface Motor {
  id: string; nombre: string; fabricante?: string; combustible: 'bencina' | 'diesel' | 'hibrido' | 'electrico';
  cilindros: number; cilindradaCc?: number; distribucion?: string;
  ficha?: Record<string, Record<string, string>>; fuentes?: Fuente[];
}
export interface Vehiculo {
  id: string; marca: string; modelo: string; generacion?: string;
  anios: [number, number?]; motores: Motor[]; traccion?: string;
  carroceria?: string; suspensionDelantera?: string; frenoTrasero?: 'tambor' | 'disco';
}
export interface Torque { componente: string; valor: string; verificar: boolean }
export interface Paso {
  titulo: string; detalle: string[]; herramientas?: string[];
  torque?: Torque; advertencia?: string; consejo?: string;
  estadoEscena?: number; variante?: boolean;
}
export interface Guia {
  id: string; titulo: string; sistema: string; pieza: string; escena: string;
  dificultad: 1 | 2 | 3; tiempoMin: number; estado: 'verificada' | 'revision' | 'generada';
  fuentes?: Fuente[]; resumen: string; cuandoCambiar: string[];
  herramientas: string[]; repuestos: string[]; seguridad: string[]; torques: Torque[];
  pasos: Paso[];
  notas?: string[]; noAplica?: string | null; alternativa?: { id: string; titulo: string } | null; necesitaMotor?: boolean; motor?: Motor | null;
}
export interface ResumenGuia {
  id: string; titulo: string; sistema: string; pieza: string; dificultad: 1 | 2 | 3;
  tiempoMin: number; estado: Guia['estado']; nPasos: number; noAplica?: string | null; alternativa?: { id: string; titulo: string } | null; adaptada?: boolean;
}
export type VehiculoConGuias = Vehiculo & { guias: ResumenGuia[]; motorElegido: string | null };
