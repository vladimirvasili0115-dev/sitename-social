-- paket-JB: Butulka V2, yeni premium video hədiyyə "Joker" — 2000 kristal. SAYTDAN ƏVVƏL işlədin.
-- Alana qiymətin yarısı gedir (server özü hesablayır). Kristal hədiyyə olduğu üçün səviyyə sayğacına da yazılır.
-- Canlı funksiyaları tam əvəz ETMİR: canlı mətnə yalnız 'joker' əlavə edir.
--   1) bottle2_gift_video — qiymət siyahısına: when 'joker' then 2000  (boss sətrindən sonra)
--   2) bottle2_gifter_chat — səviyyə sayılan hədiyyələr siyahısına: 'joker'  (boss-dan sonra)
-- paket-JA (Boss) artıq işlədilmiş olmalıdır. Funksiya gözlənilən formada deyilsə, heç nə dəyişmir və xəta yazır.
-- Başqa heç nəyə toxunmur. V1-ə toxunmur.
-- SQL Editor-da Ctrl+A, Run.

do $jb$
declare
  src_video text := pg_get_functiondef('public.bottle2_gift_video(uuid, text)'::regprocedure);
  src_level text := pg_get_functiondef('public.bottle2_gifter_chat()'::regprocedure);
  new_video text;
  new_level text;
begin
  -- 0) Yoxlama
  if src_video ~ 'when\s+''joker''\s+then' then
    raise exception 'bottle2_gift_video-da joker artıq var, heç nə dəyişmədi.';
  end if;
  if src_video !~ 'when\s+''boss''\s+then\s+3333' then
    raise exception 'bottle2_gift_video gözlənilən formada deyil (boss 3333 tapılmadı — paket-JA işlədilib?), heç nə dəyişmədi.';
  end if;
  if src_level ~ '''joker''' then
    raise exception 'bottle2_gifter_chat-da joker artıq var, heç nə dəyişmədi.';
  end if;
  if src_level !~ '''esreftek'',\s*''boss''\)' then
    raise exception 'bottle2_gifter_chat gözlənilən formada deyil (boss siyahıda tapılmadı — paket-JA işlədilib?), heç nə dəyişmədi.';
  end if;

  -- 1) Qiymət: boss sətrindən sonra joker
  new_video := regexp_replace(src_video, '(when\s+''boss''\s+then\s+3333)', E'\\1\n    when ''joker''        then 2000');
  -- 2) Səviyyə sayğacı: siyahının sonuna joker
  new_level := regexp_replace(src_level, '(''esreftek'',\s*''boss'')\)', E'\\1, ''joker'')');

  execute new_video;
  execute new_level;
end $jb$;

-- Yoxlama: hər ikisi true olmalıdır
select
  pg_get_functiondef('public.bottle2_gift_video(uuid, text)'::regprocedure) ~ 'when\s+''joker''\s+then\s+2000' as qiymet_2000,
  pg_get_functiondef('public.bottle2_gifter_chat()'::regprocedure) ~ '''boss'', ''joker''\)' as seviyye_sayilir;
