-- paket-IH: Butulka V2 — yeni kristal səviyyə cədvəli (1–60) və 60 VIP qaydaları.
--   1) Yeni qiymətlər (hər rəqəm = əvvəlki səviyyədən sonra keçmək üçün xərclənən kristal; sayğac hər keçiddə sıfırlanır).
--      58: 4 000 000 💎 + 500 000 ❤, 59: 4 000 000 💎 + 550 000 ❤ (ürək = ürəklə göndərilən hədiyyələr, həmin səviyyədə olarkən).
--      60: 5 000 000 💎 — son səviyyə.
--   2) Mövcud oyunçuların səviyyəsi ümumi xərclədikləri kristala görə YENİ cədvəllə yenidən hesablanır
--      (keçmiş ürək xərci məlum olmadığından 57-dən yuxarı qalxmır).
--   3) 60 VIP: giriş elanı olduğu kimi qalır (60 dəqiqə qaydası); gündəlik 3 000 💎 "Götür" düyməsi ilə (bottle2_vip_daily);
--      hər ayın 1-i (Bakı) keçən ay 200 000 💎-dan az xərcləyən 60 → 59 düşür; sonra 200 000 💎 xərcləyəndə yenidən 60.
-- bottle2_gifter_chat funksiyası tam yenilənir (hesablanan kristal hədiyyələri siyahısı eynidir + ürək hədiyyələri).
-- SQL Editor-da Ctrl+A, Run. SONRA deploy.

-- 0) Yoxlama: canlı səviyyə funksiyası gözlədiyimiz formadadırsa davam et
do $chk$
declare src text := pg_get_functiondef('public.bottle2_gifter_chat()'::regprocedure);
begin
  if position('melekdoyusu' in src) = 0 or position('bottle2_gifter_levels' in src) = 0 or position('''lvl_up''' in src) = 0 then
    raise exception 'bottle2_gifter_chat gözlənilən formada deyil, heç nə dəyişmədi. paket-IH-bax.sql nəticəsini göndərin.';
  end if;
end $chk$;

-- 1) Yeni sütunlar
alter table public.bottle2_gifter_levels add column if not exists need_hearts bigint not null default 0;
alter table public.bottle2_gifter add column if not exists hprog bigint not null default 0;        -- bu səviyyədə ürəklə göndərilən hədiyyələr
alter table public.bottle2_gifter add column if not exists month_key text;                         -- 'YYYY-MM' (Bakı)
alter table public.bottle2_gifter add column if not exists month_spent bigint not null default 0;  -- həmin ayda xərclənən kristal
alter table public.bottle2_gifter add column if not exists demoted boolean not null default false; -- 60-dan 59-a aylıq qaydaya görə düşüb
alter table public.bottle2_gifter add column if not exists daily_at date;                          -- gündəlik 3000 💎 son götürülən gün (Bakı)

-- 2) Yeni həddlər
insert into public.bottle2_gifter_levels (level, need, need_hearts) values
  (2, 3000, 0), (3, 5000, 0), (4, 8000, 0), (5, 10000, 0), (6, 12000, 0), (7, 15000, 0), (8, 20000, 0), (9, 25000, 0), (10, 30000, 0),
  (11, 35000, 0), (12, 40000, 0), (13, 45000, 0), (14, 50000, 0), (15, 55000, 0), (16, 60000, 0), (17, 70000, 0), (18, 80000, 0), (19, 90000, 0), (20, 100000, 0),
  (21, 120000, 0), (22, 140000, 0), (23, 160000, 0), (24, 180000, 0), (25, 200000, 0), (26, 220000, 0), (27, 240000, 0), (28, 260000, 0), (29, 280000, 0), (30, 330000, 0),
  (31, 360000, 0), (32, 390000, 0), (33, 430000, 0), (34, 470000, 0), (35, 520000, 0), (36, 570000, 0), (37, 620000, 0), (38, 700000, 0), (39, 780000, 0), (40, 880000, 0),
  (41, 990000, 0), (42, 1000000, 0), (43, 1100000, 0), (44, 1200000, 0), (45, 1300000, 0), (46, 1400000, 0), (47, 1500000, 0), (48, 1600000, 0), (49, 1700000, 0), (50, 2000000, 0),
  (51, 2200000, 0), (52, 2400000, 0), (53, 2600000, 0), (54, 2800000, 0), (55, 3000000, 0), (56, 3300000, 0), (57, 4000000, 0),
  (58, 4000000, 500000), (59, 4000000, 550000), (60, 5000000, 0)
