-- paket-IG: masa siyahısında zəncirə görə qadağa "Təpik" kimi yox, "Zəncir qırılmadı" kimi yazılsın.
--   * bottle2_bans cədvəlinə səbəb sütunu (reason): zəncir = 'chain', təpik = boş.
--   * bottle2_tick: zəncir qadağası 'chain', təpik qadağası səbəbsiz yazılır.
--   * bottle2_tables_list: hər masaya 'banwhy' əlavə olunur.
-- Canlı funksiyalarda yalnız sətirlər dəyişir. SQL Editor-da Ctrl+A, Run. SONRA deploy.

alter table public.bottle2_bans add column if not exists reason text;

-- İndiki aktiv qadağalardan zəncirə görə olanları qeyd et (son 45 dəqiqədə 'chained_out' olanlar)
update public.bottle2_bans b set reason = 'chain'
where b.until > now() and b.reason is null
  and exists (select 1 from public.bottle2_chat c where c.kind = 'chained_out' and c.to_user = b.user_id and c.table_id = b.table_id and c.created_at > now() - interval '46 minutes');

do $blk$
declare src text;
  old_chain text := 'insert into bottle2_bans (user_id, table_id, until) values (k.target, p_table, now() + interval ''45 minutes'') on conflict (user_id, table_id) do update set until = greatest(bottle2_bans.until, excluded.until);';
  new_chain text := 'insert into bottle2_bans (user_id, table_id, until, reason) values (k.target, p_table, now() + interval ''45 minutes'', ''chain'') on conflict (user_id, table_id) do update set until = greatest(bottle2_bans.until, excluded.until), reason = ''chain''; -- (paket-IG)';
  old_kick text := 'values (k.target, p_table, now() + interval ''15 minutes'') on conflict (user_id, table_id) do update set until = excluded.until;';
  new_kick text := 'values (k.target, p_table, now() + interval ''15 minutes'') on conflict (user_id, table_id) do update set until = excluded.until, reason = null;';
begin
  src := pg_get_functiondef('public.bottle2_tick(bigint)'::regprocedure);
  if position('(paket-IG)' in src) > 0 then raise notice 'bottle2_tick artıq yenilənib';
  else
    if (length(src) - length(replace(src, old_chain, ''))) / length(old_chain) <> 1 then raise exception 'bottle2_tick: zəncir sətri tapılmadı, heç nə dəyişmədi'; end if;
    if position(old_kick in src) = 0 then raise exception 'bottle2_tick: təpik sətri tapılmadı, heç nə dəyişmədi'; end if;
    execute replace(replace(src, old_chain, new_chain), old_kick, new_kick);
  end if;
end $blk$;

do $blk$
declare src text; anchor text := '''plus'', t.plus_owner is not null,';
  add text := '''banwhy'', (select bb.reason from bottle2_bans bb where bb.user_id = auth.uid() and bb.table_id = t.id and bb.until > now()), -- (paket-IG)' || chr(10) || '      ';
begin
  src := pg_get_functiondef('public.bottle2_tables_list()'::regprocedure);
  if position('(paket-IG)' in src) > 0 then raise notice 'bottle2_tables_list artıq yenilənib';
  else
    if (length(src) - length(replace(src, anchor, ''))) / length(anchor) <> 1 then raise exception 'bottle2_tables_list: yer tapılmadı, heç nə dəyişmədi'; end if;
    execute replace(src, anchor, add || anchor);
  end if;
end $blk$;

-- Yoxlama: hamısı true
select exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'bottle2_bans' and column_name = 'reason') as sutun,
       position('(paket-IG)' in pg_get_functiondef('public.bottle2_tick(bigint)'::regprocedure)) > 0 as tick_yenilenib,
       position('(paket-IG)' in pg_get_functiondef('public.bottle2_tables_list()'::regprocedure)) > 0 as siyahi_yenilenib;
