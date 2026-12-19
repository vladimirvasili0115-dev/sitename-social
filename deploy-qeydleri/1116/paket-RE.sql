-- paket-RE: "Xəbərdarlıq" — an admin or moderator warns a player (from the online chat, the player card or the game chat "!" menu).
-- The player sees "⚠ Diqqət! Kobud qayda pozuntularına davam etsəniz, cəza ala bilərsiniz." once, on the game screen or the
-- online chat screen; it goes away on "Başa düşdüm" or by itself after 5 seconds. Admins and moderators cannot be warned.
-- Run AFTER paket-RD. Then deploy the site.

create table if not exists public.skull_warnings (
  id bigserial primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  by_user uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  seen_at timestamptz
);
create index if not exists skull_warnings_open on public.skull_warnings (user_id) where seen_at is null;
alter table public.skull_warnings enable row level security;
-- no policies: only the functions below read or write it.

-- Admin / moderator: warn a player. Returns 'ok', 'admin' (caller is not staff), 'admin_target' (staff cannot be warned) or 'bad'.
create or replace function public.staff_warn(p_user uuid)
returns text
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then return 'admin'; end if;
  if p_user is null or p_user = auth.uid() then return 'bad'; end if;
  if exists (select 1 from public.admins where user_id = p_user) then return 'admin_target'; end if;
  if not exists (select 1 from public.profiles where id = p_user) then return 'bad'; end if;
  insert into public.skull_warnings (user_id, by_user) values (p_user, auth.uid());
  perform public.admin_note('warn', p_user, 'Xəbərdarlıq');
  return 'ok';
end $$;

-- The player: my oldest warning not seen yet (null when none).
create or replace function public.my_warning()
returns bigint
language sql
stable
security definer
set search_path = public
as $$
  select id from public.skull_warnings where user_id = auth.uid() and seen_at is null order by id limit 1;
$$;

-- The player: the warning was shown ("Başa düşdüm" or the 5 seconds ran out).
create or replace function public.warning_seen(p_id bigint)
returns void
language sql
security definer
set search_path = public
as $$
  update public.skull_warnings set seen_at = now() where id = p_id and user_id = auth.uid() and seen_at is null;
$$;

revoke all on function public.staff_warn(uuid) from public, anon;
revoke all on function public.my_warning() from public, anon;
revoke all on function public.warning_seen(bigint) from public, anon;
grant execute on function public.staff_warn(uuid) to authenticated;
grant execute on function public.my_warning() to authenticated;
grant execute on function public.warning_seen(bigint) to authenticated;

select 'paket-RE hazır' as netice;
