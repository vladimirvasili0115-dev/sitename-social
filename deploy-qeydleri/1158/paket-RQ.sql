-- paket-RQ: Admin panel 2 (Butulka V2), 2-ci hissə.
-- 1) admin2_grant: kristal ver/sil + uxaj düzəlişi (paket-RO daxildir) + admin uxaj dəyişikliyi xərc jurnalına düşmür.
-- 2) Oyun ayarları, otaqlar, Plus masalar, xərclər, yükləmələr üçün yeni admin2_* funksiyaları.
-- 3) V2 uxajları xərc jurnalına ayrıca 'admire2' adı ilə yazılır: bottle2_admirers-də trigger dəyişir. Köhnə Butulkanın (bottle_admirers) triggerinə toxunulmur.
-- Supabase SQL Editor: Ctrl+A, Run. Son sətirdə hamısı true olmalıdır. SONRA deploy.

create or replace function public.admin2_grant(target uuid, p_kind text, amount integer)
returns jsonb
language plpgsql security definer set search_path to 'public'
as $function$
declare total int;
begin
  if not public.is_admin() then raise exception 'not_admin'; end if;
  if not exists (select 1 from profiles where id = target) then raise exception 'no_user'; end if;
  if amount is null or abs(amount) > 100000000 then raise exception 'bad_amount'; end if;
  if p_kind in ('vip', 'plus', 'top') then
    if amount < 0 or amount > 3650 then raise exception 'bad_days'; end if;
    if p_kind = 'vip' then
      if amount = 0 then delete from bottle2_vip where user_id = target;
      else insert into bottle2_vip (user_id, until) values (target, now() + make_interval(days => amount))
        on conflict (user_id) do update set until = greatest(bottle2_vip.until, now()) + make_interval(days => amount); end if;
    elsif p_kind = 'plus' then
      if amount = 0 then delete from bottle2_plus where user_id = target;
      else insert into bottle2_plus (user_id, until) values (target, now() + make_interval(days => amount))
        on conflict (user_id) do update set until = greatest(bottle2_plus.until, now()) + make_interval(days => amount); end if;
    else
      if amount = 0 then delete from bottle2_top_badge where user_id = target;
      else insert into bottle2_top_badge (user_id, until) values (target, now() + make_interval(days => amount))
        on conflict (user_id) do update set until = greatest(bottle2_top_badge.until, now()) + make_interval(days => amount); end if;
    end if;
  elsif p_kind = 'hearts' then
    if amount = 0 then raise exception 'bad_amount'; end if;
    insert into bottle2_wallets (user_id, hearts) values (target, least(greatest(12::bigint + amount, 0), 2000000000)::int)
      on conflict (user_id) do update set hearts = least(greatest(bottle2_wallets.hearts::bigint + amount, 0), 2000000000)::int
      returning hearts into total;
  elsif p_kind = 'crystals' then
    -- Kristal: + verir, − silir (0-dan aşağı düşmür).
    if amount = 0 then raise exception 'bad_amount'; end if;
    insert into bottle2_wallets (user_id) values (target) on conflict do nothing;
    update bottle2_wallets set crystals = least(greatest(crystals::bigint + amount, 0), 2000000000)::int where user_id = target returning crystals into total;
  elsif p_kind in ('dj', 'chances', 'kisses', 'smiles') then
    if amount = 0 then raise exception 'bad_amount'; end if;
    -- admin yükləməsi reytinq dondurmasından keçir (zz_stat_freeze bunu tanıyır)
    perform set_config('bottle.admin_grant', '1', true);
    insert into bottle2_wallets (user_id) values (target) on conflict do nothing;
    if p_kind = 'dj' then update bottle2_wallets set songs_total = least(greatest(songs_total::bigint + amount, 0), 2000000000)::int where user_id = target;
    elsif p_kind = 'kisses' then update bottle2_wallets set kisses_total = least(greatest(kisses_total::bigint + amount, 0), 2000000000)::int where user_id = target;
    elsif p_kind = 'smiles' then update bottle2_wallets set smiles_total = least(greatest(smiles_total::bigint + amount, 0), 2000000000)::int where user_id = target;
    else update bottle2_wallets set chances = least(greatest(chances::bigint + amount, 0), 2000000000)::int where user_id = target; end if;
    perform set_config('bottle.admin_grant', '0', true);
  elsif p_kind = 'price' then
    -- Uxaj qiyməti: kimsə alıbsa onun qiyməti dəyişir; heç kim almayıbsa oyunçu özünə məxsus qiymətlə yazılır.
    if amount = 0 then raise exception 'bad_amount'; end if;
    -- admin dəyişikliyi xərc jurnalına uxaj kimi düşməsin
    perform set_config('bottle.free_admire', '1', true);
    insert into bottle2_admirers (target, admirer, amount, at) values (admin2_grant.target, admin2_grant.target, least(greatest(admin2_grant.amount, 0), 2000000000), now())
      on conflict on constraint bottle2_admirers_pkey do update set amount = least(greatest(bottle2_admirers.amount::bigint + admin2_grant.amount, 0), 2000000000)::int;
    delete from bottle2_admirers a where a.target = admin2_grant.target and a.admirer = admin2_grant.target and a.amount = 0;
    perform set_config('bottle.free_admire', '0', true);
  elsif p_kind = 'influence' then
    -- Nüfuz (TOP "ən nüfuzlu"): əlavə bonus kimi yazılır.
    if amount = 0 then raise exception 'bad_amount'; end if;
    insert into bottle2_influence_bonus (user_id, amount) values (admin2_grant.target, least(greatest(admin2_grant.amount, 0), 2000000000))
      on conflict (user_id) do update set amount = least(greatest(bottle2_influence_bonus.amount::bigint + admin2_grant.amount, 0), 2000000000)::int;
  elsif p_kind = 'admire_block' then
    if amount = 0 then delete from bottle2_admire_block where user_id = target;
    else insert into bottle2_admire_block (user_id) values (target) on conflict do nothing; end if;
  elsif p_kind in ('kiss_fire', 'refuse_slap') then
    if amount = 0 then raise exception 'bad_amount'; end if;
    insert into bottle2_items (user_id, kind, count) values (target, p_kind, greatest(amount, 0))
      on conflict (user_id, kind) do update set count = least(greatest(bottle2_items.count::bigint + amount, 0), 2000000000)::int;
  else
    raise exception 'bad_kind';
  end if;
  perform public.admin_note('v2_' || p_kind, target,
    case when p_kind in ('vip', 'top', 'plus') then (case when amount = 0 then 'götürüldü' else '+' || amount || ' gün' end)
         when p_kind = 'admire_block' then (case when amount = 0 then 'açıldı' else 'bloklandı' end)
         when p_kind in ('hearts', 'crystals') then (case when amount > 0 then '+' else '' end) || amount || ' = ' || total
         else (case when amount > 0 then '+' else '' end) || amount end);
  return public.admin2_state(target);
