-- paket-IT: Butulka V2, yeni premium video hədiyyə "Gepard" — 999 kristal. SAYTDAN ƏVVƏL işlədin.
-- Alana qiymətin yarısı gedir (server özü hesablayır). Kristal hədiyyə olduğu üçün səviyyə sayğacına da yazılır.
-- Canlı funksiyaları tam əvəz ETMİR: canlı mətnə yalnız 'gepard' əlavə edir.
--   1) bottle2_gift_video — qiymət siyahısına: when 'gepard' then 999  (melek sətrindən sonra)
--   2) bottle2_gifter_chat — səviyyə sayılan hədiyyələr siyahısına: 'gepard'  (melek-dən sonra)
-- paket-IQ (Mələk) artıq işlədilmiş olmalıdır. Funksiya gözlənilən formada deyilsə, heç nə dəyişmir və xəta yazır.
-- Başqa heç nəyə toxunmur. V1-ə toxunmur.
-- SQL Editor-da Ctrl+A, Run.

do $it$
declare
  src_video text := pg_get_functiondef('public.bottle2_gift_video(uuid, text)'::regprocedure);
  src_level text := pg_get_functiondef('public.bottle2_gifter_chat()'::regprocedure);
  new_video text;
  new_level text;
begin
  -- 0) Yoxlama
  if src_video ~ 'when\s+''gepard''\s+then' then
    raise exception 'bottle2_gift_video-da gepard artıq var, heç nə dəyişmədi.';
  end if;
  if src_video !~ 'when\s+''melek''\s+then\s+600' then
    raise exception 'bottle2_gift_video gözlənilən formada deyil (melek 600 tapılmadı — paket-IQ işlədilib?), heç nə dəyişmədi.';
  end if;
  if src_level ~ '''gepard''' then
    raise exception 'bottle2_gifter_chat-da gepard artıq var, heç nə dəyişmədi.';
  end if;
  if src_level !~ '''melekdoyusu'',\s*''melek''\)' then
    raise exception 'bottle2_gifter_chat gözlənilən formada deyil (melek siyahıda tapılmadı — paket-IQ işlədilib?), heç nə dəyişmədi.';
  end if;

  -- 1) Qiymət: melek sətrindən sonra gepard
  new_video := regexp_replace(src_video, '(when\s+''melek''\s+then\s+600)', E'\\1\n    when ''gepard''      then 999');
  -- 2) Səviyyə sayğacı: siyahının sonuna gepard
  new_level := regexp_replace(src_level, '(''melekdoyusu'',\s*''melek'')\)', E'\\1, ''gepard'')');

  execute new_video;
  execute new_level;
end $it$;

-- Yoxlama: hər ikisi true olmalıdır
select
  pg_get_functiondef('public.bottle2_gift_video(uuid, text)'::regprocedure) ~ 'when\s+''gepard''\s+then\s+999' as qiymet_999,
  pg_get_functiondef('public.bottle2_gifter_chat()'::regprocedure) ~ '''melek'', ''gepard''\)' as seviyye_sayilir;
