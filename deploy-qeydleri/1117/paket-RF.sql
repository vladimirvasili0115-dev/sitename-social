-- paket-RF: VIP+ masada səssiz — yeni qaydalar.
--  * Masa sahibi öz masasındakı oyunçunu 10 dəqiqəlik səssizə atır: 50 ❤ sahibin balansından çıxılır (ürəyi çatmırsa olmur).
--  * Səssiz 10 dəqiqədən sonra özü açılır. Sahib istəsə pulsuz əvvəl aça bilər.
--  * Səssizdəki oyunçu istədiyi an 100 ❤ ödəyib çıxa bilər (gözləmə yoxdur); 100 ❤ heç kimə getmir, silinir.
--  * Admin, moderator və @robot2_d68b səssizə atıla bilməz. Səssiz yalnız həmin masada keçərlidir.
-- Köhnə qayda (paket-OY): pulsuz, vaxtsız, 15 dəq sonra 100 💎. RE-dən sonra işlədin, SONRA saytı deploy edin.

-- 1) Sahib: səssizə at (p_on = true, 50 ❤) və ya aç (p_on = false, pulsuz).
--    Cavab: 'ok', 'hearts' (ürək çatmır), 'bad'.
drop function if exists public.bottle_plus_mute(uuid, boolean);
create function public.bottle_plus_mute(p_user uuid, p_on boolean)
returns text
language plpgsql
security definer
set search_path to 'public'
as $function$
declare uid uuid := auth.uid(); tid bigint; changed int;
begin
  if uid is null or p_user is null or p_user = uid or not (bottle_is_plus(uid) or exists (select 1 from bottle_tables pt where pt.plus_owner = uid and pt.permanent)) then return 'bad'; end if; -- (paket-IP)
  select s.table_id into tid from bottle_seats s join bottle_tables t on t.id = s.table_id where s.user_id = uid and t.plus_owner = uid;
  if tid is null or not exists (select 1 from bottle_seats where user_id = p_user and table_id = tid) then return 'bad'; end if;
  if exists (select 1 from admins where user_id = p_user) or p_user = 'd68bc84b-22b5-4bf3-a4e7-60b984e7855e'::uuid then return 'bad'; end if;
  -- vaxtı bitmiş səssiz yoxdur sayılır
  delete from bottle_mutes where table_id = tid and user_id = p_user and coalesce(at, now() - interval '1 hour') <= now() - interval '10 minutes';
  if p_on then
    if exists (select 1 from bottle_mutes where table_id = tid and user_id = p_user) then return 'ok'; end if;
    update bottle_wallets set hearts = hearts - 50 where user_id = uid and hearts >= 50;
    if not found then return 'hearts'; end if;
    insert into bottle_mutes (table_id, user_id, by_user, at) values (tid, p_user, uid, now()) on conflict do nothing;
    get diagnostics changed = row_count;
    -- masadakı hamı görsün: "susduruldu" xəbəri
    if changed > 0 then insert into bottle_chat (table_id, user_id, to_user, kind) values (tid, uid, p_user, 'muted'); end if;
  else
    delete from bottle_mutes where table_id = tid and user_id = p_user;
    get diagnostics changed = row_count;
    if changed > 0 then insert into bottle_chat (table_id, user_id, to_user, kind) values (tid, uid, p_user, 'unmuted'); end if;
  end if;
  return 'ok';
end $function$;

-- 2) Səssizdəki oyunçu: qalan saniyə və çıxış qiyməti (ürək). Vaxt bitibsə səssizi silir və null qaytarır.
create or replace function public.bottle_mute_info()
returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $function$
declare uid uuid := auth.uid(); tid bigint; m_at timestamptz;
begin
  if uid is null then return null; end if;
  select table_id into tid from bottle_seats where user_id = uid;
  if tid is null then return null; end if;
  select coalesce(at, now() - interval '1 hour') into m_at from bottle_mutes where table_id = tid and user_id = uid;
  if not found then return null; end if;
  if m_at + interval '10 minutes' <= now() then
    delete from bottle_mutes where table_id = tid and user_id = uid;
    return null;
  end if;
  return jsonb_build_object('left', ceil(extract(epoch from (m_at + interval '10 minutes' - now())))::int, 'price', 100);
