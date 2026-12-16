import type { ComponentType } from 'react';
import type { PropsEscena } from './comun';
import EscenaFrenos from './Frenos';
import EscenaBateria from './Bateria';
import EscenaAceite from './Aceite';

/** Registro de escenas animadas. Cada guía indica en su campo `escena` cuál usa. */
export const ESCENAS: Record<string, ComponentType<PropsEscena>> = {
  frenos: EscenaFrenos,
  bateria: EscenaBateria,
  aceite: EscenaAceite,
};
