import { motion } from 'motion/react';
import { C, Etiqueta, Lienzo, LlaveDado, Pulso, poses, type PropsEscena } from './comun';

/*
 * Escena: radiador visto desde el lado del motor, con el electroventilador delante, mangueras superior e inferior,
 * tapa y grifo de vaciado.
 *  0 motor frío y tapa, 1 vaciar, 2 abrazaderas, 3 mangueras fuera, 4 conector y pernos del ventilador,
 *  5 ventilador fuera, 6 radiador fuera, 7 montaje, 8 llenar y purgar, 9 ventilador funcionando.
 */
const TAPA = { x: 496, y: 112 };
const GRIFO = { x: 470, y: 362 };
const SUP = { x: 500, y: 150 };
const INF = { x: 142, y: 330 };
const CONECTOR = { x: 440, y: 140 };

export default function EscenaRadiador({ paso }: PropsEscena) {
  const p = poses(paso);
  const nivel = (s: number) => (s >= 1 && s <= 7 ? 1 : 0);
  return (
    <Lienzo titulo="Animación del radiador, mangueras y electroventilador">
      <motion.g {...p((s) => ({ y: s === 6 ? -140 : 0, opacity: s === 6 ? 0.3 : 1 }), { delay: 0.8 })}>
        {/* Tanques y panal */}
        <rect x={128} y={110} width={34} height={250} rx={8} fill="#4b555d" />
        <rect x={478} y={110} width={34} height={250} rx={8} fill="#4b555d" />
        <rect x={162} y={118} width={316} height={234} fill={paso === 7 || paso >= 8 ? '#9aa9b4' : '#7f8b95'} />
        {Array.from({ length: 30 }, (_, i) => <line key={i} x1={166 + i * 10.4} x2={166 + i * 10.4} y1={120} y2={350} stroke="#5f6a73" strokeWidth={2} />)}
        {/* Nivel visto por el tanque derecho */}
        <motion.rect x={482} width={26} fill="#3ccf7a" opacity={0.45} {...p((s) => ({ y: nivel(s) ? 330 : 130, height: nivel(s) ? 26 : 226 }), { delay: s0(paso), duration: 2 })} />
        <circle cx={TAPA.x} cy={TAPA.y} r={13} fill={C.metalClaro} stroke="#4b555d" strokeWidth={3} />
        <rect x={GRIFO.x - 8} y={GRIFO.y - 6} width={16} height={14} rx={3} fill="#f3c300" />
      </motion.g>

      {/* Mangueras */}
      <motion.path d={`M${SUP.x + 12},${SUP.y} C560,150 560,90 630,80`} fill="none" stroke="#15191c" strokeWidth={22} strokeLinecap="round"
        {...p((s) => ({ opacity: s >= 3 && s <= 6 ? 0 : 1, x: s >= 3 && s <= 6 ? 60 : 0 }), { delay: 0.6 })} />
      <motion.path d={`M${INF.x - 12},${INF.y} C80,330 70,390 10,400`} fill="none" stroke="#15191c" strokeWidth={22} strokeLinecap="round"
        {...p((s) => ({ opacity: s >= 3 && s <= 6 ? 0 : 1, x: s >= 3 && s <= 6 ? -60 : 0 }), { delay: 0.6 })} />
      {paso >= 7 && paso <= 9 && (
        <>
          <path d={`M${SUP.x + 12},${SUP.y} C560,150 560,90 630,80`} fill="none" stroke="#24303a" strokeWidth={22} strokeLinecap="round" />
          <path d={`M${INF.x - 12},${INF.y} C80,330 70,390 10,400`} fill="none" stroke="#24303a" strokeWidth={22} strokeLinecap="round" />
        </>
      )}
      {/* Abrazaderas */}
      {[SUP, INF].map((q) => <rect key={q.x} x={q.x + (q === SUP ? 18 : -30)} y={q.y - 14} width={10} height={28} rx={3} fill={C.metalClaro} opacity={paso >= 3 && paso <= 6 ? 0 : 1} />)}

      {/* Electroventilador con su carcasa */}
      <motion.g {...p((s) => ({ y: s === 5 || s === 6 ? -190 : 0, opacity: s === 5 || s === 6 ? 0.25 : 1 }), { delay: 0.8 })}>
        <rect x={196} y={124} width={250} height={222} rx={18} fill="#262d33" stroke="#11161a" strokeWidth={3} opacity={0.92} />
        <motion.g style={{ transformOrigin: '321px 235px' }} animate={{ rotate: paso === 9 ? 1440 : 0 }} transition={{ delay: 1.2, duration: 3, ease: 'easeIn' }}>
          <circle cx={321} cy={235} r={92} fill="none" stroke="#3d474f" strokeWidth={3} />
          {[0, 60, 120, 180, 240, 300].map((a) => (
            <path key={a} d="M321,235 C340,200 360,170 330,148 C312,170 310,200 321,235 Z" fill="#59646d" transform={`rotate(${a} 321 235)`} />
          ))}
          <circle cx={321} cy={235} r={18} fill="#8a959e" />
        </motion.g>
        <rect x={CONECTOR.x - 8} y={CONECTOR.y - 8} width={18} height={16} rx={3} fill="#22282d" stroke={C.info} strokeWidth={2} />
      </motion.g>

      {/* Chorro al vaciar y llenado con burbujas */}
      {paso === 1 && <motion.line x1={GRIFO.x} y1={GRIFO.y + 8} x2={GRIFO.x} y2={430} stroke="#3ccf7a" strokeWidth={6} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.8 }} />}
      {paso === 8 && [0, 1, 2, 3].map((i) => (
        <motion.circle key={i} r={4} fill="#d7f0ff" initial={{ cx: 495, cy: 300, opacity: 0 }} animate={{ cy: TAPA.y, opacity: [0, 1, 0] }} transition={{ delay: 1 + i * 0.5, duration: 1.6, repeat: 2 }} />
      ))}
      <Capa paso={paso} />
    </Lienzo>
  );
}

