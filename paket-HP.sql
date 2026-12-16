-- paket-HP: Sahib (is_owner) şəxsi mesajları bağlı olan istifadəçilərə də yaza bilir.
-- Yalnız guard_message dəyişir: göndərən Sahibdirsə mesaj ayarı yoxlanmır. Moderatorlara və başqalarına heç nə dəyişmir.
-- Blok, link, spam (guard_rate) və digər yoxlamalar olduğu kimi qalır. Saytın kodu dəyişmir, deploy lazım deyil.
-- SQL Editor-da Ctrl+A, Run.
create or replace function public.guard_message()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $function$
begin
  if auth.uid() is null then return new; end if;
  if public.is_owner() then return new; end if; -- (paket-HP) Sahib bağlı mesajlara da yaza bilir
  if not public.allows(new.recipient_id, 'messages', 'everyone') then raise exception 'privacy_messages'; end if;
  return new;
end $function$;

select 'hazir' as netice, pg_get_functiondef('public.guard_message'::regproc) ilike '%is_owner()%' as sahib_keciri_var;
