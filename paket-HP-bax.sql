-- paket-HP-bax: YALNIZ OXUYUR. Şəxsi mesaj qadağası ("privacy_messages") harada yoxlanır?
-- SQL Editor-da Ctrl+A, Run. Nəticəni (bütün sətirləri) göndərin.
select 'funksiya' as tip, p.proname as ad, pg_get_functiondef(p.oid) as melumat
from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public' and pg_get_functiondef(p.oid) ilike '%privacy_messages%'
union all
select 'trigger', t.tgname, pg_get_triggerdef(t.oid)
from pg_trigger t where t.tgrelid = 'public.messages'::regclass and not t.tgisinternal
union all
select 'rls', pol.polname, pg_get_expr(pol.polwithcheck, pol.polrelid)
from pg_policy pol where pol.polrelid = 'public.messages'::regclass and pol.polcmd in ('a', '*')
union all
select 'is_owner', 'is_owner', pg_get_functiondef('public.is_owner'::regproc);
