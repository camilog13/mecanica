// Proveedor de cuentas con Supabase: registro, sesión, recuperación de contraseña,
// vehículos usados por mes y estado de la suscripción (que escribe el webhook de RevenueCat).
import { createClient, type User } from '@supabase/supabase-js';
import { SUPABASE_CLAVE, SUPABASE_URL, URL_WEB } from './config';
import { mesActual, type EstadoPlan, type Proveedor, type Usuario } from './tipos';

const sb = createClient(SUPABASE_URL!, SUPABASE_CLAVE!, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });

const usuarioDe = (u: User | null | undefined): Usuario | null =>
  u ? { id: u.id, email: u.email ?? '', nombre: (u.user_metadata?.nombre as string) || (u.email ?? '').split('@')[0] } : null;

/** Traduce los errores de Supabase a mensajes claros. */
function error(e: { message?: string } | null): never | void {
  if (!e) return;
  const m = e.message ?? '';
  if (/Invalid login credentials/i.test(m)) throw new Error('Correo o contraseña incorrectos.');
  if (/Email not confirmed/i.test(m)) throw new Error('Confirma tu correo con el enlace que te enviamos antes de entrar.');
  if (/already registered|already exists/i.test(m)) throw new Error('Ya existe una cuenta con ese correo.');
  if (/Password should be/i.test(m)) throw new Error('La contraseña debe tener al menos 8 caracteres.');
  if (/rate limit/i.test(m)) throw new Error('Demasiados intentos. Espera unos minutos y vuelve a probar.');
  if (/limite_mes/i.test(m)) throw new Error('Ya usaste los vehículos gratis de este mes.');
  throw new Error(m || 'No se pudo completar. Revisa tu conexión.');
}

async function estado(): Promise<EstadoPlan> {
  const { data, error: e } = await sb.rpc('mi_estado');
  error(e);
  const d = data as { pro: boolean; vence: string | null; mes: string; usados: string[] } | null;
  return { pro: !!d?.pro, vence: d?.vence ?? null, mes: d?.mes ?? mesActual(), usados: d?.usados ?? [] };
}

export const proveedorSupabase: Proveedor = {
  modo: 'supabase',
  async sesion() { const { data } = await sb.auth.getSession(); return usuarioDe(data.session?.user); },
  alCambiar(cb) {
    const { data } = sb.auth.onAuthStateChange((_ev, s) => cb(usuarioDe(s?.user)));
    return () => data.subscription.unsubscribe();
  },
  async registrar(nombre, email, clave) {
    const { data, error: e } = await sb.auth.signUp({ email: email.trim(), password: clave, options: { data: { nombre: nombre.trim() }, emailRedirectTo: `${URL_WEB}/cuenta` } });
    error(e);
    return { confirmar: !data.session };
  },
  async entrar(email, clave) { const { error: e } = await sb.auth.signInWithPassword({ email: email.trim(), password: clave }); error(e); },
  async recuperar(email) { const { error: e } = await sb.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${URL_WEB}/nueva-clave` }); error(e); },
  async nuevaClave(clave) { const { error: e } = await sb.auth.updateUser({ password: clave }); error(e); },
  async salir() { await sb.auth.signOut(); },
  async borrarCuenta() { const { error: e } = await sb.rpc('borrar_mi_cuenta'); error(e); await sb.auth.signOut(); },
  estado,
  async usarVehiculo(vid) { const { error: e } = await sb.rpc('usar_vehiculo', { vid }); error(e); return estado(); },
};
