-- paket-RN: Admin panel 2 (Butulka V2), 1-ci hissə: Oyunçular və Balanslar.
-- Yalnız YENİ admin2_* funksiyaları yaradır. Köhnə admin_* funksiyalarına və köhnə Butulkanın (bottle_*) cədvəllərinə toxunmur.
-- Hamısı yalnız sahib və moderator (is_admin) üçün işləyir; hər dəyişiklik admin_log jurnalına "v2_..." adı ilə yazılır.
-- Supabase SQL Editor: Ctrl+A, Run. Son sətirdə hamısı true olmalıdır. SONRA deploy.

-- Saytdakı BÜTÜN profillər, V2 ürəyinə görə sıralı (V2-də oynamayan 0 ilə görünür).
create or replace function public.admin2_players(p_search text default '', p_lim integer default 50, p_off integer default 0)
returns table(id uuid, name text, handle text, avatar_url text, hearts bigint, rank bigint)
language plpgsql stable security definer set search_path to ''
as $function$
declare needle text := '%' || lower(coalesce(p_search, '')) || '%';
begin
  if not public.is_admin() then raise exception 'not_admin'; end if;
  return query
    with ranked as (
      select p.id, p.name::text as name, p.handle::text as handle, p.avatar_url::text as avatar_url,
             coalesce(w.hearts, 0)::bigint as hearts,
             rank() over (order by coalesce(w.hearts, 0) desc) as rank
        from public.profiles p
        left join public.bottle2_wallets w on w.user_id = p.id
    )
    select r.id, r.name, r.handle, r.avatar_url, r.hearts, r.rank
      from ranked r
     where lower(coalesce(r.name, '')) like needle or lower(coalesce(r.handle, '')) like needle
     order by r.hearts desc, r.name, r.id
     limit least(greatest(p_lim, 1), 100) offset greatest(p_off, 0);
end $function$;

-- Siyahıdakı hər oyunçu üçün qısa məlumat.
create or replace function public.admin2_flags(ids uuid[])
returns jsonb
language plpgsql stable security definer set search_path to 'public'
as $function$
begin
  if not public.is_admin() then raise exception 'not_admin'; end if;
  return coalesce((select jsonb_object_agg(u, jsonb_build_object(
      'vip', exists (select 1 from bottle2_vip v where v.user_id = u and v.until > now()),
      'plus', exists (select 1 from bottle2_plus q where q.user_id = u and q.until > now()),
      'top', exists (select 1 from bottle2_top_badge b where b.user_id = u and b.until > now()),
      'block', exists (select 1 from bottle2_admire_block k where k.user_id = u),
      'ges', exists (select 1 from bottle2_gestures_user_open g where g.user_id = u),
      'cherry', exists (select 1 from bottle2_gift_allow a where a.user_id = u and a.gift = 'c:cherry'),
      'price', coalesce((select amount from bottle2_admirers a where a.target = u), 0),
      'influence', coalesce((select sum(amount) from bottle2_admirers a where a.admirer = u and a.target <> u), 0)
                 + coalesce((select amount from bottle2_influence_bonus i where i.user_id = u), 0),
      'hearts', coalesce(w.hearts, 0), 'kisses', coalesce(w.kisses_total, 0), 'songs', coalesce(w.songs_total, 0), 'smiles', coalesce(w.smiles_total, 0),
      'frozen', coalesce((select jsonb_object_agg(f.kind, true) from bottle2_stat_freeze f where f.user_id = u), '{}'::jsonb)))
    from unnest(ids) u left join bottle2_wallets w on w.user_id = u), '{}'::jsonb);
end $function$;

-- Bir oyunçunun V2 hesabı.
create or replace function public.admin2_state(target uuid)
returns jsonb
language plpgsql stable security definer set search_path to 'public'
as $function$
begin
  if not public.is_admin() then raise exception 'not_admin'; end if;
  return jsonb_build_object(
    'hearts', coalesce((select hearts from bottle2_wallets where user_id = target), 0),
    'kisses', coalesce((select kisses_total from bottle2_wallets where user_id = target), 0),
    'smiles', coalesce((select smiles_total from bottle2_wallets where user_id = target), 0),
    'dj', coalesce((select songs_total from bottle2_wallets where user_id = target), 0),
    'chances', coalesce((select chances from bottle2_wallets where user_id = target), 0),
    'crystals', coalesce((select crystals from bottle2_wallets where user_id = target), 0),
    'vip_until', (select until from bottle2_vip where user_id = target and until > now()),
    'plus_until', (select until from bottle2_plus where user_id = target and until > now()),
    'top_until', (select until from bottle2_top_badge where user_id = target and until > now()),
    'kiss_fire', coalesce((select count from bottle2_items where user_id = target and kind = 'kiss_fire'), 0),
    'refuse_slap', coalesce((select count from bottle2_items where user_id = target and kind = 'refuse_slap'), 0));
end $function$;

-- Ver / götür. vip, plus, top: gün (0 = götür). Qalanları: + əlavə, − çıxır.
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
    insert into bottle2_admirers (target, admirer, amount, at) values (admin2_grant.target, admin2_grant.target, least(greatest(admin2_grant.amount, 0), 2000000000), now())
      on conflict (target) do update set amount = least(greatest(bottle2_admirers.amount::bigint + admin2_grant.amount, 0), 2000000000)::int;
    delete from bottle2_admirers a where a.target = admin2_grant.target and a.admirer = admin2_grant.target and a.amount = 0;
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
         when p_kind = 'hearts' then (case when amount > 0 then '+' else '' end) || amount || ' = ' || total
         else (case when amount > 0 then '+' else '' end) || amount end);
  return public.admin2_state(target);
