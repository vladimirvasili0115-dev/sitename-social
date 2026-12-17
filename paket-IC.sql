-- paket-IC: "Susdurucu dinamit" (z:dynamite), Butulka V2.
--  * Qiyməti 50 ürək (bottle2_gift_prices).
--  * Kimə atılırsa: masa çatında yaza bilmir, şəxsi mesaj yaza bilmir, masada/kartda fotosu gizlənir.
--  * Müddətsiz; oyundan çıxıb-girsə də qalır. Bitir: kimsə ona yeni SAĞ KÜNC hədiyyəsi (içki və s.) göndərəndə.
--  * Sahibə, moderatorlara və özünə atmaq olmur (hədiyyə rədd olunur, ürək çıxılmır).
-- Canlı funksiyalara (bottle2_gift, bottle2_say, bottle2_sync) yalnız lazım olan yerdə sətir əlavə olunur.
-- SQL Editor-da Ctrl+A, Run. SONRA deploy.

create table if not exists public.bottle2_dynamite (
  user_id uuid primary key references auth.users(id) on delete cascade,
  from_id uuid,
  at timestamptz not null default now()
);
alter table public.bottle2_dynamite enable row level security;
revoke all on public.bottle2_dynamite from anon, authenticated;

update public.bottle2_gift_prices set price = 50 where gift = 'z:dynamite';
insert into public.bottle2_gift_prices (gift, price) select 'z:dynamite', 50 where not exists (select 1 from public.bottle2_gift_prices where gift = 'z:dynamite');

create or replace function public.bottle2_dyn_active(p_user uuid)
returns boolean language sql stable security definer set search_path to 'public' as $f$
  select exists (select 1 from bottle2_dynamite where user_id = p_user);
$f$;

