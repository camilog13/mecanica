import { motion } from 'motion/react';
import { C, Detalle, Etiqueta, FlechaGiro, LlaveDado, LlaveTorque, Lienzo, Pulso, poses, type PropsEscena } from './comun';

/*
 * Escena: vista de cerca del cubo de la rueda delantera.
 * Pasos: 0 asegurar y levantar, 1 sacar rueda, 2 colgar cáliper, 3 sacar pastillas,
 * 4 sacar soporte, 5 sacar disco, 6 limpiar cubo, 7 disco nuevo, 8 montar soporte,
 * 9 pastillas y cáliper, 10 rueda y torque, 11 pedal y asentamiento.
 */
const CX = 290;
const CY = 230;
const ESP = [0, 1, 2, 3, 4].map((k) => (-90 + k * 72) * (Math.PI / 180));
const esp = (k: number, r = 36) => ({ x: CX + r * Math.cos(ESP[k]), y: CY + r * Math.sin(ESP[k]) });
const ORDEN = [0, 2, 4, 1, 3];
const SOP = [{ x: CX + 150, y: CY - 70 }, { x: CX + 150, y: CY + 70 }];
const GUIA = { x: CX + 128, y: CY + 62 };

export default function EscenaDiscos({ paso }: PropsEscena) {
  const p = poses(paso);
  const fuera = { x: 300, y: 40, opacity: 0 };
  const dentro = { x: 0, y: 0, opacity: 1 };

  return (
    <Lienzo titulo="Animación del cambio de discos de freno">
      {/* Mangueta y cubo */}
      <rect x={CX - 26} y={40} width={52} height={CY - 60} rx={10} fill={C.metalOsc} />
      <circle cx={CX} cy={CY} r={70} fill="#55616b" stroke="#3c464e" strokeWidth={4} />
      <motion.circle cx={CX} cy={CY} r={68} fill="#8a5a3a" {...p((s) => ({ opacity: s <= 6 ? 0.75 : 0 }), { delay: paso === 6 ? 1.2 : 0, duration: 1.6 })} />
      <circle cx={CX} cy={CY} r={22} fill="#3c464e" />
      {ESP.map((_, k) => <circle key={k} cx={esp(k).x} cy={esp(k).y} r={6} fill={C.metalClaro} stroke={C.gomaBorde} strokeWidth={1.5} />)}

      {/* Disco viejo */}
      <motion.g {...p((s) => (s <= 4 ? dentro : fuera), { delay: paso === 5 ? 1.2 : 0.2, duration: 1.4 })}>
        <Disco gastado />
      </motion.g>
      {/* Disco nuevo */}
      <motion.g {...p((s) => (s >= 7 ? dentro : { x: 320, y: -60, opacity: 0 }), { delay: 0.3, duration: 1.4 })}>
        <Disco />
      </motion.g>

      {/* Soporte del cáliper */}
      <motion.g {...p((s) => (s <= 3 || s >= 8 ? dentro : { x: 160, y: 0, opacity: 0 }), { delay: paso === 4 ? 1.6 : 0.2 })}>
        <path d={`M${CX + 108},${CY - 92} L${CX + 160},${CY - 92} L${CX + 160},${CY + 92} L${CX + 108},${CY + 92}`} fill="none" stroke="#7d8a95" strokeWidth={12} strokeLinejoin="round" />
        {SOP.map((b, k) => <circle key={k} cx={b.x} cy={b.y} r={9} fill={C.metalClaro} stroke={C.gomaBorde} strokeWidth={2} />)}
      </motion.g>

      {/* Pastillas */}
      <motion.g {...p((s) => (s <= 2 ? dentro : { x: 200, y: -140, opacity: 0 }), { delay: 0.3 })}>
        <rect x={CX + 104} y={CY - 58} width={8} height={116} rx={2} fill={C.metalOsc} />
        <rect x={CX + 112} y={CY - 52} width={5} height={104} fill="#5b4636" />
      </motion.g>
      <motion.g {...p((s) => (s >= 9 ? dentro : { x: 200, y: -140, opacity: 0 }), { delay: 0.3 })}>
        <rect x={CX + 104} y={CY - 58} width={8} height={116} rx={2} fill={C.metalOsc} />
        <rect x={CX + 112} y={CY - 52} width={12} height={104} fill="#7a5a3e" stroke={C.ok} strokeWidth={1.5} />
      </motion.g>

      {/* Cáliper */}
      <motion.g {...p((s) => (s <= 1 || s >= 9 ? { x: 0, y: 0, rotate: 0 } : { x: 170, y: -150, rotate: 20 }), { delay: paso === 2 ? 1 : paso === 9 ? 1.6 : 0.2, duration: 1.4 })}
        style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
        <rect x={CX + 96} y={CY - 84} width={56} height={168} rx={16} fill="#c8473f" stroke="#7d2621" strokeWidth={3} />
        <rect x={CX + 108} y={CY - 40} width={32} height={80} rx={8} fill="#a9372f" />
        <circle cx={GUIA.x} cy={CY - 62} r={7} fill={C.metalClaro} stroke={C.gomaBorde} strokeWidth={2} />
        <circle cx={GUIA.x} cy={GUIA.y} r={7} fill={C.metalClaro} stroke={C.gomaBorde} strokeWidth={2} />
      </motion.g>
      <motion.path d={`M${CX},40 Q${CX + 160},40 ${CX + 250},${CY - 220 + 140}`} fill="none" stroke="#e6c34a" strokeWidth={2.5}
        {...p((s) => ({ opacity: s >= 2 && s <= 8 ? 1 : 0 }), { delay: paso === 2 ? 2.4 : 0 })} />

      {/* Rueda */}
      <motion.g {...p((s) => (s === 0 || s >= 10 ? { x: 0, opacity: 1 } : { x: -360, opacity: 0 }), { delay: paso === 1 ? 0.8 : 0.2, duration: 1.3 })}>
        <circle cx={CX} cy={CY} r={168} fill={C.goma} stroke={C.gomaBorde} strokeWidth={5} />
        <circle cx={CX} cy={CY} r={118} fill="url(#metal)" stroke={C.metalOsc} strokeWidth={3} />
        {ESP.map((a, k) => (
          <path key={k} d={`M${CX + 62 * Math.cos(a + 0.62)},${CY + 62 * Math.sin(a + 0.62)} L${CX + 110 * Math.cos(a + 0.48)},${CY + 110 * Math.sin(a + 0.48)} L${CX + 110 * Math.cos(a + 0.78)},${CY + 110 * Math.sin(a + 0.78)} Z`} fill="#4a5560" />
        ))}
        {ESP.map((_, k) => <circle key={k} cx={esp(k).x} cy={esp(k).y} r={11} fill={C.metalClaro} stroke={C.gomaBorde} strokeWidth={2} />)}
      </motion.g>

      <Capa paso={paso} />
    </Lienzo>
  );
}

