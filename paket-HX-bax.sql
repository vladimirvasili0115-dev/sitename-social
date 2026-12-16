-- paket-HX-bax: YALNIZ OXUYUR, heç nə dəyişmir.
-- 1) Saytın blok funksiyaları (admin_set_ban, admin_device_ban) necə işləyir.
-- 2) cavadwaka_afee ilə əlaqəli 25 hesab bazada tapılırmı, indi blokdadırmı.
-- SQL Editor-da Ctrl+A, Run. Nəticənin bütün sətirlərini göndərin.

with handles(h) as (values
  ('oktaysirinli_756c'), ('hakanibrahim_4085'), ('konulseyidova_99b2'), ('afaqilhame_483c'), ('ilhammemmedov_ba01'), ('nurlansahmeran_42fe'),
  ('gunayeliyeva_576c'), ('veliyevibrahim_8770'), ('ulvirasamedova_73bc'), ('yeganeferzeliyeva_055a'), ('meryemalxasova_65d1'), ('p30ee25c78ecf3570ccff_a7a2'),
  ('cavadwaka_afee'), ('cavadwaka0008_94b6'), ('sevincbabayeva298_7d2c'), ('elovsetnovruzov376_7192'), ('p1ca541437c0c8af56971_c403'), ('faxikazimov_93b3'),
  ('orxamemmedov_6f2f'), ('eliyevnicat_d20c'), ('unbetovafatma_c683'), ('dilareeliyeva_1347'), ('fuadkazimli_e126'), ('turalqudretov96_e053')
)
select 'hesab' as nov, h.h as ad, p.id::text as id, p.name as metn
from handles h left join public.profiles p on p.handle = h.h

union all
-- BaKiNkA: handle tam yadda deyil (pca4c6c…_97f6), prefikslə axtarılır
select 'hesab', p.handle, p.id::text, p.name from public.profiles p where p.handle like 'pca4c6c%' and p.handle like '%_97f6'

union all
select 'funksiya', p.proname, pg_get_function_identity_arguments(p.oid), pg_get_functiondef(p.oid)
from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public' and p.proname in ('admin_set_ban', 'admin_device_ban', 'my_ban', 'admin_banned_list')

order by 1, 2;
