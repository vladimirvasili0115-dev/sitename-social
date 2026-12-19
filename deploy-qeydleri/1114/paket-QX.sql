-- paket-QX: @robot2_d68b (kəllə hesabı) — heç kəs onun məftunu ola bilməz (V1 və V2).
-- Yalnız bir sətir əlavə olunur: hədəf bu hesabdırsa, ürək çıxılmadan -1 qaytarılır.
-- Qalan hər şey canlı bottle_admire / bottle2_admire ilə eynidir (19.12.2026 oxunub).
-- Mövcud məftun yazıları SİLİNMİR (kartda onsuz da görünmür).

CREATE OR REPLACE FUNCTION public.bottle_admire(p_to uuid)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare uid uuid := auth.uid(); cur bottle_admirers; price int; left_hearts int; their bigint; old_table bigint; info jsonb; real_part int; counted boolean; keep_amount int;
begin
  if uid is null or p_to is null then return -1; end if;
  -- (paket-QX) kəllə hesabının məftunluğu kilidlidir
  if p_to = 'd68bc84b-22b5-4bf3-a4e7-60b984e7855e'::uuid then return -1; end if;
  if not exists (select 1 from profiles where id = p_to) then return -1; end if;
  if exists (select 1 from bottle_admire_block where user_id = uid) then return -3; end if;
  select * into cur from bottle_admirers where target = p_to for update;
  if found and cur.admirer = uid then return -1; end if;
  -- Özünü yalnız başqasına məxsus olanda azad etmək olar.
  if p_to = uid and not found then return -1; end if;
  price := coalesce(cur.amount, 0) + 1;
  insert into bottle_wallets (user_id) values (uid) on conflict do nothing;
  real_part := price - bottle_free_part(uid, price); -- (paket-JY)
  counted := real_part * 2 > price;
  update bottle_wallets set hearts = hearts - price where user_id = uid and hearts >= price returning hearts into left_hearts;
  if left_hearts is null then return -1; end if;
  -- (paket-JY) paid with admin bonus hearts: the admirer changes (everybody sees it), but the price/count does not go up and the influence log is skipped
  keep_amount := case when counted then price else coalesce(cur.amount, 0) end;
  if not counted then perform set_config('bottle.free_admire', '1', true); end if;
  insert into bottle_admirers (target, admirer, amount, at) values (p_to, uid, keep_amount, now())
    on conflict (target) do update set admirer = excluded.admirer, amount = excluded.amount, at = now();
  perform set_config('bottle.free_admire', '0', true);
  info := jsonb_build_object('amount', keep_amount, 'by', (select name from profiles where id = uid), 'avatar', (select avatar_url from profiles where id = uid), 'target', (select name from profiles where id = p_to), 'target_avatar', (select avatar_url from profiles where id = p_to), 'old', (select name from profiles where id = cur.admirer and cur.admirer <> p_to), 'self', p_to = uid);
  select table_id into their from bottle_seats where user_id = p_to;
  if their is not null then insert into bottle_chat (table_id, user_id, to_user, kind, body) values (their, uid, p_to, 'admire', info::text); end if;
  -- Özünü azad etmiş adamın (sahib = özü) yeri alınanda ayrıca bildiriş getmir — o artıq yuxarıdakı mesajı alır.
  if cur.admirer is not null and cur.admirer <> uid and cur.admirer <> p_to then
    select table_id into old_table from bottle_seats where user_id = cur.admirer;
    if old_table is not null then insert into bottle_chat (table_id, user_id, to_user, kind, body) values (old_table, uid, cur.admirer, 'admire_lost', info::text); end if;
  end if;
  return left_hearts;
end $function$;

CREATE OR REPLACE FUNCTION public.bottle2_admire(p_to uuid)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare uid uuid := auth.uid(); cur bottle2_admirers; price int; left_hearts int; their bigint; old_table bigint; info jsonb; real_part int; counted boolean; keep_amount int;
begin
  if uid is null or p_to is null then return -1; end if;
  -- (paket-QX) kəllə hesabının məftunluğu kilidlidir
  if p_to = 'd68bc84b-22b5-4bf3-a4e7-60b984e7855e'::uuid then return -1; end if;
  if not exists (select 1 from profiles where id = p_to) then return -1; end if;
  if exists (select 1 from bottle2_admire_block where user_id = uid) then return -3; end if;
  select * into cur from bottle2_admirers where target = p_to for update;
  if found and cur.admirer = uid then return -1; end if;
  -- Özünü yalnız başqasına məxsus olanda azad etmək olar.
  if p_to = uid and not found then return -1; end if;
  price := coalesce(cur.amount, 0) + 1;
  insert into bottle2_wallets (user_id) values (uid) on conflict do nothing;
  real_part := price - bottle2_free_part(uid, price); -- (paket-JY)
  counted := real_part * 2 > price;
  update bottle2_wallets set hearts = hearts - price where user_id = uid and hearts >= price returning hearts into left_hearts;
  if left_hearts is null then return -1; end if;
  -- (paket-JY) paid with admin bonus hearts: the admirer changes (everybody sees it), but the price/count does not go up and the influence log is skipped
  keep_amount := case when counted then price else coalesce(cur.amount, 0) end;
  if not counted then perform set_config('bottle.free_admire', '1', true); end if;
  insert into bottle2_admirers (target, admirer, amount, at) values (p_to, uid, keep_amount, now())
    on conflict (target) do update set admirer = excluded.admirer, amount = excluded.amount, at = now();
  perform set_config('bottle.free_admire', '0', true);
  info := jsonb_build_object('amount', keep_amount, 'by', (select name from profiles where id = uid), 'avatar', (select avatar_url from profiles where id = uid), 'target', (select name from profiles where id = p_to), 'target_avatar', (select avatar_url from profiles where id = p_to), 'old', (select name from profiles where id = cur.admirer and cur.admirer <> p_to), 'self', p_to = uid);
  select table_id into their from bottle2_seats where user_id = p_to;
  if their is not null then insert into bottle2_chat (table_id, user_id, to_user, kind, body) values (their, uid, p_to, 'admire', info::text); end if;
  -- Özünü azad etmiş adamın (sahib = özü) yeri alınanda ayrıca bildiriş getmir — o artıq yuxarıdakı mesajı alır.
  if cur.admirer is not null and cur.admirer <> uid and cur.admirer <> p_to then
    select table_id into old_table from bottle2_seats where user_id = cur.admirer;
    if old_table is not null then insert into bottle2_chat (table_id, user_id, to_user, kind, body) values (old_table, uid, cur.admirer, 'admire_lost', info::text); end if;
  end if;
  return left_hearts;
end $function$;