end $function$;

-- ===== Oyun ayarları =====
create or replace function public.admin2_gestures_open_get()
returns boolean
language plpgsql stable security definer set search_path to 'public'
as $function$
begin
  if not public.is_admin() then raise exception 'not_admin'; end if;
  return coalesce((select value = 'on' from bottle2_config where key = 'gestures_open'), false);
end $function$;

create or replace function public.admin2_gestures_open_set(p_on boolean)
returns boolean
language plpgsql security definer set search_path to 'public'
as $function$
begin
  if not public.is_admin() then raise exception 'not_admin'; end if;
  insert into bottle2_config (key, value) values ('gestures_open', case when p_on then 'on' else 'off' end)
    on conflict (key) do update set value = excluded.value;
  perform public.admin_note('v2_gestures_all', null, case when p_on then 'bütün jestlər hamıya açıldı' else 'jestlər adi qaydaya qaytarıldı' end);
  return p_on;
end $function$;

create or replace function public.admin2_vip_all(p_days integer)
returns integer
language plpgsql security definer set search_path to 'public'
as $function$
declare n int;
begin
  if not public.is_admin() then raise exception 'not_admin'; end if;
  if p_days is null or p_days < 1 or p_days > 365 then raise exception 'bad_days'; end if;
  insert into bottle2_vip (user_id, until)
    select p.id, now() + make_interval(days => p_days) from profiles p
    on conflict (user_id) do update set until = greatest(bottle2_vip.until, now()) + make_interval(days => p_days);
  get diagnostics n = row_count;
  perform public.admin_note('v2_vip_all', null, '+' || p_days || ' gün, ' || n || ' oyunçu');
  return n;
