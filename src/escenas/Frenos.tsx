import { motion } from 'motion/react';
import { C, Detalle, Etiqueta, FlechaGiro, LlaveDado, LlaveTorque, Lienzo, Pivote, Pulso, poses, type PropsEscena } from './comun';

/*
 * Escena: rueda delantera vista de costado.
 * Pasos: 0 asegurar, 1 soltar pernos, 2 levantar, 3 sacar rueda, 4 tornillos guía,
 * 5 colgar cáliper, 6 sacar pastillas, 7 retraer pistón, 8 pastillas nuevas,
 * 9 cerrar cáliper y torque, 10 montar rueda en estrella, 11 bajar y torque final.
 */
const CX = 330;
const CY = 312;
const ELEVACION = -50;
const PIV = { x: CX + 58, y: CY - 52 }; // tornillo guía superior (pivote del cáliper)
const ANG_PERNOS = [0, 1, 2, 3, 4].map((k) => (-90 + k * 72) * (Math.PI / 180));
const ORDEN_ESTRELLA = [0, 2, 4, 1, 3];
const perno = (k: number, r = 24) => ({ x: CX + r * Math.cos(ANG_PERNOS[k]), y: CY + r * Math.sin(ANG_PERNOS[k]) });

export default function EscenaFrenos({ paso, trasero = false }: PropsEscena & { trasero?: boolean }) {
  const p = poses(paso);
  const elevado = (s: number) => s >= 2 && s <= 10;
  const sinRueda = (s: number) => s >= 3 && s <= 9;
  const abierto = (s: number) => s >= 5 && s <= 8;
  const yAuto = elevado(paso) ? ELEVACION : 0;

  return (
    <Lienzo titulo="Animación del cambio de pastillas de freno">
      {/* Suelo */}
      <line x1={0} y1={398} x2={640} y2={398} stroke={C.linea} strokeWidth={2} />
      <rect x={0} y={398} width={640} height={42} fill="#151a1e" />

      {/* Gata: aparece en el paso 2 y en el 11 */}
      {(paso === 2 || paso === 11) && (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
          <rect x={160} y={384} width={80} height={14} rx={3} fill={C.acento} />
          <motion.rect x={192} width={16} rx={3} fill={C.metal}
            initial={{ y: paso === 2 ? 340 : 290, height: paso === 2 ? 44 : 94 }}
            animate={{ y: paso === 2 ? 290 : 340, height: paso === 2 ? 94 : 44 }}
            transition={{ delay: 0.6, duration: 1.6 }} />
        </motion.g>
      )}

      {/* Caballete */}
      <motion.g {...p((s) => ({ opacity: elevado(s) ? 1 : 0 }), { delay: paso === 2 ? 2.2 : 0, duration: 0.5 })}>
        <path d="M248,398 L262,330 L278,330 L292,398 Z" fill="none" stroke={C.acento} strokeWidth={5} strokeLinejoin="round" />
        <rect x={258} y={322} width={24} height={10} rx={2} fill={C.acento} />
      </motion.g>

      {/* Todo lo que sube con el auto */}
      <motion.g {...p((s) => ({ y: elevado(s) ? ELEVACION : 0 }), { delay: paso === 2 ? 0.6 : paso === 11 ? 0.4 : 0, duration: 1.6 })}>
        {/* Amortiguador y espiral */}
        <rect x={CX - 9} y={150} width={18} height={CY - 150} fill={C.metalOsc} />
        <path d={Array.from({ length: 7 }, (_, k) => `M${CX - 26},${170 + k * 16} L${CX + 26},${178 + k * 16}`).join(' ')} stroke={C.info} strokeWidth={6} strokeLinecap="round" opacity={0.85} />

        {/* Carrocería con arco de rueda (espejada en la escena trasera: la rueda queda atrás) */}
        <g transform={trasero ? `translate(${2 * CX} 0) scale(-1 1)` : undefined}>
        <path d={`M20,330 L230,330 A100,100 0 0 1 430,330 L590,330 Q622,330 620,296 L614,252 Q608,226 578,221 L470,206 L398,150 Q384,138 358,138 L20,138 Z`}
          fill={C.carroceria} stroke={C.carroceriaBorde} strokeWidth={3} />
        <path d="M300,152 L384,152 Q392,152 400,160 L448,202 L300,202 Z" fill="#2a3640" stroke={C.carroceriaBorde} strokeWidth={2} />
        <rect x={545} y={240} width={52} height={18} rx={6} fill={trasero ? '#d94a4a' : '#ffe7a3'} opacity={0.85} />
        </g>

        {/* Disco */}
        <circle cx={CX} cy={CY} r={68} fill="url(#metal)" stroke={C.metalOsc} strokeWidth={3} />
        <circle cx={CX} cy={CY} r={52} fill="none" stroke={C.metalOsc} strokeWidth={1.5} strokeDasharray="3 5" />
        <circle cx={CX} cy={CY} r={32} fill={C.metalOsc} />
        {ANG_PERNOS.map((_, k) => <circle key={k} cx={perno(k).x} cy={perno(k).y} r={4.5} fill={C.metalClaro} />)}

        {/* Soporte del cáliper */}
        <path d={`M${CX + 38},${CY - 62} L${CX + 78},${CY - 62} L${CX + 78},${CY + 62} L${CX + 38},${CY + 62}`} fill="none" stroke={C.metalOsc} strokeWidth={8} strokeLinejoin="round" />

        {/* Pastillas viejas: delgadas y gastadas */}
        <motion.g {...p((s) => (s <= 5 ? { x: 0, y: 0, opacity: 1 } : { x: 170, y: -120, opacity: 0 }), { delay: 0.3, duration: 1.4 })}>
          <Pastilla x={CX + 46} y={CY - 38} gastada />
          <Pastilla x={CX + 62} y={CY - 38} gastada />
        </motion.g>
        {/* Pastillas nuevas */}
        <motion.g {...p((s) => (s >= 8 ? { x: 0, y: 0, opacity: 1 } : { x: 170, y: -120, opacity: 0 }), { delay: 0.3, duration: 1.4 })}>
          <Pastilla x={CX + 46} y={CY - 38} />
          <Pastilla x={CX + 62} y={CY - 38} />
        </motion.g>

        {/* Cáliper: gira sobre el tornillo superior */}
        <Pivote x={PIV.x} y={PIV.y} r={110} {...p((s) => ({ rotate: abierto(s) ? -78 : 0 }), { delay: 0.3, duration: 1.4 })}>
          <rect x={-20} y={-8} width={40} height={112} rx={12} fill="#c8473f" stroke="#7d2621" strokeWidth={3} />
          <rect x={-12} y={20} width={24} height={52} rx={6} fill="#a9372f" />
          <text x={0} y={50} fill="#ffd9d4" fontSize={10} fontWeight={800} textAnchor="middle" transform="rotate(90 0 50)">CÁLIPER</text>
          <circle cx={0} cy={0} r={6} fill={C.metalClaro} stroke={C.gomaBorde} strokeWidth={2} />
          {/* Tornillo guía inferior */}
          <motion.circle cx={0} cy={94} r={6} stroke={C.gomaBorde} strokeWidth={2} fill={C.metalClaro}
            {...p((s) => ({ opacity: s >= 4 && s <= 8 ? 0 : 1 }), { delay: paso === 4 ? 1.6 : 0.2, duration: 0.4 })} />
        </Pivote>
        {/* Alambre que sostiene el cáliper */}
        <motion.path d={`M${CX + 10},150 Q${CX + 70},190 ${PIV.x + 70},${PIV.y - 20}`} fill="none" stroke="#e6c34a" strokeWidth={2.5}
          {...p((s) => ({ opacity: abierto(s) ? 1 : 0, pathLength: abierto(s) ? 1 : 0 }), { delay: paso === 5 ? 1.6 : 0, duration: 0.6 })} />

        {/* Rueda */}
        <motion.g {...p((s) => (sinRueda(s) ? { x: 230, y: 30, opacity: 0, scale: 1.08 } : { x: 0, y: 0, opacity: 1, scale: 1 }), { delay: paso === 3 ? 1.2 : 0.2, duration: 1.3 })}>
          <circle cx={CX} cy={CY} r={84} fill={C.goma} stroke={C.gomaBorde} strokeWidth={4} />
          <circle cx={CX} cy={CY} r={78} fill="none" stroke="#353c42" strokeWidth={2} strokeDasharray="6 6" />
          <circle cx={CX} cy={CY} r={58} fill="url(#metal)" stroke={C.metalOsc} strokeWidth={2} />
          {ANG_PERNOS.map((a, k) => (
            <path key={k} d={`M${CX + 34 * Math.cos(a + 0.62)},${CY + 34 * Math.sin(a + 0.62)} L${CX + 54 * Math.cos(a + 0.5)},${CY + 54 * Math.sin(a + 0.5)} L${CX + 54 * Math.cos(a + 0.75)},${CY + 54 * Math.sin(a + 0.75)} Z`} fill="#4a5560" />
          ))}
          <circle cx={CX} cy={CY} r={14} fill={C.metalOsc} />
          {/* Pernos de rueda */}
          {ANG_PERNOS.map((_, k) => (
            <motion.g key={k} {...p((s) => (sinRueda(s) ? { opacity: 0 } : { opacity: 1 }), { delay: paso === 3 ? 0.2 + k * 0.15 : 0, duration: 0.3 })}>
              <circle cx={perno(k).x} cy={perno(k).y} r={8} fill={C.metalClaro} stroke={C.gomaBorde} strokeWidth={2} />
              <polygon points={hexagono(perno(k).x, perno(k).y, 5)} fill={C.metal} />
            </motion.g>
          ))}
        </motion.g>
      </motion.g>

      <Superposiciones trasero={trasero} paso={paso} yAuto={yAuto} />
    </Lienzo>
  );
}

