-- Appriete: cuentas, cupos del plan gratis y suscripciones.
-- Se ejecuta una vez en el SQL Editor de Supabase (o con `supabase db push`).

-- Vehículos usados por mes en el plan gratis.
create table if not exists public.desbloqueos (
  usuario uuid not null references auth.users (id) on delete cascade,
  vehiculo text not null,
  mes text not null,               -- AAAA-MM en hora de Chile
  creado timestamptz not null default now(),
  primary key (usuario, vehiculo, mes)
);

-- Estado de la suscripción, que escribe el webhook de RevenueCat.
create table if not exists public.suscripciones (
  usuario uuid primary key references auth.users (id) on delete cascade,
  activa boolean not null default false,
  producto text,
  tienda text,
  vence timestamptz,
  actualizado timestamptz not null default now()
);

alter table public.desbloqueos enable row level security;
alter table public.suscripciones enable row level security;

-- Cada usuario solo puede leer lo suyo. Nadie escribe directo: se usa usar_vehiculo() y el webhook.
drop policy if exists "leer mis desbloqueos" on public.desbloqueos;
create policy "leer mis desbloqueos" on public.desbloqueos for select to authenticated using (usuario = auth.uid());
drop policy if exists "leer mi suscripcion" on public.suscripciones;
create policy "leer mi suscripcion" on public.suscripciones for select to authenticated using (usuario = auth.uid());

create or replace function public.mes_chile() returns text
language sql stable as $$ select to_char(now() at time zone 'America/Santiago', 'YYYY-MM') $$;

create or replace function public.es_pro(uid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from suscripciones s where s.usuario = uid and s.activa and (s.vence is null or s.vence > now()))
$$;

-- Estado del plan del usuario que llama.
create or replace function public.mi_estado() returns json
language plpgsql stable security definer set search_path = public as $$
declare uid uuid := auth.uid(); m text := mes_chile();
begin
  if uid is null then raise exception 'sin_sesion'; end if;
  return json_build_object(
    'pro', es_pro(uid),
    'vence', (select vence from suscripciones where usuario = uid),
    'mes', m,
    'usados', coalesce((select json_agg(vehiculo order by creado) from desbloqueos where usuario = uid and mes = m), '[]'::json)
  );
end $$;

-- Gasta un cupo del mes en un vehículo (si ya estaba usado o es Pro, no gasta nada).
create or replace function public.usar_vehiculo(vid text) returns void
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); m text := mes_chile(); usados int; limite constant int := 3;
begin
  if uid is null then raise exception 'sin_sesion'; end if;
  if length(vid) = 0 or length(vid) > 80 then raise exception 'vehiculo_invalido'; end if;
  if exists (select 1 from desbloqueos where usuario = uid and vehiculo = vid and mes = m) then return; end if;
  if not es_pro(uid) then
    perform pg_advisory_xact_lock(hashtext(uid::text));
    select count(*) into usados from desbloqueos where usuario = uid and mes = m;
    if usados >= limite then raise exception 'limite_mes'; end if;
  end if;
  insert into desbloqueos (usuario, vehiculo, mes) values (uid, vid, m) on conflict do nothing;
end $$;

-- Borra la cuenta del usuario que llama y, en cascada, sus datos. Lo exige Apple.
create or replace function public.borrar_mi_cuenta() returns void
language plpgsql security definer set search_path = public, auth as $$
begin
  if auth.uid() is null then raise exception 'sin_sesion'; end if;
  delete from auth.users where id = auth.uid();
end $$;

revoke all on function public.usar_vehiculo(text), public.mi_estado(), public.borrar_mi_cuenta(), public.es_pro(uuid) from public, anon;
grant execute on function public.usar_vehiculo(text), public.mi_estado(), public.borrar_mi_cuenta() to authenticated;
