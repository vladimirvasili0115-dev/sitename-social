-- paket-ID-bax: YALNIZ OXUYUR, heç nə dəyişmir.
-- V1 və V2 masa siyahısı funksiyaları (V2-yə VIP+ masalar tabı üçün 'on' və 'mine' lazımdır).
-- SQL Editor-da Ctrl+A, Run. Nəticənin bütün sətirlərini göndərin.

select p.proname as ad, pg_get_function_identity_arguments(p.oid) as imza, pg_get_functiondef(p.oid) as metn
from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public' and p.proname in ('bottle_tables_list', 'bottle2_tables_list')
order by 1;
