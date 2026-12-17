// Proveedor de cuentas en modo de prueba: todo queda en este equipo (localStorage).
// Sirve para ver y probar la app mientras no estén las claves de Supabase.
import { PLAN } from './config';
import { mesActual, type EstadoPlan, type Proveedor, type Usuario } from './tipos';

interface Registro extends Usuario { hash: string; pro: boolean; usos: { vid: string; mes: string }[] }
const K_USUARIOS = 'appriete.prueba.usuarios';
const K_SESION = 'appriete.prueba.sesion';
const leer = (): Record<string, Registro> => JSON.parse(localStorage.getItem(K_USUARIOS) || '{}');
const guardar = (u: Record<string, Registro>) => localStorage.setItem(K_USUARIOS, JSON.stringify(u));
const oyentes = new Set<(u: Usuario | null) => void>();
const avisar = (u: Usuario | null) => oyentes.forEach((cb) => cb(u));
const publico = (r: Registro): Usuario => ({ id: r.id, email: r.email, nombre: r.nombre });

async function hashDe(email: string, clave: string) {
  const datos = new TextEncoder().encode(`appriete:${email}:${clave}`);
  const h = await crypto.subtle.digest('SHA-256', datos);
  return Array.from(new Uint8Array(h)).map((b) => b.toString(16).padStart(2, '0')).join('');
}
function actual(): Registro | null {
  const email = localStorage.getItem(K_SESION);
  return email ? leer()[email] ?? null : null;
}
function estadoDe(r: Registro): EstadoPlan {
  const mes = mesActual();
  return { pro: r.pro, mes, usados: r.usos.filter((u) => u.mes === mes).map((u) => u.vid) };
}
const requerir = () => { const r = actual(); if (!r) throw new Error('Tienes que iniciar sesión.'); return r; };

export const proveedorPrueba: Proveedor = {
  modo: 'prueba',
  async sesion() { const r = actual(); return r ? publico(r) : null; },
  alCambiar(cb) { oyentes.add(cb); return () => oyentes.delete(cb); },
  async registrar(nombre, email, clave) {
    email = email.trim().toLowerCase();
    const us = leer();
    if (us[email]) throw new Error('Ya existe una cuenta con ese correo.');
    us[email] = { id: crypto.randomUUID(), email, nombre: nombre.trim(), hash: await hashDe(email, clave), pro: false, usos: [] };
    guardar(us);
    localStorage.setItem(K_SESION, email);
    avisar(publico(us[email]));
    return { confirmar: false };
  },
  async entrar(email, clave) {
    email = email.trim().toLowerCase();
    const r = leer()[email];
    if (!r || r.hash !== (await hashDe(email, clave))) throw new Error('Correo o contraseña incorrectos.');
    localStorage.setItem(K_SESION, email);
    avisar(publico(r));
  },
  async recuperar() { /* En modo de prueba no se envían correos. */ },
  async nuevaClave(clave) {
    const r = requerir(); const us = leer();
    us[r.email].hash = await hashDe(r.email, clave); guardar(us);
  },
  async salir() { localStorage.removeItem(K_SESION); avisar(null); },
  async borrarCuenta() {
    const r = requerir(); const us = leer(); delete us[r.email]; guardar(us);
    localStorage.removeItem(K_SESION); avisar(null);
  },
  async estado() { return estadoDe(requerir()); },
  async usarVehiculo(vid) {
    const r = requerir(); const us = leer(); const reg = us[r.email];
    const e = estadoDe(reg);
    if (!e.usados.includes(vid)) {
      if (!reg.pro && e.usados.length >= PLAN.limiteGratis) throw new Error('Ya usaste los vehículos gratis de este mes.');
      reg.usos.push({ vid, mes: e.mes }); guardar(us);
    }
    return estadoDe(reg);
  },
  async simularPro(activo) {
    const r = requerir(); const us = leer(); us[r.email].pro = activo; guardar(us);
  },
};
