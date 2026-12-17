import { motion } from 'motion/react';
import { C, Etiqueta, Lienzo, Pulso, poses, type PropsEscena } from './comun';

/*
 * Escena: dos baterías de 12 V en serie (sistema de 24 V) con cortacorriente.
 * Pasos: 0 cortar todo, 1 negativo al chasis fuera, 2 puente fuera, 3 positivo fuera,
 * 4 sacar y limpiar, 6 instalar nuevas, 8 conectar en serie y al final el negativo, 10 medir.
 */
const B1 = 110; // x batería 1
const B2 = 350; // x batería 2
const BY = 200;

function Bateria({ x, nueva = false }: { x: number; nueva?: boolean }) {
  return (
    <g>
      <rect x={x} y={BY} width={180} height={150} rx={8} fill={nueva ? '#2d3d4c' : '#3a3f44'} stroke={C.gomaBorde} strokeWidth={3} />
      <rect x={x + 22} y={BY - 16} width={30} height={16} rx={3} fill="#b0423a" />
      <rect x={x + 128} y={BY - 16} width={30} height={16} rx={3} fill="#2a2f34" stroke={C.metal} />
      <text x={x + 37} y={BY + 26} textAnchor="middle" fill="#ff8a80" fontSize={18} fontWeight={800}>+</text>
      <text x={x + 143} y={BY + 26} textAnchor="middle" fill={C.texto} fontSize={18} fontWeight={800}>−</text>
      <text x={x + 90} y={BY + 90} textAnchor="middle" fill={C.texto} fontSize={16} fontWeight={800}>12 V</text>
      {nueva && <text x={x + 90} y={BY + 114} textAnchor="middle" fill={C.ok} fontSize={11} fontWeight={700}>NUEVA</text>}
    </g>
  );
}

export default function EscenaBaterias24({ paso }: PropsEscena) {
  const p = poses(paso);
  const conectado = (s: number, desde: number, vuelve: number) => s < desde || s >= vuelve;
  const viejas = (s: number) => s <= 3;
  const nuevas = (s: number) => s >= 6;
  // Orden de conexión en paso 8: puente, positivo y negativo al final
  const d8 = (k: number) => (paso === 8 ? 0.6 + k * 0.9 : 0);

  return (
    <Lienzo titulo="Animación del cambio de baterías de 24 V">
      {/* Cajón */}
      <rect x={80} y={180} width={480} height={190} rx={10} fill="none" stroke={C.carroceriaBorde} strokeWidth={3} strokeDasharray="8 6" />

      <motion.g {...p((s) => (viejas(s) ? { opacity: 1, y: 0 } : { opacity: 0, y: -200 }), { duration: 1.3 })}>
        <Bateria x={B1} /><Bateria x={B2} />
      </motion.g>
      <motion.g {...p((s) => (nuevas(s) ? { opacity: 1, y: 0 } : { opacity: 0, y: -200 }), { duration: 1.3 })}>
        <Bateria x={B1} nueva /><Bateria x={B2} nueva />
      </motion.g>
      {paso === 4 && <><Pulso x={B1 + 37} y={BY - 8} /><Etiqueta x={320} y={360} tx={330} ty={410} texto="Limpia bornes, cajón y terminales" /></>}

      {/* Cable positivo principal (a motor de partida) */}
      <motion.path d={`M${B1 + 37},${BY - 16} C${B1 + 37},120 60,110 40,60`} stroke="#d0453a" strokeWidth={9} fill="none"
        {...p((s) => ({ opacity: conectado(s, 3, 8) ? 1 : 0.15 }), { delay: d8(1) })} />
      {/* Puente: negativo B1 a positivo B2 */}
      <motion.path d={`M${B1 + 143},${BY - 16} C${B1 + 143},150 ${B2 + 37},150 ${B2 + 37},${BY - 16}`} stroke="#e0b23a" strokeWidth={9} fill="none"
        {...p((s) => ({ opacity: conectado(s, 2, 8) ? 1 : 0.15 }), { delay: d8(0) })} />
      {/* Negativo B2 al chasis */}
      <motion.path d={`M${B2 + 143},${BY - 16} C${B2 + 143},120 600,110 610,60`} stroke="#15191c" strokeWidth={9} fill="none"
        {...p((s) => ({ opacity: conectado(s, 1, 8) ? 1 : 0.15 }), { delay: d8(2) })} />
      <text x={40} y={48} fill="#ff8a80" fontSize={12} fontWeight={700}>a partida</text>
      <text x={610} y={48} textAnchor="end" fill={C.linea} fontSize={12} fontWeight={700}>chasis</text>

      {/* Cortacorriente */}
      <g>
        <rect x={270} y={30} width={100} height={60} rx={10} fill="#2b3238" stroke={C.metal} strokeWidth={2} />
        <motion.rect x={312} y={40} width={16} height={40} rx={6} fill={C.peligro}
          style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
          {...p((s) => ({ rotate: s >= 0 && s < 10 ? 90 : 0 }))} />
        <text x={320} y={104} textAnchor="middle" fill={C.linea} fontSize={11}>cortacorriente</text>
      </g>

      {/* Multímetro */}
      <motion.g {...p((s) => ({ opacity: s === 10 ? 1 : 0 }))}>
        <rect x={250} y={380} width={140} height={54} rx={8} fill="#e0b23a" stroke={C.gomaBorde} strokeWidth={2} />
        <rect x={262} y={390} width={116} height={32} rx={4} fill="#c8d6b0" />
        <text x={320} y={413} textAnchor="middle" fill="#1b1b1b" fontSize={18} fontWeight={800}>25,2 V</text>
      </motion.g>

      {paso === 0 && <Etiqueta x={320} y={60} tx={430} ty={140} texto="Contacto y cortacorriente apagados" />}
      {paso === 1 && <Etiqueta x={B2 + 143} y={BY - 16} tx={420} ty={140} texto="1. Negativo al chasis" color={C.peligro} />}
      {paso === 2 && <Etiqueta x={(B1 + B2) / 2 + 90} y={152} tx={420} ty={140} texto="2. Puente entre baterías" color={C.peligro} />}
      {paso === 3 && <Etiqueta x={B1 + 37} y={BY - 16} tx={420} ty={140} texto="3. Positivo principal" color={C.peligro} />}
      {paso === 6 && <Etiqueta x={B2 + 90} y={BY + 60} tx={420} ty={140} texto="Mismo tipo, edad y capacidad" color={C.ok} />}
      {paso === 8 && <Etiqueta x={B2 + 143} y={BY - 16} tx={420} ty={140} texto="Puente, positivo y al final el negativo" retraso={2.8} />}
      {paso === 10 && <Etiqueta x={320} y={380} tx={430} ty={140} texto="Entre los dos extremos: unos 25 V" color={C.ok} />}
    </Lienzo>
  );
}
