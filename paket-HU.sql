-- paket-HU: Butulka V2 — hədiyyə səviyyələri (1–60, 60 = VIP) və BonusMarket ürək → kristal mübadiləsinin bağlanması.
-- SAYTDAN ƏVVƏL işlədin. SQL Editor-da Ctrl+A, Run. V1-ə toxunmur.
--
-- Nə edir:
--  1) bottle2_gifter_levels: hər səviyyəyə keçmək üçün lazım olan kristal (sayğac hər səviyyədə 0-dan başlayır).
--  2) bottle2_gifter: hər oyunçunun səviyyəsi (hamı 1-dən başlayır), sayğacı, son masası və çıxış vaxtı.
--  3) Kristal hədiyyə (arkana, kralaslan, kingaslan və bottle2_gift_video hədiyyələri) çata yazılanda xərclənən kristal sayğaca əlavə olunur;
--     səviyyə qalxanda masanın çatına 'lvl_up' sətri yazılır. Ürək hədiyyələri sayılmır. Hədiyyə funksiyalarına TOXUNMUR (trigger ilə).
--  4) Masaya oturanda: 10–59 səviyyə → həmin masanın çatına 'lvl_join'; 60 VIP → 60 dəqiqədən çox uzaq qalıbsa, oyunçusu olan BÜTÜN masalara 'vip_join'.
--     Masadan-masaya keçəndə və 2 dəqiqə ərzində eyni masaya qayıdanda yazılmır. Görünməz rejim (seat < 0) yazılmır.
--  5) bottle2_sync: hər oturan oyunçuya 'lv' əlavə olunur; 'vip_join' sətrinin adı ('fname') da gəlir. Qalan hər şey əvvəlki kimidir.
--  6) bottle2_exchange (ürək → kristal) bağlanır: həmişə {error:'closed'} qaytarır.

-- 0) Çat cədvəlində "kind" üçün məhdudiyyət varsa, dayan.
do $$
declare d text;
begin
  select string_agg(pg_get_constraintdef(c.oid), ' | ') into d
  from pg_constraint c where c.conrelid = 'public.bottle2_chat'::regclass and c.contype = 'c' and pg_get_constraintdef(c.oid) ilike '%kind%';
  if d is not null then raise exception 'bottle2_chat kind məhdudiyyəti var, bu nəticəni göndərin: %', d; end if;
end $$;

-- 1) Səviyyə həddləri: level = bu səviyyəyə keçmək üçün (əvvəlki səviyyədən sonra) lazım olan kristal.
create table if not exists public.bottle2_gifter_levels (level int primary key, need bigint not null check (need > 0));
alter table public.bottle2_gifter_levels enable row level security;
insert into public.bottle2_gifter_levels (level, need) values
  (2, 3000), (3, 5500), (4, 7300), (5, 9500), (6, 12000), (7, 15000), (8, 17500), (9, 20000), (10, 22500),
  (11, 25000), (12, 30000), (13, 33500), (14, 35000), (15, 38000), (16, 40000), (17, 42500), (18, 42500), (19, 42500), (20, 40500),
  (21, 41500), (22, 43500), (23, 45000), (24, 60000), (25, 60500), (26, 65000), (27, 75000), (28, 80000), (29, 90000), (30, 100000),
  (31, 120000), (32, 150000), (33, 170000), (34, 180000), (35, 200000), (36, 220000), (37, 250000), (38, 300000), (39, 500000), (40, 550000),
  (41, 600000), (42, 650000), (43, 700000), (44, 750000), (45, 800000), (46, 850000), (47, 900000), (48, 1000000), (49, 1200000), (50, 1300000),
  (51, 1350000), (52, 1450000), (53, 1550000), (54, 1700000), (55, 2000000), (56, 2300000), (57, 2350000), (58, 2400000), (59, 2500000), (60, 6000000)
on conflict (level) do update set need = excluded.need;

