-- paket-IP: daimi VIP+ masanin sahibi (masa #555) oz VIP+ bitende de oz masasinda susdura bilsin.
-- bottle_plus_mute: "not bottle_is_plus(uid)" yoxlamasina daimi masa sahibi istisnasi elave olunur.
do $$
declare src text; old text := 'or not bottle_is_plus(uid) then return false; end if;';
begin
  select pg_get_functiondef(p.oid) into src from pg_proc p join pg_namespace n on n.oid = p.pronamespace
   where n.nspname = 'public' and p.proname = 'bottle_plus_mute';
  if position('(paket-IP)' in src) > 0 then raise notice 'artiq var'; return; end if;
  if (length(src) - length(replace(src, old, ''))) / length(old) <> 1 then raise exception 'bottle_plus_mute: anchor tapilmadi'; end if;
  src := replace(src, old,
    'or not (bottle_is_plus(uid) or exists (select 1 from bottle_tables pt where pt.plus_owner = uid and pt.permanent)) then return false; end if; -- (paket-IP)');
  execute src;
end $$;

select position('(paket-IP)' in pg_get_functiondef('public.bottle_plus_mute(uuid,boolean)'::regprocedure)) > 0 as ip_ok;
