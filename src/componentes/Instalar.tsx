import { useEffect, useState } from 'react';

interface EventoInstalar extends Event { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> }

const instalada = () => !!import.meta.env.VITE_NATIVA || window.matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
const esIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

/** Ofrece instalar la app: botón nativo en Android y Chrome, instrucciones en iPhone y iPad. */
export function useInstalar() {
  const [evento, setEvento] = useState<EventoInstalar | null>(null);
  const [yaInstalada, setYaInstalada] = useState(instalada);
  useEffect(() => {
    const antes = (e: Event) => { e.preventDefault(); setEvento(e as EventoInstalar); };
    const hecha = () => { setYaInstalada(true); setEvento(null); };
    window.addEventListener('beforeinstallprompt', antes);
    window.addEventListener('appinstalled', hecha);
    return () => { window.removeEventListener('beforeinstallprompt', antes); window.removeEventListener('appinstalled', hecha); };
  }, []);
  const disponible = !yaInstalada && (!!evento || esIOS());
  const instalar = async () => {
    if (evento) { await evento.prompt(); await evento.userChoice; setEvento(null); return 'nativo'; }
    return 'ios';
  };
  return { disponible, instalar };
}

export function BotonInstalar({ className = '' }: { className?: string }) {
  const { disponible, instalar } = useInstalar();
  const [hoja, setHoja] = useState(false);
  if (!disponible) return null;
  return (
    <>
      <button type="button" className={`instalar ${className}`} onClick={async () => { if ((await instalar()) === 'ios') setHoja(true); }}>
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 3v12m0 0-5-5m5 5 5-5M4 19h16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
        Instalar<span className="solo-ancho"> app</span>
      </button>
      {hoja && (
        <div className="hoja" role="dialog" aria-modal="true" aria-labelledby="hoja-titulo" onClick={() => setHoja(false)}>
          <div className="hoja__cuerpo" onClick={(e) => e.stopPropagation()}>
            <h2 id="hoja-titulo">Agrégala a tu pantalla de inicio</h2>
            <ol className="hoja__pasos">
              <li>Abre esta página en <b>Safari</b>.</li>
              <li>Toca el botón <b>Compartir</b> <svg viewBox="0 0 24 24" width="18" height="18" aria-label="ícono compartir"><path d="M12 15V3m0 0-4 4m4-4 4 4M6 11H5v10h14V11h-1" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg> en la barra de abajo.</li>
              <li>Elige <b>Agregar a inicio</b> y confirma con <b>Agregar</b>.</li>
            </ol>
            <p className="hoja__nota">Se abre a pantalla completa, como una app, y las guías que ya abriste quedan disponibles sin señal.</p>
            <button type="button" className="boton" onClick={() => setHoja(false)}>Entendido</button>
          </div>
        </div>
      )}
    </>
  );
}
