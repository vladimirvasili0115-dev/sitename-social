-- paket-RK: Butulka V2 animasiyalarını (Enigma, Çobanyastığı) alan özü söndürüb-yandıra bilsin.
-- Söndürülən animasiya masaya girəndə heç kimə oynamır, müddəti isə axmağa davam edir.
-- Köhnə Butulkanın cədvəlinə (bottle_effects) və funksiyalarına toxunulmur.
-- Supabase SQL Editor: Ctrl+A, Run. Sonra deploy.ps1. Sonuncu sətir true / true / true qaytarmalıdır.

alter table public.bottle2_effects add column if not exists muted boolean not null default false;

-- Başqalarına görünən effekt: söndürülənlər sayılmır (qalan sırası əvvəlki kimidir).
create or replace function public.bottle2_effect_of(p_user uuid)
 returns text
 language sql
 stable security definer
 set search_path to 'public'
as $function$ select effect from bottle2_effects where user_id = p_user and expires_at > now() and not muted order by chosen desc, expires_at desc limit 1 $function$;

-- Marketdə öz effektlərim: əvvəlki kimi + 'muted'.
create or replace function public.bottle2_effects_info()
 returns jsonb
 language sql
 security definer
 set search_path to 'public'
as $function$ select jsonb_build_object('crystals', coalesce((select crystals from bottle2_wallets where user_id = auth.uid()), 0), 'rate', 10, 'effects', coalesce((select jsonb_agg(jsonb_build_object('effect', effect, 'expires_at', expires_at, 'chosen', chosen, 'muted', muted)) from bottle2_effects where user_id = auth.uid() and expires_at > now()), '[]'::jsonb)) $function$;

-- Söndür (p_muted = true) / yandır (false): yalnız özümün, vaxtı bitməmiş effektim.
create or replace function public.bottle2_mute_effect(p_effect text, p_muted boolean)
 returns jsonb
 language plpgsql
 security definer
 set search_path to 'public'
as $function$ declare uid uuid := auth.uid(); begin
  if uid is null or p_muted is null then return jsonb_build_object('error', 'bad'); end if;
  update bottle2_effects set muted = p_muted where user_id = uid and effect = p_effect and expires_at > now();
  if not found then return jsonb_build_object('error', 'none'); end if;
  return jsonb_build_object('ok', true, 'effect', p_effect, 'muted', p_muted);
end $function$;

revoke all on function public.bottle2_mute_effect(text, boolean) from public, anon;
grant execute on function public.bottle2_mute_effect(text, boolean) to authenticated;

select
  exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'bottle2_effects' and column_name = 'muted') as muted_sutunu,
  exists (select 1 from pg_proc where proname = 'bottle2_mute_effect') as mute_funksiyasi,
  position('not muted' in pg_get_functiondef('public.bottle2_effect_of(uuid)'::regprocedure)) > 0 as effect_of_yenilendi;
