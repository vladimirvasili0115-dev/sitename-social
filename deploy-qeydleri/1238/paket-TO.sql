-- paket-TO: Butulka V2, 14 yeni premium (kristal) video hədiyyə. SAYTDAN ƏVVƏL işlədin.
-- Şən Bəbir 375, Aslan Ailəsi 525, Qızıl Buynuz 675, Ulduz Yağışı 825, Astronavt 1050, Şən Kaktus 1125, Rəqqas Pişik 1275, Aslan və Dovşan 1350, Uçan Aslan 1425, Ay Unikornu 1950, Kosmik Balina 2100, Feniks 2550, Pərilər 2850, İldırım Qartalı 3300.
-- Canlı funksiyaları əvəz ETMİR: canlı mətnə yalnız yeni sətirlər əlavə edir (hamısı 'demirlord' sətrindən sonra):
--   1) bottle2_gift_video    — qiymət (alana yarısı gedir, server özü hesablayır)
--   2) bottle2_video_secs    — növbəti kristal hədiyyəyə qədər gözləmə (ən çox 15 saniyə)
--   3) bottle2_gifter_chat   — səviyyə sayğacı
--   4) bottle2_crystal_price — "Ən çox kristal atanlar" reytinqi
-- Funksiyalardan biri gözlənilən formada deyilsə, heç nə dəyişmir və xəta yazır. V1-ə toxunmur.
-- SQL Editor-da Ctrl+A, Run. Son sətirdə 4 dəyərin hamısı true olmalıdır.

do $to$
declare
  src_video text := pg_get_functiondef('public.bottle2_gift_video(uuid, text)'::regprocedure);
  src_secs  text := pg_get_functiondef('public.bottle2_video_secs(text)'::regprocedure);
  src_level text := pg_get_functiondef('public.bottle2_gifter_chat()'::regprocedure);
  src_price text := pg_get_functiondef('public.bottle2_crystal_price(text)'::regprocedure);
begin
  if (src_video || src_secs || src_level || src_price) ~ '''senbebir''' then
    raise exception 'Yeni hədiyyələr artıq var (paket-TO işlədilib), heç nə dəyişmədi.';
  end if;
  if (select count(*) from regexp_matches(src_video, 'when\s+''demirlord''\s+then\s+1111', 'g')) <> 1 then
    raise exception 'bottle2_gift_video gözlənilən formada deyil, heç nə dəyişmədi.';
  end if;
  if (select count(*) from regexp_matches(src_secs, 'when\s+''demirlord''\s+then\s+12', 'g')) <> 1 then
    raise exception 'bottle2_video_secs gözlənilən formada deyil, heç nə dəyişmədi.';
  end if;
  if (select count(*) from regexp_matches(src_level, '''demirlord''\s*\)', 'g')) <> 1 then
    raise exception 'bottle2_gifter_chat gözlənilən formada deyil, heç nə dəyişmədi.';
  end if;
  if (select count(*) from regexp_matches(src_price, 'when\s+''demirlord''\s+then\s+1111', 'g')) <> 1 then
    raise exception 'bottle2_crystal_price gözlənilən formada deyil, heç nə dəyişmədi.';
  end if;

  execute regexp_replace(src_video, '(when\s+''demirlord''\s+then\s+1111)', E'\\1\n    when ''senbebir'' then 375\n    when ''aslanailesi'' then 525\n    when ''qizilbuynuz'' then 675\n    when ''ulduzyagisi'' then 825\n    when ''astronavt'' then 1050\n    when ''senkaktus'' then 1125\n    when ''reqqaspisik'' then 1275\n    when ''aslandovsan'' then 1350\n    when ''ucanaslan'' then 1425\n    when ''ayunikornu'' then 1950\n    when ''kosmikbalina'' then 2100\n    when ''feniks'' then 2550\n    when ''periler'' then 2850\n    when ''ildirimqartali'' then 3300');
  execute regexp_replace(src_secs,  '(when\s+''demirlord''\s+then\s+12)', E'\\1\n    when ''senbebir'' then 8\n    when ''aslanailesi'' then 8\n    when ''qizilbuynuz'' then 9\n    when ''ulduzyagisi'' then 10\n    when ''astronavt'' then 10\n    when ''senkaktus'' then 11\n    when ''reqqaspisik'' then 12\n    when ''aslandovsan'' then 12\n    when ''ucanaslan'' then 12\n    when ''ayunikornu'' then 13\n    when ''kosmikbalina'' then 15\n    when ''feniks'' then 15\n    when ''periler'' then 15\n    when ''ildirimqartali'' then 15');
  execute regexp_replace(src_level, '''demirlord''\s*\)', '''demirlord'', ''senbebir'', ''aslanailesi'', ''qizilbuynuz'', ''ulduzyagisi'', ''astronavt'', ''senkaktus'', ''reqqaspisik'', ''aslandovsan'', ''ucanaslan'', ''ayunikornu'', ''kosmikbalina'', ''feniks'', ''periler'', ''ildirimqartali'')');
  execute regexp_replace(src_price, '(when\s+''demirlord''\s+then\s+1111)', E'\\1\n    when ''senbebir'' then 375\n    when ''aslanailesi'' then 525\n    when ''qizilbuynuz'' then 675\n    when ''ulduzyagisi'' then 825\n    when ''astronavt'' then 1050\n    when ''senkaktus'' then 1125\n    when ''reqqaspisik'' then 1275\n    when ''aslandovsan'' then 1350\n    when ''ucanaslan'' then 1425\n    when ''ayunikornu'' then 1950\n    when ''kosmikbalina'' then 2100\n    when ''feniks'' then 2550\n    when ''periler'' then 2850\n    when ''ildirimqartali'' then 3300');
end $to$;

-- Yoxlama: 4-ü də true olmalıdır
with g(kind, price, secs) as (values
  ('senbebir', 375, 8),
  ('aslanailesi', 525, 8),
  ('qizilbuynuz', 675, 9),
  ('ulduzyagisi', 825, 10),
  ('astronavt', 1050, 10),
  ('senkaktus', 1125, 11),
  ('reqqaspisik', 1275, 12),
  ('aslandovsan', 1350, 12),
  ('ucanaslan', 1425, 12),
  ('ayunikornu', 1950, 13),
  ('kosmikbalina', 2100, 15),
  ('feniks', 2550, 15),
  ('periler', 2850, 15),
  ('ildirimqartali', 3300, 15)
)
select
  bool_and(pg_get_functiondef('public.bottle2_gift_video(uuid, text)'::regprocedure) ~ ('when ''' || kind || ''' then ' || price || '\M')) as qiymetler,
  bool_and(public.bottle2_video_secs(kind) = secs) as gozleme,
  bool_and(pg_get_functiondef('public.bottle2_gifter_chat()'::regprocedure) like '%''' || kind || '''%') as seviyye,
  bool_and(public.bottle2_crystal_price(kind) = price) as reytinq
from g;
