import { motion } from 'motion/react';
import { C, Detalle, Etiqueta, Lienzo, LlaveDado, LlaveTorque, Pulso, poses, type PropsEscena } from './comun';

/*
 * Escena: caja automática vista de lado. A la izquierda la campana del convertidor, al centro el cuerpo
 * con el cárter abajo, el tubo de la varilla arriba y el tapón de nivel a un costado.
 * Pasos: 0 identificar, 1 temperatura y nivelar, 2 vaciar, 3 medir, 4 cerrar vaciado,
 * 5 llenar, 6 nivel en caliente pasando por P R N D, 7 cerrar, reiniciar y probar.
 */
const VACIADO = { x: 360, y: 352 };
const NIVEL = { x: 470, y: 318 };
const TUBO = { x: 430, y: 110 };
const ACEITE = '#c2412f';
const ACEITE_VIEJO = '#6e2a1f';

export default function EscenaCajaAutomatica({ paso }: PropsEscena) {
  const p = poses(paso);
  // Altura de la superficie de aceite dentro del corte, según el paso.
  const nivel = (s: number) => (s === 2 || s === 3 || s === 4 ? 330 : s === 5 ? 250 : 262);
  return (
    <Lienzo titulo="Animación del cambio de aceite de caja automática">
      {/* Campana del convertidor */}
      <path d="M70,150 L170,120 L190,120 L190,330 L170,330 L70,300 Z" fill="#525d66" stroke="#3a444c" strokeWidth={3} />
      <circle cx={130} cy={225} r={58} fill="none" stroke="#8a959e" strokeWidth={5} strokeDasharray="10 7" />
      <text x={130} y={229} textAnchor="middle" fill="#9fb0bd" fontSize={11} fontWeight={700} letterSpacing={1}>CONVERTIDOR</text>
      {/* Cuerpo de la caja */}
      <path d="M190,130 L520,150 Q560,155 560,195 L555,300 Q552,320 530,322 L190,322 Z" fill="#59646d" stroke="#3a444c" strokeWidth={3} />
      <clipPath id="corte-at"><path d="M205,165 L535,180 L535,310 L205,310 Z" /></clipPath>
      <g clipPath="url(#corte-at)">
        <rect x={205} y={165} width={330} height={150} fill="#2b3238" />
        <motion.rect x={205} width={330} height={120} fill={paso >= 5 ? ACEITE : ACEITE_VIEJO} opacity={0.8}
          {...p((s) => ({ y: nivel(s) }), { delay: paso === 2 ? 0.9 : 0.5, duration: 2 })} />
        {/* Engranajes planetarios */}
        {[270, 370, 470].map((x) => (
          <g key={x}>
            <circle cx={x} cy={240} r={34} fill="none" stroke="#8a959e" strokeWidth={6} strokeDasharray="7 5" />
            <circle cx={x} cy={240} r={12} fill="#8a959e" />
          </g>
        ))}
      </g>
      {/* Cárter de la caja */}
      <path d="M240,322 L500,322 L490,352 L250,352 Z" fill="#4b555d" stroke="#3a444c" strokeWidth={3} />
      <text x={370} y={342} textAnchor="middle" fill="#a7b3bc" fontSize={11} fontWeight={700} letterSpacing={2}>CÁRTER</text>
      {/* Tubo de la varilla */}
      <path d={`M${TUBO.x},180 L${TUBO.x},${TUBO.y}`} stroke="#9aa4ad" strokeWidth={10} />
      <circle cx={TUBO.x} cy={TUBO.y - 6} r={10} fill="#f3c300" stroke="#a88700" strokeWidth={2} />
      {/* Tapón de nivel (cajas sin varilla) */}
      <motion.rect x={NIVEL.x - 10} y={NIVEL.y - 10} width={20} height={20} rx={4} fill={C.metalClaro} stroke={C.gomaBorde} strokeWidth={2}
        {...p((s) => ({ x: s === 6 ? 26 : 0 }), { delay: 1.4 })} />
      {/* Tapón de vaciado */}
      <motion.rect x={VACIADO.x - 11} y={VACIADO.y - 2} width={22} height={18} rx={4} fill={C.metalClaro} stroke={C.gomaBorde} strokeWidth={2}
        {...p((s) => ({ y: s === 2 || s === 3 ? 46 : 0 }), { delay: 0.4 })} />
      {/* Chorro al vaciar */}
      {paso === 2 && (
        <motion.line x1={VACIADO.x} y1={VACIADO.y + 14} x2={VACIADO.x} y2={410} stroke={ACEITE_VIEJO} strokeWidth={8}
          initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.9 }} />
      )}
      {/* Hilo fino por el tapón de nivel */}
      {paso === 6 && (
        <motion.path d={`M${NIVEL.x + 12},${NIVEL.y + 4} q 10,30 6,80`} stroke={ACEITE} strokeWidth={3} fill="none"
          initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 2.4, duration: 0.8 }} />
      )}
      {/* Jarro graduado */}
      {(paso === 2 || paso === 3) && <Jarro lleno={paso === 3 ? 1 : 0.7} />}
      {/* Llenado por el tubo */}
      {paso === 5 && (
        <>
          <path d={`M${TUBO.x},${TUBO.y - 14} C${TUBO.x},60 520,50 590,40`} stroke="#9aa4ad" strokeWidth={7} fill="none" />
          <motion.circle r={5} fill={ACEITE} initial={{ cx: TUBO.x, cy: TUBO.y - 4, opacity: 0 }} animate={{ cy: 200, opacity: [0, 1, 0] }}
            transition={{ delay: 1, duration: 0.9, repeat: Infinity }} />
        </>
      )}
      <rect x={300} y={410} width={140} height={10} fill="#3a444c" />
      <Capa paso={paso} />
    </Lienzo>
  );
}