end $function$;

create or replace function public.admin2_stat_freeze(target uuid, p_kind text, p_on boolean)
returns boolean
language plpgsql security definer set search_path to 'public'
as $function$
begin
  if not public.is_admin() then raise exception 'not_admin'; end if;
  if p_kind not in ('songs', 'kisses', 'smiles', 'admire') then raise exception 'bad_kind'; end if;
  if not exists (select 1 from profiles where id = target) then raise exception 'no_user'; end if;
  if p_on then insert into bottle2_stat_freeze (user_id, kind) values (target, p_kind) on conflict do nothing;
  else delete from bottle2_stat_freeze where user_id = target and kind = p_kind; end if;
  perform public.admin_note('v2_freeze_' || p_kind, target, case when p_on then 'donduruldu' else 'açıldı' end);
  return true;
end $function$;

create or replace function public.admin2_gift_allow(target uuid, p_gift text, p_on boolean)
returns boolean
language plpgsql security definer set search_path to 'public'
as $function$
begin
  if not public.is_admin() then raise exception 'not_admin'; end if;
  if p_gift <> 'c:cherry' then raise exception 'bad_gift'; end if;
  if not exists (select 1 from profiles where id = target) then raise exception 'no_user'; end if;
  if p_on then insert into bottle2_gift_allow (user_id, gift) values (target, p_gift) on conflict do nothing;
  else delete from bottle2_gift_allow where user_id = target and gift = p_gift; end if;
  perform public.admin_note('v2_gift_allow', target, case when p_on then 'kokteyl icazəsi verildi' else 'kokteyl icazəsi alındı' end);
  return true;
end $function$;

create or replace function public.admin2_gestures_user(target uuid, p_on boolean)
returns boolean
language plpgsql security definer set search_path to 'public'
as $function$
begin
  if not public.is_admin() then raise exception 'not_admin'; end if;
  if p_on then
    insert into bottle2_gestures_user_open (user_id, by_admin) values (target, auth.uid())
      on conflict (user_id) do update set by_admin = excluded.by_admin, at = now();
  else
    delete from bottle2_gestures_user_open where user_id = target;
  end if;
  perform public.admin_note('v2_gestures', target, case when p_on then 'jestlər açıldı' else 'jestlər bağlandı' end);
  return true;
end $function$;

create or replace function public.admin2_name_color(target uuid, p_color text)
returns boolean
language plpgsql security definer set search_path to 'public'
as $function$
begin
  if not public.is_admin() then raise exception 'not_admin'; end if;
  if coalesce(p_color, '') = '' then
    delete from bottle2_name_colors where user_id = target;
  else
    if length(p_color) > 20 then raise exception 'bad_color'; end if;
    insert into bottle2_name_colors (user_id, color) values (target, p_color)
      on conflict (user_id) do update set color = excluded.color, at = now();
  end if;
  perform public.admin_note('v2_name_color', target, coalesce(nullif(p_color, ''), 'rəngsiz'));
  return true;
end $function$;

revoke all on function public.admin2_players(text, integer, integer) from public, anon;
revoke all on function public.admin2_flags(uuid[]) from public, anon;
revoke all on function public.admin2_state(uuid) from public, anon;
revoke all on function public.admin2_grant(uuid, text, integer) from public, anon;
revoke all on function public.admin2_stat_freeze(uuid, text, boolean) from public, anon;
revoke all on function public.admin2_gift_allow(uuid, text, boolean) from public, anon;
revoke all on function public.admin2_gestures_user(uuid, boolean) from public, anon;
revoke all on function public.admin2_name_color(uuid, text) from public, anon;
grant execute on function public.admin2_players(text, integer, integer) to authenticated;
grant execute on function public.admin2_flags(uuid[]) to authenticated;
grant execute on function public.admin2_state(uuid) to authenticated;
grant execute on function public.admin2_grant(uuid, text, integer) to authenticated;
grant execute on function public.admin2_stat_freeze(uuid, text, boolean) to authenticated;
grant execute on function public.admin2_gift_allow(uuid, text, boolean) to authenticated;
grant execute on function public.admin2_gestures_user(uuid, boolean) to authenticated;
grant execute on function public.admin2_name_color(uuid, text) to authenticated;

-- Yoxlama: hamısı true olmalıdır.
select
  to_regprocedure('public.admin2_players(text,integer,integer)') is not null as oyuncular,
  to_regprocedure('public.admin2_flags(uuid[])') is not null as melumat,
  to_regprocedure('public.admin2_state(uuid)') is not null as hesab,
  to_regprocedure('public.admin2_grant(uuid,text,integer)') is not null as ver_gotur,
  to_regprocedure('public.admin2_stat_freeze(uuid,text,boolean)') is not null as dondur,
  to_regprocedure('public.admin2_gift_allow(uuid,text,boolean)') is not null as kokteyl,
  to_regprocedure('public.admin2_gestures_user(uuid,boolean)') is not null as jestler,
  to_regprocedure('public.admin2_name_color(uuid,text)') is not null as ad_rengi;
