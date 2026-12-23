-- paket-TG.sql — V1 "Ayın son şansı" endirimi 25.12.2026 23:59:59 (Bakı) tarixinə qədər yenidən açılır.
-- Yalnız bitmə tarixi dəyişir. Faizlər, paket alışı, köhnə biletlər, V2 (bottle2_*) toxunulmur.
-- Supabase SQL Editor: Ctrl+A, Run. SONRA deploy 1222.

create or replace function public.bottle_promo_end()
 returns timestamp with time zone
 language sql
 immutable
as $function$ select timestamptz '2026-12-25 23:59:59+04' $function$;

-- Yoxlama: 2026-12-25 23:59:59+04 göstərməlidir.
select public.bottle_promo_end() as bitir;
