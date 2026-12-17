import { motion } from 'motion/react';
import { C, Etiqueta, Lienzo, Pulso, poses, type PropsEscena } from './comun';

/*
 * Escena: prefiltro separador de agua y filtro principal de diésel (pasos 0 a 6),
 * y módulo de suministro de AdBlue (pasos 7 a 10).
 * Pasos: 0 limpiar zona, 1 drenar agua, 2 prefiltro, 4 filtro principal, 5 cebar, 6 arrancar,
 * 7 módulo AdBlue, 8 tapa y filtro fuera, 9 filtro nuevo, 10 escáner.
 */
function Filtro({ x, y, color, texto, taza = false }: { x: number; y: number; color: string; texto: string; taza?: boolean }) {
  return (
    <g>
      <rect x={x - 46} y={y} width={92} height={150} rx={14} fill={color} stroke={C.gomaBorde} strokeWidth={2} />
      <text x={x} y={y + 70} textAnchor="middle" fill={C.texto} fontSize={11} fontWeight={700}>{texto}</text>
      {taza && (
        <g>
          <rect x={x - 40} y={y + 150} width={80} height={50} rx={10} fill="#a9c7d8" fillOpacity={0.45} stroke={C.gomaBorde} strokeWidth={2} />
          <rect x={x - 36} y={y + 176} width={72} height={20} rx={6} fill="#4fb3ff" fillOpacity={0.7} />
          <rect x={x - 6} y={y + 200} width={12} height={12} fill={C.metal} />
        </g>
      )}
    </g>
  );
}

