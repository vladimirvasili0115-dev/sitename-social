-- paket-RD: saytın Mesajlar bölməsində "!" şikayəti, admin paneldən mesaj yazmağı əngəlləmək (15 dəq / 10 saat / 24 saat)
-- və vaxtından əvvəl bloku açmaq (sayt mesajı və oyun çatı) + istifadəçiyə "mesajlar aktivdir" bildirişi.
-- paket-RB-dən SONRA işlədin (fill_report-un RB versiyasını əsas götürür).
-- Oyunun köhnə susdurma funksiyaları (bottle_staff_mute, bottle2_staff_mute) DƏYİŞMİR; yalnız çağırılır.
-- Yalnız adminlər və moderatorlar (admins cədvəli, is_admin()) əngəlləyir və açır.

-- 1) Şikayət növü: sayt mesajı
alter table public.reports drop constraint reports_target_type_check;
alter table public.reports add constraint reports_target_type_check
  check (target_type = any (array['post'::text, 'comment'::text, 'video'::text, 'video_comment'::text, 'user'::text, 'bottle_chat'::text, 'bottle2_chat'::text, 'message'::text]));

create or replace function public.fill_report()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $function$
begin
  -- Oyun çatı şikayəti yalnız bottle_chat_report() ilə yazılır (sahib və mətn orada doldurulur).
  if new.target_type in ('bottle_chat', 'bottle2_chat') then
    if coalesce(current_setting('app.chat_report', true), '') <> '1' then raise exception 'report_target_missing'; end if;
    new.status := 'open';
    new.resolved_at := null;
    new.resolved_by := null;
    new.media_url := null;
    if new.target_owner is null then raise exception 'report_target_missing'; end if;
    if new.target_owner = new.reporter_id then raise exception 'report_own'; end if;
    return new;
  end if;
  new.status := 'open';
  new.resolved_at := null;
  new.resolved_by := null;
  new.media_url := null;
  if new.target_type = 'post' then
    select author_id, left(coalesce(text, ''), 400), image_url into new.target_owner, new.snapshot, new.media_url from public.posts where id = new.target_id;
  elsif new.target_type = 'comment' then
    select author_id, left(coalesce(text, ''), 400) into new.target_owner, new.snapshot from public.comments where id = new.target_id;
  elsif new.target_type = 'video_comment' then
    select author_id, left(coalesce(text, ''), 400) into new.target_owner, new.snapshot from public.video_comments where id = new.target_id;
  elsif new.target_type = 'video' then
    select author_id, left(coalesce(title, ''), 400), video_url into new.target_owner, new.snapshot, new.media_url from public.videos where id = new.target_id;
  elsif new.target_type = 'message' then
    -- Yalnız mesajı alan şikayət edə bilər; adminə yalnız bu bir mesaj görünür.
    select sender_id,
           left(trim(both from coalesce(text, '') || case when audio_url is not null then E'\n🎤 Səs mesajı' else '' end), 400),
           image_url
      into new.target_owner, new.snapshot, new.media_url
      from public.messages where id = new.target_id and recipient_id = new.reporter_id;
  else
    select id, coalesce(name, '') into new.target_owner, new.snapshot from public.profiles where id = new.target_id;
  end if;
  if new.target_owner is null then raise exception 'report_target_missing'; end if;
  if new.target_owner = new.reporter_id then raise exception 'report_own'; end if;
  return new;
end $function$;

-- 1 = göndərildi, 0 = artıq şikayət etmisiniz, -1 = alınmadı. Admin hesabına (@robot2_d68b) bildiriş.
create or replace function public.message_report(p_id uuid)
returns integer
language plpgsql
security definer
set search_path to 'public'
as $$
declare uid uuid := auth.uid();
begin
  if uid is null or p_id is null then return -1; end if;
  begin
    insert into reports (reporter_id, target_type, target_id, reason, note) values (uid, 'message', p_id, 'other', '');
  exception
    when unique_violation then return 0;
    when others then return -1;
  end;
  insert into notifications (user_id, actor_id, type) values ('d68bc84b-22b5-4bf3-a4e7-60b984e7855e'::uuid, uid, 'message_report');
  return 1;
end $$;

-- 2) Sayt mesajı əngəli
create table if not exists public.message_mutes (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  until timestamptz not null,
  by_user uuid,
  at timestamptz not null default now()
);
alter table public.message_mutes enable row level security;

