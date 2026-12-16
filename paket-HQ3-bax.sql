-- paket-HQ3-bax: YALNIZ OXUYUR. cavadwaka_afee və onunla eyni cihazdan girən hesabların cihazlarını və ən çox işlətdiyi IP-ləri müqayisə edir.
-- SQL Editor-da Ctrl+A, Run. Nəticəni göndərin.
--
-- 3 hissə (bolme sütunu):
--   1_cihaz   = hər cihaz: model/brauzer, neçə hesab ondan girib, hansılar
--   2_hesab   = hər hesab: cihazları və ən çox girdiyi 5 IP (giriş sayı ilə), ən çox işlətdiyi brauzer (UA)
--   3_ip      = ən çox işlənən IP-lər: hansı hesablar ondan girib
with me as (select 'afeefaab-166f-49ca-96c2-ef82f0c43e40'::uuid as id),
devs as (select distinct device from public.user_devices where user_id = (select id from me) and device is not null),
acc as (select distinct user_id from public.user_devices where device in (select device from devs)
        union select id from me),
h as (select p.id, coalesce(p.handle, p.id::text) as handle from public.profiles p where p.id in (select user_id from acc)),
dev as (
  select d.device, d.user_id, d.kind, d.info, d.first_at, d.last_at
  from public.user_devices d where d.user_id in (select user_id from acc)
),
devname as (
  select device, row_number() over (order by min(first_at)) as n from dev group by device
),
ipc as (
  select l.user_id, l.ip, count(*) as n, max(l.at) as son,
         row_number() over (partition by l.user_id order by count(*) desc) as rn
  from public.user_ip_log l where l.user_id in (select user_id from acc) and l.ip is not null
  group by l.user_id, l.ip
),
uac as (
  select user_id, ua, row_number() over (partition by user_id order by count(*) desc) as rn
  from public.user_ip_log where user_id in (select user_id from acc) and ua is not null group by user_id, ua
)
-- 1) Cihazlar
select '1_cihaz' as bolme,
       'C' || dn.n as cihaz,
       max(dv.kind) as nov,
       left(max(dv.info::text), 160) as melumat,
       count(distinct dv.user_id) as hesab_sayi,
       string_agg(distinct h.handle, ', ') as hesablar,
       (min(dv.first_at) at time zone 'Asia/Baku')::timestamp(0)::text as ilk,
       (max(dv.last_at) at time zone 'Asia/Baku')::timestamp(0)::text as son
from dev dv join devname dn on dn.device = dv.device join h on h.id = dv.user_id
group by dn.n

union all

-- 2) Hər hesab
select '2_hesab',
       h.handle,
       (select string_agg('C' || dn.n, ' ' order by dn.n) from (select distinct device from dev where user_id = h.id) x join devname dn on dn.device = x.device),
       (select string_agg(i.ip || ' (' || i.n || ')', ', ' order by i.n desc) from ipc i where i.user_id = h.id and i.rn <= 5),
       (select count(distinct ip) from ipc where user_id = h.id),
       left((select ua from uac where user_id = h.id and rn = 1), 160),
       null, null
from h

union all

-- 3) Ən çox işlənən IP-lər (ən azı 2 hesab)
select '3_ip',
       i.ip,
       null,
       null,
       count(distinct i.user_id),
       string_agg(h.handle || ' (' || i.n || ')', ', ' order by i.n desc),
       (min(i.son) at time zone 'Asia/Baku')::timestamp(0)::text,
       (max(i.son) at time zone 'Asia/Baku')::timestamp(0)::text
from ipc i join h on h.id = i.user_id
group by i.ip
having count(distinct i.user_id) >= 2

order by 1, 5 desc, 2;
