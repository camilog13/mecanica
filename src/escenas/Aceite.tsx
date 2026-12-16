import { motion } from 'motion/react';
import { C, Detalle, Etiqueta, FlechaGiro, LlaveDado, LlaveTorque, Lienzo, Pulso, poses, type PropsEscena } from './comun';

/*
 * Escena: motor en corte lateral, con cárter, tapón, filtro y tapa de llenado.
 * Pasos: 0 calentar, 1 abrir tapa, 2 bandeja, 3 vaciar, 4 tapón y golilla, 5 sacar filtro,
 * 6 filtro nuevo, 7 llenar, 8 revisar fugas, 9 varilla, 10 registrar y reciclar.
 */
const PLUG = { x: 330, y: 326 };
const FILTRO = { x: 468, y: 222 };
const TAPA = { x: 300, y: 74 };
const ACEITE = '#c99a2e';

export default function EscenaAceite({ paso }: PropsEscena) {
  const p = poses(paso);
  const nivel = (s: number) => (s <= 2 ? 44 : s <= 6 ? 4 : s === 7 ? 38 : 40);
  const tapaAbierta = (s: number) => s >= 1 && s <= 7;
  const filtroNuevo = paso >= 6;

  return (
    <Lienzo titulo="Animación del cambio de aceite y filtro">
      <line x1={0} y1={410} x2={640} y2={410} stroke={C.linea} strokeWidth={2} />

      {/* Bloque motor */}
      <rect x={190} y={90} width={270} height={180} rx={14} fill="#38434c" stroke="#56636e" strokeWidth={3} />
      <rect x={210} y={110} width={230} height={60} rx={8} fill="#2c353c" />
      {[0, 1, 2, 3].map((k) => <rect key={k} x={228 + k * 52} y={176} width={36} height={70} rx={6} fill="#2c353c" stroke="#4a5660" />)}
      <text x={325} y={146} textAnchor="middle" fill={C.linea} fontSize={12} letterSpacing={3}>MOTOR</text>

      {/* Cárter */}
      <path d="M200,270 L450,270 L430,322 L220,322 Z" fill="#2f383f" stroke="#56636e" strokeWidth={3} />
      <clipPath id="clip-carter"><path d="M203,272 L447,272 L428,320 L222,320 Z" /></clipPath>
      <g clipPath="url(#clip-carter)">
        <motion.rect x={200} width={260} fill={ACEITE} opacity={0.9}
          {...p((s) => ({ y: 322 - nivel(s), height: nivel(s) }), { delay: paso === 3 ? 0.8 : paso === 7 ? 0.8 : 0, duration: paso === 3 || paso === 7 ? 3 : 1 })} />
      </g>
      <text x={325} y={300} textAnchor="middle" fill="#f3e2b4" fontSize={11} fontWeight={700} letterSpacing={2}>CÁRTER</text>

      {/* Tapón de vaciado */}
      <motion.g {...p((s) => (s === 3 ? { y: 52, opacity: 0.9 } : { y: 0, opacity: 1 }), { delay: 0.6, duration: 0.8 })}>
        <rect x={PLUG.x - 10} y={PLUG.y - 4} width={20} height={12} rx={2} fill={C.metalClaro} stroke={C.gomaBorde} strokeWidth={2} />
        <rect x={PLUG.x - 13} y={PLUG.y + 6} width={26} height={4} rx={2} fill={paso >= 4 ? C.ok : '#b07a3a'} />
      </motion.g>

      {/* Chorro de vaciado */}
      {paso === 3 && (
        <motion.path d={`M${PLUG.x + 2},${PLUG.y + 8} Q${PLUG.x + 24},${PLUG.y + 30} ${PLUG.x + 30},${PLUG.y + 62}`} stroke={ACEITE} strokeWidth={10} fill="none" strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: [0, 1, 1, 1], opacity: [0, 1, 1, 0], strokeWidth: [10, 10, 6, 2] }}
          transition={{ delay: 0.9, duration: 3.2, times: [0, 0.15, 0.8, 1] }} />
      )}

      {/* Bandeja */}
      <motion.g {...p((s) => (s >= 2 && s <= 5 ? { x: s === 5 ? 120 : 0, opacity: 1 } : { x: -200, opacity: 0 }), { delay: 0.2 })}>
        <path d="M290,370 L390,370 L380,406 L300,406 Z" fill="#1f2a33" stroke={C.info} strokeWidth={2.5} />
        <motion.rect x={302} width={76} rx={2} fill={ACEITE} opacity={0.85}
          {...p((s) => (s >= 3 ? { y: 392, height: 12 } : { y: 404, height: 0 }), { delay: paso === 3 ? 1.6 : 0, duration: 2.6 })} />
      </motion.g>

      {/* Filtro de aceite */}
      <motion.g {...p((s) => (s === 5 ? { x: 70, y: 120, rotate: -40, opacity: 0 } : { x: 0, y: 0, rotate: 0, opacity: 1 }), { delay: 1.2, duration: 1.4 })}
        style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
        <rect x={FILTRO.x - 6} y={FILTRO.y - 6} width={12} height={52} fill="#2c353c" />
        <rect x={FILTRO.x + 6} y={FILTRO.y - 20} width={58} height={80} rx={10} fill={filtroNuevo ? '#2c7be5' : '#7a3a2a'} stroke={C.gomaBorde} strokeWidth={2} />
        {[0, 1, 2, 3, 4].map((k) => <line key={k} x1={FILTRO.x + 14 + k * 10} y1={FILTRO.y - 14} x2={FILTRO.x + 14 + k * 10} y2={FILTRO.y + 54} stroke="#0003" strokeWidth={3} />)}
        <text x={FILTRO.x + 35} y={FILTRO.y + 24} textAnchor="middle" fill="#fff" fontSize={10} fontWeight={800} transform={`rotate(-90 ${FILTRO.x + 35} ${FILTRO.y + 24})`}>FILTRO</text>
      </motion.g>

      {/* Tapa de llenado */}
      <rect x={TAPA.x - 18} y={TAPA.y + 8} width={36} height={10} fill="#2c353c" />
      <motion.g {...p((s) => (tapaAbierta(s) ? { x: 90, y: -24, rotate: 30 } : { x: 0, y: 0, rotate: 0 }), { delay: 0.4 })}
        style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
        <rect x={TAPA.x - 22} y={TAPA.y - 6} width={44} height={16} rx={6} fill={ACEITE} stroke={C.gomaBorde} strokeWidth={2} />
        <text x={TAPA.x} y={TAPA.y + 6} textAnchor="middle" fontSize={10} fontWeight={900} fill="#3a2a05">OIL</text>
      </motion.g>

      {/* Varilla */}
      <motion.g {...p((s) => (s === 9 ? { y: -90 } : { y: 0 }), { delay: 0.5, duration: 1 })}>
        <rect x={232} y={44} width={6} height={250} fill={C.metal} />
        <circle cx={235} cy={42} r={10} fill="#f0c419" stroke={C.gomaBorde} strokeWidth={2} />
      </motion.g>

      <Capa paso={paso} />
    </Lienzo>
  );
}

