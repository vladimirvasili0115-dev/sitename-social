-- paket-IW: Butulka V2, yeni premium video hədiyyə "Dəniz Kralı" — 4000 kristal. SAYTDAN ƏVVƏL işlədin.
-- Alana qiymətin yarısı gedir (server özü hesablayır). Kristal hədiyyə olduğu üçün səviyyə sayğacına da yazılır.
-- Canlı funksiyaları tam əvəz ETMİR: canlı mətnə yalnız 'denizkral' əlavə edir.
--   1) bottle2_gift_video — qiymət siyahısına: when 'denizkral' then 4000  (qarsahzadesi sətrindən sonra)
--   2) bottle2_gifter_chat — səviyyə sayılan hədiyyələr siyahısına: 'denizkral'  (qarsahzadesi-dən sonra)
-- paket-IV (Qar Şahzadəsi) artıq işlədilmiş olmalıdır. Funksiya gözlənilən formada deyilsə, heç nə dəyişmir və xəta yazır.
-- Başqa heç nəyə toxunmur. V1-ə toxunmur.
-- SQL Editor-da Ctrl+A, Run.

do $iw$
declare
  src_video text := pg_get_functiondef('public.bottle2_gift_video(uuid, text)'::regprocedure);
  src_level text := pg_get_functiondef('public.bottle2_gifter_chat()'::regprocedure);
  new_video text;
  new_level text;
begin
  -- 0) Yoxlama
  if src_video ~ 'when\s+''denizkral''\s+then' then
    raise exception 'bottle2_gift_video-da denizkral artıq var, heç nə dəyişmədi.';
  end if;
  if src_video !~ 'when\s+''qarsahzadesi''\s+then\s+1200' then
    raise exception 'bottle2_gift_video gözlənilən formada deyil (qarsahzadesi 1200 tapılmadı — paket-IV işlədilib?), heç nə dəyişmədi.';
  end if;
  if src_level ~ '''denizkral''' then
    raise exception 'bottle2_gifter_chat-da denizkral artıq var, heç nə dəyişmədi.';
  end if;
  if src_level !~ '''agmaral'',\s*''qarsahzadesi''\)' then
    raise exception 'bottle2_gifter_chat gözlənilən formada deyil (qarsahzadesi siyahıda tapılmadı — paket-IV işlədilib?), heç nə dəyişmədi.';
  end if;

  -- 1) Qiymət: qarsahzadesi sətrindən sonra denizkral
  new_video := regexp_replace(src_video, '(when\s+''qarsahzadesi''\s+then\s+1200)', E'\\1\n    when ''denizkral''    then 4000');
  -- 2) Səviyyə sayğacı: siyahının sonuna denizkral
  new_level := regexp_replace(src_level, '(''agmaral'',\s*''qarsahzadesi'')\)', E'\\1, ''denizkral'')');

  execute new_video;
  execute new_level;
end $iw$;

-- Yoxlama: hər ikisi true olmalıdır
select
  pg_get_functiondef('public.bottle2_gift_video(uuid, text)'::regprocedure) ~ 'when\s+''denizkral''\s+then\s+4000' as qiymet_4000,
  pg_get_functiondef('public.bottle2_gifter_chat()'::regprocedure) ~ '''qarsahzadesi'', ''denizkral''\)' as seviyye_sayilir;
