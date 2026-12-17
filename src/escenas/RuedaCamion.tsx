import { motion } from 'motion/react';
import { C, Etiqueta, Lienzo, LlaveDado, LlaveTorque, Pulso, poses, type PropsEscena } from './comun';

/*
 * Escena: rueda de camión de 10 pernos, centrada en el buje.
 * Pasos: 0 calzas y soltar, 2 levantar y sacar, 4 limpiar caras, 5 lubricar, 6 montar a mano,
 * 7 apriete en estrella, 8 torque final, 9 reapriete.
 */
const CX = 300;
const CY = 225;
const R_PERNO = 78;
/** Orden en estrella para 10 pernos: posición (sentido horario) a la que va cada número. */
const ORDEN = [0, 5, 2, 7, 4, 9, 6, 1, 8, 3];
const pos = (k: number) => {
  const a = ((k * 36 - 90) * Math.PI) / 180;
  return [CX + R_PERNO * Math.cos(a), CY + R_PERNO * Math.sin(a)];
};

export default function EscenaRuedaCamion({ paso }: PropsEscena) {
  const p = poses(paso);
  const ruedaPuesta = (s: number) => s <= 2 || s >= 6;
  const alto = (s: number) => (s >= 2 && s <= 7 ? -26 : 0);

  return (
    <Lienzo titulo="Animación del montaje de rueda de camión">
      {/* Piso y calzas */}
      <rect x={0} y={420} width={640} height={20} fill="#2b3238" />
      <motion.g {...p((s) => ({ y: alto(s) }))}>
        {/* Buje y pernos */}
        <circle cx={CX} cy={CY} r={112} fill="#3c464e" stroke="#2b3238" strokeWidth={4} />
        <motion.circle cx={CX} cy={CY} r={104} fill="none" stroke={C.ok} strokeWidth={6}
          {...p((s) => ({ opacity: s === 4 ? 1 : 0 }), { delay: 0.6 })} />
        <circle cx={CX} cy={CY} r={40} fill="#2b3238" />
        {Array.from({ length: 10 }, (_, k) => {
          const [x, y] = pos(k);
          return <circle key={k} cx={x} cy={y} r={8} fill={C.metalClaro} stroke={C.gomaBorde} strokeWidth={1.5} />;
        })}
        {/* Gotas de aceite en hilos (solo si el fabricante lo pide) */}
        <motion.g {...p((s) => ({ opacity: s === 5 ? 1 : 0 }), { delay: 0.5 })}>
          {Array.from({ length: 10 }, (_, k) => {
            const [x, y] = pos(k);
            return <circle key={k} cx={x + 6} cy={y - 8} r={4} fill="#e6c34a" />;
          })}
        </motion.g>

        {/* Rueda con neumático */}
        <motion.g {...p((s) => (ruedaPuesta(s) ? { opacity: 1, x: 0 } : { opacity: 0, x: 360 }), { duration: 1.3 })}>
          <circle cx={CX} cy={CY} r={190} fill={C.goma} stroke={C.gomaBorde} strokeWidth={6} />
          {Array.from({ length: 24 }, (_, k) => (
            <rect key={k} x={CX - 6} y={CY - 192} width={12} height={20} fill="#1f2428" transform={`rotate(${k * 15} ${CX} ${CY})`} />
          ))}
          <circle cx={CX} cy={CY} r={135} fill="url(#metal)" stroke={C.gomaBorde} strokeWidth={3} />
          <circle cx={CX} cy={CY} r={104} fill="#9aa5ae" />
          {[0, 1, 2, 3, 4].map((k) => (
            <ellipse key={k} cx={CX + 118 * Math.cos(((k * 72 + 36) * Math.PI) / 180)} cy={CY + 118 * Math.sin(((k * 72 + 36) * Math.PI) / 180)} rx={12} ry={8} fill="#5b6770" />
          ))}
          <circle cx={CX} cy={CY} r={42} fill="#6d7a85" />
          {Array.from({ length: 10 }, (_, k) => {
            const [x, y] = pos(k);
            return (
              <g key={k}>
                <polygon points={Array.from({ length: 6 }, (_, j) => `${x + 13 * Math.cos((j * 60 * Math.PI) / 180)},${y + 13 * Math.sin((j * 60 * Math.PI) / 180)}`).join(' ')}
                  fill={C.metalClaro} stroke={C.gomaBorde} strokeWidth={2} />
              </g>
            );
          })}
        </motion.g>

        {/* Números del orden en estrella */}
        {(paso === 7 || paso === 8) && ORDEN.map((k, i) => {
          const [x, y] = pos(k);
          return (
            <motion.g key={k} initial={{ opacity: 0, scale: 0.4 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3 + i * 0.28 }}
              style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
              <circle cx={x} cy={y} r={13} fill={C.acento} />
              <text x={x} y={y + 5} textAnchor="middle" fill="#1b1b1b" fontSize={14} fontWeight={800}>{i + 1}</text>
            </motion.g>
          );
        })}
      </motion.g>

      {/* Calzas */}
      <polygon points="40,420 110,420 110,370" fill="#c9a23a" stroke={C.gomaBorde} strokeWidth={2} />
      <polygon points="600,420 530,420 530,370" fill="#c9a23a" stroke={C.gomaBorde} strokeWidth={2} />

      {/* Gata */}
      <motion.g {...p((s) => ({ opacity: s >= 2 && s <= 7 ? 1 : 0 }))}>
        <rect x={CX - 30} y={396} width={60} height={24} rx={4} fill={C.acento} />
        <rect x={CX - 10} y={360} width={20} height={36} fill={C.metal} />
      </motion.g>

      {paso === 0 && <><LlaveDado x={pos(0)[0]} y={pos(0)[1]} largo={150} angulo={-30} /><Etiqueta x={70} y={400} tx={40} ty={40} texto="Calzas puestas, suelta en el suelo" /></>}
      {paso === 2 && <Etiqueta x={CX} y={CY} tx={430} ty={40} texto="Saca la rueda en línea recta" />}
      {paso === 4 && <Etiqueta x={CX + 100} y={CY + 30} tx={430} ty={40} texto="Caras limpias, sin pintura ni óxido" color={C.ok} />}
      {paso === 5 && <Etiqueta x={pos(2)[0]} y={pos(2)[1]} tx={420} ty={40} texto="Solo donde lo pide el fabricante" />}
      {paso === 6 && <Etiqueta x={pos(0)[0]} y={pos(0)[1]} tx={420} ty={40} texto="Tuercas a mano, sin forzar" />}
      {paso === 7 && <Etiqueta x={CX} y={CY - 190} tx={410} ty={30} texto="Estrella: primera pasada a medio torque" retraso={3.2} />}
      {paso === 8 && <><LlaveTorque x={pos(3)[0]} y={pos(3)[1]} valor="Torque del fabricante" /></>}
      {paso === 9 && <><Pulso x={pos(0)[0]} y={pos(0)[1]} /><Etiqueta x={pos(0)[0]} y={pos(0)[1]} tx={410} ty={30} texto="Reaprieta tras los primeros km" /></>}
    </Lienzo>
  );
}
