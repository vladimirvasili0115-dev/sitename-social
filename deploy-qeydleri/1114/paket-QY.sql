-- paket-QY: @robot2_d68b (kəllə hesabı) — köhnə məftun yazılarını silir (V1 və V2).
-- paket-QX-dən SONRA işlədin. Ürəklər geri qaytarılmır. Bu cədvəllərdə silmə trigeri yoxdur (19.12.2026 yoxlanıb).
-- Sonda nəticə: silinən sətirlərin sayı.

with v1 as (
  delete from public.bottle_admirers where target = 'd68bc84b-22b5-4bf3-a4e7-60b984e7855e'::uuid returning 1
), v2 as (
  delete from public.bottle2_admirers where target = 'd68bc84b-22b5-4bf3-a4e7-60b984e7855e'::uuid returning 1
)
select (select count(*) from v1) as v1_silindi, (select count(*) from v2) as v2_silindi;