end $function$;

create or replace function public.admin2_vip_count()
returns jsonb
language plpgsql stable security definer set search_path to 'public'
as $function$
begin
  if not public.is_admin() then raise exception 'not_admin'; end if;
  return jsonb_build_object('vip', (select count(*) from bottle2_vip where until > now()), 'plus', (select count(*) from bottle2_plus where until > now()), 'total', (select count(*) from profiles));
end $function$;

-- ===== Otaqlar və Plus masalar =====
create or replace function public.admin2_rooms()
returns jsonb
language plpgsql stable security definer set search_path to 'public'
as $function$
begin
  if not public.is_admin() then raise exception 'not_admin'; end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'id', t.id, 'name', t.room_name, 'capacity', t.capacity, 'locked', t.room_pass is not null,
      'owner', (select p.name from profiles p where p.id = t.owner),
      'seated', (select count(*) from bottle2_seats s where s.table_id = t.id and s.seat >= 0)
    ) order by t.created_at desc)
    from bottle2_tables t where t.private
  ), '[]'::jsonb);
end $function$;

-- Köhnə parolu görmək olmur (yalnız hash saxlanır): yeni parol qoyulur, boş = otaq açıq.
create or replace function public.admin2_room_pass(p_room bigint, p_password text)
returns boolean
language plpgsql security definer set search_path to 'public'
as $function$
declare t record; clean text := coalesce(p_password, '');
begin
  if not public.is_admin() then raise exception 'not_admin'; end if;
  if length(clean) > 30 then raise exception 'bad_password'; end if;
  select id, room_name, owner into t from bottle2_tables where id = p_room and private;
  if not found then return false; end if;
  update bottle2_tables
     set room_pass = case when clean = '' then null else encode(sha256(convert_to(p_room::text || ':' || clean, 'UTF8')), 'hex') end
   where id = p_room;
  perform public.admin_note('v2_room_pass', t.owner, '«' || coalesce(t.room_name, '') || '»: ' || case when clean = '' then 'parol götürüldü' else 'yeni parol qoyuldu' end);
  return true;
end $function$;

create or replace function public.admin2_plus_tables()
returns jsonb
language plpgsql stable security definer set search_path to 'public'
as $function$
begin
  if not public.is_admin() then raise exception 'not_admin'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', t.id, 'num', case when t.id > 1000000 then t.id - 1000000 else t.id end,
      'owner', t.plus_owner, 'owner_name', p.name, 'until', pl.until,
      'seated', (select count(*) from bottle2_seats s where s.table_id = t.id and s.seat >= 0)) order by t.id)
    from bottle2_tables t left join profiles p on p.id = t.plus_owner left join bottle2_plus pl on pl.user_id = t.plus_owner
    where t.plus_owner is not null), '[]'::jsonb);
end $function$;

-- Plus masanı ləğv et: masa Plus sahibindən alınır (VIP+ bitəndə olduğu kimi), oturanlar masadan çıxarılır.
create or replace function public.admin2_plus_table_delete(p_table bigint)
returns boolean
language plpgsql security definer set search_path to 'public'
as $function$
declare own uuid;
begin
  if not public.is_admin() then raise exception 'not_admin'; end if;
  select plus_owner into own from bottle2_tables where id = p_table and plus_owner is not null;
  if not found then return false; end if;
  delete from bottle2_queue where table_id = p_table;
  delete from bottle2_seats where table_id = p_table;
  delete from bottle2_mutes where table_id = p_table;
  update bottle2_tables set plus_owner = null, plus_color = null, room_pass = null where id = p_table;
  perform public.admin_note('v2_plus_table_delete', own, 'masa ' || p_table);
  return true;
end $function$;

-- ===== Xərclər =====
-- V2 uxajları xərc jurnalına ayrıca "admire2" adı ilə yazılır (köhnə Butulkanın "admire" qeydləri ilə qarışmasın).
create or replace function public.spend_log_admire2()
returns trigger
language plpgsql security definer set search_path to 'public'
as $function$
begin
  if current_setting('bottle.free_admire', true) = '1' then return new; end if;
  insert into public.spend_log (kind, from_id, to_id, amount) values ('admire2', new.admirer, new.target, new.amount);
  delete from public.spend_log where at < public.spend_week_start();
  return new;
