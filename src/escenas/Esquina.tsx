import { motion } from 'motion/react';
import { C, Etiqueta, Lienzo, LlaveDado, LlaveTorque, Pulso, poses, type PropsEscena } from './comun';

/*
 * Escena: esquina delantera vista de frente. A la izquierda la caja y el centro del auto; a la derecha la rueda.
 * Se ven amortiguador, mangueta con rodamiento, disco y cáliper, flexible, sensor ABS, semieje con sus fuelles,
 * barra y terminal de dirección, y bandeja con bujes y rótula. La comparten nueve guías: cada estado
 * indica qué pieza está fuera y cuál se destaca.
 *  0 rueda puesta, 1 sin rueda, 2 cáliper, 3 cáliper colgado, 4 flexible, 5 flexible fuera, 6 sensor ABS,
 *  7 ABS fuera, 8 disco fuera, 9 terminal, 10 terminal separado, 11 rótula, 12 rótula separada,
 *  13 tuerca central en el suelo, 14 semieje fuera, 15 fuelle, 16 rodamiento, 17 rodamiento fuera,
 *  18 bujes de bandeja, 19 bandeja fuera, 20 torque, 21 rueda y torque, 22 purgar, 23 alinear y probar,
 *  24 sensor ABS fuera con disco y cáliper fuera.
 */
type Estado = {
  rueda?: 1; caliper?: 1; disco?: 1; flex?: 1; abs?: 1; term?: 1; rot?: 1; homo?: 1; rod?: 1; band?: 1;
};
const E: Estado[] = [
  { rueda: 1 }, {}, {}, { caliper: 1 }, {}, { flex: 1 }, {}, { abs: 1 }, { caliper: 1, disco: 1 },
  {}, { term: 1 }, {}, { rot: 1 }, { rueda: 1 }, { caliper: 1, disco: 1, rot: 1, homo: 1 }, { caliper: 1, disco: 1, rot: 1, homo: 1 },
  { caliper: 1, disco: 1, abs: 1 }, { caliper: 1, disco: 1, abs: 1, rod: 1 }, {}, { rot: 1, band: 1 }, {}, { rueda: 1 }, {}, { rueda: 1 }, { caliper: 1, disco: 1, abs: 1 },
];

const HUB = { x: 340, y: 250 };
const CALIPER = { x: 392, y: 150 };
const PURGADOR = { x: 404, y: 132 };
const ABS = { x: 318, y: 200 };
const TERMINAL = { x: 300, y: 304 };
const ROTULA = { x: 330, y: 348 };
const BUJE = { x: 150, y: 360 };
const FUELLE = { x: 270, y: 250 };