-- 2) Oyunçuların səviyyəsi. Sətri olmayan oyunçu = səviyyə 1, sayğac 0.
create table if not exists public.bottle2_gifter (
  user_id uuid primary key,
  level int not null default 1,
  progress bigint not null default 0,      -- son səviyyədən bəri xərclənən kristal
  spent bigint not null default 0,         -- ümumi xərclənən kristal (məlumat üçün)
  last_table bigint,                       -- son çıxdığı masa
  last_left_at timestamptz,                -- son dəfə masadan çıxdığı vaxt
  vip_said_at timestamptz,                 -- VIP elanının son vaxtı
  updated_at timestamptz not null default now()
);
alter table public.bottle2_gifter enable row level security; -- birbaşa oxuma/yazma yoxdur, yalnız funksiyalar

-- 3) Kristal hədiyyədən sonra sayğac və səviyyə.
create or replace function public.bottle2_gifter_chat()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $$
declare amount bigint; lv int; prog bigint; need bigint; old_lv int;
begin
  if new.user_id is null or new.kind not in ('arkana', 'kralaslan', 'kingaslan', 'surprizqutu', 'kicikdost', 'buludpisik', 'qarbebiri', 'arfaperisi', 'kosmikgul', 'goybalina', 'pegas', 'alovejdaha') then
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

drop trigger if exists zz_gifter_level on public.bottle2_chat;
create trigger zz_gifter_level after insert on public.bottle2_chat for each row execute function public.bottle2_gifter_chat();

-- 4) Masaya oturanda giriş elanı.
create or replace function public.bottle2_gifter_seat_in()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $$
declare g bottle2_gifter; lv int;
begin
  if new.seat < 0 then return new; end if; -- görünməz rejim
  select * into g from bottle2_gifter where user_id = new.user_id;
  lv := coalesce(g.level, 1);
  if lv >= 60 then
    -- VIP: oyundan 60 dəqiqədən çox uzaq qalıbsa (və ya ilk dəfədirsə), oyunçusu olan bütün masalara bir dəfə.
    if (g.last_left_at is null or g.last_left_at < now() - interval '60 minutes')
       and (g.vip_said_at is null or g.vip_said_at < now() - interval '60 minutes') then
      insert into bottle2_chat (table_id, user_id, kind, body)
      select t.id, new.user_id, 'vip_join', lv::text from bottle2_tables t
      where t.id = new.table_id or exists (select 1 from bottle2_seats s where s.table_id = t.id and s.seat >= 0 and s.user_id <> new.user_id);
      update bottle2_gifter set vip_said_at = now() where user_id = new.user_id;
    end if;
  elsif lv >= 10 then
    -- 2 dəqiqə ərzində eyni masaya qayıdış (bağlantı qırılması) elan olunmur.
    if not (g.last_table = new.table_id and g.last_left_at > now() - interval '2 minutes') then
      insert into bottle2_chat (table_id, user_id, kind, body) values (new.table_id, new.user_id, 'lvl_join', lv::text);
    end if;
  end if;
  return new;
end $$;

drop trigger if exists zz_gifter_seat_in on public.bottle2_seats;
create trigger zz_gifter_seat_in after insert on public.bottle2_seats for each row execute function public.bottle2_gifter_seat_in();

-- Masadan çıxanda son masa və vaxt yadda qalır (yalnız sətri olan oyunçular üçün: səviyyə 1-lər üçün lazım deyil).
create or replace function public.bottle2_gifter_seat_out()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $$
begin
  -- Çıxış vaxtı = son "buradayam" (last_seen): köhnəlmiş yer sonradan silinsə də, real çıxış vaxtı yazılır.
  update bottle2_gifter set last_table = old.table_id, last_left_at = least(now(), old.last_seen) where user_id = old.user_id and level >= 10;
  return old;
end $$;

drop trigger if exists zz_gifter_seat_out on public.bottle2_seats;
create trigger zz_gifter_seat_out after delete on public.bottle2_seats for each row execute function public.bottle2_gifter_seat_out();

revoke all on function public.bottle2_gifter_chat() from public, anon, authenticated;
revoke all on function public.bottle2_gifter_seat_in() from public, anon, authenticated;
revoke all on function public.bottle2_gifter_seat_out() from public, anon, authenticated;

