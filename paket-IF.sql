-- paket-IF: Butulka V2 — "Zəncir + Kəlbətin".
--   * Dəst: 1 zəncir + 1 kəlbətin = 500 kristal və ya 950 ürək (bottle2_chain_buy).
--   * Zəncir masadakı oyunçuya vurulur (sahib, moderatorlar və özünə olmaz; VIP+ masa sahibinə olar).
--     Zəncirli oyunçuya xilas olunana qədər yeni zəncir vurulmur.
--   * 45 saniyə: zəncirli oyunçu özü və ya masadakı başqası (zəncir vurandan başqa) kəlbətinlə qıra bilər.
--   * Vaxt bitsə: masadan atılır, HƏMİN masaya 45 dəqiqə qayıda bilmir. Masadan qaçsa da eyni.
-- Əşyalar bottle2_items cədvəlində saxlanılır (kind = 'chain' / 'cutter').
-- Canlı bottle2_tick və bottle2_sync funksiyalarına yalnız sətir ƏLAVƏ olunur (yer tapılmasa heç nə dəyişmir).
-- SQL Editor-da Ctrl+A, Run. SONRA deploy.

create table if not exists public.bottle2_chains (
  target uuid primary key,
  table_id bigint not null,
  by_user uuid not null,
  at timestamptz not null default now()
);
alter table public.bottle2_chains enable row level security; -- yalnız SECURITY DEFINER funksiyalar işlədir

-- Çantamdakı zəncir və kəlbətin sayı
create or replace function public.bottle2_chain_items()
returns jsonb language sql stable security definer set search_path to 'public' as $f$
  select jsonb_build_object(
    'chain', coalesce((select count from bottle2_items where user_id = auth.uid() and kind = 'chain'), 0),
    'cutter', coalesce((select count from bottle2_items where user_id = auth.uid() and kind = 'cutter'), 0),
    'crystals', coalesce((select crystals from bottle2_wallets where user_id = auth.uid()), 0),
    'hearts', coalesce((select hearts from bottle2_wallets where user_id = auth.uid()), 0));
$f$;

-- Dəst almaq: p_pay = 'crystals' (500) və ya 'hearts' (950)
create or replace function public.bottle2_chain_buy(p_pay text)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare uid uuid := auth.uid(); left_v int;
begin
  if uid is null or p_pay not in ('crystals', 'hearts') then return jsonb_build_object('error', 'bad'); end if;
  insert into bottle2_wallets (user_id) values (uid) on conflict do nothing;
  if p_pay = 'crystals' then
    update bottle2_wallets set crystals = crystals - 500 where user_id = uid and crystals >= 500 returning crystals into left_v;
  else
    update bottle2_wallets set hearts = hearts - 950 where user_id = uid and hearts >= 950 returning hearts into left_v;
  end if;
  if left_v is null then return jsonb_build_object('error', p_pay); end if;
  insert into bottle2_items (user_id, kind, count) values (uid, 'chain', 1) on conflict (user_id, kind) do update set count = bottle2_items.count + 1;
  insert into bottle2_items (user_id, kind, count) values (uid, 'cutter', 1) on conflict (user_id, kind) do update set count = bottle2_items.count + 1;
  return public.bottle2_chain_items();
end $f$;

-- Zəncir vurmaq
create or replace function public.bottle2_chain(p_to uuid)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare uid uuid := auth.uid(); mine bigint; hid boolean; left_c int;
begin
  if uid is null or p_to is null or p_to = uid then return jsonb_build_object('error', 'bad'); end if;
  if exists (select 1 from admins where user_id = p_to) then return jsonb_build_object('error', 'staff'); end if;
  select table_id, seat < 0 into mine, hid from bottle2_seats where user_id = uid;
  if mine is null or hid or not exists (select 1 from bottle2_seats where user_id = p_to and table_id = mine and seat >= 0) then
    return jsonb_build_object('error', 'bad');
  end if;
  perform pg_advisory_xact_lock(7002, mine::int);
  if exists (select 1 from bottle2_chains where target = p_to) then return jsonb_build_object('error', 'already'); end if;
  update bottle2_items set count = count - 1 where user_id = uid and kind = 'chain' and count > 0 returning count into left_c;
  if left_c is null then return jsonb_build_object('error', 'nochain'); end if;
  insert into bottle2_chains (target, table_id, by_user) values (p_to, mine, uid);
  insert into bottle2_chat (table_id, user_id, to_user, kind) values (mine, uid, p_to, 'chain');
  return public.bottle2_chain_items();
end $f$;