const s0 = (paso: number) => (paso === 1 ? 0.8 : paso === 8 ? 0.6 : 0.3);

function Capa({ paso }: { paso: number }) {
  switch (paso) {
    case 0: return <><Pulso x={TAPA.x} y={TAPA.y} r={18} color={C.peligro} /><Etiqueta x={TAPA.x} y={TAPA.y} tx={40} ty={40} texto="Solo con el motor frío" color={C.peligro} /></>;
    case 1: return <Etiqueta x={GRIFO.x} y={GRIFO.y} tx={40} ty={404} texto="Vacía por el grifo" color={C.ok} retraso={1} />;
    case 2: return <><Pulso x={SUP.x + 23} y={SUP.y} r={16} /><Pulso x={INF.x - 25} y={INF.y} r={16} retraso={0.3} /><Etiqueta x={SUP.x + 23} y={SUP.y} tx={40} ty={40} texto="Corre las abrazaderas" /></>;
    case 3: return <Etiqueta x={INF.x} y={INF.y} tx={40} ty={404} texto="Gira la manguera, no tires del tubo" retraso={1} />;
    case 4: return <><Pulso x={CONECTOR.x} y={CONECTOR.y} r={14} color={C.info} /><Etiqueta x={CONECTOR.x} y={CONECTOR.y} tx={40} ty={40} texto="Conector y pernos del ventilador" color={C.info} /></>;
    case 5: return <Etiqueta x={321} y={60} tx={40} ty={40} texto="Sácalo hacia arriba sin tocar el panal" retraso={1.2} />;
    case 6: return <Etiqueta x={320} y={100} tx={40} ty={404} texto="Cuida el condensador del aire" color={C.info} retraso={1.4} />;
    case 7: return <LlaveDado x={180} y={118} largo={90} angulo={200} />;
    case 8: return <Etiqueta x={TAPA.x} y={TAPA.y} tx={40} ty={40} texto="Llena y purga hasta que no haya burbujas" color={C.info} />;
    case 9: return <Etiqueta x={321} y={235} tx={40} ty={404} texto="El ventilador enciende al calentar" color={C.ok} retraso={1.4} />;
    default: return null;
  }
}
