-- paket-HY-bax: YALNIZ OXUYUR, heç nə dəyişmir.
-- cavadwaka_afee qrupunun 25 hesabı: hər hesab hansı telefon modelindən neçə dəfə girib (ən çox girdiyi ilk 3 model).
-- SQL Editor-da Ctrl+A, Run. Nəticənin bütün sətirlərini göndərin.

with acc(id, ad) as (values
  ('483cd2d0-4ec1-422e-a04d-59f7507b658a'::uuid, 'afaqilhame AfRoDiTa'),
  ('94b60124-acfd-4947-8c64-fcc43ccd5c45'::uuid, 'cavadwaka0008 XƏZƏR'),
  ('afeefaab-166f-49ca-96c2-ef82f0c43e40'::uuid, 'cavadwaka_afee (əsas)'),
  ('13471d8b-8e44-4c41-82a0-e4c8a6aea816'::uuid, 'dilareeliyeva Dilare'),
  ('d20c35fc-fbce-4226-a898-8e860dccaa0f'::uuid, 'eliyevnicat'),
  ('719282c5-b30a-476a-9a23-f352d14b843a'::uuid, 'elovsetnovruzov Eli'),
  ('93b311fe-b145-4fd8-ac08-f5b811c2eaa4'::uuid, 'faxikazimov Faxı'),
  ('e1260dfc-4b52-4140-b924-a410afe992ab'::uuid, 'fuadkazimli Fuad'),
  ('576c9e23-f97b-4a1e-896b-ba5bf1a96189'::uuid, 'gunayeliyeva Günay'),
  ('4085d372-06a5-41ef-96da-66dcfb03757c'::uuid, 'hakanibrahim Hakan'),
  ('ba01f81a-05be-461a-a024-c0ac05b8cede'::uuid, 'ilhammemmedov İlham'),
  ('99b220a4-6cb6-4e4a-b4ed-db8027014499'::uuid, 'konulseyidova Seyid'),
  ('65d1c373-020b-43ad-8c84-75052eb6e55f'::uuid, 'meryemalxasova Melek'),
  ('42fe8b41-68d4-4a06-b383-1aeff6fd8bba'::uuid, 'nurlansahmeran Nuno'),
  ('756cfa58-c958-40e7-a4a7-81506e9f3df7'::uuid, 'oktaysirinli Merdan'),
  ('6f2f5542-3391-47a7-824c-ccbf66981a59'::uuid, 'orxamemmedov'),
  ('c4038d31-74b9-4c91-b329-0fb1d823766b'::uuid, 'p1ca541437c0c8af56971'),
  ('a7a26c77-2e30-4971-a17c-e7ab1f958be6'::uuid, 'p30ee25c78ecf3570ccff EZEL'),
  ('97f68fde-2ce7-414d-8060-76e62dab68da'::uuid, 'pca4c6c7820fe02fb028f BaKiNkA'),
  ('7d2cd14f-3659-42b9-ab09-bb66bddf17a5'::uuid, 'sevincbabayeva298'),
  ('e053defc-6a77-481e-a30f-36b1cd1b82d6'::uuid, 'turalqudretov96 Murad'),
  ('73bce65c-ec9e-4b45-be68-c3a5592f8e52'::uuid, 'ulvirasamedova Ulya'),
  ('c68347fc-605a-4a0a-ab1f-8af683cafd67'::uuid, 'unbetovafatma Aqresiv'),
  ('87707223-df8f-443a-a32a-2987fbac8214'::uuid, 'veliyevibrahim İbrahim'),
  ('055a736e-7d8e-4fd4-84af-c70306c026fa'::uuid, 'yeganeferzeliyeva')
),
m as (
  select l.user_id,
         case
           when l.ua ~ 'Android' then coalesce(trim((regexp_match(l.ua, 'Android [^;)]*; (?:wv; )?([^;)]+)'))[1]), 'Android ?')
           when l.ua ~ 'iPhone' then 'iPhone'
           when l.ua ~ 'iPad' then 'iPad'
           when l.ua ~ 'Windows' then 'Windows PC'
           when l.ua ~ 'Macintosh' then 'Mac'
           when l.ua is null then '(naməlum)'
           else left(l.ua, 40)
         end as model,
         l.at
  from public.user_ip_log l
  where l.user_id in (select id from acc)
),
g as (
  select user_id, model, count(*) as giris, min(at) as ilk, max(at) as son,
         row_number() over (partition by user_id order by count(*) desc) as rn
  from m group by user_id, model
)
select a.ad as hesab, g.rn as sira, g.model, g.giris,
       (g.ilk at time zone 'Asia/Baku')::date as ilk_gun, (g.son at time zone 'Asia/Baku')::date as son_gun,
       (select sum(giris) from g g2 where g2.user_id = a.id) as cemi_giris
from acc a
left join g on g.user_id = a.id and g.rn <= 3
order by a.ad, g.rn;
