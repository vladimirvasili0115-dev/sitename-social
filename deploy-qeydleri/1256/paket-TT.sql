-- paket-TT: Admin panel 2 — "Paket ver" düyməsi (YALNIZ Butulka V2).
-- Bir toxunuşla bir oyunçuya: +30 000 kristal, +30 000 ürək, +100 000 mahnı, +100 məftun, +30 gün VIP.
-- Hər oyunçuya bir dəfə verilir (bottle2_packs cədvəli). Sahib və moderatorlar verə bilir, jurnala yazılır.
-- Mahnılar günlük/həftəlik/aylıq TOP-a və XP-yə düşmür (paket-SR-dəki "bottle.gift" bayrağı).
-- Mövcud heç bir funksiya dəyişmir, heç kimə heç nə verilmir: yalnız düymənin arxası hazırlanır.
-- Supabase SQL Editor: Ctrl+A, Run. Son sətirdə hamısı true olmalıdır. SONRA deploy.

begin;

create table if not exists public.bottle2_packs (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  given_by uuid,
  at timestamptz not null default now()
);
alter table public.bottle2_packs enable row level security;
revoke all on table public.bottle2_packs from public, anon, authenticated;

-- true = verildi, false = bu oyunçu paketi əvvəl alıb. Bir hissəsi alınmasa, heç nə verilmir.
create or replace function public.admin2_pack(target uuid)
returns boolean
language plpgsql security definer set search_path to 'public'
as $function$
declare n int;
begin
  if not public.is_admin() then raise exception 'not_admin'; end if;
  if not exists (select 1 from profiles where id = target) then raise exception 'no_user'; end if;
  insert into bottle2_packs (user_id, given_by) values (target, auth.uid()) on conflict do nothing;
  get diagnostics n = row_count;
  if n = 0 then return false; end if;
  perform set_config('bottle.gift', '1', true);
  perform public.admin2_grant(target, 'crystals', 30000);
  perform public.admin2_grant(target, 'hearts', 30000);
  perform public.admin2_grant(target, 'dj', 100000);
  perform public.admin2_grant(target, 'price', 100);
  perform public.admin2_grant(target, 'vip', 30);
  perform set_config('bottle.gift', '0', true);
  return true;
end $function$;

-- Verilən siyahıdan kimlər paketi artıq alıb.
create or replace function public.admin2_packs(ids uuid[])
returns jsonb
language plpgsql stable security definer set search_path to 'public'
as $function$
begin
  if not public.is_admin() then raise exception 'not_admin'; end if;
  return coalesce((select jsonb_agg(k.user_id) from bottle2_packs k where k.user_id = any(ids)), '[]'::jsonb);
end $function$;

revoke all on function public.admin2_pack(uuid) from public, anon;
revoke all on function public.admin2_packs(uuid[]) from public, anon;
grant execute on function public.admin2_pack(uuid) to authenticated;
grant execute on function public.admin2_packs(uuid[]) to authenticated;

commit;

-- Yoxlama (yalnız oxuyur): hamısı true olmalıdır.
select to_regclass('public.bottle2_packs') is not null as cedvel,
       to_regprocedure('public.admin2_pack(uuid)') is not null as paket_ver,
       to_regprocedure('public.admin2_packs(uuid[])') is not null as paket_siyahi,
       to_regprocedure('public.admin2_grant(uuid, text, integer)') is not null as admin2_grant_var,
       pg_get_functiondef('public.bottle2_log_wallet()'::regprocedure) like '%bottle.gift%' as mahni_topa_dusmur;