-- Sağ künc hədiyyələri (zipGifts.ts-də point = "drink"), dinamit özü xaric.
create or replace function public.bottle2_is_corner_gift(p_gift text)
returns boolean language sql immutable set search_path to 'public' as $f$
  select p_gift = any (array['z:3september','z:abcbook','z:aircraft','z:alarmclock','z:ananas','z:angelgift','z:apple','z:armytea','z:baloon','z:banana','z:bbq','z:beer','z:berries','z:birds','z:birthdaycake','z:blackring','z:bloodymary','z:bluelagoon','z:bouquet','z:bouquet2','z:brainicecream','z:cactus','z:cake','z:cakeforher','z:cakeforhim','z:camera','z:candle','z:candybox','z:candyheartcup','z:canteen','z:castetmug','z:caviar','z:champagne','z:chemistry','z:cherry','z:chertovka','z:chess','z:chinese','z:chocolate','z:christmasball','z:clutch','z:cocoscocktail','z:coffee','z:cognacglass','z:compass','z:cooler','z:corgidog','z:cuckooclock','z:cufflinks','z:daiquiri','z:diamond','z:diamondgift','z:doshirak','z:dove','z:drinkam','z:drinkaz','z:drinkby','z:drinkge','z:drinkkg','z:drinkkz','z:drinkru','z:drinkua','z:drinkus','z:drinkuz','z:eastercake','z:easterrabbit','z:eggplant','z:eggsbasket','z:eiffeltower','z:elephant','z:extinguisher','z:faberge','z:fan','z:fern','z:fire','z:flagam','z:flagaz','z:flagby','z:flagca','z:flagde','z:flages','z:flagge','z:flaghr','z:flagkg','z:flagkz','z:flagru','z:flagtr','z:flagua','z:flagus','z:flaguz','z:flamingo','z:flowerspink','z:flowersviolet','z:flowerswhitered','z:flowersyellow','z:footballcup','z:friedpotatoes','z:funnyanimal','z:genielamp','z:glintwein','z:globe','z:goldpot','z:grog','z:groundhog','z:guitar','z:gwatch','z:hamburger','z:healthdrink','z:heartlock','z:heineken','z:hockeycup','z:honeybarrel','z:hookah','z:hotdog','z:icecream','z:iwatch','z:jam','z:japanesefan','z:japaneseroll','z:japaneseset','z:japanesesushi','z:joystick','z:juice','z:kinder','z:latte','z:liberty','z:lifestyle','z:lighter','z:lipstick','z:londonphone','z:lovepotion','z:magichat','z:makarov','z:mandarin','z:manekineko','z:maroccantea','z:martini','z:matreshka','z:meldonium','z:menorah','z:microphone','z:milk','z:milkcoctail','z:mineralka','z:mojito','z:mosque','z:motorcycle','z:mushroomsbasket','z:nipple','z:nytree1','z:nytree10','z:nytree11','z:nytree2','z:nytree3','z:nytree4','z:nytree5','z:nytree6','z:nytree7','z:nytree8','z:nytree9','z:oilbarrel','z:orangutan','z:orchid','z:oscar','z:owl','z:palette','z:pancakes','z:panda','z:peach','z:pearl','z:perfume','z:picnic','z:pig','z:pinacolada','z:pinguin','z:pipe','z:piratecanon','z:pirateflag','z:pirateparrot','z:pirateswords','z:pisatower','z:pk1_ashtray','z:pk1_ring','z:pocketclock','z:poison','z:pomegranate','z:popcorn','z:pumpkinpie','z:rassol','z:reindeer','z:ringblack','z:ringflower','z:ringiy','z:ringwhite','z:rocket','z:romanticcandle','z:romcola','z:rose','z:roseinglass','z:rzdtea','z:sakura1','z:sakura2','z:sakura3','z:sakura4','z:samovar','z:seeds','z:shashlik','z:sigara','z:skateboard','z:smilecup','z:smoothie','z:snowdrops','z:snowman1','z:snowman2','z:snowman3','z:snowman4','z:snowman5','z:snowman6','z:snowman7','z:snowman8','z:sofa','z:spacecocktail','z:sphinx','z:springcocktail','z:squirrel','z:starbucks','z:submarine','z:surprizebox','z:tank','z:tarantula','z:tarhun','z:tea','z:teapot','z:tearssnake','z:teddybear','z:tequilashot','z:thermos','z:toiletpaper1','z:toiletpaper2','z:toiletpaper3','z:toiletpaper4','z:toiletpaper5','z:toiletpaper6','z:touristmug','z:turkey','z:turkishcoffee','z:ufo','z:unicorn','z:universal','z:vanilla','z:venus','z:vipchampagne','z:viphorseshoe','z:vipkalash','z:viplegbox','z:vipring','z:viproses','z:watchman','z:watchwoman','z:watermelon','z:weddingring1','z:weddingring2','z:weddingring3','z:weddingring4','z:weight','z:whiskey','z:wine','z:zucchini','z:amurchik','z:b52','z:babycocktail','z:cherrypie','z:colamentos','z:dinosaur','z:djmixer1','z:djmixer2','z:djmixer3','z:djmixer4','z:drumkit1','z:drumkit2','z:drumkit3','z:drumkit4','z:eggskiss','z:fruitbasket1','z:fruitbasket2','z:fruitbasket3','z:fruitbasket4','z:hammer','z:helicopter','z:lionet','z:love','z:manygifts1','z:manygifts2','z:manygifts3','z:manygifts4','z:mobile','z:nokia','z:poop','z:retrocar','z:revolver','z:rolexblack','z:rolexwhite','z:sexonthebeach','z:suitcase','z:sunflower','z:trashcan1','z:trashcan2','z:trashcan3','z:trashcan4','z:trumpet','z:tub','z:bed','z:bugatti','z:firehorse','z:gascan','z:glassshoe','z:goldenapple','z:goldenmic','z:gramophone','z:grandpiano','z:harp','z:louboutin','z:lovecompote','z:petcat','z:petdog','z:rubyearrings','z:rubyheart','z:rubyrose','z:rubyshoes','z:skull','z:snakepot','z:tsarscup','z:vipgold','z:vodka','z:furhandcuffs','z:heart1','z:heart2','z:heart3','z:leathershoes','z:plunger','z:p1_b52','z:p1_bloodymary','z:p1_champagne','z:p1_cigar','z:p1_cognac','z:p1_martini','z:p1_mojito','z:p1_pinacolada','z:p1_vipchampagne','z:p1_whiskey','z:p1_wine','z:p10_bracelet','z:p10_church','z:p10_doli','z:p10_flag','z:p10_grapes','z:p10_khinkali','z:p10_qvevri','z:p10_svan','z:p10_wine','z:p103_lionshield','z:p104_sword','z:p105_rosebox','z:p106_yacht','z:p107_car','z:p108_champagne','z:p109_necklace','z:p110_perfume','z:p111_teddy','z:p112_cake','z:p12_cake','z:p178_bdcake','z:p179_bdbox','z:p180_bdballoons','z:p181_bdbouquet','z:p182_bdhappy','z:p2_bouquet','z:p2_cake','z:p2_champagne','z:p2_diamond','z:p2_dove','z:p2_flagaz','z:p2_flagge','z:p2_lamp','z:p2_lovelock','z:p259_az','z:p260_ru','z:p261_uz','z:p262_kz','z:p263_by','z:p264_ge','z:p265_gr','z:p266_ru2','z:p267_uz2','z:p268_kz2','z:p269_by2','z:p270_ge2','z:p271_gr2','z:p28_cat','z:p29_frog','z:p30_goblin','z:p309_nytree','z:p31_monkey','z:p310_nyfrost','z:p311_nysnegur','z:p313_nygiftbox','z:p319_nyginger','z:p32_duck','z:p320_nychamp','z:p33_devil','z:p334_wcocoa','z:p335_wtrain','z:p336_wcastle','z:p338_wchest','z:p339_wlantern','z:p34_rat','z:p341_wboots','z:p342_wcarousel','z:p35_dog','z:p36_troll','z:p37_grasshopper','z:p371_chgking','z:p372_chgqueen','z:p373_chgrook','z:p374_chgbishop','z:p375_chgknight','z:p376_chgpawn','z:p377_chsking','z:p378_chsqueen','z:p379_chsrook','z:p38_bear','z:p380_chsbishop','z:p381_chsknight','z:p382_chspawn','z:p383_chbking','z:p384_chbqueen','z:p385_chbrook','z:p386_chbbishop','z:p387_chbknight','z:p388_chbpawn','z:p39_rooster','z:p409_lfox','z:p410_ldragon','z:p411_lbear','z:p433_pandaheart','z:p434_pandalie','z:p435_pandawave','z:p437_vazilen','z:p438_klizma','z:p439_syringe','z:p441_kitten','z:p442_perfume','z:p443_xtree','z:p444_snowman','z:p6_bq_ruby','z:p6_bq_sapphire','z:p6_ring_box','z:p6_ring_ruby','z:p6_rose_diamond','z:p6_rose_gold','z:p71_juice','z:p71_nipple','z:p72_cocoscocktail','z:p72_milkcoctail','z:p72_nipple','z:p73_bluelagoon','z:p73_nipple','z:p73_smoothie','z:p74_daiquiri','z:p74_nipple','z:p75_sexonthebeach','z:p76_tequilashot','z:p78_nipple','z:p79_latte','z:p8_baklava','z:p8_baku','z:p8_carpet','z:p8_cezve','z:p8_flag','z:p8_flametowers','z:p8_grapes','z:p8_lamp','z:p8_maiden','z:p8_pomegranate','z:p8_roses','z:p8_tar','z:p8_tea','z:p8_vase','z:p81_hourglass','z:p83_swans','z:p86_rubyheart','z:p88_whiskyset','z:p9_flag','z:p9_saz','z:p91_violets','z:p92_hookah','z:p93_loveset','z:p94_redroses','z:p95_throne','z:p96_horse','z:p97_manroses','z:p98_manring','z:p10_heart','z:p114_blatchair','z:p115_blattable','z:p116_blatgun','z:p117_blatmoney','z:p119_bdress','z:p120_bveil','z:p121_bshoes','z:p122_bbouquet','z:p124_cvest','z:p125_cgun','z:p126_cboots','z:p127_chorse','z:p129_mvest','z:p13_vaz2107','z:p130_mtags','z:p131_mboots','z:p132_mwatch','z:p134_rcorset','z:p135_rnecklace','z:p136_rgloves','z:p137_rperfume','z:p138_priora','z:p139_niva2','z:p14_niva','z:p140_v2101','z:p141_v2103','z:p142_v2107','z:p143_eclown','z:p144_egorilla','z:p145_edevilgirl','z:p146_ebulldog','z:p147_edevil','z:p148_qring','z:p149_qshield','z:p15_vaz21011','z:p151_qstatue','z:p152_qbanner','z:p154_vlion','z:p155_vjeep','z:p156_vchamp','z:p157_vchest','z:p158_csamovar','z:p159_cglass','z:p16_flametowers','z:p161_cpakhlava','z:p162_cjam','z:p164_gflask','z:p165_gring','z:p166_gpipe','z:p167_gdagger','z:p168_sblack','z:p169_sred','z:p17_maiden','z:p170_swhite','z:p171_sblue','z:p172_sbrown','z:p173_lheart','z:p174_lmoon','z:p175_lgazebo','z:p176_lbox','z:p177_ldinner','z:p18_heydar','z:p183_bdaybox','z:p184_fwgold','z:p185_fwheart','z:p186_fwswirl','z:p187_fwsilver','z:p188_fwcrown','z:p189_flheart','z:p19_shirvanshah','z:p190_fldouble','z:p191_flrose','z:p192_flarrow','z:p193_fllove','z:p2_crystalqueen','z:p2_phone','z:p2_queen','z:p20_peacebridge','z:p21_narikala','z:p22_sameba','z:p23_balconies','z:p24_basil','z:p25_spasskaya','z:p26_mcity','z:p27_peterpaul','z:p40_funnybox','z:p404_vring','z:p405_vbeads','z:p406_vwatch','z:p407_vlighter','z:p408_vcards','z:p449_tbsilver','z:p450_tbgold','z:p451_pistol','z:p452_shotgun','z:p453_akm','z:p454_glighter','z:p455_gbeads','z:p456_gwatch','z:p457_gring','z:p458_gcar','z:p57_beer','z:p58_whisky','z:p59_redbull','z:p60_whiskyglass','z:p74_vodka','z:p8_heartflag']::text[]);
