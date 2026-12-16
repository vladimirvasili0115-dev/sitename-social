-- paket-HZ-bax: YALNIZ OXUYUR, heç nə dəyişmir.
-- Faxı (faxikazimov_93b3): girdiyi bütün cihazlar və telefon modelləri, bu cihazdan başqa kim girib, cihaz blokdadırmı.
-- SQL Editor-da Ctrl+A, Run. Nəticənin bütün sətirlərini göndərin.

select
  d.kind as nov,
  coalesce(nullif(d.info->>'model', ''), '(model yoxdur)') as model,
  d.info->>'platform' as platforma,
  d.info->>'screen' as ekran,
  (d.first_at at time zone 'Asia/Baku')::timestamp(0) as ilk_giris,
  (d.last_at at time zone 'Asia/Baku')::timestamp(0) as son_giris,
  d.ip,
  exists (select 1 from public.device_bans b where b.device = d.device) as blokdadir,
  (select string_agg(coalesce(p.handle, o.user_id::text), ', ')
     from public.user_devices o left join public.profiles p on p.id = o.user_id
     where o.device = d.device and o.user_id <> d.user_id) as bu_cihazdan_basqa_hesablar,
  left(d.device, 12) as cihaz_id
from public.user_devices d
where d.user_id = '93b311fe-b145-4fd8-ac08-f5b811c2eaa4'
order by d.last_at desc;