export default function EscenaEsquina({ paso }: PropsEscena) {
  const p = poses(paso);
  const e = (s: number) => E[Math.min(s, E.length - 1)] ?? {};
  return (
    <Lienzo titulo="Animación de la esquina delantera: frenos, suspensión, dirección y semieje">
      {/* Chasis y caja */}
      <rect x={0} y={20} width={260} height={26} fill="#2e3a44" />
      <rect x={18} y={196} width={74} height={108} rx={10} fill="#4b555d" stroke="#3a444c" strokeWidth={3} />
      <text x={55} y={254} textAnchor="middle" fill="#a7b3bc" fontSize={11} fontWeight={700} letterSpacing={1}>CAJA</text>
      {/* Amortiguador (fijo) */}
      <rect x={318} y={24} width={26} height={120} rx={6} fill="#4f5b64" stroke="#2f3940" strokeWidth={2} />
      <path d="M306,40 l50,0 M306,58 l50,0 M306,76 l50,0 M306,94 l50,0" stroke="#7f8b95" strokeWidth={5} strokeLinecap="round" />

      {/* Barra de dirección y terminal */}
      <rect x={20} y={318} width={70} height={18} rx={6} fill="#3d474f" />
      <motion.g {...p((s) => ({ y: e(s).term ? 28 : 0, rotate: e(s).term ? 6 : 0 }), { delay: 0.6 })} style={{ transformOrigin: '90px 327px' }}>
        <line x1={90} y1={327} x2={TERMINAL.x - 12} y2={TERMINAL.y + 4} stroke="#9aa4ad" strokeWidth={9} strokeLinecap="round" />
        <circle cx={TERMINAL.x - 6} cy={TERMINAL.y + 2} r={11} fill="#c3ccd3" stroke="#56616a" strokeWidth={2} />
      </motion.g>

      {/* Bandeja con bujes y rótula */}
      <motion.g {...p((s) => ({ y: e(s).band ? 60 : e(s).rot ? 26 : 0, opacity: e(s).band ? 0.25 : 1 }), { delay: 0.6 })}>
        <path d={`M${BUJE.x - 20},${BUJE.y} L${ROTULA.x},${ROTULA.y + 6} L${ROTULA.x - 10},${ROTULA.y + 22} L${BUJE.x - 20},${BUJE.y + 18} Z`} fill="#56616a" stroke="#3a444c" strokeWidth={2} />
        <circle cx={BUJE.x - 20} cy={BUJE.y + 9} r={15} fill="#1f2529" stroke="#0f1215" strokeWidth={3} />
        <circle cx={BUJE.x - 20} cy={BUJE.y + 9} r={5} fill={C.metal} />
        <circle cx={ROTULA.x} cy={ROTULA.y + 8} r={10} fill="#c3ccd3" stroke="#56616a" strokeWidth={2} />
      </motion.g>

      {/* Semieje: junta interior, eje, fuelle exterior */}
      <motion.g {...p((s) => ({ x: e(s).homo ? -40 : 0, y: e(s).homo ? 40 : 0, opacity: e(s).homo ? 0.35 : 1 }), { delay: 0.8 })}>
        <path d="M92,236 l26,-10 l18,8 l0,32 l-18,8 l-26,-10 Z" fill="#232a30" />
        <rect x={136} y={244} width={120} height={12} fill="#8a959e" />
        <path d={`M${FUELLE.x - 18},250 l8,-16 l8,16 l8,-18 l8,18 l8,-20 l8,20 l0,0 l-8,20 l-8,-20 l-8,18 l-8,-18 l-8,16 Z`} fill="#232a30" stroke="#0f1215" strokeWidth={1.5} />
        <rect x={FUELLE.x + 30} y={238} width={HUB.x - FUELLE.x - 30} height={24} rx={6} fill="#6d7a85" />
      </motion.g>

      {/* Mangueta con rodamiento */}
      <motion.g {...p((s) => ({ y: e(s).rot ? -6 : 0 }), { delay: 0.6 })}>
        <path d="M300,140 L360,140 L366,200 L372,300 L350,350 L316,350 L300,300 L292,200 Z" fill="#646f78" stroke="#3a444c" strokeWidth={3} />
        <motion.g {...p((s) => ({ x: e(s).rod ? 90 : 0, opacity: e(s).rod ? 0.6 : 1 }), { delay: 0.9 })}>
          <circle cx={HUB.x} cy={HUB.y} r={30} fill="#2b3238" stroke={C.metalClaro} strokeWidth={4} />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <circle key={a} cx={HUB.x + 21 * Math.cos((a * Math.PI) / 180)} cy={HUB.y + 21 * Math.sin((a * Math.PI) / 180)} r={4.5} fill={C.metal} />
          ))}
          <circle cx={HUB.x} cy={HUB.y} r={9} fill="#8a959e" />
        </motion.g>
      </motion.g>

      {/* Disco (de canto) y brida */}
      <motion.g {...p((s) => ({ x: e(s).disco ? 120 : 0, opacity: e(s).disco ? 0 : 1 }), { delay: 0.6 })}>
        <rect x={370} y={214} width={14} height={72} fill="#8a959e" />
        <rect x={384} y={150} width={14} height={200} rx={3} fill="#b9c2c9" stroke="#6d7a85" strokeWidth={2} />
      </motion.g>

      {/* Flexible de freno */}
      <motion.path d={`M${CALIPER.x - 8},${CALIPER.y - 20} C360,80 300,60 262,40`} fill="none" stroke="#1d2226" strokeWidth={8} strokeLinecap="round"
        {...p((s) => ({ opacity: e(s).flex ? 0.15 : 1, pathLength: e(s).flex ? 0.3 : 1 }), { delay: 0.6 })} />

      {/* Cáliper */}
      <motion.g {...p((s) => ({ x: e(s).caliper ? -70 : 0, y: e(s).caliper ? -70 : 0, rotate: e(s).caliper ? -20 : 0 }), { delay: 0.6 })}>
        {E[paso]?.caliper && <line x1={CALIPER.x} y1={CALIPER.y - 30} x2={330} y2={60} stroke="#c9a338" strokeWidth={2} strokeDasharray="4 3" />}
        <rect x={CALIPER.x - 26} y={CALIPER.y - 26} width={52} height={48} rx={8} fill="#b3261e" stroke="#6e1510" strokeWidth={3} />
        <circle cx={PURGADOR.x} cy={PURGADOR.y} r={5} fill={C.metalClaro} />
      </motion.g>

      {/* Sensor ABS con su cable */}
      <motion.g {...p((s) => ({ x: e(s).abs ? -26 : 0, y: e(s).abs ? -30 : 0 }), { delay: 0.6 })}>
        <path d={`M${ABS.x},${ABS.y} C300,160 250,120 210,46`} fill="none" stroke="#3a3f44" strokeWidth={4} />
        <rect x={ABS.x - 7} y={ABS.y - 6} width={14} height={22} rx={3} fill="#22282d" stroke={C.info} strokeWidth={2} />
      </motion.g>

      {/* Rueda (neumático de canto) */}
      <motion.g {...p((s) => ({ x: e(s).rueda ? 0 : 160, opacity: e(s).rueda ? 1 : 0 }), { delay: 0.3 })}>
        <rect x={398} y={96} width={90} height={308} rx={34} fill={C.goma} stroke={C.gomaBorde} strokeWidth={3} />
        {[130, 170, 210, 250, 290, 330, 370].map((y) => <line key={y} x1={408} x2={478} y1={y} y2={y} stroke="#20262a" strokeWidth={3} />)}
        <rect x={398} y={176} width={26} height={148} rx={6} fill="#8f99a2" />
      </motion.g>

      <Capa paso={paso} />
    </Lienzo>
  );
}

