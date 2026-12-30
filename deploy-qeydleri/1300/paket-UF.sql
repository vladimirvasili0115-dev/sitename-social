-- paket-UF: Admin panel → Məzmun → "Story". Sahib və moderatorlar istənilən Story-ni silə bilir.
-- Yalnız 2 YENİ funksiya yaradır. Mövcud funksiya, cədvəl və qaydalara toxunmur, heç bir Story silmir.
-- Silmə jurnala "delete_story" adı ilə yazılır (o biri məzmun silmələri kimi).
-- Supabase SQL Editor: Ctrl+A, Run. Son sətirdə hamısı true olmalıdır. SONRA deploy.

begin;

-- Son 24 saatın Story-ləri (saytda görünənlər), ən yenisi birinci.
create or replace function public.admin_stories(p_lim integer default 200)
returns table(id uuid, owner_id uuid, owner_name text, image_url text, video_url text, created_at timestamptz)
language plpgsql stable security definer set search_path to ''
as $function$
begin
  if public.is_admin() is not true then raise exception 'not_admin'; end if;
  return query
    select s.id, s.author_id, p.name::text, s.image_url::text, s.video_url::text, s.created_at::timestamptz
      from public.stories s
      left join public.profiles p on p.id = s.author_id
     where s.created_at > now() - interval '24 hours'
     order by s.created_at desc
     limit least(greatest(coalesce(p_lim, 200), 1), 500);
end $function$;

-- Bir Story-ni silir. true = silindi, false = belə Story artıq yoxdur.
create or replace function public.admin_story_delete(p_story uuid)
returns boolean
language plpgsql security definer set search_path to ''
as $function$
declare who uuid;
begin
  if public.is_admin() is not true then raise exception 'not_admin'; end if;
  delete from public.stories s where s.id = p_story returning s.author_id into who;
  if not found then return false; end if;
  perform public.admin_note('delete_story', who, '');
  return true;
end $function$;

revoke all on function public.admin_stories(integer) from public, anon;
revoke all on function public.admin_story_delete(uuid) from public, anon;
grant execute on function public.admin_stories(integer) to authenticated;
grant execute on function public.admin_story_delete(uuid) to authenticated;

commit;

-- Yoxlama (yalnız oxuyur): hamısı true olmalıdır.
select to_regprocedure('public.admin_stories(integer)') is not null as siyahi,
       to_regprocedure('public.admin_story_delete(uuid)') is not null as silme,
       to_regprocedure('public.is_admin()') is not null as icaze_yoxlamasi,
       exists (select 1 from pg_proc where pronamespace = 'public'::regnamespace and proname = 'admin_note') as jurnal,
       (select count(*) = 5 from information_schema.columns where table_schema = 'public' and table_name = 'stories'
          and column_name in ('id', 'author_id', 'image_url', 'video_url', 'created_at')) as sutunlar,
       (select count(*) = 2 from information_schema.columns where table_schema = 'public' and table_name = 'stories'
          and column_name in ('id', 'author_id') and data_type = 'uuid') as id_tipi,
       not exists (select 1 from pg_constraint where contype = 'f' and confrelid = 'public.stories'::regclass
          and confdeltype not in ('c', 'n', 'd')) as baxis_ve_beyenmeler_mane_olmur,
       not has_function_privilege('anon', 'public.admin_story_delete(uuid)', 'execute') as qonaq_sile_bilmir;
