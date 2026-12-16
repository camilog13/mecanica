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

/** Registro de escenas animadas. Cada guía indica en su campo `escena` cuál usa. */
export const ESCENAS: Record<string, ComponentType<PropsEscena>> = {
  frenos: EscenaFrenos,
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
};
