-- paket-IJ: Butulka V2 — "It xaltası".
--   * Xalta taxmaq: 200 kristal (bottle2_leash). Masadakı oyunçuya; sahib, moderatorlar və özünə olmaz.
--     Bir oyunçuya eyni vaxtda bir xalta; bir masada ən çox 3 xalta (bir nəfər bu həddə qədər istədiyi qədər taxa bilər).
--   * Xaltalı oyunçu başqasına xalta taxa bilməz; xaltadan çıxan kimi dərhal taxa bilər.
--   * Azad etmək (bottle2_unleash): xaltalı oyunçu özü 200 kristal və ya 400 ürək; başqası yalnız 200 kristal.
--     Xaltanı taxan özü aça bilməz.
--   * Xaltanı taxan masadan çıxsa: xalta silinir.
--     Xaltalı oyunçu masadan çıxsa: 30 dəqiqə gözlənilir; bu vaxtda qayıtsa və taxan masadadırsa xalta qalır, yoxsa silinir.
--   * Çat: 'leash' (taxdı) və 'unleashed' (azad etdi / özü qurtuldu).
-- Canlı bottle2_tick və bottle2_sync funksiyalarına yalnız sətir ƏLAVƏ olunur (yer tapılmasa heç nə dəyişmir).
-- SQL Editor-da Ctrl+A, Run. SONRA deploy.

create table if not exists public.bottle2_leashes (
  target uuid primary key,
  table_id bigint not null,
  by_user uuid not null,
  at timestamptz not null default now(),
  left_at timestamptz            -- xaltalı oyunçu masadan çıxan an (qayıdanda null)
);
alter table public.bottle2_leashes enable row level security; -- yalnız SECURITY DEFINER funksiyalar işlədir

-- Köhnə 5 saniyəlik gözləmə (əvvəlki versiya işlədilibsə) silinir
drop trigger if exists bottle2_leash_freed_mark on public.bottle2_leashes;
drop function if exists public.bottle2_leash_freed_mark();
drop table if exists public.bottle2_leash_freed;

-- Xalta taxmaq (200 kristal)
create or replace function public.bottle2_leash(p_to uuid)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare uid uuid := auth.uid(); mine bigint; hid boolean; left_c int;
begin
  if uid is null or p_to is null or p_to = uid then return jsonb_build_object('error', 'bad'); end if;
  if exists (select 1 from admins where user_id = p_to) then return jsonb_build_object('error', 'staff'); end if;
  select table_id, seat < 0 into mine, hid from bottle2_seats where user_id = uid;
  if mine is null or hid or not exists (select 1 from bottle2_seats where user_id = p_to and table_id = mine and seat >= 0) then
    return jsonb_build_object('error', 'bad');
  end if;
  perform pg_advisory_xact_lock(7003, mine::int);
  if exists (select 1 from bottle2_leashes where target = uid) then
    return jsonb_build_object('error', 'leashed');
  end if;
  if exists (select 1 from bottle2_leashes where target = p_to) then return jsonb_build_object('error', 'already'); end if;
  if (select count(*) from bottle2_leashes where table_id = mine) >= 3 then return jsonb_build_object('error', 'full'); end if;
  insert into bottle2_wallets (user_id) values (uid) on conflict do nothing;
  update bottle2_wallets set crystals = crystals - 200 where user_id = uid and crystals >= 200 returning crystals into left_c;
  if left_c is null then return jsonb_build_object('error', 'crystals'); end if;
  insert into bottle2_leashes (target, table_id, by_user) values (p_to, mine, uid);
  insert into bottle2_chat (table_id, user_id, to_user, kind) values (mine, uid, p_to, 'leash');
  return jsonb_build_object('crystals', left_c);
end $f$;

