-- paket-IK: Butulka V2 — "Animasiya marketi".
--   * Enigma gəldi və Çobanyastığı yağışı yenidən satılır: hər biri 3000 kristal / 7 gün (uzatmaq: +7 gün).
--   * İkisi də varsa oyunçu birini "Aktiv et" ilə seçir (V1-dəki kimi 'chosen').
--   * bottle2_buy_effect (paket-II-də bağlanmışdı) yenidən açılır; bottle2_set_effect yeni.
-- SQL Editor-da Ctrl+A, Run. SONRA deploy. Təkrar işlətmək olar.

alter table public.bottle2_effects add column if not exists chosen boolean not null default false;

-- bir oyunçuda eyni effektdən bir sətir (təkrar varsa ən uzun müddətlisi qalır)
delete from public.bottle2_effects a using public.bottle2_effects b
 where a.user_id = b.user_id and a.effect = b.effect and (a.expires_at < b.expires_at or (a.expires_at = b.expires_at and a.ctid < b.ctid));
create unique index if not exists bottle2_effects_user_effect on public.bottle2_effects (user_id, effect);

create or replace function public.bottle2_buy_effect(p_effect text)
 returns jsonb language plpgsql security definer set search_path to 'public'
as $function$ declare uid uuid := auth.uid(); price int; c int; ex timestamptz; begin
  if uid is null then return jsonb_build_object('error', 'bad'); end if;
  if p_effect = 'enigma' then price := 3000;
  elsif p_effect = 'daisy' then price := 3000;
  else return jsonb_build_object('error', 'bad'); end if;
  insert into bottle2_wallets (user_id) values (uid) on conflict do nothing;
  update bottle2_wallets set crystals = crystals - price where user_id = uid and crystals >= price returning crystals into c;
  if not found then return jsonb_build_object('error', 'crystals'); end if;
  insert into bottle2_effects (user_id, effect, expires_at) values (uid, p_effect, now() + interval '7 days')
    on conflict (user_id, effect) do update set expires_at = greatest(bottle2_effects.expires_at, now()) + interval '7 days' returning expires_at into ex;
  return jsonb_build_object('crystals', c, 'expires_at', ex);
end $function$;

create or replace function public.bottle2_set_effect(p_effect text)
 returns jsonb language plpgsql security definer set search_path to 'public'
as $function$ declare uid uuid := auth.uid(); begin
  if uid is null then return jsonb_build_object('error', 'bad'); end if;
  if not exists (select 1 from bottle2_effects where user_id = uid and effect = p_effect and expires_at > now()) then
    return jsonb_build_object('error', 'none');
  end if;
  update bottle2_effects set chosen = (effect = p_effect) where user_id = uid;
  return jsonb_build_object('ok', true, 'effect', p_effect);
end $function$;

create or replace function public.bottle2_effect_of(p_user uuid)
 returns text language sql stable security definer set search_path to 'public'
as $function$ select effect from bottle2_effects where user_id = p_user and expires_at > now() order by chosen desc, expires_at desc limit 1 $function$;

create or replace function public.bottle2_effects_info()
 returns jsonb language sql security definer set search_path to 'public'
as $function$ select jsonb_build_object('crystals', coalesce((select crystals from bottle2_wallets where user_id = auth.uid()), 0), 'rate', 10, 'effects', coalesce((select jsonb_agg(jsonb_build_object('effect', effect, 'expires_at', expires_at, 'chosen', chosen)) from bottle2_effects where user_id = auth.uid() and expires_at > now()), '[]'::jsonb)) $function$;

revoke all on function public.bottle2_buy_effect(text), public.bottle2_set_effect(text) from public, anon;
grant execute on function public.bottle2_buy_effect(text), public.bottle2_set_effect(text) to authenticated;

-- Yoxlama: hamısı true olmalıdır
select (select pg_get_functiondef('public.bottle2_buy_effect(text)'::regprocedure) like '%daisy%3000%') as satis_acildi,
       to_regprocedure('public.bottle2_set_effect(text)') is not null as aktiv_et,
       exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'bottle2_effects' and column_name = 'chosen') as chosen_sutun;