$f$;

-- Hədiyyə çata yazılanda: dinamit qoyulur və ya sağ künc hədiyyəsi onu götürür.
create or replace function public.bottle2_dynamite_chat()
returns trigger language plpgsql security definer set search_path to 'public' as $f$
begin
  if new.kind <> 'gift' or new.to_user is null then return new; end if;
  if new.body = 'z:dynamite' then
    if new.to_user = new.user_id or exists (select 1 from admins where user_id = new.to_user) then
      raise exception 'dynamite_forbidden';
    end if;
    insert into bottle2_dynamite (user_id, from_id, at) values (new.to_user, new.user_id, now())
      on conflict (user_id) do update set from_id = excluded.from_id, at = now();
  elsif bottle2_is_corner_gift(new.body) then
    delete from bottle2_dynamite where user_id = new.to_user;
  end if;
  return new;
end $f$;
drop trigger if exists zz_dynamite on public.bottle2_chat;
create trigger zz_dynamite before insert on public.bottle2_chat for each row execute function public.bottle2_dynamite_chat();

-- Şəxsi mesajlar: dinamit aktiv olan yaza bilmir.
create or replace function public.message_dynamite_guard()
returns trigger language plpgsql security definer set search_path to 'public' as $f$
begin
  if exists (select 1 from bottle2_dynamite where user_id = new.sender_id) then
    raise exception 'dynamite_active' using hint = 'Susdurucu dinamit aktivdir';
  end if;
  return new;
