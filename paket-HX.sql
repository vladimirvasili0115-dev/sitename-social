-- paket-HX: cavadwaka_afee ilə əlaqəli 23 hesabın (XƏZƏR və Faxı çıxarılıb) MÜDDƏTSİZ bloku + onların bütün cihazlarının bloku.
-- Admin paneldəki "Blokla (müddətsiz)" və "Cihazı blokla" ilə eyni işi görür (admin_set_ban / admin_device_ban kimi),
-- amma SQL Editor-da admin girişi olmadığı üçün birbaşa yazır. Hesablar və məlumatları SİLİNMİR.
-- Geri qaytarmaq: admin paneldə "Blokdan çıxar" (hesab) və cihaz blokunu açmaq.
-- SQL Editor-da Ctrl+A, Run.

do $blk$
declare
  ids uuid[] := array[
    '483cd2d0-4ec1-422e-a04d-59f7507b658a', -- afaqilhame_483c AfRoDiTa
    'afeefaab-166f-49ca-96c2-ef82f0c43e40', -- cavadwaka_afee (əsas)
    '13471d8b-8e44-4c41-82a0-e4c8a6aea816', -- dilareeliyeva_1347 Dilare
    'd20c35fc-fbce-4226-a898-8e860dccaa0f', -- eliyevnicat_d20c seulement
    '719282c5-b30a-476a-9a23-f352d14b843a', -- elovsetnovruzov376_7192 Eli
    'e1260dfc-4b52-4140-b924-a410afe992ab', -- fuadkazimli_e126 Fuad
    '576c9e23-f97b-4a1e-896b-ba5bf1a96189', -- gunayeliyeva_576c Günay
    '4085d372-06a5-41ef-96da-66dcfb03757c', -- hakanibrahim_4085 Hakan
    'ba01f81a-05be-461a-a024-c0ac05b8cede', -- ilhammemmedov_ba01 İlham
    '99b220a4-6cb6-4e4a-b4ed-db8027014499', -- konulseyidova_99b2 Seyid
    '65d1c373-020b-43ad-8c84-75052eb6e55f', -- meryemalxasova_65d1 Melek
    '42fe8b41-68d4-4a06-b383-1aeff6fd8bba', -- nurlansahmeran_42fe Nuno
    '756cfa58-c958-40e7-a4a7-81506e9f3df7', -- oktaysirinli_756c Merdan
    '6f2f5542-3391-47a7-824c-ccbf66981a59', -- orxamemmedov_6f2f
    'c4038d31-74b9-4c91-b329-0fb1d823766b', -- p1ca541437c0c8af56971_c403
    'a7a26c77-2e30-4971-a17c-e7ab1f958be6', -- p30ee25c78ecf3570ccff_a7a2 EZEL
    '97f68fde-2ce7-414d-8060-76e62dab68da', -- pca4c6c7820fe02fb028f_97f6 BaKiNkA
    '7d2cd14f-3659-42b9-ab09-bb66bddf17a5', -- sevincbabayeva298_7d2c
    'e053defc-6a77-481e-a30f-36b1cd1b82d6', -- turalqudretov96_e053 Murad
    '73bce65c-ec9e-4b45-be68-c3a5592f8e52', -- ulvirasamedova_73bc Ulya
    'c68347fc-605a-4a0a-ab1f-8af683cafd67', -- unbetovafatma_c683 Aqresiv
    '87707223-df8f-443a-a32a-2987fbac8214', -- veliyevibrahim_8770 İbrahim
    '055a736e-7d8e-4fd4-84af-c70306c026fa'  -- yeganeferzeliyeva_055a
  ]::uuid[];
  why text := 'Saxta hesablar (cavadwaka_afee ilə eyni cihazlar)';
  owner uuid;
  keep uuid[] := array['94b60124-acfd-4947-8c64-fcc43ccd5c45', '93b311fe-b145-4fd8-ac08-f5b811c2eaa4']::uuid[]; -- XƏZƏR, Faxı: bloklanmır
