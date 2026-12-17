-- paket-IB-bax: YALNIZ OXUYUR, heç nə dəyişmir.
-- VIP+ masa rəngi funksiyası, bottle2_tables sütunları və bottle2_sync-in 'plus' sətri (masa fonu / ad stili əlavə etmək üçün).
-- SQL Editor-da Ctrl+A, Run. Nəticənin bütün sətirlərini göndərin.

select 'funksiya' as nov, p.proname as ad, pg_get_functiondef(p.oid) as metn
from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public' and p.proname in ('bottle2_plus_numcolor', 'bottle2_sync', 'bottle2_gifter_level_of', 'bottle2_level_of')
  and p.proname <> 'bottle2_sync'
union all
select 'sutunlar', c.table_name, string_agg(c.column_name || ' ' || c.data_type, ', ' order by c.ordinal_position)
from information_schema.columns c
where c.table_schema = 'public' and c.table_name in ('bottle2_tables', 'bottle2_gifter')
group by c.table_name
union all
select 'sync_imza', p.proname, pg_get_function_identity_arguments(p.oid) || '  |  plus sətri sayı: ' ||
       (length(pg_get_functiondef(p.oid)) - length(replace(pg_get_functiondef(p.oid), '''locked'', t.room_pass is not null)', ''))) / length('''locked'', t.room_pass is not null)')
from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public' and p.proname = 'bottle2_sync'
union all
select 'sync_plus', p.proname, string_agg(l, E'\n')
from pg_proc p join pg_namespace n on n.oid = p.pronamespace,
     unnest(string_to_array(pg_get_functiondef(p.oid), E'\n')) l
where n.nspname = 'public' and p.proname = 'bottle2_sync' and (l ilike '%plus%' or l ilike '%''lv''%')
group by p.proname;
