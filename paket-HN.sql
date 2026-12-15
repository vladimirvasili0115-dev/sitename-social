-- paket-HN: Butulka V2, masa 92-yə MÜVƏQQƏTİ botlar oturdur (yoxlama üçün, ~4 dəqiqə).
-- Yeni hesab açmır: bazadakı hazır botlardan (bottle2_bots) istifadə edir, hələ heç bir masada oturmayanlardan.
-- Yalnız boş yerlərə oturdur, masadakı real oyunçulara toxunmur. V1-ə (bottle_*) toxunmur.
-- 4 dəqiqədən sonra hər dəqiqə işləyən təmizləyici botları masadan çıxarır, sonra özünü silir.
-- SQL Editor-da Ctrl+A, Run. Sonda neçə botun oturduğu görünəcək.

do $$
begin
  if not exists (select 1 from public.bottle2_tables where id = 92) then
    raise exception 'Masa 92 yoxdur (boş qalıb silinib). Əvvəl özünüz masa 92-də oturun, sonra yenidən Run edin.';
  end if;
end $$;

-- 1) Botları boş yerlərə oturt. last_seen 4 dəqiqə irəli: bu müddətdə "köhnəlmiş" sayılmırlar.
insert into public.bottle2_seats (table_id, seat, user_id, last_seen)
select 92, f.seat, b.user_id, now() + interval '4 minutes'
from (
  select g as seat, row_number() over (order by g) as rn
  from generate_series(0, 11) g
  where not exists (select 1 from public.bottle2_seats s where s.table_id = 92 and s.seat = g)
) f
join (
  select bb.user_id, row_number() over (order by random()) as rn
  from public.bottle2_bots bb
  join public.profiles p on p.id = bb.user_id
  where not exists (select 1 from public.bottle2_seats s where s.user_id = bb.user_id)
) b on b.rn = f.rn;

-- 2) Təmizləyici: hər dəqiqə masa 92-dəki vaxtı keçmiş botları çıxarır; bot qalmayanda özünü silir.
select cron.unschedule('v2-test-bots-92') where exists (select 1 from cron.job where jobname = 'v2-test-bots-92');
select cron.schedule('v2-test-bots-92', '* * * * *', $job$
  delete from public.bottle2_seats s
  where s.table_id = 92 and s.last_seen < now()
    and exists (select 1 from public.bottle2_bots bb where bb.user_id = s.user_id);
  select cron.unschedule('v2-test-bots-92')
  where not exists (select 1 from public.bottle2_seats s join public.bottle2_bots bb on bb.user_id = s.user_id where s.table_id = 92);
$job$);

-- 3) Nəticə
select count(*) as masa_92_de_bot,
       (select count(*) from public.bottle2_seats where table_id = 92) as masa_92_de_hamisi
from public.bottle2_seats s join public.bottle2_bots bb on bb.user_id = s.user_id
where s.table_id = 92;
