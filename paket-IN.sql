-- paket-IN: @p267faf32fac82c31bd9f_bd3e hesabina VIP+ masa #555 (id 1000555).
-- Masa sahibi bu hesabdir (plus_owner) - VIP+ sahibi kimi istediyini susdura bilir (bottle_plus_mute).
-- Hesab masaya oturdulmur, yalniz masa onun adina yaranir. Tekrar islemek tehlukesizdir.
do $$
declare uid uuid := 'bd3e3432-b1ba-468d-ba00-9aa77bc58011';
begin
  if exists (select 1 from bottle_tables where id = 1000555 and plus_owner = uid) then
    raise notice 'artiq var';
  elsif exists (select 1 from bottle_tables where plus_owner = uid) then
    raise exception 'bu hesabin basqa VIP+ masasi var';
  elsif exists (select 1 from bottle_tables where id in (555, 1000555) and plus_owner is not null) or exists (select 1 from bottle_tables where id = 1000555) then
    raise exception '555 nomresi tutulub';
  else
    insert into bottle_tables (id, plus_owner) overriding system value values (1000555, uid);
  end if;
end $$;

select id, plus_owner, (plus_owner = 'bd3e3432-b1ba-468d-ba00-9aa77bc58011') as in_ok
from bottle_tables where id = 1000555;
