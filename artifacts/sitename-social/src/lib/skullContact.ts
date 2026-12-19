import { supabase } from "./supabase";

// The skull account's (@robot2_d68b) contact link: one short line its owner writes under "Adminlə əlaqə" in the card's "!" menu
// (paket-QZ). Everybody can read it; only that account and the site owner can change it.
export async function getSkullContact(): Promise<string> {
  if (!supabase) return "";
  const { data, error } = await supabase.rpc("skull_contact_get");
  return error ? "" : String(data ?? "");
}
export async function setSkullContact(link: string): Promise<boolean> {
  if (!supabase) return false;
  const { data, error } = await supabase.rpc("skull_contact_set", { p_link: link });
  return !error && data === true;
}
// Only a plain web address becomes a link (https:// is added when it is missing); anything else stays plain text.
export function contactHref(text: string): string | null {
  const value = text.trim();
  if (/^https?:\/\/[^\s<>"]+$/i.test(value)) return value;
  if (/^[\p{L}\p{N}-]+(\.[\p{L}\p{N}-]+)+(\/[^\s<>"]*)?$/u.test(value)) return `https://${value}`;
  return null;
}
