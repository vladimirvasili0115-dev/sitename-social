-- paket-RI: Onlayn çat
-- 1) Onlayn sayı = yalnız çatı hal-hazırda açıq olanlar (çat açıq ikən hər 15 san "buradayam", son 45 san sayılır)
-- 2) Bir oyunçu 5 saniyədə 1 mesaj (admin limitsiz); cavab -3
-- 1121 deployundan ƏVVƏL işlədin.

create table if not exists public.skull_desk_presence (
  user_id uuid primary key references auth.users(id) on delete cascade,
  seen_at timestamptz not null default now()
);
alter table public.skull_desk_presence enable row level security;
revoke all on public.skull_desk_presence from anon, authenticated;

create or replace function public.skull_desk_here()
returns setof uuid
language plpgsql
security definer
set search_path to 'public'
as $function$
declare
  uid uuid := auth.uid();
begin
  if uid is null then return; end if;
  insert into skull_desk_presence (user_id, seen_at) values (uid, now())
    on conflict (user_id) do update set seen_at = excluded.seen_at;
  delete from skull_desk_presence where seen_at < now() - interval '1 day';
  return query select p.user_id from skull_desk_presence p where p.seen_at > now() - interval '45 seconds';
end $function$;
revoke all on function public.skull_desk_here() from public, anon;
grant execute on function public.skull_desk_here() to authenticated;

create index if not exists skull_desk_posts_user_time on public.skull_desk_posts (user_id, created_at desc);

create or replace function public.skull_desk_post(p_body text, p_image text, p_audio text, p_reply_to bigint)
returns integer
language plpgsql
security definer
set search_path to 'public'
as $function$
declare
  uid uuid := auth.uid();
  v_body text := left(btrim(coalesce(p_body, '')), 500);
  own text;
  target uuid;
begin
  if uid is null then return -1; end if;
  if not is_admin() and exists (select 1 from skull_desk_mutes where user_id = uid and muted_until > now()) then return -2; end if;
  -- 5 saniyədə 1 mesaj (admin limitsiz).
  if not is_admin() and exists (select 1 from skull_desk_posts where user_id = uid and created_at > now() - interval '5 seconds') then return -3; end if;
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
end $function$;
