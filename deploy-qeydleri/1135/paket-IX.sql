-- paket-IX: Butulka V2, iki yeni premium video hədiyyə: "King" və "HOBO" — hər biri 8000 kristal. SAYTDAN ƏVVƏL işlədin.
-- Alana qiymətin yarısı gedir (server özü hesablayır). Kristal hədiyyə olduğu üçün səviyyə sayğacına da yazılır.
-- Canlı funksiyaları tam əvəz ETMİR: canlı mətnə yalnız 'king' və 'hobo' əlavə edir.
--   1) bottle2_gift_video — qiymət siyahısına: when 'king' then 8000, when 'hobo' then 8000  (denizkral sətrindən sonra)
--   2) bottle2_gifter_chat — səviyyə sayılan hədiyyələr siyahısına: 'king', 'hobo'  (denizkral-dan sonra)
-- paket-IW (Dəniz Kralı) artıq işlədilmiş olmalıdır. Funksiya gözlənilən formada deyilsə, heç nə dəyişmir və xəta yazır.
-- Başqa heç nəyə toxunmur. V1-ə toxunmur.
-- SQL Editor-da Ctrl+A, Run.

do $ix$
declare
  src_video text := pg_get_functiondef('public.bottle2_gift_video(uuid, text)'::regprocedure);
  src_level text := pg_get_functiondef('public.bottle2_gifter_chat()'::regprocedure);
  new_video text;
  new_level text;
begin
  -- 0) Yoxlama
  if src_video ~ 'when\s+''(king|hobo)''\s+then' then
    raise exception 'bottle2_gift_video-da king və ya hobo artıq var, heç nə dəyişmədi.';
  end if;
  if src_video !~ 'when\s+''denizkral''\s+then\s+4000' then
    raise exception 'bottle2_gift_video gözlənilən formada deyil (denizkral 4000 tapılmadı — paket-IW işlədilib?), heç nə dəyişmədi.';
  end if;
  if src_level ~ '''(king|hobo)''' then
    raise exception 'bottle2_gifter_chat-da king və ya hobo artıq var, heç nə dəyişmədi.';
  end if;
  if src_level !~ '''qarsahzadesi'',\s*''denizkral''\)' then
    raise exception 'bottle2_gifter_chat gözlənilən formada deyil (denizkral siyahıda tapılmadı — paket-IW işlədilib?), heç nə dəyişmədi.';
  end if;

  -- 1) Qiymət: denizkral sətrindən sonra king və hobo
  new_video := regexp_replace(src_video, '(when\s+''denizkral''\s+then\s+4000)', E'\\1\n    when ''king''         then 8000\n    when ''hobo''         then 8000');
  -- 2) Səviyyə sayğacı: siyahının sonuna king, hobo
  new_level := regexp_replace(src_level, '(''qarsahzadesi'',\s*''denizkral'')\)', E'\\1, ''king'', ''hobo'')');

  execute new_video;
  execute new_level;
end $ix$;

-- Yoxlama: üçü də true olmalıdır
select
  pg_get_functiondef('public.bottle2_gift_video(uuid, text)'::regprocedure) ~ 'when\s+''king''\s+then\s+8000' as king_8000,
  pg_get_functiondef('public.bottle2_gift_video(uuid, text)'::regprocedure) ~ 'when\s+''hobo''\s+then\s+8000' as hobo_8000,
  pg_get_functiondef('public.bottle2_gifter_chat()'::regprocedure) ~ '''denizkral'', ''king'', ''hobo''\)' as seviyye_sayilir;
