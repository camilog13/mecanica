import { motion } from 'motion/react';
import { C, Detalle, Etiqueta, Lienzo, poses, type PropsEscena } from './comun';

/*
 * Escena: brazo del limpiaparabrisas sobre el vidrio, visto de frente.
 * Pasos: 0 medir y toalla, 1 levantar brazo, 2 traba, 3 sacar plumilla, 4 plumilla nueva,
 * 5 bajar brazo, 6 probar.
 */
const PIV = { x: 120, y: 380 };

export default function EscenaPlumillas({ paso }: PropsEscena) {
  const p = poses(paso);
  const levantado = (s: number) => s >= 1 && s <= 4;

  return (
    <Lienzo titulo="Animación del cambio de plumillas">
      {/* Parabrisas */}
      <path d="M40,400 L110,90 L530,90 L600,400 Z" fill="#203646" stroke="#3d6177" strokeWidth={4} />
      <rect x={20} y={392} width={600} height={30} rx={6} fill="#262d33" />
      {/* Toalla */}
      <motion.rect x={60} y={330} width={260} height={50} rx={8} fill="#c0504d" opacity={0.85}
        {...p((s) => ({ opacity: s >= 0 && s <= 5 ? 0.85 : 0 }), { delay: paso === 0 ? 0.8 : 0 })} />

      {/* Brazo: gira hacia arriba sobre el pivote (vista de perfil simplificada) */}
      <motion.g {...p((s) => ({ rotate: levantado(s) ? -58 : -8, scaleX: levantado(s) ? 0.92 : 1 }), { delay: paso === 1 || paso === 5 ? 0.4 : 0, duration: 1.2 })}
        style={{ transformBox: 'view-box', transformOrigin: `${PIV.x}px ${PIV.y}px` }}>
        <rect x={PIV.x} y={PIV.y - 8} width={300} height={16} rx={8} fill="#15191c" />
        <path d={`M${PIV.x + 300},${PIV.y - 8} q22,0 22,16 l0,10 l-14,0 l0,-8 q0,-6 -8,-6 Z`} fill="#15191c" />
        {/* Plumilla vieja */}
        <motion.g {...p((s) => (s <= 2 ? { x: 0, y: 0, opacity: 1 } : { x: -60, y: 120, opacity: 0 }), { delay: paso === 3 ? 0.8 : 0.2, duration: 1.2 })}>
          <Plumilla vieja />
        </motion.g>
        {/* Plumilla nueva */}
        <motion.g {...p((s) => (s >= 4 ? { x: 0, y: 0, opacity: 1 } : { x: 60, y: 120, opacity: 0 }), { delay: 0.4, duration: 1.2 })}>
          <Plumilla />
        </motion.g>
      </motion.g>
      <circle cx={PIV.x} cy={PIV.y} r={16} fill="#2a3035" stroke="#111" strokeWidth={3} />

      <Capa paso={paso} />
    </Lienzo>
  );
}

function Plumilla({ vieja = false }: { vieja?: boolean }) {
  const y = PIV.y + 14;
  return (
    <g>
      <rect x={PIV.x + 120} y={y} width={340} height={14} rx={6} fill={vieja ? '#3b3b3b' : '#1f2428'} stroke={vieja ? '#555' : C.ok} strokeWidth={1.5} />
      <rect x={PIV.x + 124} y={y + 12} width={332} height={6} rx={3} fill={vieja ? '#6b5f4f' : '#2a2a2a'} />
      {vieja && [60, 140, 250].map((d) => <line key={d} x1={PIV.x + 120 + d} y1={y + 12} x2={PIV.x + 126 + d} y2={y + 18} stroke="#c9b28a" strokeWidth={2} />)}
      <rect x={PIV.x + 280} y={y - 6} width={44} height={18} rx={4} fill={vieja ? '#555' : '#4a565f'} />
      <rect x={PIV.x + 292} y={y - 4} width={12} height={8} rx={2} fill={C.acento} />
    </g>
  );
}

function Capa({ paso }: { paso: number }) {
  switch (paso) {
    case 0:
      return (
        <g>
          <motion.g initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 0.3, duration: 1 }} style={{ transformBox: 'fill-box', transformOrigin: '0% 50%' }}>
            <rect x={300} y={200} width={240} height={16} fill="#f0c419" />
            {Array.from({ length: 13 }, (_, k) => <line key={k} x1={300 + k * 20} y1={200} x2={300 + k * 20} y2={208} stroke="#333" strokeWidth={2} />)}
          </motion.g>
          <Etiqueta x={420} y={208} tx={560} ty={60} texto="Mide el largo de cada plumilla" retraso={1.2} />
          <Etiqueta x={190} y={355} tx={110} ty={60} texto="Toalla sobre el vidrio" color={C.peligro} retraso={1.8} />
        </g>
      );
    case 1:
      return <Etiqueta x={260} y={200} tx={560} ty={60} texto="Levanta hasta que quede parado" retraso={1.6} />;
    case 2:
    case 3:
    case 4: {
      return (
        <g>
          <Detalle x={360} y={40} w={260} h={160} titulo={paso === 2 ? 'Presiona la traba' : paso === 3 ? 'Saca del gancho J' : 'Engancha hasta el clic'} retraso={0.3}>
            <path d="M30,40 L170,40 q30,0 30,24 q0,22 -26,22 l-20,0" stroke={C.metal} strokeWidth={14} fill="none" strokeLinecap="round" />
            <motion.g initial={{ x: paso === 4 ? 70 : 0 }} animate={{ x: paso === 3 ? [0, 0, 70] : 0 }} transition={{ delay: 0.8, duration: 1.6, times: paso === 3 ? [0, 0.3, 1] : undefined }}>
              <rect x={110} y={70} width={110} height={30} rx={6} fill="#6d7a85" stroke={C.texto} strokeWidth={1.5} />
              <motion.rect x={150} y={64} width={28} height={12} rx={3} fill={C.acento}
                initial={{ y: 0 }} animate={{ y: paso === 2 ? [0, 6, 6] : paso === 4 ? [6, 0] : 6 }} transition={{ delay: paso === 4 ? 1.4 : 0.8, duration: 0.5 }} />
            </motion.g>
          </Detalle>
        </g>
      );
    }
    case 5:
      return <Etiqueta x={300} y={360} tx={560} ty={60} texto="Acompáñalo con la mano" color={C.ok} retraso={1.2} />;
    case 6:
      return (
        <g>
          {Array.from({ length: 12 }, (_, k) => (
            <motion.circle key={k} cx={200 + (k % 6) * 50} cy={150 + Math.floor(k / 6) * 70} r={6} fill="#9fd3ff"
              initial={{ opacity: 0.8 }} animate={{ opacity: [0.8, 0] }} transition={{ delay: 0.6 + (k % 6) * 0.15, duration: 0.5 }} />
          ))}
          <motion.g initial={{ rotate: -8 }} animate={{ rotate: [-8, -70, -8] }} transition={{ delay: 0.3, duration: 1.6, repeat: Infinity, repeatDelay: 0.4 }}
            style={{ transformBox: 'view-box', transformOrigin: `${PIV.x}px ${PIV.y}px` }}>
            <rect x={PIV.x} y={PIV.y - 4} width={460} height={8} fill={C.ok} opacity={0.35} />
          </motion.g>
          <Etiqueta x={400} y={180} tx={560} ty={60} texto="Barrido parejo, sin franjas" color={C.ok} retraso={1} />
        </g>
      );
    default:
      return null;
  }
}
