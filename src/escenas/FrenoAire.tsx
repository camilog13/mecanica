import { motion } from 'motion/react';
import { C, Etiqueta, Lienzo, LlaveDado, Pivote, Pulso, poses, type PropsEscena } from './comun';

/*
 * Escena: freno de aire de leva S. A la izquierda, cámara de freno, vástago y ajustador (chicharra);
 * a la derecha, el tambor con la leva S y las balatas.
 * Pasos: 0 calzado y aire, 1 marca, 2 aplicar y medir, 3 límite, 4 ajuste manual, 5 retroceder,
 * 6 volver a medir, 7 automático, 8 tambor fuera, 9 balatas fuera, 10 revisar leva y bujes,
 * 11 balatas nuevas, 12 tambor montado, 13 prueba.
 */
const PX = 300; // pivote del ajustador (eje de la leva)
const PY = 200;
const LARGO = 130; // largo del brazo del ajustador
const DX = 490; // centro del tambor
const DY = 220;

const aplicado = (s: number) => s === 2 || s === 3 || s === 6 || s === 13;
const carrera = (s: number) => (s === 2 || s === 3 ? 58 : s === 6 || s === 13 ? 38 : 0);

function Balata({ lado, nueva = false }: { lado: 1 | -1; nueva?: boolean }) {
  const r = 82;
  const a0 = lado === 1 ? -70 : 110;
  const a1 = lado === 1 ? 70 : 250;
  const pt = (a: number, rr: number) => [DX + rr * Math.cos((a * Math.PI) / 180), DY + rr * Math.sin((a * Math.PI) / 180)];
  const [x0, y0] = pt(a0, r);
  const [x1, y1] = pt(a1, r);
  const [x2, y2] = pt(a0 + 6, r + 10);
  const [x3, y3] = pt(a1 - 6, r + 10);
  return (
    <g>
      <path d={`M${x0},${y0} A${r},${r} 0 0 1 ${x1},${y1}`} stroke={C.metalOsc} strokeWidth={9} fill="none" />
      <path d={`M${x2},${y2} A${r + 10},${r + 10} 0 0 1 ${x3},${y3}`} stroke={nueva ? '#8a6a48' : '#5b4636'} strokeWidth={nueva ? 14 : 7} fill="none" />
    </g>
  );
}

