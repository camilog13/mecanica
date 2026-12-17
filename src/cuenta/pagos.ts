// Suscripciones. En la app de las tiendas se cobra con Apple y Google a través de RevenueCat
// (lo exigen ambas tiendas para contenido digital). En la web todavía no se vende: se indica
// suscribirse desde la app. Sin claves, el modo de prueba simula la compra.
import { Capacitor } from '@capacitor/core';
import { PLAN, RC_ANDROID, RC_IOS } from './config';
import type { Oferta, Proveedor, Usuario } from './tipos';

export type ModoPagos = 'tienda' | 'prueba' | 'web';
const plataforma = Capacitor.getPlatform();
const claveRC = plataforma === 'ios' ? RC_IOS : plataforma === 'android' ? RC_ANDROID : undefined;

export function modoPagos(proveedor: Proveedor): ModoPagos {
  if (Capacitor.isNativePlatform() && claveRC) return 'tienda';
  if (proveedor.modo === 'prueba') return 'prueba';
  return 'web';
}

const OFERTAS_PRUEBA: Oferta[] = [
  { id: 'anual', titulo: 'Anual', precio: '$39.990', periodo: 'anual', detalle: 'Equivale a $3.333 al mes' },
  { id: 'mensual', titulo: 'Mensual', precio: '$4.990', periodo: 'mensual' },
];

let configurado = false;
async function rc() {
  const { Purchases } = await import('@revenuecat/purchases-capacitor');
  return Purchases;
}

/** Conecta RevenueCat con la cuenta del usuario, para que el webhook sepa a quién activar. */
export async function vincularPagos(usuario: Usuario | null) {
  if (!claveRC || !Capacitor.isNativePlatform()) return;
  const P = await rc();
  if (!configurado) { await P.configure({ apiKey: claveRC, appUserID: usuario?.id }); configurado = true; return; }
  if (usuario) await P.logIn({ appUserID: usuario.id });
  else await P.logOut().catch(() => undefined);
}

/** true si la tienda dice que el usuario tiene el plan completo activo. */
export async function proEnTienda(): Promise<boolean> {
  if (!claveRC || !configurado) return false;
  const { customerInfo } = await (await rc()).getCustomerInfo();
  return !!customerInfo.entitlements.active[PLAN.derecho];
}

export async function ofertas(modo: ModoPagos): Promise<Oferta[]> {
  if (modo === 'prueba') return OFERTAS_PRUEBA;
  if (modo !== 'tienda') return [];
  const o = await (await rc()).getOfferings();
  return (o.current?.availablePackages ?? []).map((p) => ({
    id: p.identifier,
    titulo: p.packageType === 'ANNUAL' ? 'Anual' : p.packageType === 'MONTHLY' ? 'Mensual' : p.product.title,
    precio: p.product.priceString,
    periodo: p.packageType === 'ANNUAL' ? 'anual' : 'mensual',
  }));
}

export async function comprar(modo: ModoPagos, id: string, proveedor: Proveedor): Promise<boolean> {
  if (modo === 'prueba') { await proveedor.simularPro?.(true); return true; }
  const P = await rc();
  const o = await P.getOfferings();
  const paquete = o.current?.availablePackages.find((p) => p.identifier === id);
  if (!paquete) throw new Error('Ese plan no está disponible ahora.');
  try {
    const { customerInfo } = await P.purchasePackage({ aPackage: paquete });
    return !!customerInfo.entitlements.active[PLAN.derecho];
  } catch (e) {
    if ((e as { userCancelled?: boolean }).userCancelled) return false;
    throw new Error('No se pudo completar la compra. No se te cobró nada.');
  }
}

export async function restaurar(modo: ModoPagos): Promise<boolean> {
  if (modo !== 'tienda') return false;
  const { customerInfo } = await (await rc()).restorePurchases();
  return !!customerInfo.entitlements.active[PLAN.derecho];
}