-- Kəlbətinlə zənciri qırmaq (özünü və ya masadakı başqasını)
create or replace function public.bottle2_unchain(p_to uuid)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare uid uuid := auth.uid(); c bottle2_chains; left_c int;
begin
  if uid is null or p_to is null then return jsonb_build_object('error', 'bad'); end if;
  select * into c from bottle2_chains where target = p_to;
  if not found then return jsonb_build_object('error', 'gone'); end if;
  if uid = c.by_user then return jsonb_build_object('error', 'bad'); end if;
  if not exists (select 1 from bottle2_seats where user_id = uid and table_id = c.table_id) then return jsonb_build_object('error', 'bad'); end if;
  perform pg_advisory_xact_lock(7002, c.table_id::int);
  update bottle2_items set count = count - 1 where user_id = uid and kind = 'cutter' and count > 0 returning count into left_c;
  if left_c is null then return jsonb_build_object('error', 'nocutter'); end if;
  delete from bottle2_chains where target = p_to;
  if not found then
    update bottle2_items set count = count + 1 where user_id = uid and kind = 'cutter'; -- başqası artıq qırıb: kəlbətin geri
    return jsonb_build_object('error', 'gone');
  end if;
  insert into bottle2_chat (table_id, user_id, to_user, kind, body) values (c.table_id, uid, p_to, 'unchained', case when uid = p_to then 'self' end);
  return public.bottle2_chain_items();
end $f$;

grant execute on function public.bottle2_chain_items(), public.bottle2_chain_buy(text), public.bottle2_chain(uuid), public.bottle2_unchain(uuid) to authenticated;

-- bottle2_tick: vaxtı bitən (və ya masadan qaçan) zəncirli oyunçu atılır + 45 dəq həmin masaya qadağa
do $blk$
declare src text; anchor text := '  -- (paket-LY) a kicked player who left the table';
  add text := '  -- (paket-IF) zəncir: masadan qaçan və ya 45 saniyədə xilas olunmayan oyunçu atılır, həmin masaya 45 dəqiqə qadağa' || chr(10) ||
    '  for k in select * from bottle2_chains where table_id = p_table and (at < now() - interval ''45 seconds'' or not exists (select 1 from bottle2_seats s where s.user_id = bottle2_chains.target and s.table_id = p_table)) loop' || chr(10) ||
    '    delete from bottle2_seats where table_id = p_table and user_id = k.target;' || chr(10) ||
    '    insert into bottle2_bans (user_id, table_id, until) values (k.target, p_table, now() + interval ''45 minutes'') on conflict (user_id, table_id) do update set until = greatest(bottle2_bans.until, excluded.until);' || chr(10) ||
    '    insert into bottle2_chat (table_id, user_id, to_user, kind) values (p_table, k.by_user, k.target, ''chained_out'');' || chr(10) ||
    '    delete from bottle2_chains where target = k.target;' || chr(10) ||
    '  end loop;' || chr(10);
begin
  src := pg_get_functiondef('public.bottle2_tick(bigint)'::regprocedure);
  if position('(paket-IF)' in src) > 0 then raise notice 'bottle2_tick artıq yenilənib';
  else
    if (length(src) - length(replace(src, anchor, ''))) / length(anchor) <> 1 then raise exception 'bottle2_tick: yer tapılmadı, heç nə dəyişmədi'; end if;
    execute replace(src, anchor, add || anchor);
  end if;
end $blk$;

-- bottle2_sync: hər oyunçuya 'chain' (kim vurub, nə vaxt) — təpikdəki 'kicked' kimi
do $blk$
declare src text; anchor text := '        ''kicked'', (select jsonb_build_object(';
  add text := '        ''chain'', (select jsonb_build_object(''by'', cc.by_user, ''at'', (extract(epoch from cc.at) * 1000)::bigint) from bottle2_chains cc where cc.target = s.user_id and cc.table_id = tid), -- (paket-IF)' || chr(10);
begin
  src := pg_get_functiondef('public.bottle2_sync(bigint)'::regprocedure);
  if position('(paket-IF)' in src) > 0 then raise notice 'bottle2_sync artıq yenilənib';
  else
    if (length(src) - length(replace(src, anchor, ''))) / length(anchor) <> 1 then raise exception 'bottle2_sync: yer tapılmadı, heç nə dəyişmədi'; end if;
    execute replace(src, anchor, add || anchor);
  end if;
end $blk$;

-- Yoxlama: hamısı true olmalıdır
select to_regclass('public.bottle2_chains') is not null as cedvel,
       to_regprocedure('public.bottle2_chain_buy(text)') is not null and to_regprocedure('public.bottle2_chain(uuid)') is not null
         and to_regprocedure('public.bottle2_unchain(uuid)') is not null and to_regprocedure('public.bottle2_chain_items()') is not null as funksiyalar,
       position('(paket-IF)' in pg_get_functiondef('public.bottle2_tick(bigint)'::regprocedure)) > 0 as tick_yenilenib,
       position('(paket-IF)' in pg_get_functiondef('public.bottle2_sync(bigint)'::regprocedure)) > 0 as sync_yenilenib;