function Capa({ paso }: { paso: number }) {
  switch (paso) {
    case 0:
      return (
        <Detalle x={470} y={40} w={150} h={120} titulo="Motor" retraso={0.2}>
          <text x={75} y={40} textAnchor="middle" fill={C.acento} fontSize={26} fontWeight={800}>5 min</text>
          <motion.text x={75} y={72} textAnchor="middle" fill={C.texto} fontSize={12} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }}>en marcha, luego apaga</motion.text>
        </Detalle>
      );
    case 1:
      return <Etiqueta x={TAPA.x + 90} y={TAPA.y - 24} tx={560} ty={40} texto="Saca la tapa de llenado" retraso={1} />;
    case 2:
      return (
        <g>
          <Pulso x={PLUG.x} y={PLUG.y} />
          <Etiqueta x={PLUG.x} y={PLUG.y} tx={110} ty={360} texto="Tapón del cárter" retraso={0.6} />
          <Etiqueta x={350} y={388} tx={540} ty={380} texto="Bandeja un poco adelante" color={C.info} retraso={1.2} />
        </g>
      );
    case 3:
      return (
        <g>
          <LlaveDado x={PLUG.x} y={PLUG.y} largo={100} angulo={160} />
          <FlechaGiro x={PLUG.x} y={PLUG.y} r={26} />
          <Etiqueta x={PLUG.x + 30} y={PLUG.y + 40} tx={540} ty={330} texto="Deja escurrir 10 min" retraso={2.2} />
        </g>
      );
    case 4:
      return (
        <g>
          <Pulso x={PLUG.x} y={PLUG.y + 8} color={C.ok} />
          <LlaveTorque x={PLUG.x} y={PLUG.y} valor="25 a 45 N·m" angulo={170} retraso={1} />
          <Etiqueta x={PLUG.x + 12} y={PLUG.y + 8} tx={540} ty={380} texto="Golilla nueva" color={C.ok} retraso={0.4} />
        </g>
      );
    case 5:
      return (
        <g>
          <FlechaGiro x={FILTRO.x + 35} y={FILTRO.y + 20} r={44} retraso={0.2} />
          <Etiqueta x={FILTRO.x + 35} y={FILTRO.y + 60} tx={560} ty={380} texto="Llave de filtro, antihorario" retraso={0.4} />
        </g>
      );
    case 6:
      return (
        <g>
          <Detalle x={40} y={40} w={170} h={140} titulo="Empaquetadura" retraso={0.2}>
            <ellipse cx={85} cy={56} rx={56} ry={20} fill="none" stroke="#222" strokeWidth={10} />
            <motion.ellipse cx={85} cy={56} rx={56} ry={20} fill="none" stroke={ACEITE} strokeWidth={4}
              initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.8, duration: 1.4 }} />
            <text x={85} y={100} textAnchor="middle" fill={C.texto} fontSize={11}>Úntala con aceite</text>
          </Detalle>
          <FlechaGiro x={FILTRO.x + 35} y={FILTRO.y + 20} r={44} sentido="horario" retraso={1.6} />
          <Etiqueta x={FILTRO.x + 64} y={FILTRO.y} tx={560} ty={60} texto="A mano + 3/4 de vuelta" color={C.ok} retraso={2} />
        </g>
      );
    case 7:
      return (
        <g>
          <motion.g initial={{ x: 60, y: -40, rotate: 0, opacity: 0 }} animate={{ x: 0, y: 0, rotate: -50, opacity: 1 }} transition={{ duration: 1 }}
            style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
            <rect x={320} y={6} width={50} height={70} rx={8} fill="#e8e8e8" stroke="#999" strokeWidth={2} />
            <rect x={326} y={30} width={38} height={22} fill={C.acento} />
          </motion.g>
          <motion.path d={`M${TAPA.x + 10},30 L${TAPA.x + 2},${TAPA.y + 10}`} stroke={ACEITE} strokeWidth={6} strokeLinecap="round"
            initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.9, duration: 0.4 }} />
          <Etiqueta x={325} y={290} tx={560} ty={330} texto="300 ml menos que la capacidad" retraso={2.6} />
        </g>
      );
    case 8:
      return (
        <Detalle x={40} y={40} w={180} h={120} titulo="Tablero" retraso={0.2}>
          <motion.g initial={{ opacity: 1 }} animate={{ opacity: [1, 1, 0.15] }} transition={{ delay: 0.6, duration: 2.4, times: [0, 0.6, 1] }}>
            <path d="M40,58 L110,58 L130,40 L150,46 L120,72 L40,72 Z" fill={C.peligro} />
            <circle cx={150} cy={66} r={4} fill={C.peligro} />
          </motion.g>
          <motion.text x={90} y={100} textAnchor="middle" fill={C.ok} fontSize={12} fontWeight={700} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.6 }}>Luz apagada: presión OK</motion.text>
        </Detalle>
      );
    case 9:
      return (
        <Detalle x={420} y={40} w={200} h={150} titulo="Lectura de la varilla" retraso={1.2}>
          <rect x={20} y={50} width={160} height={10} rx={4} fill={C.metal} />
          <line x1={60} y1={40} x2={60} y2={70} stroke={C.texto} strokeWidth={2} />
          <line x1={130} y1={40} x2={130} y2={70} stroke={C.texto} strokeWidth={2} />
          <text x={60} y={88} textAnchor="middle" fill={C.texto} fontSize={11}>MÍN</text>
          <text x={130} y={88} textAnchor="middle" fill={C.texto} fontSize={11}>MÁX</text>
          <motion.rect x={20} y={51} height={8} fill={ACEITE} initial={{ width: 0 }} animate={{ width: 100 }} transition={{ delay: 1.8, duration: 1 }} />
          <text x={100} y={110} textAnchor="middle" fill={C.ok} fontSize={11} fontWeight={700}>Cerca del máximo, sin pasarlo</text>
        </Detalle>
      );
    case 10:
      return (
        <Detalle x={420} y={40} w={200} h={150} titulo="Reciclaje" retraso={0.2}>
          <motion.text x={100} y={60} textAnchor="middle" fontSize={44} fill={C.ok} initial={{ rotate: 0 }} animate={{ rotate: 360 }} transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
            style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>♻</motion.text>
          <text x={100} y={96} textAnchor="middle" fill={C.texto} fontSize={11}>Aceite y filtro al punto limpio</text>
          <text x={100} y={112} textAnchor="middle" fill={C.texto} fontSize={11}>Anota km y fecha</text>
        </Detalle>
      );
    default:
      return null;
  }
}