function Pastilla({ x, y, gastada = false }: { x: number; y: number; gastada?: boolean }) {
  const friccion = gastada ? 3 : 8;
  return (
    <g>
      <rect x={x} y={y} width={5} height={76} rx={2} fill={C.metalOsc} />
      <rect x={x + 5} y={y + 4} width={friccion} height={68} rx={2} fill={gastada ? '#5b4636' : '#7a5a3e'} stroke={gastada ? 'none' : C.ok} strokeWidth={gastada ? 0 : 1.5} />
    </g>
  );
}

const hexagono = (x: number, y: number, r: number) =>
  Array.from({ length: 6 }, (_, k) => `${x + r * Math.cos((k * Math.PI) / 3)},${y + r * Math.sin((k * Math.PI) / 3)}`).join(' ');

function Superposiciones({ paso, yAuto, trasero = false }: { paso: number; yAuto: number; trasero?: boolean }) {
  const top = perno(0);
  if (trasero && paso === 7) return <PistonTrasero />;
  switch (paso) {
    case 0:
      return (
        <g>
          <motion.path d="M30,398 L62,398 L62,372 Z" fill={C.acento} initial={{ x: -40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.4, duration: 0.6 }} />
          <Etiqueta x={50} y={388} tx={90} ty={60} texto="Calzos en ruedas traseras" />
          <Etiqueta x={330} y={398} tx={500} ty={420} texto="Piso plano y firme" retraso={1.2} />
          <motion.g initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 1.8, type: 'spring' }} style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
            <circle cx={560} cy={70} r={30} fill="none" stroke={C.peligro} strokeWidth={4} />
            <text x={560} y={80} textAnchor="middle" fill={C.peligro} fontSize={28} fontWeight={900}>P</text>
          </motion.g>
          <Etiqueta x={530} y={70} tx={470} ty={110} texto="Freno de mano" color={C.peligro} retraso={2} />
        </g>
      );
    case 1:
      return (
        <g>
          <Pulso x={top.x} y={top.y} />
          <LlaveDado x={top.x} y={top.y} largo={150} angulo={-12} />
          <FlechaGiro x={top.x} y={top.y} r={42} sentido="antihorario" retraso={0.8} />
          <Etiqueta x={top.x} y={top.y} tx={120} ty={70} texto="Media vuelta, antihorario" retraso={1} />
          <Etiqueta x={CX} y={396} tx={520} ty={420} texto="Rueda aún en el suelo" color={C.info} retraso={1.6} />
        </g>
      );
    case 2:
      return (
        <g>
          <Etiqueta x={200} y={300} tx={90} ty={250} texto="Punto de levante" retraso={0.3} />
          <motion.path d="M140,330 L140,270 M128,284 L140,270 L152,284" stroke={C.ok} strokeWidth={4} fill="none" strokeLinecap="round"
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: [0, 1, 0], y: [10, -10, -20] }} transition={{ delay: 0.6, duration: 1.4, repeat: 1 }} />
          <Etiqueta x={270} y={326} tx={110} ty={380} texto="Caballete bajo el auto" color={C.ok} retraso={2.6} />
        </g>
      );
    case 3:
      return <Etiqueta x={CX + 150} y={CY + yAuto} tx={560} ty={90} texto="Retira la rueda" retraso={1.6} />;
    case 4: {
      const b = { x: PIV.x, y: PIV.y + 94 + yAuto };
      return (
        <g>
          <Pulso x={b.x} y={b.y} r={12} />
          <LlaveDado x={b.x} y={b.y} largo={110} angulo={10} retraso={0.2} />
          <FlechaGiro x={b.x} y={b.y} r={30} retraso={0.6} />
          <Etiqueta x={b.x} y={b.y} tx={560} ty={110} texto="Tornillo guía inferior" retraso={0.8} />
          <Etiqueta x={CX + 40} y={CY + 60 + yAuto} tx={110} ty={90} texto="No sueltes la manguera" color={C.peligro} retraso={2} />
        </g>
      );
    }
    case 5:
      return (
        <g>
          <Etiqueta x={PIV.x + 60} y={PIV.y - 30 + yAuto} tx={560} ty={70} texto="Cuélgalo con alambre" retraso={1.8} />
          <Etiqueta x={PIV.x} y={PIV.y + yAuto} tx={110} ty={80} texto="Gira sobre el tornillo de arriba" retraso={0.6} />
        </g>
      );
    case 6:
      return (
        <g>
          <motion.circle cx={CX} cy={CY + yAuto} r={60} fill="none" stroke={C.info} strokeWidth={6} strokeDasharray="40 340"
            initial={{ rotate: 0 }} animate={{ rotate: 360 }} transition={{ duration: 2.4, repeat: Infinity, ease: 'linear' }}
            style={{ transformBox: 'fill-box', transformOrigin: 'center' }} />
          <Etiqueta x={CX - 50} y={CY + yAuto - 30} tx={110} ty={80} texto="Revisa rayas y escalón del disco" color={C.info} retraso={1.4} />
          <Detalle x={420} y={40} w={200} h={150} titulo="Grosor de fricción" retraso={1.8}>
            <text x={20} y={20} fill={C.texto} fontSize={11}>Gastada</text>
            <rect x={20} y={30} width={8} height={70} fill={C.metalOsc} />
            <rect x={28} y={34} width={4} height={62} fill="#5b4636" />
            <text x={110} y={20} fill={C.ok} fontSize={11}>Nueva</text>
            <rect x={110} y={30} width={8} height={70} fill={C.metalOsc} />
            <rect x={118} y={34} width={14} height={62} fill="#7a5a3e" />
            <text x={20} y={114} fill={C.peligro} fontSize={11} fontWeight={700}>Menos de 3 mm: cambiar</text>
          </Detalle>
        </g>
      );
    case 7:
      return (
        <Detalle x={40} y={40} w={300} h={190} titulo="Detalle: retraer el pistón" retraso={0.3}>
          {/* Cuerpo del cáliper en corte */}
          <path d="M40,20 L200,20 L200,140 L40,140 Z M70,50 L170,50 L170,110 L70,110 Z" fill="#c8473f" fillRule="evenodd" />
          {/* Pistón */}
          <motion.rect y={56} width={70} height={48} rx={6} fill={C.metalClaro} stroke={C.gomaBorde} strokeWidth={2}
            initial={{ x: 150 }} animate={{ x: [150, 150, 96] }} transition={{ delay: 0.8, duration: 2.6, times: [0, 0.2, 1] }} />
          {/* Prensa en C */}
          <motion.g initial={{ x: 70 }} animate={{ x: [70, 70, 16] }} transition={{ delay: 0.8, duration: 2.6, times: [0, 0.2, 1] }}>
            <rect x={150} y={70} width={110} height={20} rx={4} fill={C.acento} />
            <rect x={235} y={20} width={14} height={120} rx={4} fill={C.acento} />
          </motion.g>
          <motion.text x={40} y={14} fill={C.texto} fontSize={12} fontWeight={700} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }}>Empuja lento y parejo</motion.text>
          <motion.text x={40} y={156} fill={C.info} fontSize={12} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.4 }}>El líquido sube al depósito: vigílalo</motion.text>
        </Detalle>
      );
    case 8:
      return (
        <g>
          <Pulso x={CX + 60} y={CY + yAuto} color={C.ok} r={22} retraso={1.4} />
          <Etiqueta x={CX + 60} y={CY + yAuto - 20} tx={560} ty={80} texto="Fricción hacia el disco" color={C.ok} retraso={1.6} />
          <Etiqueta x={CX + 78} y={CY + yAuto + 50} tx={560} ty={130} texto="Clips nuevos con grasa" retraso={2.2} />
        </g>
      );
    case 9: {
      const b = { x: PIV.x, y: PIV.y + 94 + yAuto };
      return <LlaveTorque x={b.x} y={b.y} valor="22 a 35 N·m" retraso={1.6} angulo={5} />;
    }
    case 10:
      return (
        <g>
          {ORDEN_ESTRELLA.map((k, n) => {
            const q = perno(k, 44);
            const pr = perno(k);
            return (
              <motion.g key={k} initial={{ opacity: 0, scale: 0.4 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 1.6 + n * 0.5 }}
                style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
                <circle cx={pr.x} cy={pr.y + yAuto} r={11} fill="none" stroke={C.acento} strokeWidth={3} />
                <circle cx={q.x + (q.x - CX) * 0.6} cy={q.y + yAuto + (q.y - CY) * 0.6} r={12} fill={C.acento} />
                <text x={q.x + (q.x - CX) * 0.6} y={q.y + yAuto + (q.y - CY) * 0.6 + 5} textAnchor="middle" fill="#1b1b1b" fontSize={14} fontWeight={900}>{n + 1}</text>
              </motion.g>
            );
          })}
          <Etiqueta x={CX + 90} y={CY + yAuto - 70} tx={560} ty={70} texto="Aprieta en estrella" retraso={1.4} />
        </g>
      );
    case 11:
      return (
        <g>
          <LlaveTorque x={top.x} y={top.y} valor="90 a 120 N·m" angulo={-12} retraso={2} />
          <Detalle x={30} y={40} w={180} h={150} titulo="Bombea el pedal" retraso={2.4}>
            <rect x={70} y={10} width={10} height={70} fill={C.metalOsc} />
            <motion.g initial={{ rotate: 0 }} animate={{ rotate: [0, 22, 0] }} transition={{ delay: 3, duration: 0.9, repeat: Infinity }}
              style={{ transformBox: 'view-box', transformOrigin: '75px 10px' }}>
              <rect x={70} y={10} width={10} height={80} fill={C.metal} />
              <rect x={50} y={86} width={52} height={14} rx={4} fill={C.goma} stroke={C.metal} strokeWidth={2} />
            </motion.g>
            <text x={10} y={112} fill={C.texto} fontSize={11}>Hasta que quede firme</text>
          </Detalle>
        </g>
      );
    default:
      return null;
  }
}

