-- paket-IC-bax: YALNIZ OXUYUR, heç nə dəyişmir.
-- Susdurucu dinamit üçün: hədiyyə funksiyası, çat funksiyası, şəxsi mesaj triggerləri, sync-də foto sətirləri.
-- SQL Editor-da Ctrl+A, Run. Nəticənin bütün sətirlərini göndərin.

select 'funksiya' as nov, p.proname as ad, pg_get_function_identity_arguments(p.oid) as imza, pg_get_functiondef(p.oid) as metn
from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public' and p.proname in ('bottle2_gift', 'bottle2_say')
union all
select 'mesaj_trigger', t.tgname, c.relname, pg_get_triggerdef(t.oid)
from pg_trigger t join pg_class c on c.oid = t.tgrelid
where c.relname = 'messages' and not t.tgisinternal
union all
select 'mesaj_policy', pol.polname, pol.polcmd::text, pg_get_expr(pol.polwithcheck, pol.polrelid)
from pg_policy pol join pg_class c on c.oid = pol.polrelid
where c.relname = 'messages'
union all
select 'sync_foto', 'bottle2_sync', '', string_agg(l, E'\n')
from pg_proc p join pg_namespace n on n.oid = p.pronamespace,
     unnest(string_to_array(pg_get_functiondef(p.oid), E'\n')) l
where n.nspname = 'public' and p.proname = 'bottle2_sync' and (l ilike '%avatar%' or l ilike '%''muted''%' or l ilike '%''lv''%')
group by p.proname;
