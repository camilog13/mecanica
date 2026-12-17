// Webhook de RevenueCat: mantiene al día la tabla suscripciones.
// En RevenueCat > Integrations > Webhooks, apunta a https://<proyecto>.supabase.co/functions/v1/revenuecat
// con el encabezado Authorization: Bearer <REVENUECAT_WEBHOOK_SECRET>.
// Desplegar con: supabase functions deploy revenuecat --no-verify-jwt
import { createClient } from 'npm:@supabase/supabase-js@2';

const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
const SECRETO = Deno.env.get('REVENUECAT_WEBHOOK_SECRET') ?? '';
const DERECHO = Deno.env.get('REVENUECAT_ENTITLEMENT') ?? 'pro';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Eventos que dejan la suscripción activa hasta expiration_at_ms; EXPIRATION la apaga.
const ACTIVAN = new Set(['INITIAL_PURCHASE', 'RENEWAL', 'PRODUCT_CHANGE', 'UNCANCELLATION', 'NON_RENEWING_PURCHASE', 'SUBSCRIPTION_EXTENDED', 'TEMPORARY_ENTITLEMENT_GRANT', 'CANCELLATION', 'BILLING_ISSUE']);

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('Método no permitido', { status: 405 });
  if (!SECRETO || req.headers.get('Authorization') !== `Bearer ${SECRETO}`) return new Response('No autorizado', { status: 401 });
  const { event: e } = await req.json();
  if (!e) return new Response('Sin evento', { status: 400 });
  if (e.entitlement_ids && !e.entitlement_ids.includes(DERECHO)) return new Response('Otro derecho, se ignora');

  // app_user_id es el id de Supabase (la app llama a Purchases.logIn con él). Los alias cubren transferencias.
  const ids: string[] = [e.app_user_id, ...(e.aliases ?? []), ...(e.transferred_to ?? [])].filter((x: string) => UUID.test(x ?? ''));
  if (ids.length === 0) return new Response('Usuario anónimo, se ignora');

  let fila: Record<string, unknown> | null = null;
  if (e.type === 'EXPIRATION') fila = { activa: false };
  else if (ACTIVAN.has(e.type)) fila = { activa: true, vence: e.expiration_at_ms ? new Date(e.expiration_at_ms).toISOString() : null, producto: e.product_id, tienda: e.store };
  if (!fila) return new Response(`Evento ${e.type} sin cambios`);

  for (const usuario of new Set(ids)) {
    const { error } = await sb.from('suscripciones').upsert({ usuario, ...fila, actualizado: new Date().toISOString() });
    if (error && !/foreign key/i.test(error.message)) return new Response(error.message, { status: 500 });
  }
  return new Response('ok');
});