function Capa({ paso }: { paso: number }) {
  switch (paso) {
    case 0: return <><Pulso x={420} y={250} r={22} /><Etiqueta x={420} y={250} tx={470} ty={40} texto="Suelta tuercas en el suelo" /></>;
    case 1: return <Etiqueta x={330} y={250} tx={40} ty={404} texto="Rueda fuera, auto sobre caballetes" color={C.info} />;
    case 2: return <><LlaveDado x={CALIPER.x - 18} y={CALIPER.y + 14} largo={100} angulo={200} /><Etiqueta x={CALIPER.x} y={CALIPER.y} tx={470} ty={40} texto="Pernos guía del cáliper" /></>;
    case 3: return <Etiqueta x={330} y={70} tx={470} ty={40} texto="Cuélgalo con un alambre" color={C.ok} retraso={1.2} />;
    case 4: return <><Pulso x={330} y={70} r={16} /><Etiqueta x={330} y={70} tx={470} ty={40} texto="Flexible: cañería y cáliper" /></>;
    case 5: return <Etiqueta x={262} y={40} tx={470} ty={40} texto="Tapa la cañería" color={C.info} retraso={1.2} />;
    case 6: return <><Pulso x={ABS.x} y={ABS.y + 4} r={14} color={C.info} /><Etiqueta x={ABS.x} y={ABS.y} tx={40} ty={120} texto="Sensor ABS y su cable" color={C.info} /></>;
    case 7: return <Etiqueta x={ABS.x} y={ABS.y + 10} tx={40} ty={120} texto="Limpia el óxido del alojamiento" color={C.info} retraso={1.2} />;
    case 8: return <Etiqueta x={390} y={250} tx={470} ty={404} texto="Disco fuera" retraso={1.2} />;
    case 9: return <><Pulso x={TERMINAL.x - 6} y={TERMINAL.y + 2} r={16} /><Etiqueta x={TERMINAL.x} y={TERMINAL.y} tx={40} ty={404} texto="Terminal de dirección" /></>;
    case 10: return <Etiqueta x={TERMINAL.x - 6} y={TERMINAL.y + 30} tx={40} ty={404} texto="Separado: cuenta las vueltas" color={C.ok} retraso={1.2} />;
    case 11: return <><Pulso x={ROTULA.x} y={ROTULA.y + 8} r={16} /><Etiqueta x={ROTULA.x} y={ROTULA.y + 8} tx={470} ty={404} texto="Rótula inferior" /></>;
    case 12: return <Etiqueta x={ROTULA.x} y={ROTULA.y + 30} tx={470} ty={404} texto="Bandeja abajo: manos fuera" color={C.peligro} retraso={1.2} />;
    case 13: return <><LlaveDado x={HUB.x + 100} y={HUB.y} largo={130} angulo={-10} /><Etiqueta x={440} y={HUB.y} tx={470} ty={40} texto="Tuerca central, auto frenado" /></>;
    case 14: return <Etiqueta x={200} y={290} tx={40} ty={404} texto="Semieje fuera, sin colgar" retraso={1.2} />;
    case 15: return <><Pulso x={FUELLE.x - 10} y={250} r={26} /><Etiqueta x={FUELLE.x - 10} y={250} tx={40} ty={120} texto="Fuelle: revisa todos los pliegues" /></>;
    case 16: return <><Pulso x={HUB.x} y={HUB.y} r={34} /><Etiqueta x={HUB.x} y={HUB.y} tx={470} ty={40} texto="Maza y rodamiento" /></>;
    case 17: return <Etiqueta x={HUB.x + 90} y={HUB.y} tx={470} ty={40} texto="Prensa por la pista exterior" color={C.peligro} retraso={1.2} />;
    case 18: return <><Pulso x={BUJE.x - 20} y={BUJE.y + 9} r={20} /><Etiqueta x={BUJE.x - 20} y={BUJE.y + 9} tx={40} ty={120} texto="Bujes de la bandeja" /></>;
    case 19: return <Etiqueta x={BUJE.x + 60} y={BUJE.y + 60} tx={40} ty={120} texto="Torque final con el auto en el suelo" color={C.ok} retraso={1.2} />;
    case 20: return <LlaveTorque x={HUB.x} y={HUB.y} valor="torque del manual" angulo={190} />;
    case 21: return <LlaveTorque x={440} y={HUB.y} valor="en cruz, al torque" angulo={-20} />;
    case 22:
      return (
        <>
          <path d={`M${PURGADOR.x},${PURGADOR.y} C440,110 470,150 470,200`} stroke="#9fd6ff" strokeWidth={4} fill="none" />
          <rect x={452} y={200} width={40} height={60} rx={6} fill="rgba(215,221,226,0.12)" stroke={C.metalClaro} strokeWidth={2} />
          {[0, 1, 2].map((i) => (
            <motion.circle key={i} r={3} fill="#d7f0ff" initial={{ cx: 450, cy: 140, opacity: 0 }} animate={{ cx: 470, cy: 230, opacity: [0, 1, 0] }}
              transition={{ delay: 0.8 + i * 0.6, duration: 1.4, repeat: 2 }} />
          ))}
          <Etiqueta x={PURGADOR.x} y={PURGADOR.y} tx={470} ty={40} texto="Purga hasta que no haya burbujas" color={C.info} />
        </>
      );
    case 24: return <Etiqueta x={ABS.x - 26} y={ABS.y - 26} tx={40} ty={120} texto="Sensor ABS fuera para no dañarlo" color={C.info} retraso={1.2} />;
    case 23: return <><Pulso x={440} y={250} r={26} color={C.ok} /><Etiqueta x={440} y={250} tx={470} ty={40} texto="Alinea y prueba" color={C.ok} /></>;
    default: return null;
  }
}
