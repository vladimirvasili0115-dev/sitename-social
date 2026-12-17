-- paket-II-bax: YALNIZ OXUYUR, heç nəyi dəyişmir.
-- Crystal market üçün canlı funksiyaları və cədvəlləri göstərir (bir nəticə cədvəli).
select 'funksiya' as nov, p.proname::text as ad, pg_get_functiondef(p.oid) as metn
from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public'
  and p.proname in ('bottle2_buy_hearts_pack', 'bottle2_active_claim', 'bottle2_buy_effect', 'bottle2_effects_info',
                    'bottle2_effect_of', 'bottle2_exchange', 'bottle2_vip_daily')
union all
select 'sutun', c.table_name::text, string_agg(c.column_name || ' ' || c.data_type || coalesce(' = ' || c.column_default, ''), ', ' order by c.ordinal_position)
from information_schema.columns c
where c.table_schema = 'public'
  and (c.table_name in ('wallets', 'bottle2_wallets') or c.table_name like 'bottle2%effect%' or c.table_name like 'bottle2%active%' or c.table_name like 'wallet%')
group by c.table_name
union all
select 'diger_funksiya', p.proname::text, null
from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public' and (p.proname like 'bottle2%effect%' or p.proname like 'bottle2%market%' or p.proname like 'bottle2%crystal%' or p.proname like '%promo%')
order by 1, 2;