function Jarro({ lleno }: { lleno: number }) {
  const alto = 46 * lleno;
  return (
    <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
      <rect x={330} y={364} width={60} height={46} rx={4} fill="rgba(215,221,226,0.12)" stroke={C.metalClaro} strokeWidth={2} />
      <motion.rect x={332} width={56} fill={ACEITE_VIEJO} initial={{ y: 408, height: 0 }} animate={{ y: 408 - alto + 2, height: alto - 2 }} transition={{ delay: 1.2, duration: 2 }} />
      {[0.25, 0.5, 0.75].map((f) => <line key={f} x1={330} x2={342} y1={410 - 46 * f} y2={410 - 46 * f} stroke={C.metalClaro} strokeWidth={1.5} />)}
    </motion.g>
  );
}

/** Selector P R N D con el punto que recorre las posiciones. */
function Selector() {
  const pos = ['P', 'R', 'N', 'D'];
  return (
    <Detalle x={22} y={22} w={150} h={150} titulo="Palanca">
      {pos.map((l, i) => (
        <text key={l} x={40} y={22 + i * 26} fill={C.texto} fontSize={18} fontWeight={800} textAnchor="middle">{l}</text>
      ))}
      <motion.circle cx={70} r={8} fill={C.acento} initial={{ cy: 16 }}
        animate={{ cy: [16, 42, 68, 94, 94, 68, 42, 16] }} transition={{ delay: 0.6, duration: 5, ease: 'easeInOut' }} />
      <text x={86} y={60} fill="#9fb0bd" fontSize={11}>pisando</text>
      <text x={86} y={74} fill="#9fb0bd" fontSize={11}>el freno</text>
    </Detalle>
  );
}

function Termometro({ texto }: { texto: string }) {
  return (
    <Detalle x={22} y={22} w={170} h={92} titulo="Temperatura caja">
      <rect x={16} y={14} width={138} height={12} rx={6} fill="#2b3238" />
      <motion.rect x={16} y={14} height={12} rx={6} fill={C.ok} initial={{ width: 10 }} animate={{ width: 92 }} transition={{ delay: 0.8, duration: 2 }} />
      <text x={16} y={50} fill={C.texto} fontSize={14} fontWeight={800}>{texto}</text>
    </Detalle>
  );
}

function Capa({ paso }: { paso: number }) {
  switch (paso) {
    case 0:
      return (
        <>
          <Pulso x={TUBO.x} y={TUBO.y - 6} r={18} />
          <Etiqueta x={TUBO.x} y={TUBO.y - 6} tx={470} ty={70} texto="Aceite exacto del manual" />
          <Etiqueta x={NIVEL.x} y={NIVEL.y} tx={470} ty={392} texto="¿Varilla o tapón de nivel?" color={C.info} retraso={1.2} />
        </>
      );
    case 1:
      return <><Termometro texto="Tibia, no hirviendo" /><Etiqueta x={370} y={410} tx={460} ty={392} texto="Auto nivelado" color={C.info} retraso={1.4} /></>;
    case 2:
      return <Etiqueta x={VACIADO.x} y={VACIADO.y + 8} tx={40} ty={392} texto="Vacía en el jarro" retraso={1} />;
    case 3:
      return <Etiqueta x={360} y={380} tx={460} ty={392} texto="Mide cuántos litros salieron" color={C.ok} retraso={1.6} />;
    case 4:
      return <LlaveTorque x={VACIADO.x} y={VACIADO.y + 8} valor="golilla nueva" angulo={170} />;
    case 5:
      return <Etiqueta x={TUBO.x} y={TUBO.y} tx={250} ty={60} texto="Misma cantidad que salió" color={C.ok} retraso={1.2} />;
    case 6:
      return (
        <>
          <Selector />
          <Pulso x={NIVEL.x} y={NIVEL.y} r={20} color={C.ok} retraso={2.4} />
          <Etiqueta x={NIVEL.x + 16} y={NIVEL.y + 40} tx={470} ty={400} texto="Hilo fino: nivel correcto" color={C.ok} retraso={2.8} />
        </>
      );
    case 7:
      return (
        <>
          <LlaveDado x={NIVEL.x} y={NIVEL.y} largo={90} angulo={-30} sentido="horario" />
          <Etiqueta x={NIVEL.x} y={NIVEL.y} tx={250} ty={60} texto="Torque, escáner y prueba de ruta" retraso={1} />
        </>
      );
    default:
      return null;
  }
}
