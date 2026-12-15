-- paket-HN2-bax: YALNIZ OXUYUR. Niyə masa 92-yə bot oturmadı?
select
  (select count(*) from public.bottle2_bots) as bot_sayi,
  (select count(*) from public.bottle2_bots bb join public.profiles p on p.id = bb.user_id) as profili_olan_bot,
  (select count(*) from public.bottle2_bots bb where exists (select 1 from public.bottle2_seats s where s.user_id = bb.user_id)) as masada_oturan_bot,
  (select count(*) from public.bottle2_music_bots) as musiqi_bot_sayi,
  (select string_agg(seat::text, ',' order by seat) from public.bottle2_seats where table_id = 92) as masa_92_dolu_yerler,
  (select count(*) from cron.job where jobname = 'v2-test-bots-92') as temizleyici_var;