-- Yeni trigger (köhnə trigger-lərə toxunmur): əngəlli istifadəçi şəxsi mesaj göndərə bilmir.
create or replace function public.message_mute_guard()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $$
begin
  if exists (select 1 from message_mutes where user_id = new.sender_id and until > now())
     and not exists (select 1 from admins where user_id = new.sender_id) then
    raise exception 'message_muted';
  end if;
  return new;
end $$;
drop trigger if exists message_mute_guard on public.messages;
create trigger message_mute_guard before insert on public.messages for each row execute function public.message_mute_guard();

-- Mənim əngəlimin bitmə vaxtı (yoxdursa null) — Mesajlar bölməsində qırmızı xəbərdarlıq üçün.
create or replace function public.message_mute_left()
returns timestamptz
language sql
stable
security definer
set search_path to 'public'
as $$ select until from message_mutes where user_id = auth.uid() and until > now() $$;

-- 'ok' | 'admin' (icazə yoxdur) | 'admin_target' | 'bad'
create or replace function public.admin_message_mute(p_user uuid, p_minutes integer)
returns text
language plpgsql
security definer
set search_path to 'public'
as $$
declare uid uuid := auth.uid();
begin
  if uid is null or not is_admin() then return 'admin'; end if;
  if p_user is null or p_user = uid or p_minutes not in (15, 600, 1440) then return 'bad'; end if;
  if exists (select 1 from admins where user_id = p_user) then return 'admin_target'; end if;
  insert into message_mutes (user_id, until, by_user, at) values (p_user, now() + make_interval(mins => p_minutes), uid, now())
    on conflict (user_id) do update set until = excluded.until, by_user = excluded.by_user, at = now();
  perform admin_note('message_mute', p_user, p_minutes::text || ' min');
  return 'ok';
end $$;

-- 3) Vaxtından əvvəl açmaq. p_kind: 'site' | 'bottle' | 'bottle2'. Açılanda istifadəçiyə bildiriş.
create or replace function public.admin_unmute(p_user uuid, p_kind text)
returns text
language plpgsql
security definer
set search_path to 'public'
as $$
declare uid uuid := auth.uid(); res jsonb;
begin
  if uid is null or not is_admin() then return 'admin'; end if;
  if p_user is null or p_kind not in ('site', 'bottle', 'bottle2') then return 'bad'; end if;
  if p_kind = 'site' then
    if not exists (select 1 from message_mutes where user_id = p_user and until > now()) then return 'none'; end if;
    delete from message_mutes where user_id = p_user;
    perform admin_note('message_unmute', p_user, '');
  else
    if p_kind = 'bottle' then
      if not exists (select 1 from bottle_chat_bans where user_id = p_user and until > now()) then return 'none'; end if;
      res := bottle_staff_mute(p_user, 0);
    else
      if not exists (select 1 from bottle2_chat_bans where user_id = p_user and until > now()) then return 'none'; end if;
      res := bottle2_staff_mute(p_user, 0);
    end if;
    if coalesce((res ->> 'ok')::boolean, false) is not true then return coalesce(res ->> 'error', 'bad'); end if;
  end if;
  insert into notifications (user_id, actor_id, type)
  values (p_user, 'd68bc84b-22b5-4bf3-a4e7-60b984e7855e'::uuid, case when p_kind = 'site' then 'unmute_site' else 'unmute_game' end);
  return 'ok';
end $$;

-- Admin panel kartları üçün: hər istifadəçinin aktiv bloklarının bitmə vaxtı.
create or replace function public.admin_mute_state(p_users uuid[])
returns table (user_id uuid, site_until timestamptz, bottle_until timestamptz, bottle2_until timestamptz)
language sql
stable
security definer
set search_path to 'public'
as $$
  select u.id,
         (select m.until from message_mutes m where m.user_id = u.id and m.until > now()),
         (select b.until from bottle_chat_bans b where b.user_id = u.id and b.until > now()),
         (select b.until from bottle2_chat_bans b where b.user_id = u.id and b.until > now())
  from unnest(p_users) as u(id)
  where is_admin()
$$;

revoke all on function public.message_report(uuid) from public, anon;
revoke all on function public.message_mute_left() from public, anon;
revoke all on function public.admin_message_mute(uuid, integer) from public, anon;
revoke all on function public.admin_unmute(uuid, text) from public, anon;
revoke all on function public.admin_mute_state(uuid[]) from public, anon;
grant execute on function public.message_report(uuid) to authenticated;
grant execute on function public.message_mute_left() to authenticated;
grant execute on function public.admin_message_mute(uuid, integer) to authenticated;
grant execute on function public.admin_unmute(uuid, text) to authenticated;
grant execute on function public.admin_mute_state(uuid[]) to authenticated;
