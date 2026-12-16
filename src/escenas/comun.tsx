import { motion, type TargetAndTransition, type Transition } from 'motion/react';
import type { ReactNode } from 'react';

export interface PropsEscena { paso: number; ciclo: number }

/** Colores compartidos por todas las escenas. */
export const C = {
  fondo: '#1b2126',
  rejilla: '#242c33',
  linea: '#8a99a6',
  metal: '#aab4bd',
  metalOsc: '#6d7a85',
  metalClaro: '#d7dde2',
  goma: '#2a3035',
  gomaBorde: '#0f1215',
  acento: '#ff7a1a',
  peligro: '#ff4d4f',
  ok: '#3ccf7a',
  info: '#4fb3ff',
  texto: '#eef2f5',
  carroceria: '#3a4a58',
  carroceriaBorde: '#5f7385',
};

/**
 * Helper: cada pieza declara su pose en función del paso. La escena se vuelve a montar
 * en cada cambio de paso, así que la animación va siempre del paso anterior al actual.
 */
export function poses(paso: number) {
  const prev = Math.max(0, paso - 1);
  return <T extends TargetAndTransition>(f: (s: number) => T, transition?: Transition) => ({
    initial: f(prev) as never,
    animate: f(paso) as never,
    transition: { duration: 1.2, ease: 'easeInOut' as const, ...transition },
  });
}

/** Grupo que gira o escala alrededor de (x, y). El círculo invisible centra la caja en el pivote. */
export function Pivote({ x, y, r = 120, children, ...anim }: { x: number; y: number; r?: number; children: ReactNode } & Record<string, unknown>) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <motion.g {...anim}>
        <circle r={r} fill="none" stroke="none" />
        {children}
      </motion.g>
    </g>
  );
}

/** Etiqueta con línea guía que apunta a una pieza. */
export function Etiqueta({ x, y, tx, ty, texto, color = C.acento, retraso = 0.6 }: {
  x: number; y: number; tx: number; ty: number; texto: string; color?: string; retraso?: number;
}) {
  const ancho = texto.length * 7.4 + 22;
  const izq = tx < x;
  const bx = Math.min(640 - ancho - 8, Math.max(8, izq ? tx - ancho : tx));
  return (
    <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: retraso, duration: 0.4 }}>
      <motion.line x1={x} y1={y} x2={tx} y2={ty} stroke={color} strokeWidth={1.5} strokeDasharray="4 3"
        initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: retraso, duration: 0.5 }} />
      <circle cx={x} cy={y} r={4} fill={color} />
      <rect x={bx} y={ty - 13} width={ancho} height={26} rx={13} fill={C.fondo} stroke={color} strokeWidth={1.5} />
      <text x={bx + ancho / 2} y={ty + 4.5} textAnchor="middle" fill={C.texto} fontSize={13} fontWeight={600}>{texto}</text>
    </motion.g>
  );
}

/** Anillo que late para señalar dónde mirar. */
export function Pulso({ x, y, r = 16, color = C.acento, retraso = 0 }: { x: number; y: number; r?: number; color?: string; retraso?: number }) {
  return (
    <motion.circle cx={x} cy={y} r={r} fill="none" stroke={color} strokeWidth={3}
      initial={{ opacity: 0, scale: 0.6 }}
      animate={{ opacity: [0, 1, 0], scale: [0.6, 1.4, 1.8] }}
      transition={{ delay: retraso, duration: 1.4, repeat: Infinity, repeatDelay: 0.3 }}
      style={{ transformBox: 'fill-box', transformOrigin: 'center' }} />
  );
}

/** Flecha curva que indica el sentido de giro. */
export function FlechaGiro({ x, y, r = 30, sentido = 'antihorario', color = C.acento, retraso = 0.3 }: {
  x: number; y: number; r?: number; sentido?: 'horario' | 'antihorario'; color?: string; retraso?: number;
}) {
  const s = sentido === 'horario' ? 1 : -1;
  const a0 = -150 * (Math.PI / 180);
  const a1 = -30 * (Math.PI / 180);
  const p0 = [x + r * Math.cos(a0), y + r * Math.sin(a0)];
  const p1 = [x + r * Math.cos(a1), y + r * Math.sin(a1)];
  const [ini, fin] = s === 1 ? [p0, p1] : [p1, p0];
  const ang = Math.atan2(fin[1] - y, fin[0] - x) + (s * Math.PI) / 2;
  const punta = (d: number, da: number) => `${fin[0] + d * Math.cos(ang + da)},${fin[1] + d * Math.sin(ang + da)}`;
  return (
    <motion.g initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 1, 0.3] }} transition={{ delay: retraso, duration: 1.6, repeat: Infinity }}>
      <path d={`M${ini[0]},${ini[1]} A${r},${r} 0 0 ${s === 1 ? 1 : 0} ${fin[0]},${fin[1]}`} fill="none" stroke={color} strokeWidth={4} strokeLinecap="round" />
      <polygon points={`${fin[0]},${fin[1]} ${punta(12, Math.PI - 0.5)} ${punta(12, Math.PI + 0.5)}`} fill={color} transform={`rotate(${s * 90 * -1} ${fin[0]} ${fin[1]})`} />
    </motion.g>
  );
}