export default function EscenaFrenoAire({ paso }: PropsEscena) {
  const p = poses(paso);
  const auto = paso === 7;
  const gira = (s: number) => (carrera(s) / LARGO) * (180 / Math.PI);
  const tamborPuesto = (s: number) => s <= 7 || s >= 12;
  const balatasViejas = (s: number) => s <= 8;
  const balatasNuevas = (s: number) => s >= 11;

  return (
    <Lienzo titulo="Animación del freno de aire de leva S">
      {/* Viga del eje */}
      <rect x={250} y={186} width={180} height={28} rx={6} fill="#33404a" />

      {/* Cámara de freno */}
      <g>
        <rect x={40} y={282} width={120} height={96} rx={20} fill="#2f3a43" stroke={C.carroceriaBorde} strokeWidth={3} />
        <rect x={150} y={300} width={22} height={60} rx={4} fill="#3c4954" />
        <text x={100} y={334} textAnchor="middle" fill={C.texto} fontSize={13} fontWeight={700}>CÁMARA</text>
        <text x={100} y={352} textAnchor="middle" fill={C.linea} fontSize={11}>tipo 30</text>
        {/* Manguera de aire */}
        <path d="M60,282 C60,230 120,220 160,150" stroke={C.goma} strokeWidth={8} fill="none" />
        <motion.circle r={5} fill={C.info} initial={{ opacity: 0 }}
          animate={aplicado(paso) || paso === 0 ? { opacity: [0, 1, 0], cx: [160, 60], cy: [150, 282] } : { opacity: 0 }}
          transition={{ duration: 1.1, repeat: Infinity }} />
      </g>

      {/* Vástago: avanza con la carrera */}
      <motion.g {...p((s) => ({ x: carrera(s) }), { delay: 0.3 })}>
        <rect x={172} y={324} width={PX - 172 - 6} height={12} rx={4} fill={C.metalClaro} stroke={C.gomaBorde} strokeWidth={1.5} />
        {/* Marca de pintura al ras de la cámara */}
        <motion.rect x={176} y={320} width={5} height={20} fill={C.acento}
          {...p((s) => ({ opacity: s >= 1 && s <= 6 || s === 13 ? 1 : 0 }), { delay: paso === 1 ? 0.6 : 0 })} />
        <circle cx={PX - 6} cy={330} r={9} fill={C.metal} stroke={C.gomaBorde} strokeWidth={2} />
      </motion.g>

      {/* Ajustador (chicharra), gira con la carrera */}
      <Pivote x={PX} y={PY} r={LARGO + 20} {...p((s) => ({ rotate: -gira(s) }), { delay: 0.3 })}>
        <rect x={-14} y={-14} width={28} height={LARGO + 14} rx={12} fill={auto ? C.info : '#c9b26b'} stroke={C.gomaBorde} strokeWidth={2} />
        <circle r={18} fill="#8a7a46" stroke={C.gomaBorde} strokeWidth={2} />
        <rect x={-7} y={52} width={14} height={14} fill={C.metalClaro} stroke={C.gomaBorde} strokeWidth={1.5} transform="rotate(45 0 59)" />
      </Pivote>

      {/* Regla de carrera */}
      <motion.g {...p((s) => ({ opacity: s >= 1 && s <= 6 || s === 13 ? 1 : 0 }))}>
        <rect x={176} y={384} width={130} height={22} rx={3} fill="#e8e2c8" />
        {Array.from({ length: 13 }, (_, k) => (
          <line key={k} x1={180 + k * 10} y1={384} x2={180 + k * 10} y2={k % 5 === 0 ? 398 : 392} stroke="#222" strokeWidth={1.4} />
        ))}
        <text x={300} y={420} textAnchor="end" fill={C.linea} fontSize={11}>mm</text>
        <motion.line x1={178} y1={378} x2={178} y2={410} stroke={C.acento} strokeWidth={3}
          {...p((s) => ({ x: carrera(s) }), { delay: 0.3 })} />
      </motion.g>

      {/* Tambor con leva S y balatas */}
      <circle cx={DX} cy={DY} r={120} fill="#2a3238" stroke="#3c464e" strokeWidth={3} />
      <motion.g {...p((s) => (balatasViejas(s) ? { opacity: 1, y: 0 } : { opacity: 0, y: 60 }), { delay: paso === 9 ? 0.6 : 0 })}>
        <Balata lado={1} /><Balata lado={-1} />
      </motion.g>
      <motion.g {...p((s) => (balatasNuevas(s) ? { opacity: 1, y: 0 } : { opacity: 0, y: -80 }), { delay: paso === 11 ? 0.4 : 0 })}>
        <Balata lado={1} nueva /><Balata lado={-1} nueva />
      </motion.g>
      {/* Leva S */}
      <Pivote x={DX} y={DY - 80} r={30} {...p((s) => ({ rotate: aplicado(s) ? 24 : 0 }), { delay: 0.3 })}>
        <path d="M-18,-6 C-18,-22 6,-22 6,-8 C6,2 -6,2 -6,8 C-6,22 18,22 18,6" stroke={C.metalClaro} strokeWidth={8} fill="none" strokeLinecap="round" />
      </Pivote>
      <circle cx={DX} cy={DY + 92} r={10} fill={C.metal} stroke={C.gomaBorde} strokeWidth={2} />
      <motion.g {...p((s) => ({ opacity: tamborPuesto(s) ? 1 : 0, x: tamborPuesto(s) ? 0 : 180 }), { duration: 1.3 })}>
        <circle cx={DX} cy={DY} r={124} fill="#55616a" stroke="#454f57" strokeWidth={8} />
        <circle cx={DX} cy={DY} r={46} fill="#424c54" />
        {Array.from({ length: 10 }, (_, k) => (
          <circle key={k} cx={DX + 72 * Math.cos((k * 36 * Math.PI) / 180)} cy={DY + 72 * Math.sin((k * 36 * Math.PI) / 180)} r={6} fill="#2b3238" />
        ))}
      </motion.g>

      {/* Indicaciones por paso */}
      {paso === 0 && <Etiqueta x={60} y={260} tx={40} ty={60} texto="Calzas puestas y aire sobre 100 psi" />}
      {paso === 1 && <><Pulso x={178} y={330} /><Etiqueta x={178} y={318} tx={60} ty={90} texto="Marca el vástago al ras" /></>}
      {paso === 2 && <Etiqueta x={240} y={395} tx={70} ty={100} texto="Freno a fondo: mide la carrera" color={C.info} />}
      {paso === 3 && <Etiqueta x={236} y={395} tx={60} ty={100} texto="Sobre el límite de la cámara: ajustar" color={C.peligro} />}
      {paso === 4 && <><LlaveDado x={PX} y={PY + 59} sentido="horario" largo={100} angulo={150} /><Etiqueta x={PX} y={PY + 59} tx={60} ty={90} texto="Aprieta hasta que las balatas toquen" /></>}
      {paso === 5 && <><LlaveDado x={PX} y={PY + 59} sentido="antihorario" largo={100} angulo={150} /><Etiqueta x={PX} y={PY + 59} tx={60} ty={90} texto="Retrocede 1/4 a 1/2 vuelta" /></>}
      {paso === 6 && <Etiqueta x={218} y={395} tx={60} ty={100} texto="Carrera dentro del límite" color={C.ok} />}
      {paso === 7 && <><Pulso x={PX} y={PY + 60} color={C.peligro} /><Etiqueta x={PX} y={PY + 60} tx={60} ty={90} texto="Automático: no se ajusta, busca la causa" color={C.peligro} /></>}
      {paso === 8 && <Etiqueta x={DX} y={DY} tx={380} ty={400} texto="Tambor fuera" />}
      {paso === 9 && <Etiqueta x={DX} y={DY + 90} tx={360} ty={400} texto="Resortes y balatas fuera" />}
      {paso === 10 && <><Pulso x={DX} y={DY - 80} /><Pulso x={DX} y={DY + 92} retraso={0.5} /><Etiqueta x={DX} y={DY - 80} tx={360} ty={50} texto="Revisa leva S, bujes y tambor" /></>}
      {paso === 11 && <Etiqueta x={DX + 90} y={DY} tx={380} ty={400} texto="Balatas y resortes nuevos" color={C.ok} />}
      {paso === 12 && <Etiqueta x={DX} y={DY} tx={380} ty={400} texto="Tambor y rueda montados" />}
      {paso === 13 && <Etiqueta x={218} y={395} tx={60} ty={100} texto="Carrera OK: registra y prueba" color={C.ok} />}
    </Lienzo>
  );
}