on conflict (level) do update set need = excluded.need, need_hearts = excluded.need_hearts;
delete from public.bottle2_gifter_levels where level > 60 or level < 2;

-- 3) Səviyyə sayğacı: kristal hədiyyələr (əvvəlki siyahı) + ürək hədiyyələri (yalnız 58/59 şərti üçün)
create or replace function public.bottle2_gifter_chat()
returns trigger language plpgsql security definer set search_path to 'public' as $$
declare amount bigint := 0; hearts bigint := 0; g bottle2_gifter; lv int; prog bigint; hp bigint; need bigint; needh bigint; old_lv int; mk text; dem boolean;
begin
  if new.user_id is null then return new; end if;
  if new.kind in ('arkana', 'kralaslan', 'kingaslan', 'surprizqutu', 'kicikdost', 'buludpisik', 'qarbebiri', 'arfaperisi', 'kosmikgul', 'goybalina', 'pegas', 'alovejdaha', 'kralayi', 'melekdoyusu') then
    amount := case when coalesce(new.body, '') ~ '^[0-9]{1,9}$' then new.body::bigint else 0 end;
  elsif new.kind = 'gift' and new.to_user is not null then -- (paket-IH) ürəklə göndərilən hədiyyə
    hearts := coalesce((select price from bottle2_gift_prices where gift = new.body), 0);
  end if;
  if amount <= 0 and hearts <= 0 then return new; end if;
  -- ürək yalnız 57 və 58-ci səviyyədə lazımdır: başqa vaxt heç nə yazmırıq
  if amount <= 0 and not exists (select 1 from bottle2_gifter where user_id = new.user_id and level in (57, 58) and not demoted) then return new; end if;
  insert into bottle2_gifter (user_id) values (new.user_id) on conflict do nothing;
  select * into g from bottle2_gifter where user_id = new.user_id for update;
  mk := to_char(now() at time zone 'Asia/Baku', 'YYYY-MM');
  lv := g.level; old_lv := lv; prog := g.progress + amount; hp := g.hprog + hearts; dem := g.demoted;
  if dem then
    -- aylıq qaydaya görə 59-a düşüb: 200 000 💎 xərcləyəndə yenidən 60
    if prog >= 200000 then lv := 60; prog := 0; hp := 0; dem := false; end if;
  else
    loop
      select l.need, l.need_hearts into need, needh from bottle2_gifter_levels l where l.level = lv + 1;
      exit when need is null or prog < need or hp < needh;
      prog := prog - need;
      hp := 0; -- ürək sayğacı hər keçiddə sıfırlanır
      lv := lv + 1;
    end loop;
  end if;
  update bottle2_gifter set level = lv, progress = prog, hprog = hp, demoted = dem, spent = spent + amount,
    month_spent = case when month_key = mk then month_spent + amount else amount end, month_key = mk, updated_at = now()
  where user_id = new.user_id;
  if lv > old_lv then
    insert into bottle2_chat (table_id, user_id, kind, body)
    values (new.table_id, new.user_id, 'lvl_up', lv::text || ':' || coalesce((select l.need from bottle2_gifter_levels l where l.level = lv + 1) - prog, 0)::text);
  end if;
  return new;
end $$;
revoke all on function public.bottle2_gifter_chat() from public, anon, authenticated;

