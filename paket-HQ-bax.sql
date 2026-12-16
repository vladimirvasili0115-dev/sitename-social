-- paket-HQ-bax: YALNIZ OXUYUR. Cihaz / IP / aktivlik məlumatı hansı cədvəllərdədir və "cavadwaka_afee" kimdir?
-- SQL Editor-da Ctrl+A, Run. Nəticəni (bütün sətirləri) göndərin.
select 'cedvel' as tip, c.table_name as ad,
       string_agg(c.column_name || ' ' || c.data_type, ', ' order by c.ordinal_position) as melumat
from information_schema.columns c
where c.table_schema = 'public'
  and c.table_name in (
    select table_name from information_schema.columns
    where table_schema = 'public'
      and (column_name ilike '%device%' or column_name ilike '%ip%' or column_name ilike '%fingerprint%'
           or column_name ilike '%last_seen%' or column_name ilike '%online%' or column_name ilike '%active%'
           or column_name ilike '%ua%' or table_name ilike '%session%' or table_name ilike '%presence%'
           or table_name ilike '%device%' or table_name ilike '%ip%' or table_name ilike '%login%'))
  and c.table_name not like 'bottle2\_%'
group by c.table_name

union all

select 'profiles', 'profiles', string_agg(column_name || ' ' || data_type, ', ' order by ordinal_position)
from information_schema.columns where table_schema = 'public' and table_name = 'profiles'

union all

select 'hesab', p.id::text, to_jsonb(p)::text
from public.profiles p
where to_jsonb(p)::text ilike '%cavadwaka_afee%'

order by 1, 2;
