-- paket-UF-geri: paket-UF-nin 2 funksiyasını götürür. ƏVVƏL 1301 deploy, SONRA bu SQL.
drop function if exists public.admin_stories(integer);
drop function if exists public.admin_story_delete(uuid);
select to_regprocedure('public.admin_stories(integer)') is null and to_regprocedure('public.admin_story_delete(uuid)') is null as geri_qaytarildi;
