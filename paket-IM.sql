-- paket-IM: oyun içində ürəkli hədiyyələri bir hesaba bağlayır (18.12.2026).
-- Hesab: @robot2_d68b (d68bc84b-22b5-4bf3-a4e7-60b984e7855e). V1 (bottle_gift) və V2 (bottle2_gift).
-- Kristallı effektli hədiyyələr (bottle2_gift_arkana, _video və s.), saytdakı manatla hədiyyələr, çat və mahnı həsri DƏYİŞMİR.
-- Funksiyalar canlı tərifindən götürülür, yalnız bir yoxlama sətri əlavə olunur. Təkrar işlətmək zərərsizdir.

create table if not exists public.bottle_gift_block (
  user_id uuid primary key,
  created_at timestamptz not null default now()
);
alter table public.bottle_gift_block enable row level security;
revoke all on public.bottle_gift_block from anon, authenticated;

insert into public.bottle_gift_block (user_id) values ('d68bc84b-22b5-4bf3-a4e7-60b984e7855e') on conflict do nothing;

create or replace function public.bottle_gift_blocked(p_user uuid)
returns boolean language sql stable security definer set search_path to 'public'
as $$ select exists (select 1 from bottle_gift_block where user_id = p_user) $$;
revoke all on function public.bottle_gift_blocked(uuid) from public, anon, authenticated;

do $$
declare
  d text;
  anchor text;
  checkline text;
  f text;
  rej text;
begin
  foreach f in array array['public.bottle_gift(uuid,text,integer,integer)', 'public.bottle2_gift(uuid,text,integer,integer)'] loop
    d := pg_get_functiondef(f::regprocedure);
    if position('bottle_gift_blocked' in d) > 0 then
      raise notice '% artıq yoxlamanı saxlayır, keçildi', f;
      continue;
    end if;
    if f like 'public.bottle2%' then
      anchor := 'else 5000 end) then return -1; end if;'; rej := 'bottle2_gift_rejects';
    else
      anchor := 'else 500 end) then return -1; end if;'; rej := 'bottle_gift_rejects';
    end if;
    if (length(d) - length(replace(d, anchor, ''))) / length(anchor) <> 1 then
      raise exception '% içində lövbər sətri tam bir dəfə tapılmadı, heç nə dəyişmədi', f;
    end if;
    checkline := anchor || E'\r\n  if bottle_gift_blocked(p_to) then insert into ' || rej
      || ' (user_id, gift, price, reason) values (uid, p_gift, p_price, ''no_gifts''); return -1; end if; -- (paket-IM)';
    execute replace(d, anchor, checkline);
  end loop;
end $$;

-- Yoxlama: hər ikisi true olmalıdır.
select position('bottle_gift_blocked' in pg_get_functiondef('public.bottle_gift(uuid,text,integer,integer)'::regprocedure)) > 0 as v1_ok,
       position('bottle_gift_blocked' in pg_get_functiondef('public.bottle2_gift(uuid,text,integer,integer)'::regprocedure)) > 0 as v2_ok;
