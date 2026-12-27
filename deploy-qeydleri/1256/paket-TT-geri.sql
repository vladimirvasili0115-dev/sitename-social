-- paket-TT-geri: "Paket ver" düyməsinin funksiyalarını silir. Əvvəl saytı geri qaytarın (1257), sonra bunu işlədin.
-- Verilmiş paketlər oyunçularda qalır; kimə verildiyinin siyahısı (bottle2_packs) da saxlanılır.
-- Supabase SQL Editor: Ctrl+A, Run.
drop function if exists public.admin2_pack(uuid);
drop function if exists public.admin2_packs(uuid[]);
select to_regprocedure('public.admin2_pack(uuid)') is null and to_regprocedure('public.admin2_packs(uuid[])') is null as silindi;