function Disco({ gastado = false }: { gastado?: boolean }) {
  return (
    <g>
      <circle cx={CX} cy={CY} r={130} fill={gastado ? '#8e8a86' : 'url(#metal)'} stroke={gastado ? '#6b4a33' : C.metalOsc} strokeWidth={gastado ? 8 : 3} />
      {gastado && <circle cx={CX} cy={CY} r={124} fill="none" stroke="#a0643c" strokeWidth={4} opacity={0.8} />}
      {[0, 1, 2, 3, 4, 5].map((k) => <circle key={k} cx={CX} cy={CY} r={78 + k * 8} fill="none" stroke={gastado ? '#6d6a66' : '#9aa5ae'} strokeWidth={1} opacity={gastado ? 0.9 : 0.4} />)}
      <circle cx={CX} cy={CY} r={62} fill={gastado ? '#6b4a33' : C.metalOsc} />
      <circle cx={CX} cy={CY} r={22} fill="#2b3238" />
      {ESP.map((_, k) => <circle key={k} cx={esp(k).x} cy={esp(k).y} r={8} fill="#2b3238" />)}
      <circle cx={CX + 26} cy={CY + 40} r={5} fill={C.metalClaro} stroke={C.gomaBorde} strokeWidth={1.5} />
      <text x={CX - 46} y={CY + 104} fill={gastado ? '#3a2a1a' : '#5e6a74'} fontSize={10} fontWeight={800}>MIN TH 20</text>
    </g>
  );
}

