// Claves públicas de Supabase y RevenueCat. Se leen al compilar (variables VITE_*).
// Si faltan, la app funciona en modo de prueba: cuentas y compras simuladas en este equipo.
export const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
export const SUPABASE_CLAVE = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
export const RC_IOS = import.meta.env.VITE_RC_IOS as string | undefined;
export const RC_ANDROID = import.meta.env.VITE_RC_ANDROID as string | undefined;
/** Dirección pública de la web, para los enlaces de los correos (recuperar contraseña). */
export const URL_WEB = (import.meta.env.VITE_URL_WEB as string | undefined) ?? (typeof location !== 'undefined' ? location.origin : '');

export const PLAN = {
  /** Vehículos distintos por mes calendario en el plan gratis. */
  limiteGratis: 3,
  /** Derecho (entitlement) de RevenueCat que habilita el plan completo. */
  derecho: 'pro',
  nombrePro: 'Appriete Pro',
};
