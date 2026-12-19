import { supabase } from "./supabase";
import { uploadBlob, uploadImage } from "./media";

// "Şikayət və təkliflər": the open chat on the skull account's (@robot2_d68b) admin page inside the game (paket-RA).
// Everybody reads it and may post as much as they like (text, photo or voice) and report somebody else's post; only admins
// delete, mute and see the report counts; an admin's reply sends
// the player an "Admin sizə cavab verdi" notification.
export type DeskPost = { id: string; userId: string; name: string; avatar: string | null; text: string; image: string | null; audio: string | null; replyTo: string | null; replyName: string | null; at: number; admin: boolean; muted: boolean; reports: number; reported: boolean };
type Row = { id: string; user_id: string; name: string | null; avatar: string | null; body: string | null; image_url: string | null; audio_url: string | null; reply_to: string | null; reply_name: string | null; created_at: string; admin: boolean; muted: boolean; reports: number | null; reported: boolean | null };

export async function deskList(): Promise<DeskPost[] | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.rpc("skull_desk_list");
  if (error || !Array.isArray(data)) return null;
  return (data as Row[]).map((row) => ({ id: String(row.id), userId: row.user_id, name: row.name ?? "?", avatar: row.avatar, text: row.body ?? "", image: row.image_url, audio: row.audio_url, replyTo: row.reply_to ? String(row.reply_to) : null, replyName: row.reply_name, at: Date.parse(row.created_at), admin: Boolean(row.admin), muted: Boolean(row.muted), reports: Number(row.reports ?? 0), reported: Boolean(row.reported) }));
}
// Returns 1 when posted, -2 when an admin has muted me here, null on any other failure.
export async function deskPost(text: string, imageDataUrl: string | null, audioBlob: Blob | null, replyTo: string | null): Promise<number | null> {
  if (!supabase) return null;
  const image = imageDataUrl ? await uploadImage(imageDataUrl, "messages") : null;
  if (imageDataUrl && !image) return null;
  const audio = audioBlob ? await uploadBlob(audioBlob, "voice", audioBlob.type.includes("mp4") ? "m4a" : "webm") : null;
  if (audioBlob && !audio) return null;
  const { data, error } = await supabase.rpc("skull_desk_post", { p_body: text, p_image: image, p_audio: audio, p_reply_to: replyTo });
  return error ? null : Number(data);
}
// When my mute in the online chat ends (ms), or null when I am not muted.
export async function deskMyMute(): Promise<number | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.rpc("skull_desk_my_mute");
  return error || !data ? null : new Date(String(data)).getTime();
}
// Admin: mute for 15 / 600 / 1440 minutes, or 0 to lift it.
export async function deskMute(userId: string, minutes: number): Promise<boolean> {
  if (!supabase) return false;
  const { data, error } = await supabase.rpc("skull_desk_mute", { p_user: userId, p_minutes: minutes });
  return !error && data === true;
}
export type DeskMuted = { userId: string; name: string; avatar: string | null; until: number };
// Admin: who is muted in the online chat now (soonest to end first).
export async function deskMutedList(): Promise<DeskMuted[]> {
  if (!supabase) return [];
  const { data, error } = await supabase.rpc("skull_desk_muted_list");
  if (error || !Array.isArray(data)) return [];
  return (data as { user_id: string; name: string | null; avatar: string | null; muted_until: string }[]).map((row) => ({ userId: row.user_id, name: row.name ?? "", avatar: row.avatar, until: new Date(row.muted_until).getTime() }));
}
export async function deskReport(id: string): Promise<boolean> {
  if (!supabase) return false;
  const { data, error } = await supabase.rpc("skull_desk_report", { p_id: id });
  return !error && data === true;
}
export async function deskRemove(id: string): Promise<boolean> {
  if (!supabase) return false;
  const { data, error } = await supabase.rpc("skull_desk_delete", { p_id: id });
  return !error && data === true;
}
// Which of these players are online on the site right now (seen in the last 3 minutes, as on the friends page;
// invisible mode does not refresh last_seen, so those players stay off the list).
// Who has the Onlayn çat open now: my own "I am here" (every 15 s while it is open) and everybody seen in the last 45 s (paket-RI).
export async function deskHere(): Promise<Set<string> | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.rpc("skull_desk_here");
  if (error || !Array.isArray(data)) return null;
  return new Set((data as ({ user_id: string } | string)[]).map((row) => (typeof row === "string" ? row : row.user_id)));
}
export async function deskOnline(ids: string[]): Promise<Set<string>> {
  if (!supabase || !ids.length) return new Set();
  const { data, error } = await supabase.from("profiles").select("id,last_seen").in("id", ids);
  if (error || !data) return new Set();
  return new Set((data as { id: string; last_seen: string | null }[]).filter((row) => row.last_seen && Date.now() - Date.parse(row.last_seen) < 3 * 60_000).map((row) => row.id));
}
// Has the support account (@robot2_d68b) written to me and I have not read it yet? Shows the red "!" on "Mesaj yaz".
export async function deskDmUnread(meId: string, adminIds: string[]): Promise<boolean> {
  if (!supabase || !meId || !adminIds.length) return false;
  const { count, error } = await supabase.from("messages").select("id", { count: "exact", head: true }).in("sender_id", adminIds).eq("recipient_id", meId).is("read_at", null);
  return !error && (count ?? 0) > 0;
}
