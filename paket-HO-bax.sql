-- paket-HO-bax: YALNIZ OXUYUR, heç nəyi dəyişmir.
-- Məqsəd: Butulka V2-yə kristalla alınan "Arkana" hədiyyəsini əlavə etmək üçün canlı hədiyyə / çat / kristal funksiyalarını görmək.
-- SQL Editor-da Ctrl+A, Run. Nəticəni (bütün sətirləri) göndərin.

select p.proname as ad, pg_get_functiondef(p.oid) as melumat
from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public'
  and p.proname in ('bottle2_gift', 'bottle2_gift_many', 'bottle2_exchange', 'bottle2_chat_clean', 'bottle2_seat_gifts_clean')

union all

select 'chat_kinds', string_agg(kind || ' (' || n::text || ')', ', ' order by n desc)
from (select kind, count(*) as n from public.bottle2_chat group by kind) k

union all

select 'gift_prices_ornek', string_agg(gift || '=' || price::text, ', ')
from (select gift, price from public.bottle2_gift_prices order by price desc limit 15) g

order by 1;
