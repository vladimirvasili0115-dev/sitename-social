-- paket-IV: Butulka V2, yeni premium video hədiyyə "Qar Şahzadəsi" — 1200 kristal. SAYTDAN ƏVVƏL işlədin.
-- Alana qiymətin yarısı gedir (server özü hesablayır). Kristal hədiyyə olduğu üçün səviyyə sayğacına da yazılır.
-- Canlı funksiyaları tam əvəz ETMİR: canlı mətnə yalnız 'qarsahzadesi' əlavə edir.
--   1) bottle2_gift_video — qiymət siyahısına: when 'qarsahzadesi' then 1200  (agmaral sətrindən sonra)
--   2) bottle2_gifter_chat — səviyyə sayılan hədiyyələr siyahısına: 'qarsahzadesi'  (agmaral-dan sonra)
-- paket-IU (Ağ Maral) artıq işlədilmiş olmalıdır. Funksiya gözlənilən formada deyilsə, heç nə dəyişmir və xəta yazır.
-- Başqa heç nəyə toxunmur. V1-ə toxunmur.
-- SQL Editor-da Ctrl+A, Run.

do $iv$
declare
  src_video text := pg_get_functiondef('public.bottle2_gift_video(uuid, text)'::regprocedure);
  src_level text := pg_get_functiondef('public.bottle2_gifter_chat()'::regprocedure);
  new_video text;
  new_level text;
begin
  -- 0) Yoxlama
  if src_video ~ 'when\s+''qarsahzadesi''\s+then' then
    raise exception 'bottle2_gift_video-da qarsahzadesi artıq var, heç nə dəyişmədi.';
  end if;
  if src_video !~ 'when\s+''agmaral''\s+then\s+888' then
    raise exception 'bottle2_gift_video gözlənilən formada deyil (agmaral 888 tapılmadı — paket-IU işlədilib?), heç nə dəyişmədi.';
  end if;
  if src_level ~ '''qarsahzadesi''' then
    raise exception 'bottle2_gifter_chat-da qarsahzadesi artıq var, heç nə dəyişmədi.';
  end if;
  if src_level !~ '''gepard'',\s*''agmaral''\)' then
    raise exception 'bottle2_gifter_chat gözlənilən formada deyil (agmaral siyahıda tapılmadı — paket-IU işlədilib?), heç nə dəyişmədi.';
  end if;

  -- 1) Qiymət: agmaral sətrindən sonra qarsahzadesi
  new_video := regexp_replace(src_video, '(when\s+''agmaral''\s+then\s+888)', E'\\1\n    when ''qarsahzadesi'' then 1200');
  -- 2) Səviyyə sayğacı: siyahının sonuna qarsahzadesi
  new_level := regexp_replace(src_level, '(''gepard'',\s*''agmaral'')\)', E'\\1, ''qarsahzadesi'')');

  execute new_video;
  execute new_level;
end $iv$;

-- Yoxlama: hər ikisi true olmalıdır
select
  pg_get_functiondef('public.bottle2_gift_video(uuid, text)'::regprocedure) ~ 'when\s+''qarsahzadesi''\s+then\s+1200' as qiymet_1200,
  pg_get_functiondef('public.bottle2_gifter_chat()'::regprocedure) ~ '''agmaral'', ''qarsahzadesi''\)' as seviyye_sayilir;
