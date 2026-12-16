-- paket-HV-bax: YALNIZ OXUYUR, heç nə dəyişmir.
-- Yeni çat sətirləri ('lvl_up', 'lvl_join', 'vip_join') bottle2_chat-a yazılanda işə düşən trigger funksiyalarının mətni.
-- SQL Editor-da Ctrl+A, Run. Nəticənin bütün sətirlərini göndərin.

select p.proname as ad, pg_get_functiondef(p.oid) as metn
from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public' and p.proname in (
  'bottle2_count_chat', 'bottle2_xp_chat', 'bottle2_seat_gifts_add', 'guard_links_bottle2_chat', 'bottle2_week_song'
)
order by 1;
