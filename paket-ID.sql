-- paket-ID: V2 masa siyahısına (bottle2_tables_list) V1-dəki kimi 'on' və 'mine' əlavə olunur:
--   on   = adi masa və ya VIP+ masanın sahibi son 2 dəqiqədə oyundadır
--   mine = bu VIP+ masa mənimdir
-- "Masanı dəyiş" pəncərəsindəki "VIP+ masalar" tabı bunlarla boş və söndürülmüş VIP+ masaları gizlədir.
-- Canlı funksiyada yalnız bir sətir dəyişir. SQL Editor-da Ctrl+A, Run. SONRA deploy.

do $blk$
declare src text; old text := '''skin'', coalesce(t.skin, 0)';
  neu text := '''skin'', coalesce(t.skin, 0),' || chr(10) ||
    '      ''on'', t.plus_owner is null or exists (select 1 from bottle2_seats so where so.user_id = t.plus_owner and so.last_seen > now() - interval ''2 minutes'')' || chr(10) ||
    '        or exists (select 1 from bottle2_wallets wo where wo.user_id = t.plus_owner and wo.active_ping > now() - interval ''2 minutes''), -- (paket-ID)' || chr(10) ||
    '      ''mine'', t.plus_owner is not null and t.plus_owner = auth.uid()';
begin
  src := pg_get_functiondef('public.bottle2_tables_list()'::regprocedure);
  if position('(paket-ID)' in src) > 0 then raise notice 'bottle2_tables_list artıq yenilənib'; return; end if;
  if (length(src) - length(replace(src, old, ''))) / length(old) <> 1 then raise exception 'bottle2_tables_list: skin sətri tapılmadı, heç nə dəyişmədi'; end if;
  execute replace(src, old, neu);
end $blk$;

-- Yoxlama
select position('(paket-ID)' in pg_get_functiondef('public.bottle2_tables_list()'::regprocedure)) > 0 as yenilenib,
       jsonb_array_length(public.bottle2_tables_list()->'tables') as masa_sayi;
