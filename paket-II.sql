-- paket-II: Butulka V2 "Crystal" market.
--  * Kristal paketləri sayt balansından (wallets.balance, coin; 100 coin = 1 ₼):
--      10 000 = 15 ₼, 30 000 = 45 ₼, 50 000 = 75 ₼ (+1 ay Enigma), 80 000 = 120 ₼, 150 000 = 150 ₼, 310 000 = 290 ₼
--  * Ürək paketləri kristalla:
--      12 000 ❤ = 10 000 💎, 36 000 = 30 000, 60 000 = 50 000, 100 000 = 80 000, 170 000 = 150 000, 360 000 = 310 000
--  * Saatlıq bonus: hər saat 400 ❤ + 100 💎 (əvvəl 250 ❤).
--  * Bonus market ləğv: bottle2_buy_effect artıq satmır. Alınmış Enigma bitənə qədər işləyir.
-- Ctrl+A, Run. Təkrar işlətmək olar.

create table if not exists public.bottle2_crystal_buys (
  id bigserial primary key,
  user_id uuid not null,
  crystals int not null,
  coins int not null default 0,      -- kristal paketi: ödənən coin
  hearts int not null default 0,     -- ürək paketi: alınan ürək (kristalla)
  created_at timestamptz not null default now()
);
alter table public.bottle2_crystal_buys enable row level security;

-- 1) Kristal paketi (sayt balansı ilə)
create or replace function public.bottle2_buy_crystals(p_crystals integer)
 returns jsonb
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
declare uid uuid := auth.uid(); cost int; bal int; left_c int; ex timestamptz;
begin
  if uid is null then return jsonb_build_object('error', 'bad'); end if;
  cost := case p_crystals
    when 10000 then 1500 when 30000 then 4500 when 50000 then 7500
    when 80000 then 12000 when 150000 then 15000 when 310000 then 29000 end;
  if cost is null then return jsonb_build_object('error', 'bad'); end if;
  update wallets set balance = balance - cost where user_id = uid and balance >= cost returning balance into bal;
  if bal is null then return jsonb_build_object('error', 'balance', 'need', cost); end if;
  insert into bottle2_wallets (user_id) values (uid) on conflict do nothing;
  update bottle2_wallets set crystals = least(crystals::bigint + p_crystals, 2000000000)::int where user_id = uid returning crystals into left_c;
  if p_crystals = 50000 then
    insert into bottle2_effects (user_id, effect, expires_at) values (uid, 'enigma', now() + interval '1 month')
      on conflict (user_id, effect) do update set expires_at = greatest(bottle2_effects.expires_at, now()) + interval '1 month'
      returning expires_at into ex;
  end if;
  insert into bottle2_crystal_buys (user_id, crystals, coins) values (uid, p_crystals, cost);
  return jsonb_build_object('crystals', left_c, 'balance', bal, 'enigma_until', ex);
end $function$;

-- 2) Ürək paketi (kristal ilə)
create or replace function public.bottle2_buy_hearts_crystals(p_hearts integer)
 returns jsonb
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
declare uid uuid := auth.uid(); cost int; left_c int; left_h int;
begin
  if uid is null then return jsonb_build_object('error', 'bad'); end if;
  cost := case p_hearts
    when 12000 then 10000 when 36000 then 30000 when 60000 then 50000
    when 100000 then 80000 when 170000 then 150000 when 360000 then 310000 end;
  if cost is null then return jsonb_build_object('error', 'bad'); end if;
  insert into bottle2_wallets (user_id) values (uid) on conflict do nothing;
  update bottle2_wallets set crystals = crystals - cost where user_id = uid and crystals >= cost returning crystals into left_c;
  if left_c is null then return jsonb_build_object('error', 'crystals', 'need', cost); end if;
  update bottle2_wallets set hearts = least(hearts::bigint + p_hearts, 2000000000)::int where user_id = uid returning hearts into left_h;
  insert into bottle2_crystal_buys (user_id, crystals, hearts) values (uid, -cost, p_hearts);
  return jsonb_build_object('hearts', left_h, 'crystals', left_c);
end $function$;

-- 3) Saatlıq bonus: 400 ❤ + 100 💎 (paket-II)
create or replace function public.bottle2_active_claim(p_level integer)
 returns integer
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
declare uid uuid := auth.uid(); w bottle2_wallets; done int; left_h int;
begin
  if uid is null or p_level <> 5 then return -1; end if;
  select * into w from bottle2_wallets where user_id = uid for update;
  if not found or w.active_day is distinct from (now() at time zone 'Asia/Baku')::date then return -3; end if;
  done := greatest(w.active_claimed >> 4, case when (w.active_claimed & 8) <> 0 then 1 else 0 end);
  if done >= 12 then return -2; end if;
  if w.active_secs < (done + 1) * 3600 then return -3; end if;
  update bottle2_wallets set hearts = hearts + 400, crystals = least(crystals::bigint + 100, 2000000000)::int,
      active_claimed = (active_claimed & 15) + ((done + 1) << 4)
    where user_id = uid returning hearts into left_h;
  return left_h;
end $function$;

-- 4) Bonus market ləğv (paket-II): effekt satılmır
create or replace function public.bottle2_buy_effect(p_effect text)
 returns jsonb
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
begin
  return jsonb_build_object('error', 'closed');
end $function$;

revoke all on function public.bottle2_buy_crystals(integer) from public, anon;
revoke all on function public.bottle2_buy_hearts_crystals(integer) from public, anon;
grant execute on function public.bottle2_buy_crystals(integer) to authenticated;
grant execute on function public.bottle2_buy_hearts_crystals(integer) to authenticated;

-- Yoxlama
select
  exists (select 1 from pg_proc where proname = 'bottle2_buy_crystals') as kristal_alis,
  exists (select 1 from pg_proc where proname = 'bottle2_buy_hearts_crystals') as urek_kristalla,
  (select pg_get_functiondef('public.bottle2_active_claim(integer)'::regprocedure) like '%hearts + 400, crystals%') as saatliq_400_100,
  (select pg_get_functiondef('public.bottle2_buy_effect(text)'::regprocedure) like '%closed%') as bonus_market_bagli;
