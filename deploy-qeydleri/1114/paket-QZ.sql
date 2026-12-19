-- paket-QZ: @robot2_d68b (kəllə hesabı) — kartın "!" menyusunda "Adminlə əlaqə" altındakı link sətri.
-- Hamı oxuya bilir; yalnız həmin hesab özü və sayt sahibi (is_owner()) dəyişə bilir. Maks. 120 simvol. V1 və V2 ortaqdır.
-- Yeni cədvəl + 2 funksiya; köhnə heç nəyə toxunmur.

create table if not exists public.skull_contact (
  id smallint primary key default 1 check (id = 1),
  link text not null default '',
  updated_by uuid,
  updated_at timestamptz not null default now()
);
alter table public.skull_contact enable row level security; -- siyasət yoxdur: yalnız aşağıdakı funksiyalar işləyir
insert into public.skull_contact (id) values (1) on conflict do nothing;

create or replace function public.skull_contact_get()
returns text
language sql
stable
security definer
set search_path to 'public'
as $$ select coalesce((select link from skull_contact where id = 1), '') $$;

create or replace function public.skull_contact_set(p_link text)
returns boolean
language plpgsql
security definer
set search_path to 'public'
as $$
declare uid uuid := auth.uid();
begin
  if uid is null then return false; end if;
  if uid <> 'd68bc84b-22b5-4bf3-a4e7-60b984e7855e'::uuid and not is_owner() then return false; end if;
  update skull_contact set link = left(btrim(coalesce(p_link, '')), 120), updated_by = uid, updated_at = now() where id = 1;
  return true;
end $$;

revoke all on function public.skull_contact_set(text) from public, anon;
grant execute on function public.skull_contact_get() to anon, authenticated;
grant execute on function public.skull_contact_set(text) to authenticated;