-- 4) Mövcud oyunçular: ümumi kristal xərcinə (spent) görə yeni cədvəllə yenidən hesablama (57-dən yuxarı yox)
drop table if exists ih_before;
create temporary table ih_before as select user_id, level from public.bottle2_gifter;
do $re$
declare r record; lv int; prog bigint; need bigint;
begin
  for r in select user_id, spent from public.bottle2_gifter loop
    lv := 1; prog := r.spent;
    loop
      select l.need into need from public.bottle2_gifter_levels l where l.level = lv + 1;
      exit when need is null or prog < need or lv >= 57;
      prog := prog - need; lv := lv + 1;
    end loop;
    update public.bottle2_gifter set level = lv, progress = prog, hprog = 0, demoted = false where user_id = r.user_id;
  end loop;
end $re$;

-- 5) Gündəlik 3 000 💎 (yalnız 60 VIP, gündə bir dəfə, Bakı günü)
create or replace function public.bottle2_vip_daily(p_take boolean default false)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare uid uuid := auth.uid(); g bottle2_gifter; today date := (now() at time zone 'Asia/Baku')::date; left_c int;
begin
  if uid is null then return jsonb_build_object('error', 'bad'); end if;
  select * into g from bottle2_gifter where user_id = uid for update;
  if not found or g.level < 60 then return jsonb_build_object('can', false, 'error', 'level'); end if;
  if g.daily_at = today then return jsonb_build_object('can', false, 'error', 'taken'); end if;
  if not p_take then return jsonb_build_object('can', true); end if;
  update bottle2_gifter set daily_at = today where user_id = uid;
  insert into bottle2_wallets (user_id) values (uid) on conflict do nothing;
  update bottle2_wallets set crystals = crystals + 3000 where user_id = uid returning crystals into left_c;
  return jsonb_build_object('can', false, 'ok', true, 'crystals', left_c);
end $$;
grant execute on function public.bottle2_vip_daily(boolean) to authenticated;

-- 6) Aylıq yoxlama: hər ayın 1-i (Bakı) keçən ay 200 000 💎-dan az xərcləyən 60 → 59
create table if not exists public.bottle2_gifter_month_done (month text primary key, at timestamptz not null default now());
alter table public.bottle2_gifter_month_done enable row level security;
create or replace function public.bottle2_gifter_month()
returns void language plpgsql security definer set search_path to 'public' as $$
declare baku timestamp := now() at time zone 'Asia/Baku'; prev text;
begin
  if extract(day from baku) <> 1 then return; end if;
  prev := to_char(baku - interval '1 day', 'YYYY-MM');
  insert into bottle2_gifter_month_done (month) values (prev) on conflict do nothing;
  if not found then return; end if; -- bu ay artıq yoxlanıb
  update bottle2_gifter set level = 59, progress = 0, hprog = 0, demoted = true, updated_at = now()
  where level >= 60 and not (month_key = prev and month_spent >= 200000);
end $$;
revoke all on function public.bottle2_gifter_month() from public, anon, authenticated;
select cron.unschedule(jobid) from cron.job where jobname = 'v2-gifter-month';
select cron.schedule('v2-gifter-month', '*/15 * * * *', 'select public.bottle2_gifter_month()');

-- Yoxlama
select (select count(*) from public.bottle2_gifter_levels) as hedd_sayi_59,
       (select need from public.bottle2_gifter_levels where level = 60) as lv60_5000000,
       (select need_hearts from public.bottle2_gifter_levels where level = 59) as lv59_urek_550000,
       position('(paket-IH)' in pg_get_functiondef('public.bottle2_gifter_chat()'::regprocedure)) > 0 as seviyye_funksiyasi,
       exists (select 1 from cron.job where jobname = 'v2-gifter-month') as ayliq_cron,
       (select string_agg(b.level || '→' || g.level || ' (' || coalesce(p.name, '?') || ')', ', ' order by b.level desc)
          from ih_before b join public.bottle2_gifter g on g.user_id = b.user_id left join public.profiles p on p.id = b.user_id
          where b.level <> g.level) as deyisen_seviyyeler;
