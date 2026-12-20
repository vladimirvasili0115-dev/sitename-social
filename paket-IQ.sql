-- paket-IQ: Butulka V2, yeni premium video hədiyyə "Mələk" — 600 kristal. SAYTDAN ƏVVƏL işlədin.
-- Alana qiymətin yarısı (300) gedir. Kristal hədiyyə olduğu üçün səviyyə sayğacına da yazılır.
-- Canlı funksiyaları tam əvəz ETMİR: canlı mətnə yalnız 'melek' əlavə edir.
--   1) bottle2_gift_video — qiymət siyahısına: when 'melek' then 600
--   2) bottle2_gifter_chat — səviyyə sayılan hədiyyələr siyahısına: 'melek'
-- Funksiya gözlənilən formada deyilsə, heç nə dəyişmir və xəta yazır. Başqa heç nəyə toxunmur. V1-ə toxunmur.
-- SQL Editor-da Ctrl+A, Run.

do $iq$
declare
  src_video text := pg_get_functiondef('public.bottle2_gift_video(uuid, text)'::regprocedure);
  src_level text := pg_get_functiondef('public.bottle2_gifter_chat()'::regprocedure);
  new_video text;
  new_level text;
begin
  -- 0) Yoxlama
  if src_video ~ 'when\s+''melek''\s+then' then
    raise exception 'bottle2_gift_video-da melek artıq var, heç nə dəyişmədi.';
  end if;
  if src_video !~ 'when\s+''melekdoyusu''\s+then\s+1800' then
    raise exception 'bottle2_gift_video gözlənilən formada deyil (melekdoyusu 1800 tapılmadı), heç nə dəyişmədi.';
  end if;
  if src_level ~ '''melek''' then
    raise exception 'bottle2_gifter_chat-da melek artıq var, heç nə dəyişmədi.';
  end if;
  if src_level !~ '''kralayi'',\s*''melekdoyusu''\)' then
    raise exception 'bottle2_gifter_chat gözlənilən formada deyil (hədiyyə siyahısı tapılmadı), heç nə dəyişmədi.';
  end if;

  -- 1) Qiymət: melekdoyusu sətrindən sonra melek
  new_video := regexp_replace(src_video, '(when\s+''melekdoyusu''\s+then\s+1800)', E'\\1\n    when ''melek''       then 600');
  -- 2) Səviyyə sayğacı: siyahının sonuna melek
  new_level := regexp_replace(src_level, '(''kralayi'',\s*''melekdoyusu'')\)', E'\\1, ''melek'')');

  execute new_video;
  execute new_level;
end $iq$;

-- Yoxlama: hər ikisi true olmalıdır
select
  pg_get_functiondef('public.bottle2_gift_video(uuid, text)'::regprocedure) ~ 'when\s+''melek''\s+then\s+600' as qiymet_600,
  pg_get_functiondef('public.bottle2_gifter_chat()'::regprocedure) ~ '''melekdoyusu'', ''melek''\)' as seviyye_sayilir;