function Capa({ paso }: { paso: number }) {
  const top = esp(0);
  switch (paso) {
    case 0:
      return (
        <g>
          <LlaveDado x={top.x} y={top.y} largo={150} angulo={-15} />
          <FlechaGiro x={top.x} y={top.y} r={40} retraso={0.6} />
          <Etiqueta x={top.x} y={top.y} tx={110} ty={50} texto="Suelta en el suelo, luego levanta" retraso={1} />
          <Etiqueta x={CX} y={CY + 168} tx={560} ty={420} texto="Auto sobre caballete" color={C.ok} retraso={1.8} />
        </g>
      );
    case 1:
      return <Etiqueta x={CX - 120} y={CY} tx={110} ty={50} texto="Saca la rueda" retraso={1.6} />;
    case 2:
      return (
        <g>
          <Pulso x={GUIA.x} y={GUIA.y} r={12} />
          <Etiqueta x={CX + 300} y={CY - 100} tx={560} ty={420} texto="Cuélgalo con alambre" retraso={2.6} />
        </g>
      );
    case 3:
      return <Etiqueta x={CX + 114} y={CY} tx={560} ty={420} texto="Fíjate cómo van los clips" retraso={1.4} />;
    case 4:
      return (
        <g>
          {SOP.map((b, k) => <Pulso key={k} x={b.x} y={b.y} r={14} retraso={k * 0.4} />)}
          <LlaveDado x={SOP[1].x} y={SOP[1].y} largo={140} angulo={20} retraso={0.2} />
          <Etiqueta x={SOP[0].x} y={SOP[0].y} tx={560} ty={60} texto="Tornillos del soporte (muy apretados)" retraso={0.6} />
        </g>
      );
    case 5:
      return (
        <g>
          <Pulso x={CX + 26} y={CY + 40} r={10} />
          <motion.g initial={{ rotate: -20, opacity: 0 }} animate={{ rotate: [-20, 10, -20], opacity: 1 }} transition={{ duration: 0.6, repeat: 2, delay: 0.3 }}
            style={{ transformBox: 'view-box', transformOrigin: `${CX - 120}px ${CY + 40}px` }}>
            <rect x={CX - 210} y={CY + 30} width={90} height={14} rx={5} fill="#7a5233" />
            <rect x={CX - 130} y={CY + 10} width={36} height={56} rx={10} fill={C.goma} />
          </motion.g>
          <Etiqueta x={CX + 26} y={CY + 40} tx={110} ty={50} texto="Saca el tornillo retén y golpea el centro" retraso={0.4} />
        </g>
      );
    case 6:
      return (
        <g>
          <motion.g initial={{ x: -30 }} animate={{ x: [-30, 30, -30] }} transition={{ duration: 0.4, repeat: Infinity }}>
            <rect x={CX - 40} y={CY - 100} width={80} height={22} rx={4} fill="#c28a3a" />
            <rect x={CX - 40} y={CY - 78} width={80} height={10} fill={C.metalClaro} />
          </motion.g>
          <Etiqueta x={CX} y={CY + 50} tx={560} ty={420} texto="Cubo limpio = disco sin vibración" color={C.ok} retraso={1.4} />
        </g>
      );
    case 7:
      return (
        <g>
          {Array.from({ length: 14 }, (_, k) => (
            <motion.circle key={k} cx={CX - 200} cy={CY - 80} r={3} fill="#cfe7ff"
              initial={{ opacity: 0 }} animate={{ opacity: [0, 0.9, 0], x: [0, 120 + (k % 5) * 30], y: [0, -40 + (k % 7) * 18] }}
              transition={{ delay: 1.6 + (k % 7) * 0.08, duration: 0.9, repeat: Infinity, repeatDelay: 0.4 }} />
          ))}
          <rect x={CX - 250} y={CY - 100} width={36} height={70} rx={8} fill={C.info} />
          <Etiqueta x={CX} y={CY - 100} tx={560} ty={50} texto="Quita el aceite protector" color={C.info} retraso={1.8} />
        </g>
      );
    case 8:
      return <LlaveTorque x={SOP[1].x} y={SOP[1].y} valor="70 a 120 N·m" angulo={10} retraso={1.4} />;
    case 9:
      return <LlaveTorque x={GUIA.x} y={GUIA.y} valor="22 a 35 N·m" angulo={15} retraso={3} />;
    case 10:
      return (
        <g>
          {ORDEN.map((k, n) => {
            const q = esp(k, 72);
            return (
              <motion.g key={k} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.6 + n * 0.5 }}>
                <circle cx={esp(k).x} cy={esp(k).y} r={15} fill="none" stroke={C.acento} strokeWidth={3} />
                <circle cx={q.x} cy={q.y} r={13} fill={C.acento} />
                <text x={q.x} y={q.y + 5} textAnchor="middle" fontSize={14} fontWeight={900} fill="#1b1b1b">{n + 1}</text>
              </motion.g>
            );
          })}
          <Etiqueta x={CX + 120} y={CY - 120} tx={560} ty={40} texto="En estrella: 90 a 120 N·m" retraso={1.4} />
        </g>
      );
    case 11:
      return (
        <Detalle x={420} y={40} w={200} h={170} titulo="Asentamiento" retraso={0.2}>
          <text x={100} y={44} textAnchor="middle" fill={C.acento} fontSize={28} fontWeight={800}>200 a 300 km</text>
          <text x={100} y={74} textAnchor="middle" fill={C.texto} fontSize={12}>sin frenadas fuertes</text>
          <motion.rect x={30} y={96} height={10} rx={5} fill={C.ok} initial={{ width: 0 }} animate={{ width: 140 }} transition={{ delay: 0.8, duration: 3 }} />
          <rect x={30} y={96} width={140} height={10} rx={5} fill="none" stroke={C.linea} />
        </Detalle>
      );
    default:
      return null;
  }
}
