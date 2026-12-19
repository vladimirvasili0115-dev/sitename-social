import { supabase } from "./supabase";

// The "!" at the end of a game chat message (paket-RB): the message goes to the admin panel's "Şikayətlər" list
// and the Admin account (@robot2_d68b) gets a notification. 1 = sent, 0 = already reported, -1 = failed.
export async function reportChatLine(v2: boolean, id: number): Promise<number> {
  if (!supabase) return -1;
  const { data, error } = await supabase.rpc("bottle_chat_report", { p_v2: v2, p_id: id });
  if (error) return -1;
  return typeof data === "number" ? data : -1;
}

const TEXT: Record<string, [string, string, string]> = {
  az: ["Şikayət adminə göndərildi", "Bu mesaja artıq şikayət etmisiniz", "Şikayət göndərilmədi"],
  tr: ["Şikayet admine gönderildi", "Bu mesajı zaten şikayet ettiniz", "Şikayet gönderilemedi"],
  ka: ["საჩივარი ადმინს გაეგზავნა", "ამ შეტყობინებას უკვე უჩივლეთ", "საჩივარი ვერ გაიგზავნა"],
  ru: ["Жалоба отправлена админу", "Вы уже пожаловались на это сообщение", "Жалоба не отправлена"],
  en: ["Report sent to the admin", "You already reported this message", "Report not sent"],
};

export function chatReportText(locale: string, result: number): string {
  const row = TEXT[locale] ?? TEXT.en;
  return result === 1 ? row[0] : result === 0 ? row[1] : row[2];
}

const LABEL: Record<string, string> = { az: "Mesajdan adminə şikayət et", tr: "Mesajı admine şikayet et", ka: "შეტყობინების გასაჩივრება", ru: "Пожаловаться админу", en: "Report message to the admin" };
export function chatReportLabel(locale: string): string { return LABEL[locale] ?? LABEL.en; }

// Admin panel → Şikayətlər: block the reported player from the game chat, the same as the in-game staff mute
// (bottle_staff_mute / bottle2_staff_mute: 15 min, 10 h or 24 h; admins only; another admin cannot be muted).
export async function chatMute(v2: boolean, userId: string, minutes: 15 | 600 | 1440): Promise<"ok" | "admin_target" | "fail"> {
  if (!supabase) return "fail";
  const { data, error } = await supabase.rpc(v2 ? "bottle2_staff_mute" : "bottle_staff_mute", { p_user: userId, p_minutes: minutes });
  if (error || !data) return "fail";
  const row = data as { ok?: boolean; error?: string };
  return row.ok ? "ok" : row.error === "admin_target" ? "admin_target" : "fail";
}

// ── Site messages (paket-RD) ──
// "!" next to someone's message in Messages: only that one message goes to the admin panel's reports ("Sayt mesajı").
export async function reportMessage(id: string): Promise<number> {
  if (!supabase) return 1;
  const { data, error } = await supabase.rpc("message_report", { p_id: id });
  if (error) return -1;
  return typeof data === "number" ? data : -1;
}

// When an admin has blocked me from writing messages: the time it ends (ms), else null.
export async function myMessageMute(): Promise<number | null> {
  if (!supabase) {
    const at = typeof window === "undefined" ? 0 : Number(window.localStorage.getItem("message-mute-demo") || 0);
    return at > Date.now() ? at : null;
  }
  const { data, error } = await supabase.rpc("message_mute_left");
  if (error || !data) return null;
  const at = Date.parse(String(data));
  return at > Date.now() ? at : null;
}

const MUTED: Record<string, [string, string, string, string]> = {
  az: ["Admin sizə mesaj yazmağı müvəqqəti qadağan edib. Qalan vaxt:", "saat", "dəq", "Mesajdan adminə şikayət et"],
  tr: ["Admin size mesaj yazmayı geçici olarak yasakladı. Kalan süre:", "saat", "dk", "Mesajı admine şikayet et"],
  ka: ["ადმინმა დროებით აგიკრძალათ შეტყობინებების წერა. დარჩა:", "სთ", "წთ", "შეტყობინების გასაჩივრება"],
  ru: ["Админ временно запретил вам писать сообщения. Осталось:", "ч", "мин", "Пожаловаться админу"],
  en: ["The admin has temporarily blocked you from sending messages. Time left:", "h", "min", "Report message to the admin"],
};
export function messageMutedText(locale: string, until: number): string {
  const row = MUTED[locale] ?? MUTED.en;
  const mins = Math.max(1, Math.ceil((until - Date.now()) / 60000));
  const h = Math.floor(mins / 60);
  return `${row[0]} ${h ? `${h} ${row[1]} ` : ""}${mins % 60} ${row[2]}`;
}
export function messageReportLabel(locale: string): string { return (MUTED[locale] ?? MUTED.en)[3]; }

// ── Admin panel (paket-RD): only admins and moderators; the database checks it ──
export async function adminMessageMute(userId: string, minutes: 15 | 600 | 1440): Promise<string> {
  if (!supabase) return "fail";
  const { data, error } = await supabase.rpc("admin_message_mute", { p_user: userId, p_minutes: minutes });
  return error ? "fail" : String(data ?? "fail");
}
export type MuteKind = "site" | "bottle" | "bottle2";
export async function adminUnmute(userId: string, kind: MuteKind): Promise<string> {
  if (!supabase) return "fail";
  const { data, error } = await supabase.rpc("admin_unmute", { p_user: userId, p_kind: kind });
  return error ? "fail" : String(data ?? "fail");
}
export type MuteState = Record<MuteKind, number | null>;
export async function adminMuteState(ids: string[]): Promise<Record<string, MuteState>> {
  const out: Record<string, MuteState> = {};
  if (!supabase || !ids.length) return out;
  const { data, error } = await supabase.rpc("admin_mute_state", { p_users: ids });
  if (error || !Array.isArray(data)) return out;
  const at = (value: unknown) => (value ? Date.parse(String(value)) : null);
  for (const row of data as { user_id: string; site_until: string | null; bottle_until: string | null; bottle2_until: string | null }[]) {
    out[row.user_id] = { site: at(row.site_until), bottle: at(row.bottle_until), bottle2: at(row.bottle2_until) };
  }
  return out;
}

// The short note in the middle of the Butulka table after "!" → "Şikayət et" (3 s, the reporter only).
const CENTER: Record<string, string> = { az: "Şikayət göndərildi", tr: "Şikayet gönderildi", ka: "საჩივარი გაიგზავნა", ru: "Жалоба отправлена", en: "Report sent" };
export function centerReportText(locale: string, result: number): string { return result === 1 ? CENTER[locale] ?? CENTER.en : chatReportText(locale, result); }
