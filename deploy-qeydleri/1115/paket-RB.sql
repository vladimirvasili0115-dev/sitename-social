-- paket-RB: oyun çatında mesajın sonundakı "!" — mesaj admin paneldəki "Şikayətlər" bölməsinə düşür
-- və Admin hesabına (@robot2_d68b) bildiriş gedir. V1 (bottle_chat) və V2 (bottle2_chat).
-- Dəyişən köhnə şeylər: reports_target_type_check (iki yeni növ əlavə olunur) və fill_report
-- (yalnız yeni növlər üçün bir budaq əlavə olunur, qalanı canlıdakı ilə eynidir).

alter table public.reports drop constraint reports_target_type_check;
alter table public.reports add constraint reports_target_type_check
  check (target_type = any (array['post'::text, 'comment'::text, 'video'::text, 'video_comment'::text, 'user'::text, 'bottle_chat'::text, 'bottle2_chat'::text]));

create or replace function public.fill_report()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $function$
begin
  -- Oyun çatı şikayəti yalnız bottle_chat_report() ilə yazılır (sahib və mətn orada doldurulur).
  if new.target_type in ('bottle_chat', 'bottle2_chat') then
    if coalesce(current_setting('app.chat_report', true), '') <> '1' then raise exception 'report_target_missing'; end if;
    new.status := 'open';
    new.resolved_at := null;
    new.resolved_by := null;
    new.media_url := null;
    if new.target_owner is null then raise exception 'report_target_missing'; end if;
    if new.target_owner = new.reporter_id then raise exception 'report_own'; end if;
    return new;
  end if;
  new.status := 'open';
  new.resolved_at := null;
  new.resolved_by := null;
  new.media_url := null;
  if new.target_type = 'post' then
    select author_id, left(coalesce(text, ''), 400), image_url into new.target_owner, new.snapshot, new.media_url from public.posts where id = new.target_id;
  elsif new.target_type = 'comment' then
    select author_id, left(coalesce(text, ''), 400) into new.target_owner, new.snapshot from public.comments where id = new.target_id;
  elsif new.target_type = 'video_comment' then
    select author_id, left(coalesce(text, ''), 400) into new.target_owner, new.snapshot from public.video_comments where id = new.target_id;
  elsif new.target_type = 'video' then
    select author_id, left(coalesce(title, ''), 400), video_url into new.target_owner, new.snapshot, new.media_url from public.videos where id = new.target_id;
  else
    select id, coalesce(name, '') into new.target_owner, new.snapshot from public.profiles where id = new.target_id;
  end if;
  if new.target_owner is null then raise exception 'report_target_missing'; end if;
  if new.target_owner = new.reporter_id then raise exception 'report_own'; end if;
  return new;
end $function$;

-- 1 = göndərildi, 0 = bu mesaja artıq şikayət etmisiniz, -1 = alınmadı (mesaj yoxdur, öz mesajınız, çox tez-tez).
create or replace function public.bottle_chat_report(p_v2 boolean, p_id bigint)
returns integer
language plpgsql
security definer
set search_path to 'public'
as $$
declare
  uid uuid := auth.uid();
  v_kind text := case when p_v2 then 'bottle2_chat' else 'bottle_chat' end;
  author uuid;
  tbl bigint;
  txt text;
begin
  if uid is null or p_id is null then return -1; end if;
  if p_v2 then
    select user_id, table_id, body into author, tbl, txt from bottle2_chat where id = p_id and kind = 'text';
  else
    select user_id, table_id, body into author, tbl, txt from bottle_chat where id = p_id and kind = 'text';
  end if;
  if author is null or author = uid then return -1; end if;
  perform set_config('app.chat_report', '1', true);
  begin
    insert into reports (reporter_id, target_type, target_id, target_owner, reason, note, snapshot)
    values (uid, v_kind, md5(v_kind || ':' || p_id)::uuid, author, 'other', '',
            left(case when p_v2 then 'Butulka V2' else 'Butulka' end || ' · Masa ' || tbl || E'\n' || coalesce(txt, ''), 400));
  exception
    when unique_violation then perform set_config('app.chat_report', '', true); return 0;
    when others then perform set_config('app.chat_report', '', true); return -1;
  end;
  perform set_config('app.chat_report', '', true);
  insert into notifications (user_id, actor_id, type) values ('d68bc84b-22b5-4bf3-a4e7-60b984e7855e'::uuid, uid, 'chat_report');
  return 1;
end $$;

revoke all on function public.bottle_chat_report(boolean, bigint) from public, anon;
grant execute on function public.bottle_chat_report(boolean, bigint) to authenticated;
