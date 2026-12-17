-- paket-IL-bax2: YALNIZ OXUYUR, heç nə dəyişmir.
-- Canlı bottle2_leash funksiyasının mətnini göstərir.
select pg_get_functiondef(p.oid) as metn
from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public' and p.proname = 'bottle2_leash';
