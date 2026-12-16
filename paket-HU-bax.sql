-- paket-HU-bax: YALNIZ OXUYUR, heç nə dəyişmir. Hədiyyə səviyyələri üçün canlı bazaya baxış.
-- SQL Editor-da Ctrl+A, Run. Nəticə cədvəlini tam (bütün sətirləri) kopyalayıb göndərin.

select 'funksiya' as nov, p.proname as ad, pg_get_function_identity_arguments(p.oid) as arq, pg_get_functiondef(p.oid) as metn
from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public' and p.proname in (
  'bottle2_join', 'bottle2_rejoin', 'bottle2_move', 'bottle2_room_join', 'bottle2_sync', 'bottle2_chat_history', 'bottle2_exchange'
)

union all
select 'trigger', c.relname, t.tgname, pg_get_triggerdef(t.oid)
from pg_trigger t join pg_class c on c.oid = t.tgrelid
where not t.tgisinternal and c.relname in ('bottle2_seats', 'bottle2_chat', 'bottle2_gift_log')

union all
select 'sutun', c.table_name, c.column_name, c.data_type || coalesce(' default ' || c.column_default, '') || case when c.is_nullable = 'NO' then ' not null' else '' end
from information_schema.columns c
where c.table_schema = 'public' and c.table_name in ('bottle2_seats', 'bottle2_chat', 'bottle2_gift_log', 'bottle2_wallets')

union all
select 'cedvel_var', t, null, (to_regclass('public.' || t) is not null)::text
from unnest(array['bottle2_gifter', 'bottle2_gifter_levels']) as t

order by 1, 2, 3;
