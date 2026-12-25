-- paket-TP: Butulka V2, 6 yeni premium (kristal) video hədiyyə. SAYTDAN ƏVVƏL işlədin.
-- Qırmızı Əjdaha 4200, İldırım Qurd 6750, Ulduz Səyahəti 8250, Sirena 8500, Gül Karetası 8500, Qaranlıq Hökmdar 9750.
-- Canlı funksiyaları əvəz ETMİR: canlı mətnə yalnız yeni sətirlər əlavə edir (hamısı 'ildirimqartali' sətrindən sonra):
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
  if (src_video || src_secs || src_level || src_price) ~ '''qirmiziejdaha''' then
    raise exception 'Yeni hədiyyələr artıq var (paket-TP işlədilib), heç nə dəyişmədi.';
  end if;
  if (select count(*) from regexp_matches(src_video, 'when\s+''ildirimqartali''\s+then\s+3300', 'g')) <> 1 then
    raise exception 'bottle2_gift_video gözlənilən formada deyil, heç nə dəyişmədi.';
  end if;
  if (select count(*) from regexp_matches(src_secs, 'when\s+''ildirimqartali''\s+then\s+15', 'g')) <> 1 then
    raise exception 'bottle2_video_secs gözlənilən formada deyil, heç nə dəyişmədi.';
  end if;
  if (select count(*) from regexp_matches(src_level, '''ildirimqartali''\s*\)', 'g')) <> 1 then
    raise exception 'bottle2_gifter_chat gözlənilən formada deyil, heç nə dəyişmədi.';
  end if;
  if (select count(*) from regexp_matches(src_price, 'when\s+''ildirimqartali''\s+then\s+3300', 'g')) <> 1 then
    raise exception 'bottle2_crystal_price gözlənilən formada deyil, heç nə dəyişmədi.';
  end if;

  execute regexp_replace(src_video, '(when\s+''ildirimqartali''\s+then\s+3300)', E'\\1\n    when ''qirmiziejdaha'' then 4200\n    when ''ildirimqurd'' then 6750\n    when ''ulduzseyaheti'' then 8250\n    when ''sirena'' then 8500\n    when ''gulkaretasi'' then 8500\n    when ''qaranliqhokmdar'' then 9750');
  execute regexp_replace(src_secs,  '(when\s+''ildirimqartali''\s+then\s+15)', E'\\1\n    when ''qirmiziejdaha'' then 15\n    when ''ildirimqurd'' then 15\n    when ''ulduzseyaheti'' then 15\n    when ''sirena'' then 15\n    when ''gulkaretasi'' then 15\n    when ''qaranliqhokmdar'' then 15');
  execute regexp_replace(src_level, '''ildirimqartali''\s*\)', '''ildirimqartali'', ''qirmiziejdaha'', ''ildirimqurd'', ''ulduzseyaheti'', ''sirena'', ''gulkaretasi'', ''qaranliqhokmdar'')');
  execute regexp_replace(src_price, '(when\s+''ildirimqartali''\s+then\s+3300)', E'\\1\n    when ''qirmiziejdaha'' then 4200\n    when ''ildirimqurd'' then 6750\n    when ''ulduzseyaheti'' then 8250\n    when ''sirena'' then 8500\n    when ''gulkaretasi'' then 8500\n    when ''qaranliqhokmdar'' then 9750');
end $to$;

-- Yoxlama: 4-ü də true olmalıdır
with g(kind, price, secs) as (values
  ('qirmiziejdaha', 4200, 15),
  ('ildirimqurd', 6750, 15),
  ('ulduzseyaheti', 8250, 15),
  ('sirena', 8500, 15),
  ('gulkaretasi', 8500, 15),
  ('qaranliqhokmdar', 9750, 15)
)
select
  bool_and(pg_get_functiondef('public.bottle2_gift_video(uuid, text)'::regprocedure) ~ ('when ''' || kind || ''' then ' || price || '\M')) as qiymetler,
  bool_and(public.bottle2_video_secs(kind) = secs) as gozleme,
  bool_and(pg_get_functiondef('public.bottle2_gifter_chat()'::regprocedure) like '%''' || kind || '''%') as seviyye,
  bool_and(public.bottle2_crystal_price(kind) = price) as reytinq
from g;
