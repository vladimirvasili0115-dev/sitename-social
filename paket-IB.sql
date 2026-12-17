-- paket-IB: VIP+ masa sahibi hamı üçün seçir: masa fonu (səviyyə 10..60), ad stili (səviyyə 10..50), ad rəngi.
-- Seçimlər bottle2_tables-də saxlanır və bottle2_sync-in 'plus' obyekti ilə masadakı hamıya gedir.
-- Səviyyə = sahibin kristal (hədiyyə) səviyyəsi, bottle2_gifter (paket-HU). Köhnə ürəklə alınan fonlara (paket-OZ) toxunulmur, yalnız saytda gizlədilir.
-- SQL Editor-da Ctrl+A, Run. SONRA deploy.

alter table public.bottle2_tables add column if not exists plus_bg integer;
alter table public.bottle2_tables add column if not exists plus_style integer;
alter table public.bottle2_tables add column if not exists plus_ncolor text;

-- Ümumi: masa sahibinin oturduğu öz VIP+ masası
create or replace function public.bottle2_plus_mytable(uid uuid)
returns bigint language sql stable security definer set search_path to 'public' as $f$
  select s.table_id from bottle2_seats s join bottle2_tables t on t.id = s.table_id where s.user_id = uid and t.plus_owner = uid limit 1;
$f$;
revoke all on function public.bottle2_plus_mytable(uuid) from public, anon, authenticated;

-- p_kind: 'bg' (0..6, n-ci fon üçün səviyyə n*10), 'style' (0..5, səviyyə n*10), 'ncolor' (rəng id və ya '')
create or replace function public.bottle2_plus_look(p_kind text, p_value text)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare uid uuid := auth.uid(); tid bigint; n int; lv int; c text := coalesce(p_value, '');
begin
  if uid is null or not bottle2_is_plus(uid) then return jsonb_build_object('error', 'plus'); end if;
  tid := bottle2_plus_mytable(uid);
  if tid is null then return jsonb_build_object('error', 'owner'); end if;
  lv := coalesce((select level from bottle2_gifter where user_id = uid), 1);
  if p_kind in ('bg', 'style') then
    if c !~ '^[0-9]{1,2}$' then return jsonb_build_object('error', 'bad'); end if;
    n := c::int;
    if (p_kind = 'bg' and n > 6) or (p_kind = 'style' and n > 5) then return jsonb_build_object('error', 'bad'); end if;
    if n > 0 and lv < n * 10 then return jsonb_build_object('error', 'level', 'need', n * 10, 'left', n * 10 - lv); end if;
    if p_kind = 'bg' then update bottle2_tables set plus_bg = nullif(n, 0) where id = tid;
    else update bottle2_tables set plus_style = nullif(n, 0) where id = tid; end if;
  elsif p_kind = 'ncolor' then
    if c <> '' and c not in ('pink','chameleon','champagne','gold','rainbow','red','orange','green','blue','purple','black','white') then return jsonb_build_object('error', 'bad'); end if;
    update bottle2_tables set plus_ncolor = nullif(c, '') where id = tid;
  else
    return jsonb_build_object('error', 'bad');
  end if;
  return jsonb_build_object('ok', true);
end $f$;
revoke all on function public.bottle2_plus_look(text, text) from public, anon;
grant execute on function public.bottle2_plus_look(text, text) to authenticated;

-- bottle2_sync: 'plus' obyektinə bg, style, ncolor əlavə olunur (canlı funksiyanın mətni yalnız bu yerdə dəyişdirilir).
do $blk$
declare src text; old text := '''locked'', t.room_pass is not null)'; neu text := '''locked'', t.room_pass is not null, ''bg'', t.plus_bg, ''style'', t.plus_style, ''ncolor'', t.plus_ncolor)';
begin
  src := pg_get_functiondef('public.bottle2_sync(bigint)'::regprocedure);
  if position(neu in src) > 0 then raise notice 'bottle2_sync artıq yenilənib'; return; end if;
  if (length(src) - length(replace(src, old, ''))) / length(old) <> 1 then raise exception 'bottle2_sync: plus sətri tapılmadı, heç nə dəyişmədi'; end if;
  execute replace(src, old, neu);
end $blk$;

-- Yoxlama
select
  (select count(*) from information_schema.columns where table_schema = 'public' and table_name = 'bottle2_tables' and column_name in ('plus_bg','plus_style','plus_ncolor')) as yeni_sutun_3,
  exists (select 1 from pg_proc where proname = 'bottle2_plus_look') as look_funksiyasi,
  position('''bg'', t.plus_bg' in pg_get_functiondef('public.bottle2_sync(bigint)'::regprocedure)) > 0 as sync_yenilenib;
