-- paket-IK-bax: YALNIZ OXUYUR, heç nəyi dəyişmir.
-- Animasiya marketi üçün V1 və V2 effekt funksiyalarını və cədvəllərini göstərir (bir nəticə cədvəli).
select 'funksiya' as nov, p.proname::text as ad, pg_get_functiondef(p.oid) as metn
from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public'
  and p.proname in ('bottle2_effects_info', 'bottle2_effect_of', 'bottle2_set_effect',
                    'bottle_buy_effect', 'bottle_set_effect', 'bottle_effect_of', 'bottle_effects_info')
union all
select 'sutun', c.table_name::text, string_agg(c.column_name || ' ' || c.data_type || coalesce(' = ' || c.column_default, ''), ', ' order by c.ordinal_position)
from information_schema.columns c
where c.table_schema = 'public' and c.table_name in ('bottle_effects', 'bottle2_effects', 'bottle_effect_active', 'bottle2_effect_active')
group by c.table_name
union all
select 'diger', p.proname::text, null
from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public' and (p.proname like 'bottle%effect%')
order by 1, 2;
