-- paket-IL: ilişib qalmış it xaltaları.
-- Xaltanı təmizləyən qaydalar yalnız xaltanın öz masasında işləyirdi; masa boşalanda xalta bazada qalırdı
-- və oyunçuya yenidən xalta taxmaq olmurdu ("Bu oyunçunun artıq xaltası var").
-- Düzəliş: xalta taxılanda eyni qaydalar (taxan masada deyil / xaltalı 30 dəq-dən çox yoxdur) həmin oyunçular
-- və bu masa üçün dərhal yoxlanır. Bir dəfə də bütün ilişmiş xaltalar silinir.

-- 1) bottle2_leash: yoxlamalardan əvvəl köhnə xaltaları sil
do $blk$
declare src text; anchor text := '  perform pg_advisory_xact_lock(7003, mine::int);';
  add text := chr(10) || '  -- (paket-IL) ilişmiş xaltalar: taxan öz masasında deyil və ya xaltalı 30 dəqiqədən çox yoxdur' || chr(10) ||
    '  delete from bottle2_leashes l where (l.target in (p_to, uid) or l.table_id = mine)' || chr(10) ||
    '    and (not exists (select 1 from bottle2_seats s where s.user_id = l.by_user and s.table_id = l.table_id)' || chr(10) ||
    '         or l.left_at < now() - interval ''30 minutes'');' || chr(10);
begin
  src := pg_get_functiondef('public.bottle2_leash(uuid)'::regprocedure);
  if position('(paket-IL)' in src) > 0 then raise notice 'bottle2_leash artıq yenilənib';
  else
    if (length(src) - length(replace(src, anchor, ''))) / length(anchor) <> 1 then raise exception 'bottle2_leash: yer tapılmadı, heç nə dəyişmədi'; end if;
    execute replace(src, anchor, anchor || add);
  end if;
end $blk$;

-- 2) İndi ilişib qalmış bütün xaltaları sil (eyni qaydalar)
delete from public.bottle2_leashes l
where not exists (select 1 from public.bottle2_seats s where s.user_id = l.by_user and s.table_id = l.table_id)
   or l.left_at < now() - interval '30 minutes';

-- Yoxlama: true və 0 olmalıdır
select
  position('(paket-IL)' in pg_get_functiondef('public.bottle2_leash(uuid)'::regprocedure)) > 0 as leash_yenilenib,
  (select count(*) from public.bottle2_leashes l
     where not exists (select 1 from public.bottle2_seats s where s.user_id = l.by_user and s.table_id = l.table_id)
        or l.left_at < now() - interval '30 minutes') as ilismis_qalan;