exception when others then return new;
end $function$;

drop trigger if exists spend_log_admire on public.bottle2_admirers;
drop trigger if exists spend_log_admire2 on public.bottle2_admirers;
create trigger spend_log_admire2 after insert or update on public.bottle2_admirers for each row execute function public.spend_log_admire2();

create or replace function public.admin2_spend_overview()
returns jsonb
language plpgsql security definer set search_path to 'public'
as $function$
begin
  if not public.is_admin() then raise exception 'not_admin'; end if;
  perform public.spend_cleanup();
  return coalesce((
    with g as (select from_id u, count(*) n, count(distinct to_id) people from public.bottle2_gift_log where from_id <> to_id group by from_id),
         a as (select from_id u, count(*) n, count(distinct to_id) people from public.spend_log where kind = 'admire2' and from_id <> to_id group by from_id),
         b as (select target_id u, sum(coalesce((regexp_match(details, '^\+(\d+)'))[1]::bigint, 0)) n from public.admin_log where action = 'v2_hearts' and target_id is not null group by target_id),
         ids as (select u from g union select u from a union select u from b)
    select jsonb_agg(j order by (j ->> 'gifts')::int + (j ->> 'admires')::int desc, j ->> 'name') from (
      select jsonb_build_object('id', p.id, 'name', p.name, 'bonus', coalesce(b.n, 0), 'gifts', coalesce(g.n, 0), 'giftPeople', coalesce(g.people, 0),
             'admires', coalesce(a.n, 0), 'admirePeople', coalesce(a.people, 0)) as j
        from ids join public.profiles p on p.id = ids.u
        left join g on g.u = ids.u left join a on a.u = ids.u left join b on b.u = ids.u
       order by coalesce(g.n, 0) + coalesce(a.n, 0) desc limit 300
    ) x
  ), '[]'::jsonb);
end $function$;

create or replace function public.admin2_spend_user(p_user uuid)
returns jsonb
language plpgsql security definer set search_path to 'public'
as $function$
begin
  if not public.is_admin() then raise exception 'not_admin'; end if;
  perform public.spend_cleanup();
  return jsonb_build_object(
    'gifts', coalesce((select jsonb_agg(jsonb_build_object('to', t.name, 'gift', t.gift, 'n', t.n) order by t.total desc, t.name, t.n desc)
      from (select p.name, l.gift, count(*) n, sum(count(*)) over (partition by l.to_id) total
              from public.bottle2_gift_log l join public.profiles p on p.id = l.to_id
             where l.from_id = p_user and l.to_id <> p_user group by l.to_id, p.name, l.gift) t), '[]'::jsonb),
    'admires', coalesce((select jsonb_agg(jsonb_build_object('to', t.name, 'n', t.n, 'amount', t.amount) order by t.n desc, t.name)
      from (select p.name, count(*) n, max(s.amount) amount from public.spend_log s join public.profiles p on p.id = s.to_id
             where s.kind = 'admire2' and s.from_id = p_user and s.to_id <> p_user group by s.to_id, p.name) t), '[]'::jsonb),
    'amount', coalesce((select amount from public.bottle2_admirers where target = p_user), 0),
    'admiredBy', coalesce((select jsonb_agg(jsonb_build_object('from', t.name, 'n', t.n) order by t.n desc, t.name)
      from (select p.name, count(*) n from public.spend_log s join public.profiles p on p.id = s.from_id
             where s.kind = 'admire2' and s.to_id = p_user group by s.from_id, p.name) t), '[]'::jsonb)
  );
end $function$;

