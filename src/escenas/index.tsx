import type { ComponentType } from 'react';
import type { PropsEscena } from './comun';
import EscenaFrenos from './Frenos';
import EscenaDiscos from './Discos';
import EscenaBateria from './Bateria';
import EscenaAceite from './Aceite';
import EscenaBujias from './Bujias';
import EscenaFiltroAire from './FiltroAire';
import EscenaFiltroPolen from './FiltroPolen';
import EscenaPlumillas from './Plumillas';
import EscenaRefrigerante from './Refrigerante';
import EscenaBalatas from './Balatas';
import EscenaLiquidoFrenos from './LiquidoFrenos';
import EscenaCorrea from './Correa';
import EscenaAmpolleta from './Ampolleta';
import EscenaRepuesto from './Repuesto';
import EscenaAmortiguador from './Amortiguador';
import EscenaPrecalentamiento from './Precalentamiento';
import EscenaHorquilla from './Horquilla';
import EscenaEjeRigido from './EjeRigido';
import EscenaRotacion from './Rotacion';
import EscenaPresion from './Presion';
import EscenaFusibles from './Fusibles';
import EscenaTermostato from './Termostato';
import EscenaFiltroCombustible from './FiltroCombustible';
import EscenaBieletas from './Bieletas';
import EscenaCajaManual from './CajaManual';
import EscenaCajaAutomatica from './CajaAutomatica';
import EscenaEsquina from './Esquina';
import EscenaDistribucion from './Distribucion';
import EscenaRadiador from './Radiador';
import EscenaElectrico from './Electrico';
import EscenaTapaValvulas from './TapaValvulas';
import EscenaCulata from './Culata';
import EscenaSensorOxigeno from './SensorOxigeno';
import EscenaEmbrague from './Embrague';
import EscenaLimpiaparabrisas from './Limpiaparabrisas';
import EscenaFrenoAire from './FrenoAire';
import EscenaRuedaCamion from './RuedaCamion';
import EscenaSecadorAire from './SecadorAire';
import EscenaFiltrosDiesel from './FiltrosDiesel';
import EscenaBaterias24 from './Baterias24';
import EscenaEngraseCamion from './EngraseCamion';

/** Registro de escenas animadas. Cada guía indica en su campo `escena` cuál usa. */
export const ESCENAS: Record<string, ComponentType<PropsEscena>> = {
  frenos: EscenaFrenos,
  'frenos-traseros': (p: PropsEscena) => <EscenaFrenos {...p} trasero />,
  discos: EscenaDiscos,
  bateria: EscenaBateria,
  aceite: EscenaAceite,
  bujias: EscenaBujias,
  'filtro-aire': EscenaFiltroAire,
  'filtro-polen': EscenaFiltroPolen,
  plumillas: EscenaPlumillas,
  refrigerante: EscenaRefrigerante,
  balatas: EscenaBalatas,
  'liquido-frenos': EscenaLiquidoFrenos,
  correa: EscenaCorrea,
  ampolleta: EscenaAmpolleta,
  repuesto: EscenaRepuesto,
  amortiguador: EscenaAmortiguador,
  precalentamiento: EscenaPrecalentamiento,
  horquilla: EscenaHorquilla,
  'eje-rigido': EscenaEjeRigido,
  rotacion: EscenaRotacion,
  presion: EscenaPresion,
  fusibles: EscenaFusibles,
  termostato: EscenaTermostato,
  'filtro-combustible': EscenaFiltroCombustible,
  bieletas: EscenaBieletas,
  'caja-manual': EscenaCajaManual,
  'caja-automatica': EscenaCajaAutomatica,
  esquina: EscenaEsquina,
  distribucion: EscenaDistribucion,
  'distribucion-cadena': (p: PropsEscena) => <EscenaDistribucion {...p} cadena />,
  radiador: EscenaRadiador,
  electrico: EscenaElectrico,
  'tapa-valvulas': EscenaTapaValvulas,
  culata: EscenaCulata,
  'sensor-oxigeno': EscenaSensorOxigeno,
  embrague: EscenaEmbrague,
  limpiaparabrisas: EscenaLimpiaparabrisas,
  'freno-aire': EscenaFrenoAire,
  'rueda-camion': EscenaRuedaCamion,
  'secador-aire': EscenaSecadorAire,
  'filtros-diesel': EscenaFiltrosDiesel,
  adblue: (p: PropsEscena) => <EscenaFiltrosDiesel {...p} adblue />,
  'baterias-24': EscenaBaterias24,
  'engrase-camion': EscenaEngraseCamion,
};