/** Cáliper trasero con freno de mano integrado: el pistón se gira y empuja a la vez. */
function PistonTrasero() {
  return (
    <Detalle x={40} y={40} w={320} h={200} titulo="Detalle: pistón trasero de rosca" retraso={0.3}>
      <path d="M40,20 L200,20 L200,140 L40,140 Z M70,50 L170,50 L170,110 L70,110 Z" fill="#c8473f" fillRule="evenodd" />
      <motion.rect y={56} width={70} height={48} rx={6} fill={C.metalClaro} stroke={C.gomaBorde} strokeWidth={2}
        initial={{ x: 150 }} animate={{ x: [150, 150, 96] }} transition={{ delay: 0.8, duration: 3, times: [0, 0.2, 1] }} />
      <motion.g initial={{ x: 70 }} animate={{ x: [70, 70, 16] }} transition={{ delay: 0.8, duration: 3, times: [0, 0.2, 1] }}>
        <rect x={150} y={62} width={14} height={36} rx={3} fill={C.acento} />
        <motion.g animate={{ rotate: 360 }} transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }} style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
          <circle cx={157} cy={80} r={14} fill="none" stroke={C.acento} strokeWidth={3} strokeDasharray="6 4" />
        </motion.g>
        <rect x={164} y={74} width={100} height={12} rx={4} fill={C.acento} />
      </motion.g>
      <motion.text x={40} y={14} fill={C.texto} fontSize={12} fontWeight={700} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }}>Gira a la derecha y empuja a la vez</motion.text>
      <motion.text x={10} y={160} fill={C.info} fontSize={11} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.4 }}>Freno de mano eléctrico: antes, modo mantenimiento</motion.text>
    </Detalle>
  );
}
