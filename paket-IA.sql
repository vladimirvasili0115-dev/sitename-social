-- paket-IA: Faxı (faxikazimov_93b3) blokdan açılır.
--  * Faxı-nın ÖZ cihazları (bloklanan 23 hesabdan heç birinin girmədiyi cihazlar) blokdan çıxır → oradan girsə bloklanmır.
--  * cavadwaka_afee-nin girdiyi BÜTÜN cihazlar blokda qalır / bloka əlavə olunur → Faxı onlardan girsə, sayt onu yenidən avtomatik bloklayır.
--  * Faxı-nın digər saxta hesablarla (23 hesab) ortaq cihazları da blokda qalır.
-- Başqa heç bir hesaba toxunmur. SQL Editor-da Ctrl+A, Run.

do $blk$
declare
  faxi uuid := '93b311fe-b145-4fd8-ac08-f5b811c2eaa4';
  cavad uuid := 'afeefaab-166f-49ca-96c2-ef82f0c43e40';
  -- bloklanan 23 hesab (paket-HX), cavadwaka_afee daxil
  bad uuid[] := array[
    '483cd2d0-4ec1-422e-a04d-59f7507b658a','afeefaab-166f-49ca-96c2-ef82f0c43e40','13471d8b-8e44-4c41-82a0-e4c8a6aea816',
    'd20c35fc-fbce-4226-a898-8e860dccaa0f','719282c5-b30a-476a-9a23-f352d14b843a','e1260dfc-4b52-4140-b924-a410afe992ab',
    '576c9e23-f97b-4a1e-896b-ba5bf1a96189','4085d372-06a5-41ef-96da-66dcfb03757c','ba01f81a-05be-461a-a024-c0ac05b8cede',
    '99b220a4-6cb6-4e4a-b4ed-db8027014499','65d1c373-020b-43ad-8c84-75052eb6e55f','42fe8b41-68d4-4a06-b383-1aeff6fd8bba',
    '756cfa58-c958-40e7-a4a7-81506e9f3df7','6f2f5542-3391-47a7-824c-ccbf66981a59','c4038d31-74b9-4c91-b329-0fb1d823766b',
    'a7a26c77-2e30-4971-a17c-e7ab1f958be6','97f68fde-2ce7-414d-8060-76e62dab68da','7d2cd14f-3659-42b9-ab09-bb66bddf17a5',
    'e053defc-6a77-481e-a30f-36b1cd1b82d6','73bce65c-ec9e-4b45-be68-c3a5592f8e52','c68347fc-605a-4a0a-ab1f-8af683cafd67',
    '87707223-df8f-443a-a32a-2987fbac8214','055a736e-7d8e-4fd4-84af-c70306c026fa'
  ]::uuid[];
  owner uuid;
begin
  select user_id into owner from public.admins where is_owner limit 1;

  -- 1) cavadwaka_afee-nin bütün cihazları blokda olsun (yoxdursa əlavə olunur)
  insert into public.device_bans (device, kind, from_user, reason, banned_by)
    select distinct on (d.device) d.device, d.kind, cavad, 'Saxta hesablar (cavadwaka_afee ilə eyni cihazlar)', owner
    from public.user_devices d where d.user_id = cavad
    on conflict (device) do nothing;

  -- 2) Faxı-nın öz cihazları (23 hesabdan heç birinin girmədiyi) blokdan çıxır
  delete from public.device_bans b
  where b.device in (select d.device from public.user_devices d where d.user_id = faxi)
    and not exists (select 1 from public.user_devices o where o.device = b.device and o.user_id = any(bad));

  -- 3) Faxı-nın hesab bloku açılır (admin paneldəki "Blokdan çıxar" ilə eyni)
  update auth.users set banned_until = null where id = faxi;
  delete from public.user_bans where user_id = faxi;
  begin perform public.admin_note('unban', faxi, 'paket-IA: öz cihazları açıq, cavadwaka_afee cihazları blokda'); exception when others then null; end;
  begin perform public.ban_avatar_sync(); exception when others then null; end;
end $blk$;

-- Nəticə: Faxı-nın vəziyyəti və hər cihazı
select 'hesab' as nov, coalesce(u.banned_until::text, 'blokda deyil') as veziyyet, null::text as model, null::text as basqa_hesablar
from auth.users u where u.id = '93b311fe-b145-4fd8-ac08-f5b811c2eaa4'
union all
select 'cihaz',
       case when exists (select 1 from public.device_bans b where b.device = d.device) then 'BLOKDA' else 'açıq' end,
       coalesce(nullif(d.info->>'model', ''), '(model yoxdur)'),
       (select string_agg(coalesce(p.handle, o.user_id::text), ', ') from public.user_devices o left join public.profiles p on p.id = o.user_id
          where o.device = d.device and o.user_id <> d.user_id)
from public.user_devices d where d.user_id = '93b311fe-b145-4fd8-ac08-f5b811c2eaa4'
union all
select 'cavadwaka_afee cihazları', count(*) filter (where exists (select 1 from public.device_bans b where b.device = d.device))::text || ' / ' || count(*)::text || ' blokda', null, null
from public.user_devices d where d.user_id = 'afeefaab-166f-49ca-96c2-ef82f0c43e40';