end $function$;

-- 3) Səssizdəki oyunçu: 100 ❤ ödəyib dərhal çıxır (ürəklər silinir). Cavab: {hearts} və ya {error: 'hearts' | 'none' | 'bad'}.
create or replace function public.bottle_mute_pay()
returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $function$
declare uid uuid := auth.uid(); tid bigint; m_at timestamptz; c int;
begin
  if uid is null then return jsonb_build_object('error', 'bad'); end if;
  select table_id into tid from bottle_seats where user_id = uid;
  if tid is null then return jsonb_build_object('error', 'bad'); end if;
  select coalesce(at, now() - interval '1 hour') into m_at from bottle_mutes where table_id = tid and user_id = uid for update;
  if not found then return jsonb_build_object('error', 'none'); end if;
  if m_at + interval '10 minutes' <= now() then
    delete from bottle_mutes where table_id = tid and user_id = uid;
    return jsonb_build_object('error', 'none');
  end if;
  update bottle_wallets set hearts = hearts - 100 where user_id = uid and hearts >= 100 returning hearts into c;
  if not found then return jsonb_build_object('error', 'hearts'); end if;
  delete from bottle_mutes where table_id = tid and user_id = uid;
  insert into bottle_chat (table_id, user_id, to_user, kind) values (tid, uid, uid, 'restored');
  return jsonb_build_object('hearts', c);
end $function$;

-- 4) Çata yazmaq: səssiz yalnız 10 dəqiqə keçərlidir.
create or replace function public.bottle_say(p_text text, p_to uuid default null::uuid)
returns void
language plpgsql
security definer
set search_path to 'public'
as $function$
declare uid uuid := auth.uid(); tid bigint; clean text := left(btrim(coalesce(p_text, '')), 200); target uuid;
begin
  select table_id into tid from bottle_seats where user_id = uid;
  if tid is null or clean = '' then return; end if;
  if exists (select 1 from bottle_mutes where table_id = tid and user_id = uid and coalesce(at, now() - interval '1 hour') > now() - interval '10 minutes') then return; end if; -- (paket-RF) 10 dəq
  if exists (select 1 from bottle_chat_bans where user_id = uid and until > now()) then return; end if;
  if exists (select 1 from bottle_chat where table_id = tid and user_id = uid and kind = 'text' and created_at > now() - interval '1 second') then return; end if;
  if p_to is not null and p_to <> uid and exists (select 1 from bottle_seats where user_id = p_to and table_id = tid) then target := p_to; end if;
  insert into bottle_chat (table_id, user_id, to_user, body) values (tid, uid, target, clean);
  if target is not null then insert into bottle_mention_log (from_id, to_id) values (uid, target); end if; -- (paket-LO)
  delete from bottle_chat where table_id = tid and id < (select max(id) - 300 from bottle_chat where table_id = tid);
end $function$;

-- 5) Masa yoxlanışı (bottle_tick hər dəfə çağırır): vaxtı bitmiş səssizləri silir ki, masada hamı "açıldı" görsün.
create or replace function public.bottle_plus_check(p_table bigint)
returns void
language plpgsql
security definer
set search_path to 'public'
as $function$
begin
  if exists (select 1 from bottle_tables t where t.id = p_table and t.plus_owner is not null and not bottle_is_plus(t.plus_owner)) then
    update bottle_tables set plus_owner = null, plus_color = null, room_pass = null where id = p_table;
    delete from bottle_mutes where table_id = p_table;
  end if;
  delete from bottle_mutes where table_id = p_table and coalesce(at, now() - interval '1 hour') <= now() - interval '10 minutes'; -- (paket-RF)