-- Azad etmək: özü (p_pay = 'crystals' 200 və ya 'hearts' 400), başqası yalnız 'crystals' 200
create or replace function public.bottle2_unleash(p_to uuid, p_pay text)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare uid uuid := auth.uid(); l bottle2_leashes; left_v int; self boolean;
begin
  if uid is null or p_to is null or p_pay not in ('crystals', 'hearts') then return jsonb_build_object('error', 'bad'); end if;
  select * into l from bottle2_leashes where target = p_to;
  if not found then return jsonb_build_object('error', 'gone'); end if;
  self := uid = p_to;
  if uid = l.by_user or (not self and p_pay = 'hearts') then return jsonb_build_object('error', 'bad'); end if;
  if not exists (select 1 from bottle2_seats where user_id = uid and table_id = l.table_id) then return jsonb_build_object('error', 'bad'); end if;
  perform pg_advisory_xact_lock(7003, l.table_id::int);
  delete from bottle2_leashes where target = p_to;
  if not found then return jsonb_build_object('error', 'gone'); end if;
  insert into bottle2_wallets (user_id) values (uid) on conflict do nothing;
  if p_pay = 'crystals' then
    update bottle2_wallets set crystals = crystals - 200 where user_id = uid and crystals >= 200 returning crystals into left_v;
  else
    update bottle2_wallets set hearts = hearts - 400 where user_id = uid and hearts >= 400 returning hearts into left_v;
  end if;
  if left_v is null then raise exception using message = 'pay_' || p_pay; end if; -- pul çatmır: xalta geri qayıdır (bütün dəyişiklik ləğv)
  insert into bottle2_chat (table_id, user_id, to_user, kind, body) values (l.table_id, uid, p_to, 'unleashed', case when self then 'self' end);
  return jsonb_build_object('ok', true,
    'crystals', (select crystals from bottle2_wallets where user_id = uid),
    'hearts', (select hearts from bottle2_wallets where user_id = uid));
exception when raise_exception then
  if sqlerrm in ('pay_crystals', 'pay_hearts') then return jsonb_build_object('error', substr(sqlerrm, 5)); end if;
  raise;
end $f$;

revoke all on function public.bottle2_leash(uuid), public.bottle2_unleash(uuid, text) from public, anon;
grant execute on function public.bottle2_leash(uuid), public.bottle2_unleash(uuid, text) to authenticated;

-- bottle2_tick: xaltanın masadan çıxma qaydaları
do $blk$
declare src text; anchor text := '  -- (paket-LY) a kicked player who left the table';
  add text := '  -- (paket-IJ) it xaltası: taxan masada deyilsə silinir; xaltalı 30 dəqiqədən çox masada yoxdursa silinir' || chr(10) ||
    '  delete from bottle2_leashes l where l.table_id = p_table and not exists (select 1 from bottle2_seats s where s.user_id = l.by_user and s.table_id = p_table);' || chr(10) ||
    '  delete from bottle2_leashes l where l.table_id = p_table and l.left_at < now() - interval ''30 minutes'';' || chr(10) ||
    '  update bottle2_leashes l set left_at = null where l.table_id = p_table and l.left_at is not null and exists (select 1 from bottle2_seats s where s.user_id = l.target and s.table_id = p_table);' || chr(10) ||
    '  update bottle2_leashes l set left_at = now() where l.table_id = p_table and l.left_at is null and not exists (select 1 from bottle2_seats s where s.user_id = l.target and s.table_id = p_table);' || chr(10);
begin
  src := pg_get_functiondef('public.bottle2_tick(bigint)'::regprocedure);
  if position('(paket-IJ)' in src) > 0 then raise notice 'bottle2_tick artıq yenilənib';
  else
    if (length(src) - length(replace(src, anchor, ''))) / length(anchor) <> 1 then raise exception 'bottle2_tick: yer tapılmadı, heç nə dəyişmədi'; end if;
    execute replace(src, anchor, add || anchor);
  end if;
end $blk$;

-- bottle2_sync: hər oyunçuya 'leash' (kim taxıb) — masada olanda
do $blk$
declare src text; anchor text := '        ''kicked'', (select jsonb_build_object(';
  add text := '        ''leash'', (select jsonb_build_object(''by'', ll.by_user) from bottle2_leashes ll where ll.target = s.user_id and ll.table_id = tid and ll.left_at is null), -- (paket-IJ)' || chr(10);
begin
  src := pg_get_functiondef('public.bottle2_sync(bigint)'::regprocedure);
  if position('(paket-IJ)' in src) > 0 then raise notice 'bottle2_sync artıq yenilənib';
  else
    if (length(src) - length(replace(src, anchor, ''))) / length(anchor) <> 1 then raise exception 'bottle2_sync: yer tapılmadı, heç nə dəyişmədi'; end if;
    execute replace(src, anchor, add || anchor);
  end if;
end $blk$;

-- Yoxlama: hamısı true olmalıdır
select to_regclass('public.bottle2_leashes') is not null as cedvel,
       to_regprocedure('public.bottle2_leash(uuid)') is not null and to_regprocedure('public.bottle2_unleash(uuid,text)') is not null as funksiyalar,
       position('(paket-IJ)' in pg_get_functiondef('public.bottle2_tick(bigint)'::regprocedure)) > 0 as tick_yenilenib,
       position('(paket-IJ)' in pg_get_functiondef('public.bottle2_sync(bigint)'::regprocedure)) > 0 as sync_yenilenib;