-- 5) bottle2_sync: canlı versiyanın eynisi + oturanlara 'lv', 'vip_join' sətrinə 'fname'.
CREATE OR REPLACE FUNCTION public.bottle2_sync(p_after bigint DEFAULT 0)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare uid uuid := auth.uid(); tid bigint; t bottle2_tables; result jsonb; my_seat int;
begin
  -- Diskə az yazmaq üçün: "buradayam" vaxtı hər saniyə yox, ən çox 5 saniyədən bir yazılır.
  select table_id, seat into tid, my_seat from bottle2_seats where user_id = uid;
  if tid is null then return null; end if;
  update bottle2_seats set last_seen = now() where user_id = uid and last_seen < now() - interval '5 seconds';
  perform bottle2_tick(tid);
  -- Aktivlik vaxtı (Bakı günü ilə): hər sinxron ən çox 5 saniyə əlavə edir.
  insert into bottle2_wallets (user_id) values (uid) on conflict do nothing;
  update bottle2_wallets set active_secs = case when active_day = (now() at time zone 'Asia/Baku')::date then active_secs + least(greatest(extract(epoch from now() - coalesce(active_ping, now()))::int, 0), 10) else 0 end,
    active_claimed = case when active_day = (now() at time zone 'Asia/Baku')::date then active_claimed else 0 end,
    active_day = (now() at time zone 'Asia/Baku')::date, active_ping = now()
  where user_id = uid and (active_ping is null or active_ping < now() - interval '5 seconds' or active_day is distinct from (now() at time zone 'Asia/Baku')::date);
  select * into t from bottle2_tables where id = tid;
  if not found then return null; end if;
  select jsonb_build_object(
    'table', t.id, 'me', uid, 'session', (select token from bottle2_sessions where user_id = uid),
    'hidden', my_seat < 0, -- (paket-KC)
    'chat_ban', (select (extract(epoch from cb.until) * 1000)::bigint from bottle2_chat_bans cb where cb.user_id = uid and cb.until > now()), -- (paket-KG) muted by the owner / a moderator
    'now', (extract(epoch from now()) * 1000)::bigint, 'phase', t.phase, 'phase_at', (extract(epoch from t.phase_at) * 1000)::bigint,
    'hearts', coalesce((select hearts from bottle2_wallets where user_id = uid), 12), 'vip', bottle2_is_vip(uid),
    'active', (select jsonb_build_object('secs', active_secs, 'claimed', active_claimed) from bottle2_wallets where user_id = uid),
    'compliments', coalesce((select compliments from bottle2_wallets where user_id = uid), 0),
    'frames', coalesce((select to_jsonb(frames) from bottle2_wallets where user_id = uid), '[]'::jsonb),
    'room', case when t.private then jsonb_build_object('name', t.room_name, 'capacity', t.capacity, 'owner', t.owner, 'id', t.id) else null end,
    'skin', t.skin,
    'plus', case when t.plus_owner is not null then jsonb_build_object('owner', t.plus_owner, 'color', t.plus_color, 'locked', t.room_pass is not null) else null end,
    'is_plus', bottle2_is_plus(uid),
    'muted', exists (select 1 from bottle2_mutes mu where mu.table_id = tid and mu.user_id = uid),
    'wheel', coalesce((select value from bottle2_config where key = 'wheel_enabled'), 'on') = 'on',
    'track', case when t.track_ref is null or t.track_at < now() - interval '15 minutes' then null else jsonb_build_object('kind', t.track_kind, 'ref', t.track_ref, 'title', t.track_title, 'by', t.track_by, 'to', t.track_to, 'at', (extract(epoch from t.track_at) * 1000)::bigint) end,
    'chances', coalesce((select chances from bottle2_wallets where user_id = uid), 0),
    'winner', (select jsonb_build_object('name', p.name, 'amount', w.amount) from bottle2_wheel_wins w join profiles p on p.id = w.user_id order by w.id desc limit 1),
    'turn', t.turn_user, 'target', t.target_user, 'spinner_answer', t.spinner_answer, 'target_answer', t.target_answer, 'round', t.round,
    'seats', coalesce((select jsonb_agg(jsonb_build_object(
        'seat', s.seat, 'id', s.user_id, 'name', p.name, 'avatar', p.avatar_url, 'gender', p.gender, 'kisses', s.kisses,
        'status', left(to_jsonb(p)->>'status', 120),
        'kicked', (select jsonb_build_object('by', kk.by_user, 'at', (extract(epoch from kk.at) * 1000)::bigint) from bottle2_kicks kk where kk.target = s.user_id and kk.table_id = tid),
        'muted', exists (select 1 from bottle2_mutes mu2 where mu2.table_id = tid and mu2.user_id = s.user_id),
        'top', exists (select 1 from bottle2_top_badge tb where tb.user_id = s.user_id and tb.until > now()),
        'vip_badge', exists (select 1 from bottle2_vip v where v.user_id = s.user_id and v.until > now()),
        'pass', exists (select 1 from bottle2_season ss where ss.user_id = s.user_id and ss.season = bottle2_season_now() and ss.premium),
        'frame', coalesce((select frame from bottle2_wallets where user_id = s.user_id), 0),
        'total', coalesce((select kisses_total from bottle2_wallets where user_id = s.user_id), 0),
        'smiles', coalesce((select smiles_total from bottle2_wallets where user_id = s.user_id), 0),
        'songs', coalesce((select songs_total from bottle2_wallets where user_id = s.user_id), 0),
        'lv', coalesce((select gl.level from bottle2_gifter gl where gl.user_id = s.user_id), 1), -- (paket-HU) hədiyyə səviyyəsi
        'zodiac', bottle2_zodiac(nullif(p.birthday::text, '')::date),
        'admirer', (select jsonb_build_object('id', a.admirer, 'name', ap.name, 'avatar', ap.avatar_url, 'amount', a.amount) from bottle2_admirers a join profiles ap on ap.id = a.admirer where a.target = s.user_id),
        'age', case when nullif(p.birthday::text, '') is null then null else extract(year from age(nullif(p.birthday::text, '')::date))::int end
      ) order by s.seat) from bottle2_seats s join profiles p on p.id = s.user_id where s.table_id = tid and s.seat >= 0), '[]'::jsonb), -- (paket-KC) hidden watchers are not listed
    'chat', coalesce((select jsonb_agg(c order by (c->>'id')::bigint) from (
        select jsonb_build_object('id', b.id, 'from', b.user_id, 'to', b.to_user, 'kind', b.kind, 'body', b.body, 'seed', b.seed,
          'role', (select case when coalesce((to_jsonb(a)->>'is_owner')::boolean, false) then 'owner' else 'mod' end from admins a where a.user_id = b.user_id), -- (paket-KC)
          'fname', case when b.kind = 'vip_join' or exists (select 1 from admins a2 where a2.user_id = b.user_id) then (select name from profiles where id = b.user_id) end, -- (paket-HU) vip_join: başqa masadan gələn VIP-in adı
          'favatar', case when exists (select 1 from admins a3 where a3.user_id = b.user_id) then (select avatar_url from profiles where id = b.user_id) end,
          'tname', case when b.kind in ('staff_bonus', 'staff_mute') then (select name from profiles where id = b.to_user) end) as c
        from bottle2_chat b where b.table_id = tid and b.id > p_after order by b.id desc limit 200) x), '[]'::jsonb)
  ) into result;
  return result;
end $function$;

-- 6) BonusMarket: ürək → kristal mübadiləsi bağlanır.
create or replace function public.bottle2_exchange(p_crystals integer)
returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $$
begin
  return jsonb_build_object('error', 'closed');
end $$;

select 'hazir' as netice,
  (select count(*) from bottle2_gifter_levels) as seviyye_sayi,
  exists (select 1 from pg_trigger where tgname = 'zz_gifter_level') as hediyye_trigger,
  exists (select 1 from pg_trigger where tgname = 'zz_gifter_seat_in') as giris_trigger;
