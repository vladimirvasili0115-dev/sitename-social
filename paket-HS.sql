-- paket-HS: Butulka V2, premium hədiyyə "King Aslan" (3000 kristal). SAYTDAN ƏVVƏL işlədin.
-- Göndərəndən 3000 kristal çıxır, alana 1500 kristal yüklənir, masanın çatına 'kingaslan' sətri yazılır (hamı görür, video çatda oynayır).
-- Mövcud bottle2_gift funksiyasına TOXUNMUR; yeni ayrıca funksiya: bottle2_gift_kingaslan. V1-ə toxunmur.
-- SQL Editor-da Ctrl+A, Run.

-- 0) Çat cədvəlində "kind" üçün məhdudiyyət varsa, dayan və onu göstər (onda 'kingaslan' yazıla bilməz).
do $$
declare d text;
begin
  select string_agg(pg_get_constraintdef(c.oid), ' | ') into d
  from pg_constraint c where c.conrelid = 'public.bottle2_chat'::regclass and c.contype = 'c' and pg_get_constraintdef(c.oid) ilike '%kind%';
  if d is not null then raise exception 'bottle2_chat kind məhdudiyyəti var, bu nəticəni göndərin: %', d; end if;
end $$;

create or replace function public.bottle2_gift_kingaslan(p_to uuid)
returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $$
declare uid uuid := auth.uid(); mine bigint; hid boolean; left_c int;
begin
  if uid is null or p_to is null or p_to = uid then return jsonb_build_object('error', 'bad'); end if;
  select table_id, seat < 0 into mine, hid from bottle2_seats where user_id = uid;
  if mine is null or hid or not exists (select 1 from bottle2_seats where user_id = p_to and table_id = mine and seat >= 0) then
    return jsonb_build_object('error', 'bad');
  end if;
  perform pg_advisory_xact_lock(7001, mine::int);
  insert into bottle2_wallets (user_id) values (uid) on conflict do nothing;
  update bottle2_wallets set crystals = crystals - 3000 where user_id = uid and crystals >= 3000 returning crystals into left_c;
  if left_c is null then return jsonb_build_object('error', 'crystals'); end if;
  insert into bottle2_wallets (user_id) values (p_to) on conflict do nothing;
  update bottle2_wallets set crystals = crystals + 1500 where user_id = p_to;
  insert into bottle2_chat (table_id, user_id, to_user, kind, body) values (mine, uid, p_to, 'kingaslan', '3000');
  insert into bottle2_gift_log (from_id, to_id, gift) values (uid, p_to, 'kingaslan');
  return jsonb_build_object('crystals', left_c);
end $$;

revoke all on function public.bottle2_gift_kingaslan(uuid) from public, anon;
grant execute on function public.bottle2_gift_kingaslan(uuid) to authenticated;

select 'hazir' as netice, exists (select 1 from pg_proc where proname = 'bottle2_gift_kingaslan') as funksiya_var;
