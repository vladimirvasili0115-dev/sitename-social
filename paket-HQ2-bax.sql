-- paket-HQ2-bax: YALNIZ OXUYUR. cavadwaka_afee hesabı ilə eyni cihazdan / eyni IP-dən girən bütün hesablar,
-- və son 14 gündə hər hesabın gün-gün aktivliyi (Bakı vaxtı). "Son görülmə" gizlidirsə də görünür (birbaşa bazadan).
-- SQL Editor-da Ctrl+A, Run. Nəticəni göndərin (və ya CSV kimi yükləyin).
--
-- Sütunlar:
--   eyni_cihaz   = bu hesab həmin hesabın cihazlarından birindən girib (güclü əlamət)
--   eyni_ip_sayi = neçə ortaq IP var (zəif əlamət: mobil internetdə çox adam eyni IP-ni paylaşır)
--   aktiv_saat   = o gün neçə fərqli saatda girişi/hərəkəti olub (məs. 5 = günün 5 fərqli saatında saytda olub)
--   ilk / son    = o günün ilk və son hərəkəti
--   butulka_deq  = o gün Butulkada (V1 + V2) oynadığı dəqiqələr (yalnız bu gün üçün dəqiqdir: oyun yalnız son günü saxlayır)
with me as (select 'afeefaab-166f-49ca-96c2-ef82f0c43e40'::uuid as id),
devs as (select distinct device from public.user_devices where user_id = (select id from me) and device is not null),
ips as (
  select ip from public.user_devices where user_id = (select id from me) and ip is not null
  union
  select ip from public.user_ip_log where user_id = (select id from me) and ip is not null
),
linked as (
  select user_id, true as same_device, null::text as ip from public.user_devices where device in (select device from devs)
  union all
  select user_id, false, ip from public.user_devices where ip in (select ip from ips)
  union all
  select user_id, false, ip from public.user_ip_log where ip in (select ip from ips)
),
acc as (
  select user_id, bool_or(same_device) as same_device, count(distinct ip) as shared_ips
  from linked where user_id is not null group by user_id
),
act as (
  select l.user_id, (l.at at time zone 'Asia/Baku')::date as d,
         count(*) as ev,
         count(distinct date_trunc('hour', l.at at time zone 'Asia/Baku')) as saat,
         min(l.at at time zone 'Asia/Baku')::time(0) as ilk,
         max(l.at at time zone 'Asia/Baku')::time(0) as son
  from public.user_ip_log l
  where l.user_id in (select user_id from acc) and l.at > now() - interval '14 days'
  group by 1, 2
),
msg as (
  select m.sender_id as user_id, (m.created_at at time zone 'Asia/Baku')::date as d, count(*) as n,
         count(distinct date_trunc('hour', m.created_at at time zone 'Asia/Baku')) as saat,
         min(m.created_at at time zone 'Asia/Baku')::time(0) as ilk,
         max(m.created_at at time zone 'Asia/Baku')::time(0) as son
  from public.messages m
  where m.sender_id in (select user_id from acc) and m.created_at > now() - interval '14 days'
  group by 1, 2
),
game as (
  select user_id, active_day as d, sum(active_secs) / 60 as deq from (
    select user_id, active_day, active_secs from public.bottle_wallets where user_id in (select user_id from acc)
    union all
    select user_id, active_day, active_secs from public.bottle2_wallets where user_id in (select user_id from acc)
  ) g where active_day is not null and active_secs > 0 group by 1, 2
),
keys as (select user_id, d from act union select user_id, d from msg union select user_id, d from game)
select
  p.handle,
  p.name,
  case when a.user_id = (select id from me) then 'ƏSAS HESAB' when a.same_device then 'BƏLİ' else '' end as eyni_cihaz,
  a.shared_ips as eyni_ip_sayi,
  (p.created_at at time zone 'Asia/Baku')::date as qeydiyyat,
  (p.last_seen at time zone 'Asia/Baku')::timestamp(0) as son_gorulme,
  k.d as gun,
  greatest(coalesce(x.saat, 0), coalesce(ms.saat, 0)) as aktiv_saat,
  least(x.ilk, ms.ilk) as ilk,
  greatest(x.son, ms.son) as son,
  coalesce(x.ev, 0) as giris_hereketi,
  coalesce(ms.n, 0) as mesaj,
  g.deq as butulka_deq,
  p.id
from acc a
join public.profiles p on p.id = a.user_id
left join keys k on k.user_id = a.user_id
left join act x on x.user_id = k.user_id and x.d = k.d
left join msg ms on ms.user_id = k.user_id and ms.d = k.d
left join game g on g.user_id = k.user_id and g.d = k.d
order by (a.user_id = (select id from me)) desc, a.same_device desc, a.shared_ips desc, p.handle, k.d desc;
