-- paket-HN-sil: masa 92-dəki test botlarını DƏRHAL çıxarır və təmizləyicini silir (gözləmək istəməsəniz).
delete from public.bottle2_seats s
where s.table_id = 92 and exists (select 1 from public.bottle2_bots bb where bb.user_id = s.user_id);
select cron.unschedule('v2-test-bots-92') where exists (select 1 from cron.job where jobname = 'v2-test-bots-92');
select count(*) as qalan_bot from public.bottle2_seats s join public.bottle2_bots bb on bb.user_id = s.user_id where s.table_id = 92;
