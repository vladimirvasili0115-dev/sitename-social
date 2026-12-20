-- paket-JA: Butulka V2, yeni premium video hədiyyə "Boss" — 3333 kristal. SAYTDAN ƏVVƏL işlədin.
-- Alana qiymətin yarısı gedir (server özü hesablayır). Kristal hədiyyə olduğu üçün səviyyə sayğacına da yazılır.
-- Canlı funksiyaları tam əvəz ETMİR: canlı mətnə yalnız 'boss' əlavə edir.
--   1) bottle2_gift_video — qiymət siyahısına: when 'boss' then 3333  (esreftek sətrindən sonra)
--   2) bottle2_gifter_chat — səviyyə sayılan hədiyyələr siyahısına: 'boss'  (esreftek-dən sonra)
-- paket-IZ (Esref Tek) artıq işlədilmiş olmalıdır. Funksiya gözlənilən formada deyilsə, heç nə dəyişmir və xəta yazır.
-- Başqa heç nəyə toxunmur. V1-ə toxunmur.
-- SQL Editor-da Ctrl+A, Run.

do $ja$
declare
  src_video text := pg_get_functiondef('public.bottle2_gift_video(uuid, text)'::regprocedure);
  src_level text := pg_get_functiondef('public.bottle2_gifter_chat()'::regprocedure);
  new_video text;
  new_level text;
begin
  -- 0) Yoxlama
  if src_video ~ 'when\s+''boss''\s+then' then
    raise exception 'bottle2_gift_video-da boss artıq var, heç nə dəyişmədi.';
  end if;
  if src_video !~ 'when\s+''esreftek''\s+then\s+6000' then
    raise exception 'bottle2_gift_video gözlənilən formada deyil (esreftek 6000 tapılmadı — paket-IZ işlədilib?), heç nə dəyişmədi.';
  end if;
  if src_level ~ '''boss''' then
    raise exception 'bottle2_gifter_chat-da boss artıq var, heç nə dəyişmədi.';
  end if;
  if src_level !~ '''neondrift'',\s*''esreftek''\)' then
    raise exception 'bottle2_gifter_chat gözlənilən formada deyil (esreftek siyahıda tapılmadı — paket-IZ işlədilib?), heç nə dəyişmədi.';
  end if;

  -- 1) Qiymət: esreftek sətrindən sonra boss
  new_video := regexp_replace(src_video, '(when\s+''esreftek''\s+then\s+6000)', E'\\1\n    when ''boss''         then 3333');
  -- 2) Səviyyə sayğacı: siyahının sonuna boss
  new_level := regexp_replace(src_level, '(''neondrift'',\s*''esreftek'')\)', E'\\1, ''boss'')');

  execute new_video;
  execute new_level;
end $ja$;

-- Yoxlama: hər ikisi true olmalıdır
select
  pg_get_functiondef('public.bottle2_gift_video(uuid, text)'::regprocedure) ~ 'when\s+''boss''\s+then\s+3333' as qiymet_3333,
  pg_get_functiondef('public.bottle2_gifter_chat()'::regprocedure) ~ '''esreftek'', ''boss''\)' as seviyye_sayilir;