end $function$;

-- ===== Butulka V2 (bottle2_*): eyni qaydalar =====

-- V2 ) Sahib: səssizə at (p_on = true, 50 ❤) və ya aç (p_on = false, pulsuz).
--    Cavab: 'ok', 'hearts' (ürək çatmır), 'bad'.
drop function if exists public.bottle2_plus_mute(uuid, boolean);
create function public.bottle2_plus_mute(p_user uuid, p_on boolean)
returns text
language plpgsql
security definer
set search_path to 'public'
as $function$
declare uid uuid := auth.uid(); tid bigint; changed int;
begin
  if uid is null or p_user is null or p_user = uid or not bottle2_is_plus(uid) then return 'bad'; end if;
  select s.table_id into tid from bottle2_seats s join bottle2_tables t on t.id = s.table_id where s.user_id = uid and t.plus_owner = uid;
  if tid is null or not exists (select 1 from bottle2_seats where user_id = p_user and table_id = tid) then return 'bad'; end if;
  if exists (select 1 from admins where user_id = p_user) or p_user = 'd68bc84b-22b5-4bf3-a4e7-60b984e7855e'::uuid then return 'bad'; end if;
  -- vaxtı bitmiş səssiz yoxdur sayılır
  delete from bottle2_mutes where table_id = tid and user_id = p_user and coalesce(at, now() - interval '1 hour') <= now() - interval '10 minutes';
  if p_on then
    if exists (select 1 from bottle2_mutes where table_id = tid and user_id = p_user) then return 'ok'; end if;
    update bottle2_wallets set hearts = hearts - 50 where user_id = uid and hearts >= 50;
    if not found then return 'hearts'; end if;
    insert into bottle2_mutes (table_id, user_id, by_user, at) values (tid, p_user, uid, now()) on conflict do nothing;
    get diagnostics changed = row_count;
    -- masadakı hamı görsün: "susduruldu" xəbəri
    if changed > 0 then insert into bottle2_chat (table_id, user_id, to_user, kind) values (tid, uid, p_user, 'muted'); end if;
  else
    delete from bottle2_mutes where table_id = tid and user_id = p_user;
    get diagnostics changed = row_count;
    if changed > 0 then insert into bottle2_chat (table_id, user_id, to_user, kind) values (tid, uid, p_user, 'unmuted'); end if;
  end if;
  return 'ok';
end $function$;

-- V2 ) Səssizdəki oyunçu: qalan saniyə və çıxış qiyməti (ürək). Vaxt bitibsə səssizi silir və null qaytarır.
create or replace function public.bottle2_mute_info()
returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $function$
declare uid uuid := auth.uid(); tid bigint; m_at timestamptz;
begin
  if uid is null then return null; end if;
  select table_id into tid from bottle2_seats where user_id = uid;
  if tid is null then return null; end if;
  select coalesce(at, now() - interval '1 hour') into m_at from bottle2_mutes where table_id = tid and user_id = uid;
  if not found then return null; end if;
  if m_at + interval '10 minutes' <= now() then
    delete from bottle2_mutes where table_id = tid and user_id = uid;
    return null;
  end if;
  return jsonb_build_object('left', ceil(extract(epoch from (m_at + interval '10 minutes' - now())))::int, 'price', 100);
end $function$;