begin
  -- Admin / moderator hesabı səhvən siyahıdadırsa, dayan (admin_set_ban da adminləri bloklamır).
  if exists (select 1 from public.admins where user_id = any(ids)) then raise exception 'Siyahıda admin/moderator var, dayandım'; end if;
  select user_id into owner from public.admins where is_owner limit 1;

  -- 1) Hesab bloku (müddətsiz)
  update auth.users set banned_until = 'infinity'::timestamptz where id = any(ids);
  insert into public.user_bans (user_id, reason, until, banned_by)
    select u, why, null, owner from unnest(ids) u
    on conflict (user_id) do update set reason = excluded.reason, until = null, banned_by = excluded.banned_by, created_at = now();
  begin delete from auth.sessions where user_id = any(ids); exception when others then null; end; -- açıq girişlər bağlanır

  -- 2) Cihaz bloku: bu hesabların girdiyi bütün cihazlar
  insert into public.device_bans (device, kind, from_user, reason, banned_by)
    select distinct on (d.device) d.device, d.kind, d.user_id, why, owner from public.user_devices d where d.user_id = any(ids)
    on conflict (device) do nothing;

  -- 3) XƏZƏR və Faxı blokda OLMAMALIDIR: bu fayl əvvəlki versiyada işlədilibsə, onun bloku açılır.
  --    Cihazlarından yalnız 23 hesabın heç birinin girmədiyi cihazların bloku açılır (ortaq Samsung S25 blokda qalır).
  update auth.users set banned_until = null where id = any(keep) and banned_until = 'infinity'::timestamptz;
  delete from public.user_bans where user_id = any(keep) and reason = why;
  delete from public.device_bans b where b.reason = why
    and b.device in (select d.device from public.user_devices d where d.user_id = any(keep))
    and not exists (select 1 from public.user_devices d2 where d2.device = b.device and d2.user_id = any(ids));

  begin perform public.ban_avatar_sync(); exception when others then null; end;
end $blk$;

-- Nəticə
select
  (select count(*) from public.user_bans where reason = 'Saxta hesablar (cavadwaka_afee ilə eyni cihazlar)' and until is null) as bloklanan_hesab,
  (select count(*) from public.device_bans where reason = 'Saxta hesablar (cavadwaka_afee ilə eyni cihazlar)') as bloklanan_cihaz,
  (select count(*) from auth.users where banned_until = 'infinity'::timestamptz and id in (
     '483cd2d0-4ec1-422e-a04d-59f7507b658a','afeefaab-166f-49ca-96c2-ef82f0c43e40','13471d8b-8e44-4c41-82a0-e4c8a6aea816',
     'd20c35fc-fbce-4226-a898-8e860dccaa0f','719282c5-b30a-476a-9a23-f352d14b843a','e1260dfc-4b52-4140-b924-a410afe992ab',
     '576c9e23-f97b-4a1e-896b-ba5bf1a96189','4085d372-06a5-41ef-96da-66dcfb03757c','ba01f81a-05be-461a-a024-c0ac05b8cede','99b220a4-6cb6-4e4a-b4ed-db8027014499',
     '65d1c373-020b-43ad-8c84-75052eb6e55f','42fe8b41-68d4-4a06-b383-1aeff6fd8bba','756cfa58-c958-40e7-a4a7-81506e9f3df7','6f2f5542-3391-47a7-824c-ccbf66981a59',
     'c4038d31-74b9-4c91-b329-0fb1d823766b','a7a26c77-2e30-4971-a17c-e7ab1f958be6','97f68fde-2ce7-414d-8060-76e62dab68da','7d2cd14f-3659-42b9-ab09-bb66bddf17a5',
     'e053defc-6a77-481e-a30f-36b1cd1b82d6','73bce65c-ec9e-4b45-be68-c3a5592f8e52','c68347fc-605a-4a0a-ab1f-8af683cafd67','87707223-df8f-443a-a32a-2987fbac8214',
     '055a736e-7d8e-4fd4-84af-c70306c026fa')) as giris_baglanan,
  (select coalesce(banned_until::text, 'blokda deyil') from auth.users where id = '94b60124-acfd-4947-8c64-fcc43ccd5c45') as xezer_veziyyeti,
  (select coalesce(banned_until::text, 'blokda deyil') from auth.users where id = '93b311fe-b145-4fd8-ac08-f5b811c2eaa4') as faxi_veziyyeti;
