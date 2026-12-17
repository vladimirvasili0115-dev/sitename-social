-- paket-IL-bax: YALNIZ OXUYUR, heç nə dəyişmir.
-- Bazadakı bütün it xaltalarını göstərir: xaltalı və xaltanı taxan indi hansı masadadır.
select
  coalesce(pt.name, l.target::text) as xaltali,
  coalesce(pb.name, l.by_user::text) as taxan,
  l.table_id as xalta_masasi,
  (select s.table_id from public.bottle2_seats s where s.user_id = l.target) as xaltali_indi_masa,
  (select s.table_id from public.bottle2_seats s where s.user_id = l.by_user) as taxan_indi_masa,
  l.at as taxilib,
  l.left_at as cixib,
  round(extract(epoch from now() - l.at) / 3600, 1) as saat_evvel
from public.bottle2_leashes l
left join public.profiles pt on pt.id = l.target
left join public.profiles pb on pb.id = l.by_user
order by l.at;