-- V2 ) Səssizdəki oyunçu: 100 ❤ ödəyib dərhal çıxır (ürəklər silinir). Cavab: {hearts} və ya {error: 'hearts' | 'none' | 'bad'}.
create or replace function public.bottle2_mute_pay()
returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $function$
declare uid uuid := auth.uid(); tid bigint; m_at timestamptz; c int;
begin
  if uid is null then return jsonb_build_object('error', 'bad'); end if;
  select table_id into tid from bottle2_seats where user_id = uid;
  if tid is null then return jsonb_build_object('error', 'bad'); end if;
  select coalesce(at, now() - interval '1 hour') into m_at from bottle2_mutes where table_id = tid and user_id = uid for update;
  if not found then return jsonb_build_object('error', 'none'); end if;
  if m_at + interval '10 minutes' <= now() then
    delete from bottle2_mutes where table_id = tid and user_id = uid;
    return jsonb_build_object('error', 'none');
  end if;
  update bottle2_wallets set hearts = hearts - 100 where user_id = uid and hearts >= 100 returning hearts into c;
  if not found then return jsonb_build_object('error', 'hearts'); end if;
  delete from bottle2_mutes where table_id = tid and user_id = uid;
  insert into bottle2_chat (table_id, user_id, to_user, kind) values (tid, uid, uid, 'restored');
  return jsonb_build_object('hearts', c);
end $function$;

-- V2 ) Çata yazmaq: səssiz yalnız 10 dəqiqə keçərlidir.
create or replace function public.bottle2_say(p_text text, p_to uuid default null::uuid)
returns void
language plpgsql
security definer
set search_path to 'public'
as $function$
declare uid uuid := auth.uid(); tid bigint; clean text := left(btrim(coalesce(p_text, '')), 200); target uuid;
begin
  select table_id into tid from bottle2_seats where user_id = uid;
  if tid is null or clean = '' then return; end if;
  if exists (select 1 from bottle2_mutes where table_id = tid and user_id = uid and coalesce(at, now() - interval '1 hour') > now() - interval '10 minutes') then return; end if; -- (paket-RF) 10 dəq
  if exists (select 1 from bottle2_chat_bans where user_id = uid and until > now()) then return; end if;
  if exists (select 1 from bottle2_dynamite where user_id = uid) then return; end if; -- (paket-IC) susdurucu dinamit
  if exists (select 1 from bottle2_chat where table_id = tid and user_id = uid and kind = 'text' and created_at > now() - interval '1 second') then return; end if;
  if p_to is not null and p_to <> uid and exists (select 1 from bottle2_seats where user_id = p_to and table_id = tid) then target := p_to; end if;
  insert into bottle2_chat (table_id, user_id, to_user, body) values (tid, uid, target, clean);
  if target is not null then insert into bottle2_mention_log (from_id, to_id) values (uid, target); end if; -- (paket-LO)
  delete from bottle2_chat where table_id = tid and id < (select max(id) - 300 from bottle2_chat where table_id = tid);
end $function$;

-- V2 ) Masa yoxlanışı (bottle2_tick hər dəfə çağırır): vaxtı bitmiş səssizləri silir ki, masada hamı "açıldı" görsün.
create or replace function public.bottle2_plus_check(p_table bigint)
returns void
language plpgsql
security definer
set search_path to 'public'
as $function$
begin
  if exists (select 1 from bottle2_tables t where t.id = p_table and t.plus_owner is not null and not bottle2_is_plus(t.plus_owner)) then
    update bottle2_tables set plus_owner = null, plus_color = null, room_pass = null where id = p_table;
    delete from bottle2_mutes where table_id = p_table;
  end if;
  delete from bottle2_mutes where table_id = p_table and coalesce(at, now() - interval '1 hour') <= now() - interval '10 minutes'; -- (paket-RF)
end $function$;

-- Köhnə vaxtsız səssizlər yeni qaydaya keçir: 10 dəqiqə artıq keçibsə növbəti yoxlamada silinəcək.

revoke all on function public.bottle_plus_mute(uuid, boolean) from public, anon;
grant execute on function public.bottle_plus_mute(uuid, boolean) to authenticated;
revoke all on function public.bottle2_plus_mute(uuid, boolean) from public, anon;
grant execute on function public.bottle2_plus_mute(uuid, boolean) to authenticated;

select 'paket-RF hazır' as netice;
