-- paket-IH-bax: YALNIZ OXUYUR, heç nə dəyişmir.
-- Yeni səviyyə cədvəli üçün: canlı səviyyə funksiyaları, ürək hədiyyələrinin çata yazılması, səviyyə paylanması.
-- SQL Editor-da Ctrl+A, Run. Nəticənin BÜTÜN sətirlərini göndərin.

select bolme, ad, metn from (
  -- 1) Səviyyə və hədiyyə funksiyaları
  select 1 as s, '1 funksiya' as bolme, p.proname || '(' || pg_get_function_identity_arguments(p.oid) || ')' as ad, pg_get_functiondef(p.oid) as metn
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public'
    and (p.proname like 'bottle2_gifter%' or p.proname in ('bottle2_gift', 'bottle2_gift_many'))
  union all
  -- 2) bottle2_chat və bottle2_gift_log üzərindəki triggerlər
  select 2, '2 trigger', c.relname || '.' || t.tgname, pg_get_triggerdef(t.oid)
  from pg_trigger t join pg_class c on c.oid = t.tgrelid
  where not t.tgisinternal and c.relname in ('bottle2_chat', 'bottle2_gift_log', 'bottle2_seats')
  union all
  -- 3) Cədvəllərin sütunları
  select 3, '3 cedvel', table_name, string_agg(column_name || ' ' || data_type, ', ' order by ordinal_position)
  from information_schema.columns
  where table_schema = 'public' and table_name in ('bottle2_gifter', 'bottle2_gifter_levels', 'bottle2_gift_log', 'bottle2_wallets')
  group by table_name
  union all
  -- 4) Canlı səviyyə həddləri
  select 4, '4 hedd', lpad(level::text, 2, '0'), need::text from bottle2_gifter_levels
  union all
  -- 5) Hazırda kim hansı səviyyədədir (say) və ümumi xərclənən kristal
  select 5, '5 paylanma', lpad(level::text, 2, '0'), count(*)::text || ' nəfər, cəmi xərc: ' || sum(spent)::text || ', max xərc: ' || max(spent)::text
  from bottle2_gifter group by level
  union all
  -- 6) Son ürək hədiyyəsi çat sətirlərindən nümunə (body nədir)
  select 6, '6 nümunə', kind || ' | ' || coalesce(body, '∅'), created_at::text
  from (select kind, body, created_at from bottle2_chat where kind = 'gift' order by id desc limit 5) x
  union all
  select 7, '7 nümunə log', coalesce(gift, '∅'), at::text
  from (select gift, at from bottle2_gift_log order by at desc limit 5) y
) z
order by s, ad;