/** Llave de dado con mango, dibujada desde el dado (0,0) hacia la derecha. Gira con vaivén. */
export function LlaveDado({ x, y, largo = 120, sentido = 'antihorario', angulo = -20, retraso = 0.2, color = C.metalClaro }: {
  x: number; y: number; largo?: number; sentido?: 'horario' | 'antihorario'; angulo?: number; retraso?: number; color?: string;
}) {
  const g = sentido === 'antihorario' ? -28 : 28;
  return (
    <Pivote x={x} y={y} r={largo + 10}
      initial={{ rotate: angulo, opacity: 0 }}
      animate={{ rotate: [angulo, angulo + g, angulo], opacity: 1 }}
      transition={{ rotate: { delay: retraso + 0.4, duration: 1.4, repeat: Infinity, ease: 'easeInOut' }, opacity: { delay: retraso, duration: 0.3 } }}>
      <rect x={-11} y={-11} width={22} height={22} rx={5} fill={color} stroke={C.gomaBorde} strokeWidth={2} />
      <rect x={8} y={-5} width={largo} height={10} rx={5} fill={color} stroke={C.gomaBorde} strokeWidth={2} />
      <rect x={largo - 30} y={-8} width={40} height={16} rx={8} fill={C.goma} />
    </Pivote>
  );
}

/** Llave de torque con lectura animada del valor. */
export function LlaveTorque({ x, y, valor, angulo = -15, retraso = 0.2 }: { x: number; y: number; valor: string; angulo?: number; retraso?: number }) {
  return (
    <g>
      <Pivote x={x} y={y} r={170}
        initial={{ rotate: angulo - 10, opacity: 0 }}
        animate={{ rotate: [angulo - 10, angulo + 14, angulo + 14, angulo - 10], opacity: 1 }}
        transition={{ rotate: { delay: retraso + 0.3, duration: 2.2, repeat: Infinity, times: [0, 0.5, 0.7, 1] }, opacity: { delay: retraso, duration: 0.3 } }}>
        <rect x={-12} y={-12} width={24} height={24} rx={5} fill={C.metalClaro} stroke={C.gomaBorde} strokeWidth={2} />
        <rect x={10} y={-6} width={150} height={12} rx={6} fill={C.metalClaro} stroke={C.gomaBorde} strokeWidth={2} />
        <rect x={60} y={-9} width={34} height={18} rx={3} fill={C.info} />
        <rect x={115} y={-9} width={50} height={18} rx={9} fill={C.goma} />
      </Pivote>
      <motion.g initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: retraso + 0.5 }}>
        <rect x={x - 6} y={y - 64} width={valor.length * 8 + 34} height={30} rx={6} fill={C.info} />
        <text x={x + 10} y={y - 44} fill="#0b1a26" fontSize={14} fontWeight={800}>⟳ {valor}</text>
      </motion.g>
    </g>
  );
}

/** Recuadro de "vista en detalle" con borde y título. */
export function Detalle({ x, y, w, h, titulo, children, retraso = 0.4 }: { x: number; y: number; w: number; h: number; titulo: string; children: ReactNode; retraso?: number }) {
  return (
    <motion.g initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: retraso, duration: 0.4 }}
      style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
      <rect x={x} y={y} width={w} height={h} rx={14} fill="#11161a" stroke={C.info} strokeWidth={2} />
      <text x={x + 14} y={y + 22} fill={C.info} fontSize={12} fontWeight={700} letterSpacing={1}>{titulo.toUpperCase()}</text>
      <svg x={x} y={y + 28} width={w} height={h - 28} overflow="hidden">{children}</svg>
    </motion.g>
  );
}

/** Fondo cuadriculado tipo plano técnico. */
export function Lienzo({ children, titulo }: { children: ReactNode; titulo: string }) {
  return (
    <svg viewBox="0 0 640 440" role="img" aria-label={titulo} className="lienzo-svg">
      <defs>
        <pattern id="cuadricula" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M20 0H0V20" fill="none" stroke={C.rejilla} strokeWidth={1} />
        </pattern>
        <radialGradient id="metal" cx="40%" cy="35%" r="70%">
          <stop offset="0" stopColor={C.metalClaro} />
          <stop offset="1" stopColor={C.metalOsc} />
        </radialGradient>
      </defs>
      <rect width={640} height={440} fill={C.fondo} />
      <rect width={640} height={440} fill="url(#cuadricula)" />
      {children}
    </svg>
  );
}
