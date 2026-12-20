-- paket-IU: Butulka V2, yeni premium video hədiyyə "Ağ Maral" — 888 kristal. SAYTDAN ƏVVƏL işlədin.
-- Alana qiymətin yarısı gedir (server özü hesablayır). Kristal hədiyyə olduğu üçün səviyyə sayğacına da yazılır.
-- Canlı funksiyaları tam əvəz ETMİR: canlı mətnə yalnız 'agmaral' əlavə edir.
--   1) bottle2_gift_video — qiymət siyahısına: when 'agmaral' then 888  (gepard sətrindən sonra)
--   2) bottle2_gifter_chat — səviyyə sayılan hədiyyələr siyahısına: 'agmaral'  (gepard-dan sonra)
-- paket-IT (Gepard) artıq işlədilmiş olmalıdır. Funksiya gözlənilən formada deyilsə, heç nə dəyişmir və xəta yazır.
-- Başqa heç nəyə toxunmur. V1-ə toxunmur.
-- SQL Editor-da Ctrl+A, Run.

do $iu$
declare
  src_video text := pg_get_functiondef('public.bottle2_gift_video(uuid, text)'::regprocedure);
  src_level text := pg_get_functiondef('public.bottle2_gifter_chat()'::regprocedure);
  new_video text;
  new_level text;
begin
  -- 0) Yoxlama
  if src_video ~ 'when\s+''agmaral''\s+then' then
    raise exception 'bottle2_gift_video-da agmaral artıq var, heç nə dəyişmədi.';
  end if;
  if src_video !~ 'when\s+''gepard''\s+then\s+999' then
    raise exception 'bottle2_gift_video gözlənilən formada deyil (gepard 999 tapılmadı — paket-IT işlədilib?), heç nə dəyişmədi.';
  end if;
  if src_level ~ '''agmaral''' then
    raise exception 'bottle2_gifter_chat-da agmaral artıq var, heç nə dəyişmədi.';
  end if;
  if src_level !~ '''melek'',\s*''gepard''\)' then
    raise exception 'bottle2_gifter_chat gözlənilən formada deyil (gepard siyahıda tapılmadı — paket-IT işlədilib?), heç nə dəyişmədi.';
  end if;

  -- 1) Qiymət: gepard sətrindən sonra agmaral
  new_video := regexp_replace(src_video, '(when\s+''gepard''\s+then\s+999)', E'\\1\n    when ''agmaral''     then 888');
  -- 2) Səviyyə sayğacı: siyahının sonuna agmaral
  new_level := regexp_replace(src_level, '(''melek'',\s*''gepard'')\)', E'\\1, ''agmaral'')');

  execute new_video;
  execute new_level;
end $iu$;

-- Yoxlama: hər ikisi true olmalıdır
select
  pg_get_functiondef('public.bottle2_gift_video(uuid, text)'::regprocedure) ~ 'when\s+''agmaral''\s+then\s+888' as qiymet_888,
  pg_get_functiondef('public.bottle2_gifter_chat()'::regprocedure) ~ '''gepard'', ''agmaral''\)' as seviyye_sayilir;
