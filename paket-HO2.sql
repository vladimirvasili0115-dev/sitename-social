-- paket-HO2: Butulka V2, Sahib (admins.is_owner = true) hesabına 50000 kristal yükləyir (Arkana yoxlaması üçün).
-- Yalnız bottle2_wallets.crystals dəyişir. SQL Editor-da Ctrl+A, Run.
insert into public.bottle2_wallets (user_id)
select a.user_id from public.admins a where coalesce((to_jsonb(a)->>'is_owner')::boolean, false)
on conflict do nothing;

update public.bottle2_wallets w set crystals = w.crystals + 50000
where w.user_id in (select a.user_id from public.admins a where coalesce((to_jsonb(a)->>'is_owner')::boolean, false));

select p.name, w.crystals
from public.bottle2_wallets w join public.profiles p on p.id = w.user_id
where w.user_id in (select a.user_id from public.admins a where coalesce((to_jsonb(a)->>'is_owner')::boolean, false));
