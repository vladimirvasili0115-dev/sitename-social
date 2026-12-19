-- paket-RA: kəllə hesabının (@robot2_d68b) oyundakı Admin səhifəsi — "Şikayət və təkliflər" ümumi çatı.
-- Hamı oxuyur və limitsiz yazır (mətn, foto, səs); başqasının yazısına şikayət edə bilir.
-- Yalnız adminlər (admins cədvəli) silir, susdurur (15 dəq / 10 saat / 24 saat, vaxt bitəndə özü açılır) və şikayət sayını görür;
-- susdurulanların siyahısı da yalnız adminə görünür.
-- Admin bir oyunçunun yazısına cavab verəndə o oyunçuya bildiriş gedir (type = 'admin_reply', actor = kəllə hesabı).
-- Yalnız yeni cədvəllər və funksiyalar; köhnə heç nəyə toxunmur. paket-QX/QY/QZ-dən sonra işlədin.

create table if not exists public.skull_desk_posts (
  id bigserial primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  body text not null default '',
  image_url text,
  audio_url text,
  reply_to bigint references public.skull_desk_posts(id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists skull_desk_posts_at on public.skull_desk_posts (created_at desc);

create table if not exists public.skull_desk_mutes (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  muted_by uuid,
  muted_at timestamptz not null default now(),
  muted_until timestamptz not null default now() + interval '15 minutes'
);

create table if not exists public.skull_desk_reports (
  post_id bigint not null references public.skull_desk_posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

-- Siyasət yoxdur: cədvəllərə yalnız aşağıdakı funksiyalar çatır.
alter table public.skull_desk_posts enable row level security;
alter table public.skull_desk_mutes enable row level security;
alter table public.skull_desk_reports enable row level security;

-- Son 200 yazı. Şikayət sayı yalnız adminə görünür; "reported" = mən bu yazıya şikayət etmişəm.
create or replace function public.skull_desk_list()
returns table (id bigint, user_id uuid, name text, avatar text, body text, image_url text, audio_url text, reply_to bigint, reply_name text, created_at timestamptz, admin boolean, muted boolean, reports integer, reported boolean)
language sql
stable
security definer
set search_path to 'public'
as $$
  select p.id, p.user_id, pr.name, pr.avatar_url, p.body, p.image_url, p.audio_url, p.reply_to, rp.name,
         p.created_at,
         exists (select 1 from admins a where a.user_id = p.user_id),
         exists (select 1 from skull_desk_mutes m where m.user_id = p.user_id and m.muted_until > now()),
         case when is_admin() then (select count(*)::int from skull_desk_reports r where r.post_id = p.id) else 0 end,
         exists (select 1 from skull_desk_reports r where r.post_id = p.id and r.user_id = auth.uid())
  from (select * from skull_desk_posts order by created_at desc limit 200) p
  join profiles pr on pr.id = p.user_id
  left join skull_desk_posts q on q.id = p.reply_to
  left join profiles rp on rp.id = q.user_id
  where auth.uid() is not null
  order by p.created_at asc
$$;

-- 1 = göndərildi, -2 = susdurulub, -1 = boş / səhv.
create or replace function public.skull_desk_post(p_body text, p_image text, p_audio text, p_reply_to bigint)
returns integer
language plpgsql
security definer
set search_path to 'public'
as $$
declare
  uid uuid := auth.uid();
  v_body text := left(btrim(coalesce(p_body, '')), 500);
  own text;
  target uuid;
begin
  if uid is null then return -1; end if;
  if not is_admin() and exists (select 1 from skull_desk_mutes where user_id = uid and muted_until > now()) then return -2; end if;
  -- Foto və səs yalnız öz "media" qovluğumdan ola bilər.
  own := 'https://vhuybhowfjzlefxoejye.supabase.co/storage/v1/object/public/media/' || uid::text || '/';
  if p_image is not null and left(p_image, length(own)) <> own then return -1; end if;
  if p_audio is not null and left(p_audio, length(own)) <> own then return -1; end if;
  if v_body = '' and p_image is null and p_audio is null then return -1; end if;
  if p_reply_to is not null and not exists (select 1 from skull_desk_posts where id = p_reply_to) then p_reply_to := null; end if;
  insert into skull_desk_posts (user_id, body, image_url, audio_url, reply_to) values (uid, v_body, p_image, p_audio, p_reply_to);
  -- Admin cavabı: yazı sahibinə bildiriş.
  if p_reply_to is not null and is_admin() then
    select user_id into target from skull_desk_posts where id = p_reply_to;
    if target is not null and target <> uid then
      insert into notifications (user_id, actor_id, type) values (target, 'd68bc84b-22b5-4bf3-a4e7-60b984e7855e'::uuid, 'admin_reply');
    end if;
  end if;
  return 1;
end $$;

create or replace function public.skull_desk_delete(p_id bigint)
returns boolean
language plpgsql
security definer
set search_path to 'public'
as $$
begin
  if not is_admin() then return false; end if;
  delete from skull_desk_posts where id = p_id;
  return true;
end $$;

-- p_minutes: 15, 600 və ya 1440 = o qədər susdur; 0 = susdurmanı aç. Adminləri susdurmaq olmur.
create or replace function public.skull_desk_mute(p_user uuid, p_minutes integer)
returns boolean
language plpgsql
security definer
set search_path to 'public'
as $$
begin
  if not is_admin() or p_user is null then return false; end if;
  if coalesce(p_minutes, 0) <= 0 then
    delete from skull_desk_mutes where user_id = p_user;
    return true;
  end if;
  if p_minutes not in (15, 600, 1440) then return false; end if;
  if exists (select 1 from admins where user_id = p_user) then return false; end if;
  insert into skull_desk_mutes (user_id, muted_by, muted_at, muted_until)
  values (p_user, auth.uid(), now(), now() + make_interval(mins => p_minutes))
  on conflict (user_id) do update set muted_by = excluded.muted_by, muted_at = excluded.muted_at, muted_until = excluded.muted_until;
  return true;
end $$;

-- Mən susdurulmuşamsa, susdurmanın bitmə vaxtı; deyiləmsə null.
create or replace function public.skull_desk_my_mute()
returns timestamptz
language sql
stable
security definer
set search_path to 'public'
as $$ select muted_until from skull_desk_mutes where user_id = auth.uid() and muted_until > now() $$;

-- Admin: indi susdurulmuş olanların siyahısı (ən tez bitən birinci).
create or replace function public.skull_desk_muted_list()
returns table (user_id uuid, name text, avatar text, muted_until timestamptz)
language sql
stable
security definer
set search_path to 'public'
as $$
  select m.user_id, pr.name, pr.avatar_url, m.muted_until
  from skull_desk_mutes m join profiles pr on pr.id = m.user_id
  where is_admin() and m.muted_until > now()
  order by m.muted_until asc
$$;

create or replace function public.skull_desk_report(p_id bigint)
returns boolean
language plpgsql
security definer
set search_path to 'public'
as $$
declare uid uuid := auth.uid();
begin
  if uid is null then return false; end if;
  if not exists (select 1 from skull_desk_posts where id = p_id and user_id <> uid) then return false; end if;
  insert into skull_desk_reports (post_id, user_id) values (p_id, uid) on conflict do nothing;
  return true;
end $$;

revoke all on function public.skull_desk_list() from public, anon;
revoke all on function public.skull_desk_post(text, text, text, bigint) from public, anon;
revoke all on function public.skull_desk_delete(bigint) from public, anon;
revoke all on function public.skull_desk_mute(uuid, integer) from public, anon;
revoke all on function public.skull_desk_my_mute() from public, anon;
revoke all on function public.skull_desk_muted_list() from public, anon;
revoke all on function public.skull_desk_report(bigint) from public, anon;
grant execute on function public.skull_desk_list() to authenticated;
grant execute on function public.skull_desk_post(text, text, text, bigint) to authenticated;
grant execute on function public.skull_desk_delete(bigint) to authenticated;
grant execute on function public.skull_desk_mute(uuid, integer) to authenticated;
grant execute on function public.skull_desk_my_mute() to authenticated;
grant execute on function public.skull_desk_muted_list() to authenticated;
grant execute on function public.skull_desk_report(bigint) to authenticated;
