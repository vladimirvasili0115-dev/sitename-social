-- paket-JD: Butulka V2, yeni premium video hədiyyə "Dəmir Lord" — 1111 kristal. SAYTDAN ƏVVƏL işlədin.
-- Alana qiymətin yarısı gedir (server özü hesablayır). Kristal hədiyyə olduğu üçün səviyyə sayğacına da yazılır.
-- Canlı funksiyaları tam əvəz ETMİR: canlı mətnə yalnız 'demirlord' əlavə edir.
--   1) bottle2_gift_video — qiymət siyahısına: when 'demirlord' then 1111  (joker sətrindən sonra)
--   2) bottle2_gifter_chat — səviyyə sayılan hədiyyələr siyahısına: 'demirlord'  (joker-dən sonra)
-- paket-JB (Joker) artıq işlədilmiş olmalıdır. Funksiya gözlənilən formada deyilsə, heç nə dəyişmir və xəta yazır.
-- Başqa heç nəyə toxunmur. V1-ə toxunmur.
-- SQL Editor-da Ctrl+A, Run.

do $jd$
declare
  src_video text := pg_get_functiondef('public.bottle2_gift_video(uuid, text)'::regprocedure);
  src_level text := pg_get_functiondef('public.bottle2_gifter_chat()'::regprocedure);
  new_video text;
  new_level text;
begin
  -- 0) Yoxlama
  if src_video ~ 'when\s+''demirlord''\s+then' then
    raise exception 'bottle2_gift_video-da demirlord artıq var, heç nə dəyişmədi.';
  end if;
  if src_video !~ 'when\s+''joker''\s+then\s+2000' then
    raise exception 'bottle2_gift_video gözlənilən formada deyil (joker 2000 tapılmadı — paket-JB işlədilib?), heç nə dəyişmədi.';
  end if;
  if src_level ~ '''demirlord''' then
    raise exception 'bottle2_gifter_chat-da demirlord artıq var, heç nə dəyişmədi.';
  end if;
  if src_level !~ '''boss'',\s*''joker''\)' then
    raise exception 'bottle2_gifter_chat gözlənilən formada deyil (joker siyahıda tapılmadı — paket-JB işlədilib?), heç nə dəyişmədi.';
  end if;

  -- 1) Qiymət: joker sətrindən sonra demirlord
  new_video := regexp_replace(src_video, '(when\s+''joker''\s+then\s+2000)', E'\\1\n    when ''demirlord''    then 1111');
  -- 2) Səviyyə sayğacı: siyahının sonuna demirlord
  new_level := regexp_replace(src_level, '(''boss'',\s*''joker'')\)', E'\\1, ''demirlord'')');

  execute new_video;
  execute new_level;
end $jd$;

-- Yoxlama: hər ikisi true olmalıdır
select
  pg_get_functiondef('public.bottle2_gift_video(uuid, text)'::regprocedure) ~ 'when\s+''demirlord''\s+then\s+1111' as qiymet_1111,
  pg_get_functiondef('public.bottle2_gifter_chat()'::regprocedure) ~ '''joker'', ''demirlord''\)' as seviyye_sayilir;
