import { motion } from 'motion/react';
import { C, Detalle, Etiqueta, FlechaGiro, Lienzo, LlaveDado, LlaveTorque, Pulso, poses, type PropsEscena } from './comun';

/*
 * Escena: auto de lado con la rueda delantera pinchada.
 * Pasos: 0 asegurar el lugar, 1 sacar repuesto y herramientas, 2 soltar pernos en el suelo,
 * 3 gata y levantar, 4 sacar pernos y rueda, 5 montar repuesto, 6 apretar en estrella, 7 bajar y apriete final.
 */
const RX = 170;
const SUELO = 360;
const R = 58;

function Rueda({ pinchada = false }: { pinchada?: boolean }) {
  return (
    <g>
      {pinchada
        ? <path d={`M${-R},0 A${R},${R} 0 1 1 ${R},0 L${R - 4},${R - 10} Q0,${R + 2} ${-R + 4},${R - 10} Z`} fill={C.goma} stroke={C.gomaBorde} strokeWidth={4} />
        : <circle r={R} fill={C.goma} stroke={C.gomaBorde} strokeWidth={4} />}
      <circle r={36} fill="url(#metal)" stroke={C.gomaBorde} strokeWidth={2} />
      {[0, 1, 2, 3].map((k) => <circle key={k} cx={16 * Math.cos((k * Math.PI) / 2 + Math.PI / 4)} cy={16 * Math.sin((k * Math.PI) / 2 + Math.PI / 4)} r={4} fill={C.gomaBorde} />)}
    </g>
  );
}

export default function EscenaRepuesto({ paso }: PropsEscena) {
  const p = poses(paso);
  const alto = (s: number) => (s >= 3 && s <= 6 ? -26 : 0);
  const pinchadaPuesta = (s: number) => s <= 3;
  const repuestoPos = (s: number) =>
    s === 0 ? { x: 600, y: SUELO - 110, opacity: 0 } :
    s <= 4 ? { x: 340, y: SUELO - R, opacity: 1 } :
    { x: RX, y: SUELO - R - 26 + (s === 7 ? 26 : 0), opacity: 1 };

  return (
    <Lienzo titulo="Animación del cambio de rueda pinchada por la de repuesto">
      <rect x={0} y={SUELO} width={640} height={80} fill="#2a2f33" />
      <line x1={0} y1={SUELO} x2={640} y2={SUELO} stroke="#47525b" strokeWidth={2} />

      {/* Carrocería que sube con la gata */}
      <motion.g {...p((s) => ({ y: alto(s) }), { delay: paso === 3 ? 0.8 : paso === 7 ? 0.2 : 0, duration: 1.6 })}>
        <path d="M60,300 L60,250 Q70,220 120,214 L200,200 Q240,150 300,146 L470,146 Q520,150 560,200 L600,214 Q620,230 620,300 Z" fill={C.carroceria} stroke={C.carroceriaBorde} strokeWidth={3} />
        <path d="M222,198 Q256,162 300,160 L380,160 L380,198 Z" fill="#26323c" />
        <path d="M392,160 L466,160 Q500,164 530,198 L392,198 Z" fill="#26323c" />
        <circle cx={RX} cy={SUELO - R} r={R + 8} fill={C.fondo} />
        <circle cx={520} cy={SUELO - R} r={R + 8} fill={C.fondo} />
        <motion.g {...p((s) => ({ opacity: s >= 1 && s <= 6 ? 1 : 0 }))}>
          <path d="M560,170 L610,150 L620,170 L565,200 Z" fill="#3c4c5a" stroke={C.carroceriaBorde} strokeWidth={2} />
        </motion.g>
        {/* Rueda trasera */}
        <motion.g {...p((s) => ({ y: -alto(s) * 0.8 }), { duration: 1.6, delay: paso === 3 ? 0.8 : 0 })}>
          <g transform={`translate(520 ${SUELO - R})`}><Rueda /></g>
        </motion.g>
        {/* Rueda pinchada montada en el auto */}
        <motion.g {...p((s) => (pinchadaPuesta(s) ? { x: RX, y: SUELO - R, opacity: 1 } : { x: 60, y: SUELO - R + 26, opacity: s === 4 ? 1 : 0 }), { delay: paso === 4 ? 1.2 : 0, duration: 1.4 })}>
          <Rueda pinchada />
        </motion.g>
      </motion.g>

      {/* Rueda de repuesto: sale del maletero y luego va al eje */}
      <motion.g {...p((s) => repuestoPos(s), { delay: paso === 5 ? 0.4 : 0.2, duration: 1.4 })}>
        <Rueda />
      </motion.g>

      {/* Gata tijera */}
      <motion.g {...p((s) => (s >= 3 && s <= 6 ? { opacity: 1, scaleY: 1 } : s === 7 ? { opacity: 0.0, scaleY: 0.6 } : { opacity: 0, scaleY: 0.6 }), { delay: paso === 3 ? 0.2 : 0 })}
        style={{ transformBox: 'fill-box', transformOrigin: 'center bottom' }}>
        <rect x={244} y={SUELO - 8} width={56} height={8} fill={C.metalOsc} />
        <path d={`M250,${SUELO - 8} L272,${SUELO - 47} L250,${SUELO - 86} M294,${SUELO - 8} L272,${SUELO - 47} L294,${SUELO - 86}`} stroke={C.acento} strokeWidth={6} fill="none" strokeLinecap="round" />
        <rect x={244} y={SUELO - 94} width={56} height={8} fill={C.metalOsc} />
      </motion.g>

      <Capa paso={paso} />
    </Lienzo>
  );
}

