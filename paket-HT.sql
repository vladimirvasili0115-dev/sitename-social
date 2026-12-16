-- paket-HT: Butulka V2, 9 yeni premium video hədiyyə. SAYTDAN ƏVVƏL işlədin (sonra da olar: o vaxta qədər "Göndərmək olmadı" yazır, kristal çıxmır).
-- Qiymətlər serverdədir. Göndərəndən qiymət çıxır, alana yarısı yüklənir, masanın çatına hədiyyənin adı ilə sətir yazılır (hamı görür, video çatı örtür).
-- Arkana / Kral Aslan / King Aslan funksiyalarına və bottle2_gift-ə TOXUNMUR; yeni ayrıca funksiya: bottle2_gift_video. V1-ə toxunmur.
-- SQL Editor-da Ctrl+A, Run.

-- 0) Çat cədvəlində "kind" üçün məhdudiyyət varsa, dayan və onu göstər.
do $$
declare d text;
begin
  select string_agg(pg_get_constraintdef(c.oid), ' | ') into d
  from pg_constraint c where c.conrelid = 'public.bottle2_chat'::regclass and c.contype = 'c' and pg_get_constraintdef(c.oid) ilike '%kind%';
  if d is not null then raise exception 'bottle2_chat kind məhdudiyyəti var, bu nəticəni göndərin: %', d; end if;
end $$;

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

select 'hazir' as netice, exists (select 1 from pg_proc where proname = 'bottle2_gift_video') as funksiya_var;
