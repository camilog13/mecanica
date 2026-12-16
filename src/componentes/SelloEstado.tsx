import type { Guia } from '../tipos';

const SELLOS: Record<Guia['estado'], { texto: string; clase: string; titulo: string }> = {
  verificada: { texto: 'Verificada', clase: 'sello--ok', titulo: 'Revisada y aprobada por un mecánico del equipo' },
  revision: { texto: 'Pendiente de revisión', clase: 'sello--rev', titulo: 'Contenido redactado, falta la revisión de un mecánico del equipo' },
  generada: { texto: 'Generada con IA', clase: 'sello--ia', titulo: 'Generada automáticamente: verifica cada valor antes de trabajar' },
};

export default function SelloEstado({ estado }: { estado: Guia['estado'] }) {
  const s = SELLOS[estado];
  return <span className={`sello ${s.clase}`} title={s.titulo}>{s.texto}</span>;
}