-- ===== Yükləmələr (yalnız sahib) =====
-- Moderatorların seçilmiş gündə V2 ürək və kristal yükləmələri (sahibin öz yükləmələri sayılmır).
create or replace function public.admin2_grant_report(p_day date default null)
returns table(admin_id uuid, admin_name text, target_id uuid, target_name text, hearts_plus bigint, hearts_minus bigint, crystals_plus bigint, crystals_minus bigint, times integer, last_at timestamptz)
language plpgsql stable security definer set search_path to ''
as $function$
declare d date := coalesce(p_day, (now() at time zone 'Asia/Baku')::date);
begin
  if not public.is_owner() then raise exception 'not_owner'; end if;
  return query
    with r as (
      select l.admin_id as aid, l.admin_name as aname, l.target_id as tid, l.target_name as tname, l.action as act, l.created_at as at,
             coalesce(substring(l.details from '^\s*([+-]?[0-9]+)')::bigint, 0) as amt
      from public.admin_log l
      where l.action in ('v2_hearts', 'v2_crystals')
        and l.created_at >= (d::timestamp at time zone 'Asia/Baku')
        and l.created_at < ((d + 1)::timestamp at time zone 'Asia/Baku')
        and l.admin_id is not null
        and not exists (select 1 from public.admins o where o.user_id = l.admin_id and o.is_owner)
    )
    select r.aid, coalesce(max(pa.name), max(r.aname)), r.tid, coalesce(max(pt.name), max(r.tname)),
           coalesce(sum(r.amt) filter (where r.act = 'v2_hearts' and r.amt > 0), 0)::bigint,
           coalesce(-sum(r.amt) filter (where r.act = 'v2_hearts' and r.amt < 0), 0)::bigint,
           coalesce(sum(r.amt) filter (where r.act = 'v2_crystals' and r.amt > 0), 0)::bigint,
           coalesce(-sum(r.amt) filter (where r.act = 'v2_crystals' and r.amt < 0), 0)::bigint,
           count(*)::int, max(r.at)
    from r
    left join public.profiles pa on pa.id = r.aid
    left join public.profiles pt on pt.id = r.tid
    group by r.aid, r.tid
    order by 2, max(r.at) desc;
end $function$;

-- ===== İcazələr =====
revoke all on function public.admin2_grant(uuid, text, integer) from public, anon;
revoke all on function public.admin2_gestures_open_get() from public, anon;
revoke all on function public.admin2_gestures_open_set(boolean) from public, anon;
revoke all on function public.admin2_vip_all(integer) from public, anon;
revoke all on function public.admin2_vip_count() from public, anon;
revoke all on function public.admin2_rooms() from public, anon;
revoke all on function public.admin2_room_pass(bigint, text) from public, anon;
revoke all on function public.admin2_plus_tables() from public, anon;
revoke all on function public.admin2_plus_table_delete(bigint) from public, anon;
revoke all on function public.admin2_spend_overview() from public, anon;
revoke all on function public.admin2_spend_user(uuid) from public, anon;
revoke all on function public.admin2_grant_report(date) from public, anon;
revoke all on function public.spend_log_admire2() from public, anon, authenticated;
grant execute on function public.admin2_grant(uuid, text, integer) to authenticated;
grant execute on function public.admin2_gestures_open_get() to authenticated;
grant execute on function public.admin2_gestures_open_set(boolean) to authenticated;
grant execute on function public.admin2_vip_all(integer) to authenticated;
grant execute on function public.admin2_vip_count() to authenticated;
grant execute on function public.admin2_rooms() to authenticated;
grant execute on function public.admin2_room_pass(bigint, text) to authenticated;
grant execute on function public.admin2_plus_tables() to authenticated;
grant execute on function public.admin2_plus_table_delete(bigint) to authenticated;
grant execute on function public.admin2_spend_overview() to authenticated;
grant execute on function public.admin2_spend_user(uuid) to authenticated;
grant execute on function public.admin2_grant_report(date) to authenticated;

-- Yoxlama: hamısı true olmalıdır.
select
  position('crystals' in pg_get_functiondef('public.admin2_grant(uuid,text,integer)'::regprocedure)) > 0 as kristal,
  to_regprocedure('public.admin2_vip_all(integer)') is not null as vip_hamiya,
  to_regprocedure('public.admin2_rooms()') is not null as otaqlar,
  to_regprocedure('public.admin2_plus_tables()') is not null as plus_masalar,
  to_regprocedure('public.admin2_spend_overview()') is not null as xercler,
  to_regprocedure('public.admin2_grant_report(date)') is not null as yuklemeler,
  exists (select 1 from pg_trigger where tgname = 'spend_log_admire2' and tgrelid = 'public.bottle2_admirers'::regclass) as v2_uxaj_jurnali,
  exists (select 1 from pg_trigger where tgname = 'spend_log_admire' and tgrelid = 'public.bottle_admirers'::regclass) as v1_toxunulmayib;
