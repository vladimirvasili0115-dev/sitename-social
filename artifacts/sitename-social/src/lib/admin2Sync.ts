import { supabase } from "./supabase";

// Admin panel 2: the game part of the admin panel, for Butulka V2 only (bottle2_* tables, paket-RN).
// Every call is checked again on the server: only the owner and moderators get an answer.
async function call<T>(name: string, args?: Record<string, unknown>): Promise<T | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.rpc(name, args);
  if (error) {
    console.error(`${name} failed:`, error.message);
    return null;
  }
  return (data ?? true) as T;
}

export type Player2 = { id: string; name: string; handle: string; avatar: string | null; hearts: number; rank: number };
type Player2Db = { id: string; name: string | null; handle: string | null; avatar_url: string | null; hearts: number; rank: number };
// V2 players ordered by hearts, highest first; rank is the real place even when a name is searched.
export async function fetchPlayers2(search: string, off: number, lim = 50): Promise<Player2[] | null> {
  const rows = await call<Player2Db[]>("admin2_players", { p_search: search.trim(), p_lim: lim, p_off: off });
  if (!Array.isArray(rows)) return null;
  return rows.map((row) => ({ id: row.id, name: row.name ?? "", handle: row.handle ?? "", avatar: row.avatar_url, hearts: Number(row.hearts), rank: Number(row.rank) }));
}

export type Stat2 = "songs" | "kisses" | "smiles" | "admire";
// A short line per player for the list: ratings, VIP, blocks, cocktail, frozen ratings, smileys.
export type Flags2 = {
  vip: boolean; plus: boolean; top: boolean; block: boolean; ges: boolean; cherry: boolean;
  price: number; influence: number; hearts: number; kisses: number; songs: number; smiles: number;
  frozen: Partial<Record<Stat2, boolean>>;
};
export const flags2 = (ids: string[]) => call<Record<string, Flags2>>("admin2_flags", { ids });

export type State2 = {
  hearts: number; kisses: number; smiles: number; dj: number; chances: number; crystals: number;
  vip_until: string | null; plus_until: string | null; top_until: string | null; kiss_fire: number; refuse_slap: number;
};
export const state2 = (id: string) => call<State2>("admin2_state", { target: id });
export type Grant2Kind = "hearts" | "vip" | "top" | "plus" | "price" | "influence" | "admire_block" | "dj" | "kisses" | "smiles" | "chances" | "kiss_fire" | "refuse_slap";
// Adds (or with a minus takes away) an amount; for vip / plus / top the amount is days, 0 takes it away.
export const grant2 = (id: string, kind: Grant2Kind, amount: number) => call<State2>("admin2_grant", { target: id, p_kind: kind, amount });
export const freeze2 = (id: string, kind: Stat2, on: boolean) => call<boolean>("admin2_stat_freeze", { target: id, p_kind: kind, p_on: on });
export const cherry2 = (id: string, on: boolean) => call<boolean>("admin2_gift_allow", { target: id, p_gift: "c:cherry", p_on: on });
export const gestures2 = (id: string, on: boolean) => call<boolean>("admin2_gestures_user", { target: id, p_on: on });
export const nameColor2 = (id: string, color: string) => call<boolean>("admin2_name_color", { target: id, p_color: color });
