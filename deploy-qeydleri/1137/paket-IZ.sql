-- paket-IZ: Butulka V2, yeni premium video hədiyyə "Esref Tek" — 6000 kristal. SAYTDAN ƏVVƏL işlədin.
-- Alana qiymətin yarısı gedir (server özü hesablayır). Kristal hədiyyə olduğu üçün səviyyə sayğacına da yazılır.
-- Canlı funksiyaları tam əvəz ETMİR: canlı mətnə yalnız 'esreftek' əlavə edir.
--   1) bottle2_gift_video — qiymət siyahısına: when 'esreftek' then 6000  (neondrift sətrindən sonra)
--   2) bottle2_gifter_chat — səviyyə sayılan hədiyyələr siyahısına: 'esreftek'  (neondrift-dən sonra)
-- paket-IY (Neon Drift) artıq işlədilmiş olmalıdır. Funksiya gözlənilən formada deyilsə, heç nə dəyişmir və xəta yazır.
-- Başqa heç nəyə toxunmur. V1-ə toxunmur.
-- SQL Editor-da Ctrl+A, Run.

do $iz$
declare
  src_video text := pg_get_functiondef('public.bottle2_gift_video(uuid, text)'::regprocedure);
  src_level text := pg_get_functiondef('public.bottle2_gifter_chat()'::regprocedure);
  new_video text;
  new_level text;
begin
  -- 0) Yoxlama
  if src_video ~ 'when\s+''esreftek''\s+then' then
    raise exception 'bottle2_gift_video-da esreftek artıq var, heç nə dəyişmədi.';
  end if;
  if src_video !~ 'when\s+''neondrift''\s+then\s+7000' then
    raise exception 'bottle2_gift_video gözlənilən formada deyil (neondrift 7000 tapılmadı — paket-IY işlədilib?), heç nə dəyişmədi.';
  end if;
  if src_level ~ '''esreftek''' then
    raise exception 'bottle2_gifter_chat-da esreftek artıq var, heç nə dəyişmədi.';
  end if;
  if src_level !~ '''hobo'',\s*''neondrift''\)' then
    raise exception 'bottle2_gifter_chat gözlənilən formada deyil (neondrift siyahıda tapılmadı — paket-IY işlədilib?), heç nə dəyişmədi.';
  end if;

  -- 1) Qiymət: neondrift sətrindən sonra esreftek
  new_video := regexp_replace(src_video, '(when\s+''neondrift''\s+then\s+7000)', E'\\1\n    when ''esreftek''     then 6000');
  -- 2) Səviyyə sayğacı: siyahının sonuna esreftek
  new_level := regexp_replace(src_level, '(''hobo'',\s*''neondrift'')\)', E'\\1, ''esreftek'')');

  execute new_video;
  execute new_level;
end $iz$;

-- Yoxlama: hər ikisi true olmalıdır
select
  pg_get_functiondef('public.bottle2_gift_video(uuid, text)'::regprocedure) ~ 'when\s+''esreftek''\s+then\s+6000' as qiymet_6000,
  pg_get_functiondef('public.bottle2_gifter_chat()'::regprocedure) ~ '''neondrift'', ''esreftek''\)' as seviyye_sayilir;
