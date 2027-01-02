-- paket-UG: Butulka Global (V2) müvəqqəti fasilə. Yalnız sahib girə bilir, qalan hamı masalardan çıxarılır.
-- 1) bottle2_can və bottle2_pk_can canlı mətni saxlanılır, yalnız "fasilə yoxdur" şərti əlavə olunur.
-- 2) Fasilədə sahibdən başqa heç kim masaya otura bilmir (giriş hansı funksiyadan gəlsə də).
-- 3) Gedən PK döyüşləri indiki xalla bağlanır və adi qayda ilə payı ödənir, açıq PK lobbiləri söndürülür.
-- V1-ə, ürəklərə və balanslara toxunmur. Açmaq: paket-UG-geri.sql. Yenidən bağlamaq: bu faylı təkrar Run et.
-- Supabase SQL Editor: Ctrl+A, Run. Son sətirdə hamısı true olmalıdır. SONRA deploy.
begin;

create table if not exists public.bottle2_pause (one boolean primary key default true check (one), closed boolean not null default false);
alter table public.bottle2_pause enable row level security;
revoke all on public.bottle2_pause from public, anon, authenticated;

-- Çağıran üçün oyun bağlıdırmı? (sahib üçün həmişə false)
create or replace function public.bottle2_paused() returns boolean
language sql stable security definer set search_path to 'public' as $function$
  select coalesce((select closed from bottle2_pause), false) and not coalesce(is_owner(), false);
$function$;
revoke execute on function public.bottle2_paused() from public;
grant execute on function public.bottle2_paused() to anon, authenticated;

do $do$
declare f text; d text; k constant text := 'auth.uid() is not null';
begin
  foreach f in array array['public.bottle2_can()', 'public.bottle2_pk_can()'] loop
    d := pg_get_functiondef(f::regprocedure);
    if position('bottle2_paused()' in d) > 0 then continue; end if;
    if (length(d) - length(replace(d, k, ''))) / length(k) <> 1 then
      raise exception '% gözlənilən kimi deyil, heç nə dəyişmədi. Bu xətanı mənə göndərin.', f;
    end if;
    execute replace(d, k, k || ' and not bottle2_paused()');
  end loop;
end $do$;

create or replace function public.bottle2_pause_seat() returns trigger
language plpgsql security definer set search_path to 'public' as $function$
begin
  if bottle2_paused() then return null; end if; -- yer yazılmır
  return new;
end $function$;
drop trigger if exists aa_pause_seat on public.bottle2_seats;
create trigger aa_pause_seat before insert on public.bottle2_seats for each row execute function public.bottle2_pause_seat();

insert into public.bottle2_pause (one, closed) values (true, true) on conflict (one) do update set closed = true;

do $do$
declare r record;
begin
  for r in select id from public.bottle2_pk where status = 'live' loop
    update public.bottle2_pk set ends_at = now() where id = r.id and ends_at > now();
    perform public.bottle2_pk_settle(r.id);
  end loop;
  update public.bottle2_pk set status = 'off' where status = 'lobby';
end $do$;

delete from public.bottle2_queue;
delete from public.bottle2_seats;

commit;

-- Yoxlama (yalnız oxuyur): hamısı true olmalıdır.
select (select closed from public.bottle2_pause) as fasile_aciqdir,
       pg_get_functiondef('public.bottle2_can()'::regprocedure) like '%bottle2_paused()%' as giris_bagli,
       pg_get_functiondef('public.bottle2_pk_can()'::regprocedure) like '%bottle2_paused()%' as pk_bagli,
       not exists (select 1 from public.bottle2_seats s where not exists (select 1 from public.admins a where a.user_id = s.user_id and a.is_owner)) as masalar_bosdur,
       not exists (select 1 from public.bottle2_pk where status in ('lobby', 'live')) as pk_masasi_yoxdur,
       has_function_privilege('anon', 'public.bottle2_paused()', 'execute') as mesaj_hamiya_gorunur;