export default function EscenaFiltrosDiesel({ paso, adblue: soloAdblue = false }: PropsEscena & { adblue?: boolean }) {
  const p = poses(paso);
  const adblue = soloAdblue || paso >= 7;
  const fueraPre = (s: number) => s === 2;
  const fueraPri = (s: number) => s === 4;

  if (adblue) {
    return (
      <Lienzo titulo="Animación del cambio de filtro de AdBlue">
        <rect x={60} y={150} width={240} height={200} rx={20} fill="#1f4f80" stroke={C.gomaBorde} strokeWidth={3} />
        <text x={180} y={256} textAnchor="middle" fill={C.texto} fontSize={16} fontWeight={800}>AdBlue</text>
        <path d="M300,300 L380,300" stroke={C.goma} strokeWidth={8} />
        {/* Módulo de suministro */}
        <rect x={380} y={220} width={170} height={150} rx={12} fill="#4a555e" stroke={C.gomaBorde} strokeWidth={2} />
        <text x={465} y={244} textAnchor="middle" fill={C.texto} fontSize={11} fontWeight={700}>MÓDULO DE SUMINISTRO</text>
        {/* Tapa del filtro */}
        <motion.g {...p((s) => (s === 8 ? { y: 90, opacity: 0.9 } : { y: 0, opacity: 1 }), { duration: 1.2 })}>
          <rect x={430} y={340} width={70} height={34} rx={8} fill="#2b3238" stroke={C.metal} strokeWidth={2} />
        </motion.g>
        {/* Filtro viejo y nuevo */}
        <motion.g {...p((s) => (s <= 7 ? { y: 0, opacity: 1 } : { y: 130, opacity: 0 }), { delay: 0.6, duration: 1.2 })}>
          <rect x={440} y={270} width={50} height={70} rx={6} fill="#8a8f6a" />
        </motion.g>
        <motion.g {...p((s) => (s >= 9 ? { y: 0, opacity: 1 } : { y: 130, opacity: 0 }), { delay: 0.3, duration: 1.2 })}>
          <rect x={440} y={270} width={50} height={70} rx={6} fill="#e8eef2" />
        </motion.g>
        {/* Escáner */}
        <motion.g {...p((s) => ({ opacity: s === 10 ? 1 : 0, x: s === 10 ? 0 : -40 }))}>
          <rect x={60} y={40} width={200} height={90} rx={10} fill="#11161a" stroke={C.info} strokeWidth={2} />
          <text x={76} y={70} fill={C.info} fontSize={12} fontWeight={700}>ESCÁNER</text>
          <text x={76} y={96} fill={C.texto} fontSize={13}>Contador filtro: 0</text>
          <text x={76} y={116} fill={C.ok} fontSize={13}>Sin códigos SCR</text>
        </motion.g>
        {paso === 7 && <><Pulso x={465} y={300} /><Etiqueta x={465} y={300} tx={340} ty={60} texto="Ubica el módulo junto al estanque" /></>}
        {paso === 8 && <Etiqueta x={465} y={440} tx={320} ty={60} texto="Saca la tapa y el filtro usado" />}
        {paso === 9 && <Etiqueta x={465} y={300} tx={320} ty={60} texto="Filtro nuevo y tapa al torque indicado" color={C.ok} />}
        {paso === 10 && <Etiqueta x={260} y={90} tx={330} ty={60} texto="Reinicia el contador si lo pide" color={C.info} />}
      </Lienzo>
    );
  }

  return (
    <Lienzo titulo="Animación del cambio de filtros de combustible diésel">
      {/* Cañerías */}
      <path d="M40,90 L180,90 L180,110 M180,90 L440,90 L440,110 M440,90 L600,90" stroke={C.goma} strokeWidth={8} fill="none" />
      <text x={40} y={78} fill={C.linea} fontSize={11}>desde el estanque</text>
      <text x={600} y={78} textAnchor="end" fill={C.linea} fontSize={11}>a la bomba</text>

      <motion.g {...p((s) => (fueraPre(s) ? { y: 160, opacity: 0.25 } : { y: 0, opacity: 1 }), { duration: 1.3 })}>
        <Filtro x={180} y={110} color="#5b6770" texto="SEPARADOR" taza />
      </motion.g>
      <motion.g {...p((s) => (fueraPri(s) ? { y: 160, opacity: 0.25 } : { y: 0, opacity: 1 }), { duration: 1.3 })}>
        <Filtro x={440} y={110} color="#6b5b70" texto="PRINCIPAL" />
      </motion.g>

      {/* Bomba de cebado */}
      <rect x={290} y={110} width={60} height={60} rx={8} fill="#3c4954" />
      <motion.rect x={302} y={84} width={36} height={30} rx={6} fill={C.acento}
        animate={paso === 5 ? { y: [0, 16, 0] } : { y: 0 }} transition={{ duration: 0.6, repeat: paso === 5 ? Infinity : 0 }} />

      {/* Agua saliendo de la taza */}
      {paso === 1 && [0, 1, 2].map((k) => (
        <motion.circle key={k} cx={180} r={5} fill="#4fb3ff" initial={{ cy: 324, opacity: 0 }}
          animate={{ cy: [324, 400], opacity: [1, 0] }} transition={{ duration: 0.8, repeat: Infinity, delay: k * 0.25 }} />
      ))}
      <rect x={140} y={400} width={80} height={30} rx={4} fill="#2b3238" stroke={C.linea} />

      {paso === 0 && <Etiqueta x={310} y={200} tx={40} ty={40} texto="Motor apagado, zona limpia y bandeja" />}
      {paso === 1 && <Etiqueta x={180} y={318} tx={300} ty={380} texto="Drena hasta que salga diésel limpio" color={C.info} />}
      {paso === 2 && <Etiqueta x={180} y={290} tx={300} ty={380} texto="Sello nuevo, lubricado con diésel" />}
      {paso === 4 && <Etiqueta x={440} y={290} tx={300} ty={380} texto="Principal nuevo: apriete a mano" />}
      {paso === 5 && <Etiqueta x={320} y={90} tx={300} ty={380} texto="Bombea hasta que se ponga duro" color={C.acento} />}
      {paso === 6 && <><Pulso x={180} y={110} color={C.ok} /><Pulso x={440} y={110} color={C.ok} retraso={0.4} /><Etiqueta x={440} y={110} tx={300} ty={380} texto="Arranca y revisa fugas" color={C.ok} /></>}
    </Lienzo>
  );
}
