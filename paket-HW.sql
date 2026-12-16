-- paket-HW: Butulka V2, 2 yeni premium video hədiyyə: "Mələk Döyüşü" 1800 kristal, "Kral Ayı" 1600 kristal. SAYTDAN ƏVVƏL işlədin.
-- Alana qiymətin yarısı gedir. Kristal hədiyyə olduğu üçün səviyyə sayğacına da yazılır.
-- Yalnız iki funksiyanı yeniləyir: bottle2_gift_video (qiymət siyahısına 2 hədiyyə) və bottle2_gifter_chat (səviyyə sayılan hədiyyələr siyahısına 2 hədiyyə). Başqa heç nə dəyişmir.
-- SQL Editor-da Ctrl+A, Run.

create or replace function public.bottle2_gift_video(p_to uuid, p_kind text)
returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $$
declare uid uuid := auth.uid(); mine bigint; hid boolean; left_c int; price int;
begin
  price := case p_kind
    when 'surprizqutu' then 100
    when 'kicikdost'   then 200
    when 'buludpisik'  then 300
    when 'qarbebiri'   then 500
    when 'arfaperisi'  then 800
    when 'kosmikgul'   then 1500
    when 'goybalina'   then 2000
    when 'pegas'       then 4000
    when 'alovejdaha'  then 5000
    when 'kralayi'     then 1600
    when 'melekdoyusu' then 1800
  end;
  if price is null or uid is null or p_to is null or p_to = uid then return jsonb_build_object('error', 'bad'); end if;
  select table_id, seat < 0 into mine, hid from bottle2_seats where user_id = uid;
  if mine is null or hid or not exists (select 1 from bottle2_seats where user_id = p_to and table_id = mine and seat >= 0) then
    return jsonb_build_object('error', 'bad');
  end if;
  perform pg_advisory_xact_lock(7001, mine::int);
  insert into bottle2_wallets (user_id) values (uid) on conflict do nothing;
  update bottle2_wallets set crystals = crystals - price where user_id = uid and crystals >= price returning crystals into left_c;
  if left_c is null then return jsonb_build_object('error', 'crystals'); end if;
  insert into bottle2_wallets (user_id) values (p_to) on conflict do nothing;
  update bottle2_wallets set crystals = crystals + price / 2 where user_id = p_to;
  insert into bottle2_chat (table_id, user_id, to_user, kind, body) values (mine, uid, p_to, p_kind, price::text);
  insert into bottle2_gift_log (from_id, to_id, gift) values (uid, p_to, p_kind);
  return jsonb_build_object('crystals', left_c);
end $$;

revoke all on function public.bottle2_gift_video(uuid, text) from public, anon;
grant execute on function public.bottle2_gift_video(uuid, text) to authenticated;

create or replace function public.bottle2_gifter_chat()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $$
declare amount bigint; lv int; prog bigint; need bigint; old_lv int;
begin
  if new.user_id is null or new.kind not in ('arkana', 'kralaslan', 'kingaslan', 'surprizqutu', 'kicikdost', 'buludpisik', 'qarbebiri', 'arfaperisi', 'kosmikgul', 'goybalina', 'pegas', 'alovejdaha', 'kralayi', 'melekdoyusu') then
    return new;
  end if;
  amount := case when coalesce(new.body, '') ~ '^[0-9]{1,9}$' then new.body::bigint else 0 end;
  if amount <= 0 then return new; end if;
  insert into bottle2_gifter (user_id) values (new.user_id) on conflict do nothing;
  select level, progress + amount into lv, prog from bottle2_gifter where user_id = new.user_id for update;
  old_lv := lv;
  loop
    select l.need into need from bottle2_gifter_levels l where l.level = lv + 1;
    exit when need is null or prog < need;
    prog := prog - need;
    lv := lv + 1;
  end loop;
  update bottle2_gifter set level = lv, progress = prog, spent = spent + amount, updated_at = now() where user_id = new.user_id;
  if lv > old_lv then
    -- body: "səviyyə:növbətiyə qalan" (60-da qalan 0)
    insert into bottle2_chat (table_id, user_id, kind, body)
    values (new.table_id, new.user_id, 'lvl_up', lv::text || ':' || coalesce((select l.need from bottle2_gifter_levels l where l.level = lv + 1) - prog, 0)::text);
  end if;
  return new;
end $$;

revoke all on function public.bottle2_gifter_chat() from public, anon, authenticated;

select 'hazir' as netice,
  pg_get_functiondef('public.bottle2_gift_video(uuid,text)'::regprocedure) like '%melekdoyusu%' as hediyye_funksiyasi,
  pg_get_functiondef('public.bottle2_gifter_chat()'::regprocedure) like '%melekdoyusu%' as seviyye_funksiyasi;