function Capa({ paso }: { paso: number }) {
  switch (paso) {
    case 0:
      return (
        <>
          <motion.g initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}>
            <polygon points="620,360 600,322 580,360" fill="none" stroke={C.peligro} strokeWidth={5} />
          </motion.g>
          <motion.circle cx={612} cy={232} r={10} fill={C.acento} animate={{ opacity: [1, 0.1, 1] }} transition={{ duration: 0.9, repeat: Infinity }} />
          <Etiqueta x={600} y={330} tx={360} ty={50} texto="Balizas encendidas y triángulo atrás" color={C.peligro} />
          <Etiqueta x={RX} y={SUELO - R} tx={40} ty={110} texto="Freno de mano y suelo firme" retraso={1} />
        </>
      );
    case 1:
      return (
        <>
          <Etiqueta x={340} y={SUELO - R} tx={400} ty={60} texto="Repuesto, gata y llave de rueda" />
          <Pulso x={590} y={180} r={24} retraso={0.4} />
        </>
      );
    case 2:
      return (
        <>
          <LlaveDado x={RX + 16} y={SUELO - R - 16} largo={120} angulo={-40} sentido="antihorario" />
          <FlechaGiro x={RX} y={SUELO - R} r={70} sentido="antihorario" retraso={0.6} />
          <Etiqueta x={RX} y={SUELO - R} tx={340} ty={60} texto="Media vuelta, con la rueda en el suelo" />
        </>
      );
    case 3:
      return (
        <>
          <Pulso x={272} y={270} r={18} />
          <Etiqueta x={272} y={270} tx={340} ty={60} texto="Punto de levante del manual" />
          <Etiqueta x={RX} y={SUELO - 4} tx={40} ty={420} texto="Levanta hasta que la rueda despegue" color={C.info} retraso={1.6} />
        </>
      );
    case 4:
      return <Etiqueta x={60} y={SUELO - R} tx={300} ty={60} texto="Pernos en un lugar seguro" retraso={1.6} />;
    case 5:
      return <Etiqueta x={RX} y={SUELO - R - 26} tx={360} ty={60} texto="Calza en los pernos y aprieta a mano" retraso={1.6} />;
    case 6:
      return (
        <Detalle x={380} y={30} w={230} h={150} titulo="Orden en estrella">
          {[0, 1, 2, 3].map((k) => {
            const orden = [1, 3, 2, 4][k];
            const a = (k * Math.PI) / 2 + Math.PI / 4;
            return (
              <motion.g key={k} initial={{ opacity: 0.3 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 + orden * 0.4 }}>
                <circle cx={115 + 40 * Math.cos(a)} cy={60 + 40 * Math.sin(a)} r={14} fill={C.acento} />
                <text x={115 + 40 * Math.cos(a)} y={65 + 40 * Math.sin(a)} textAnchor="middle" fill="#1b1b1b" fontSize={13} fontWeight={800}>{orden}</text>
              </motion.g>
            );
          })}
        </Detalle>
      );
    case 7:
      return (
        <>
          <LlaveTorque x={RX + 16} y={SUELO - R - 16} valor="torque del manual" angulo={-35} />
          <Etiqueta x={RX} y={SUELO - R} tx={360} ty={410} texto="Revisa la presión en la próxima bomba" color={C.ok} retraso={1.4} />
        </>
      );
    default:
      return null;
  }
}
