-- Zip cerciveleri (71-86) ucun max id-ni genislet: 70 -> 86
CREATE OR REPLACE FUNCTION public.bottle2_frame(p_frame integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare uid uuid := auth.uid(); w bottle2_wallets; vip_frames int[] := array[3, 8, 16, 20, 24];
begin
  if uid is null then return null; end if;
  if p_frame is null or p_frame < 0 or p_frame > 86 or (p_frame = 25 and not (p_frame = any(coalesce((select frames from bottle2_wallets where user_id = uid), '{}')))) then return jsonb_build_object('error', 'bad'); end if;
  insert into bottle2_wallets (user_id) values (uid) on conflict do nothing;
  select * into w from bottle2_wallets where user_id = uid for update;
  if p_frame > 0 and not (p_frame = any(w.frames)) then
    if p_frame = any(vip_frames) and not bottle2_is_vip(uid) then return jsonb_build_object('error', 'vip'); end if;
    if w.hearts < 500 then return jsonb_build_object('error', 'hearts'); end if;
    update bottle2_wallets set hearts = hearts - 500, frames = array_append(frames, p_frame) where user_id = uid;
  end if;
  update bottle2_wallets set frame = p_frame where user_id = uid returning * into w;
  return jsonb_build_object('hearts', w.hearts, 'frame', w.frame, 'frames', to_jsonb(w.frames));
end $function$;
