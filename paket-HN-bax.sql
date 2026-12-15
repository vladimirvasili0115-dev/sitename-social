-- paket-HN-bax: YALNIZ OXUYUR, heç nəyi dəyişmir.
-- Məqsəd: Butulka V2 masasına müvəqqəti botlar oturtmaq üçün cədvəllərin və funksiyaların quruluşunu görmək.
-- SQL Editor-da Ctrl+A, Run. Nəticəni (bütün sətirləri) göndərin.

select 'cedvel' as tip, c.table_name as ad,
       string_agg(c.column_name || ' ' || c.data_type || case when c.is_nullable = 'NO' then ' NOT NULL' else '' end
                  || coalesce(' = ' || c.column_default, ''), E'\n' order by c.ordinal_position) as melumat
from information_schema.columns c
where c.table_schema = 'public' and c.table_name like 'bottle2%'
group by c.table_name

union all

select 'fk', tc.table_name || '.' || kcu.column_name,
       ccu.table_name || '.' || ccu.column_name
from information_schema.table_constraints tc
join information_schema.key_column_usage kcu on kcu.constraint_name = tc.constraint_name and kcu.table_schema = tc.table_schema
join information_schema.constraint_column_usage ccu on ccu.constraint_name = tc.constraint_name and ccu.table_schema = tc.table_schema
where tc.constraint_type = 'FOREIGN KEY' and tc.table_schema = 'public' and tc.table_name like 'bottle2%'

union all

select 'funksiya', p.proname, pg_get_functiondef(p.oid)
from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public' and p.proname in ('bottle2_join', 'bottle2_sync', 'bottle2_leave', 'bottle2_tables_list')

union all

select 'cron', j.jobname, j.schedule || ' | ' || j.command
from cron.job j
where j.command ilike '%bottle2%'

order by 1, 2;
