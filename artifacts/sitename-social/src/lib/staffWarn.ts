import { supabase } from "./supabase";

// "Xəbərdarlıq" (paket-RE): an admin or moderator warns a player; the player sees it once (5 s or "Başa düşdüm").
// The local demo has no database: a warning sent there comes back to me, so the owner can see what the player gets.
const DEMO_KEY = "warn-demo-pending";

export async function staffWarn(userId: string, demo: boolean): Promise<"ok" | "admin_target" | "fail"> {
  if (demo) { window.localStorage.setItem(DEMO_KEY, "1"); return "ok"; }
  if (!supabase) return "fail";
  const { data, error } = await supabase.rpc("staff_warn", { p_user: userId });
  if (error) return "fail";
  return data === "ok" ? "ok" : data === "admin_target" ? "admin_target" : "fail";
}
export async function myWarning(demo: boolean): Promise<number | null> {
  if (demo) return window.localStorage.getItem(DEMO_KEY) === "1" ? 1 : null;
  if (!supabase) return null;
  const { data, error } = await supabase.rpc("my_warning");
  return error || data === null || data === undefined ? null : Number(data);
}
export async function warningSeen(id: number, demo: boolean): Promise<void> {
  if (demo) { window.localStorage.removeItem(DEMO_KEY); return; }
  if (!supabase) return;
  await supabase.rpc("warning_seen", { p_id: id });
}

const SENT: Record<string, [string, string, string]> = {
  az: ["Xəbərdarlıq göndərildi", "Admin və moderatorlara xəbərdarlıq etmək olmur", "Xəbərdarlıq göndərilmədi"],
  tr: ["Uyarı gönderildi", "Yönetici ve moderatörler uyarılamaz", "Uyarı gönderilemedi"],
  ru: ["Предупреждение отправлено", "Админов и модераторов нельзя предупредить", "Предупреждение не отправлено"],
  ka: ["გაფრთხილება გაიგზავნა", "ადმინებისა და მოდერატორების გაფრთხილება არ შეიძლება", "გაფრთხილება ვერ გაიგზავნა"],
  en: ["Warning sent", "Admins and moderators cannot be warned", "Warning not sent"],
};
export function warnResultText(locale: string, result: "ok" | "admin_target" | "fail"): string {
  const row = SENT[locale] ?? SENT.en;
  return result === "ok" ? row[0] : result === "admin_target" ? row[1] : row[2];
}
const LABEL: Record<string, string> = { az: "Xəbərdarlıq et", tr: "Uyarı ver", ru: "Предупредить", ka: "გაფრთხილება", en: "Warn" };
export const warnLabel = (locale: string) => LABEL[locale] ?? LABEL.en;
