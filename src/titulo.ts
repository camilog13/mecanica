import { useEffect } from 'react';
import { MARCA } from './marca';

/** Título y descripción de la pestaña para cada página (el servidor pone los mismos al cargar en frío). */
export function useTitulo(titulo: string | null, descripcion?: string) {
  useEffect(() => {
    document.title = titulo ? `${titulo} | ${MARCA.nombre}` : `${MARCA.nombre}: guías de mecánica paso a paso`;
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute('content', descripcion || MARCA.descripcion);
  }, [titulo, descripcion]);
}
