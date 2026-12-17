-- paket-IF-bax: YALNIZ OXUYUR, heç nə dəyişmir.
-- Zəncir + kəlbətin üçün: V2 təpik sistemi, kristal ödənişi, əşya çantası və cədvəllər.
-- Hamısı BİR cədvəldə çıxır. SQL Editor-da Ctrl+A, Run. Nəticənin BÜTÜN sətirlərini göndərin.

select bolme, ad, metn from (
  -- 1) Funksiyalar: təpik, xilas, kristallı hədiyyə, əşyalar, və mətnində 'kick' olan bottle2 funksiyaları
  select 1 as s, '1 funksiya' as bolme, p.proname || '(' || pg_get_function_identity_arguments(p.oid) || ')' as ad, pg_get_functiondef(p.oid) as metn
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public'
    and (p.proname in ('bottle2_kick', 'bottle2_save', 'bottle2_kick_price', 'bottle2_kick_defend_price',
                       'bottle2_gift_video', 'bottle2_items_get', 'bottle2_item_buy', 'bottle2_booster')
         or (p.proname like 'bottle2%' and p.proname not in ('bottle2_sync', 'bottle2_is_corner_gift', 'bottle2_move')
             and pg_get_functiondef(p.oid) ilike '%kick%'))
  union all
  -- 2) sync və move içində təpik / ban sətirləri
  select 2, '2 setir', f, ln
  from (values ('bottle2_sync'), ('bottle2_move')) v(f)
  cross join lateral (select p.oid from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = v.f limit 1) o
  cross join lateral regexp_split_to_table(pg_get_functiondef(o.oid), E'\n') as ln
  where ln ilike '%kick%' or ln ilike '%bottle2_bans%'
  union all
  -- 3) Cədvəllərin sütunları
  select 3, '3 cedvel', table_name, string_agg(column_name || ' ' || data_type, ', ' order by ordinal_position)
  from information_schema.columns
  where table_schema = 'public'
    and (table_name like 'bottle2%kick%' or table_name in ('bottle2_bans', 'bottle2_items', 'bottle2_chat', 'bottle2_seats'))
  group by table_name
  union all
  -- 4) Kristallar harada saxlanılır
  select 4, '4 kristal', table_name, column_name
  from information_schema.columns
  where table_schema = 'public' and column_name ilike '%crystal%'
  union all
  -- 5) bottle2 pg_cron işləri
  select 5, '5 cron', jobname, schedule || ' | ' || command from cron.job where command ilike '%bottle2%'
) x
order by s, ad;