end $f$;
drop trigger if exists zz_dynamite_guard on public.messages;
create trigger zz_dynamite_guard before insert on public.messages for each row execute function public.message_dynamite_guard();

-- bottle2_gift: dinamit sahibə/moderatora və ya özünə ürək çıxılmadan əvvəl rədd olunur.
-- bottle2_say: dinamit aktivdirsə çat yazılmır.
-- bottle2_sync: oturanın fotosu gizlənir ('dyn' bayrağı), mənim üçün 'dynamite'.
do $blk$
declare src text; n int;
begin
  -- 1) bottle2_gift (4 parametrli)
  src := pg_get_functiondef('public.bottle2_gift(uuid,text,integer,integer)'::regprocedure);
  if position('dynamite_forbidden' in src) = 0 then
    n := (length(src) - length(replace(src, '  if not bottle2_rule_ok(uid, p_gift, p_price) then', ''))) / length('  if not bottle2_rule_ok(uid, p_gift, p_price) then');
    if n <> 1 then raise exception 'bottle2_gift: yer tapılmadı, heç nə dəyişmədi'; end if;
    src := replace(src, '  if not bottle2_rule_ok(uid, p_gift, p_price) then',
      '  if p_gift = ''z:dynamite'' and (p_to = uid or exists (select 1 from admins where user_id = p_to)) then insert into bottle2_gift_rejects (user_id, gift, price, reason) values (uid, p_gift, p_price, ''dynamite_forbidden''); return -1; end if; -- (paket-IC)' || chr(10) ||
      '  if not bottle2_rule_ok(uid, p_gift, p_price) then');
    execute src;
  end if;

  -- 2) bottle2_say
  src := pg_get_functiondef('public.bottle2_say(text,uuid)'::regprocedure);
  if position('bottle2_dynamite' in src) = 0 then
    n := (length(src) - length(replace(src, '  if exists (select 1 from bottle2_chat_bans where user_id = uid and until > now()) then return; end if;', ''))) / length('  if exists (select 1 from bottle2_chat_bans where user_id = uid and until > now()) then return; end if;');
    if n <> 1 then raise exception 'bottle2_say: yer tapılmadı, heç nə dəyişmədi'; end if;
    src := replace(src, '  if exists (select 1 from bottle2_chat_bans where user_id = uid and until > now()) then return; end if;',
      '  if exists (select 1 from bottle2_chat_bans where user_id = uid and until > now()) then return; end if;' || chr(10) ||
      '  if exists (select 1 from bottle2_dynamite where user_id = uid) then return; end if; -- (paket-IC) susdurucu dinamit');
    execute src;
  end if;

  -- 3) bottle2_sync
  src := pg_get_functiondef('public.bottle2_sync(bigint)'::regprocedure);
  if position('bottle2_dynamite' in src) = 0 then
    n := (length(src) - length(replace(src, '''avatar'', p.avatar_url, ''gender''', ''))) / length('''avatar'', p.avatar_url, ''gender''');
    if n <> 1 then raise exception 'bottle2_sync: foto sətri tapılmadı, heç nə dəyişmədi'; end if;
    n := (length(src) - length(replace(src, '    ''muted'', exists (select 1 from bottle2_mutes mu where mu.table_id = tid and mu.user_id = uid),', ''))) / length('    ''muted'', exists (select 1 from bottle2_mutes mu where mu.table_id = tid and mu.user_id = uid),');
    if n <> 1 then raise exception 'bottle2_sync: muted sətri tapılmadı, heç nə dəyişmədi'; end if;
    src := replace(src, '''avatar'', p.avatar_url, ''gender''',
      '''avatar'', case when exists (select 1 from bottle2_dynamite dy where dy.user_id = s.user_id) then null else p.avatar_url end, ''dyn'', exists (select 1 from bottle2_dynamite dy2 where dy2.user_id = s.user_id), ''gender''');
    src := replace(src, '    ''muted'', exists (select 1 from bottle2_mutes mu where mu.table_id = tid and mu.user_id = uid),',
      '    ''muted'', exists (select 1 from bottle2_mutes mu where mu.table_id = tid and mu.user_id = uid),' || chr(10) ||
      '    ''dynamite'', exists (select 1 from bottle2_dynamite dyn where dyn.user_id = uid), -- (paket-IC)');
    execute src;
  end if;
end $blk$;

-- Yoxlama
select
  (select price from bottle2_gift_prices where gift = 'z:dynamite') as qiymet_50,
  position('dynamite_forbidden' in pg_get_functiondef('public.bottle2_gift(uuid,text,integer,integer)'::regprocedure)) > 0 as gift_yenilenib,
  position('bottle2_dynamite' in pg_get_functiondef('public.bottle2_say(text,uuid)'::regprocedure)) > 0 as say_yenilenib,
  position('bottle2_dynamite' in pg_get_functiondef('public.bottle2_sync(bigint)'::regprocedure)) > 0 as sync_yenilenib,
  exists (select 1 from pg_trigger where tgname = 'zz_dynamite') as cat_trigger,
  exists (select 1 from pg_trigger where tgname = 'zz_dynamite_guard') as mesaj_trigger;
