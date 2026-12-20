-- paket-IY: Butulka V2, yeni premium video hədiyyə "Neon Drift" — 7000 kristal. SAYTDAN ƏVVƏL işlədin.
-- Alana qiymətin yarısı gedir (server özü hesablayır). Kristal hədiyyə olduğu üçün səviyyə sayğacına da yazılır.
-- Canlı funksiyaları tam əvəz ETMİR: canlı mətnə yalnız 'neondrift' əlavə edir.
--   1) bottle2_gift_video — qiymət siyahısına: when 'neondrift' then 7000  (hobo sətrindən sonra)
--   2) bottle2_gifter_chat — səviyyə sayılan hədiyyələr siyahısına: 'neondrift'  (hobo-dan sonra)
-- paket-IX (King, HOBO) artıq işlədilmiş olmalıdır. Funksiya gözlənilən formada deyilsə, heç nə dəyişmir və xəta yazır.
-- Başqa heç nəyə toxunmur. V1-ə toxunmur.
-- SQL Editor-da Ctrl+A, Run.

do $iy$
declare
  src_video text := pg_get_functiondef('public.bottle2_gift_video(uuid, text)'::regprocedure);
  src_level text := pg_get_functiondef('public.bottle2_gifter_chat()'::regprocedure);
  new_video text;
  new_level text;
begin
  -- 0) Yoxlama
  if src_video ~ 'when\s+''neondrift''\s+then' then
    raise exception 'bottle2_gift_video-da neondrift artıq var, heç nə dəyişmədi.';
  end if;
  if src_video !~ 'when\s+''hobo''\s+then\s+8000' then
    raise exception 'bottle2_gift_video gözlənilən formada deyil (hobo 8000 tapılmadı — paket-IX işlədilib?), heç nə dəyişmədi.';
  end if;
  if src_level ~ '''neondrift''' then
    raise exception 'bottle2_gifter_chat-da neondrift artıq var, heç nə dəyişmədi.';
  end if;
  if src_level !~ '''king'',\s*''hobo''\)' then
    raise exception 'bottle2_gifter_chat gözlənilən formada deyil (hobo siyahıda tapılmadı — paket-IX işlədilib?), heç nə dəyişmədi.';
  end if;

  -- 1) Qiymət: hobo sətrindən sonra neondrift
  new_video := regexp_replace(src_video, '(when\s+''hobo''\s+then\s+8000)', E'\\1\n    when ''neondrift''    then 7000');
  -- 2) Səviyyə sayğacı: siyahının sonuna neondrift
  new_level := regexp_replace(src_level, '(''king'',\s*''hobo'')\)', E'\\1, ''neondrift'')');

  execute new_video;
  execute new_level;
end $iy$;

-- Yoxlama: hər ikisi true olmalıdır
select
  pg_get_functiondef('public.bottle2_gift_video(uuid, text)'::regprocedure) ~ 'when\s+''neondrift''\s+then\s+7000' as qiymet_7000,
  pg_get_functiondef('public.bottle2_gifter_chat()'::regprocedure) ~ '''hobo'', ''neondrift''\)' as seviyye_sayilir;
