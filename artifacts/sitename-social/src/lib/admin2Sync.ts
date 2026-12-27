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

export type Player2 = { id: string; name: string; handle: string; avatar: string | null; hearts: number; rank: number; joined?: number };
type Player2Db = { id: string; name: string | null; handle: string | null; avatar_url: string | null; hearts: number; rank: number };
// V2 players ordered by hearts, highest first; rank is the real place even when a name is searched.
export async function fetchPlayers2(search: string, off: number, lim = 50): Promise<Player2[] | null> {
  const rows = await call<Player2Db[]>("admin2_players", { p_search: search.trim(), p_lim: lim, p_off: off });
  if (!Array.isArray(rows)) return null;
  return rows.map((row) => ({ id: row.id, name: row.name ?? "", handle: row.handle ?? "", avatar: row.avatar_url, hearts: Number(row.hearts), rank: Number(row.rank) }));
}

// "Yeni gələnlər" (paket-SZ): every profile by sign-up time, the newest first; no rank.
export async function fetchNewPlayers2(off: number, lim = 50): Promise<Player2[] | null> {
  const rows = await call<(Player2Db & { joined: string })[]>("admin2_new_players", { p_lim: lim, p_off: off });
  if (!Array.isArray(rows)) return null;
  return rows.map((row) => ({ id: row.id, name: row.name ?? "", handle: row.handle ?? "", avatar: row.avatar_url, hearts: Number(row.hearts), rank: 0, joined: Date.parse(row.joined) }));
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
export type Grant2Kind = "hearts" | "crystals" | "vip" | "top" | "plus" | "price" | "influence" | "admire_block" | "dj" | "kisses" | "smiles" | "chances" | "kiss_fire" | "refuse_slap";
// Adds (or with a minus takes away) an amount; for vip / plus / top the amount is days, 0 takes it away.
export const grant2 = (id: string, kind: Grant2Kind, amount: number) => call<State2>("admin2_grant", { target: id, p_kind: kind, amount });
// "Paket ver" (paket-TT): crystals, hearts, songs, admire price and VIP in one tap, once per player. false = this player had it already.
export const pack2 = (id: string) => call<boolean>("admin2_pack", { target: id });
export const packs2 = (ids: string[]) => call<string[]>("admin2_packs", { ids });
export const freeze2 = (id: string, kind: Stat2, on: boolean) => call<boolean>("admin2_stat_freeze", { target: id, p_kind: kind, p_on: on });
export const cherry2 = (id: string, on: boolean) => call<boolean>("admin2_gift_allow", { target: id, p_gift: "c:cherry", p_on: on });
export const gestures2 = (id: string, on: boolean) => call<boolean>("admin2_gestures_user", { target: id, p_on: on });
export const nameColor2 = (id: string, color: string) => call<boolean>("admin2_name_color", { target: id, p_color: color });

// Part 2 (paket-RQ): game settings, rooms, Plus tables, spending, grant report.
export const gesturesAll2Get = () => call<boolean>("admin2_gestures_open_get");
export const gesturesAll2Set = (on: boolean) => call<boolean>("admin2_gestures_open_set", { p_on: on });
export const vipAll2 = (days: number) => call<number>("admin2_vip_all", { p_days: days });
export const vipCount2 = () => call<{ vip: number; plus: number; total: number }>("admin2_vip_count");

export type Room2 = { id: number; name: string | null; capacity: number; locked: boolean; owner: string | null; seated: number };
export const rooms2 = () => call<Room2[]>("admin2_rooms");
export const roomPass2 = (room: number, password: string) => call<boolean>("admin2_room_pass", { p_room: room, p_password: password });
export type PlusTable2 = { id: number; num: number; owner: string | null; owner_name: string | null; until: string | null; seated: number };
export const plusTables2 = () => call<PlusTable2[]>("admin2_plus_tables");
export const plusTableDelete2 = (id: number) => call<boolean>("admin2_plus_table_delete", { p_table: id });

export type Spend2Row = { id: string; name: string | null; bonus: number; gifts: number; giftPeople: number; admires: number; admirePeople: number };
export type Spend2Detail = {
  gifts: { to: string | null; gift: string; n: number }[];
  admires: { to: string | null; n: number; amount: number }[];
  amount: number;
  admiredBy: { from: string | null; n: number }[];
};
export const spendOverview2 = () => call<Spend2Row[]>("admin2_spend_overview");
export const spendUser2 = (user: string) => call<Spend2Detail>("admin2_spend_user", { p_user: user });

export type Grant2Row = { adminId: string; admin: string; targetId: string | null; target: string; heartsPlus: number; heartsMinus: number; crystalsPlus: number; crystalsMinus: number; times: number; lastAt: number };
type Grant2Db = { admin_id: string; admin_name: string | null; target_id: string | null; target_name: string | null; hearts_plus: number; hearts_minus: number; crystals_plus: number; crystals_minus: number; times: number; last_at: string };
export async function grantReport2(day: string): Promise<Grant2Row[] | null> {
  const rows = await call<Grant2Db[]>("admin2_grant_report", { p_day: day });
  if (!Array.isArray(rows)) return null;
  return rows.map((row) => ({
    adminId: row.admin_id, admin: row.admin_name ?? "", targetId: row.target_id, target: row.target_name ?? "", heartsPlus: Number(row.hearts_plus), heartsMinus: Number(row.hearts_minus),
    crystalsPlus: Number(row.crystals_plus), crystalsMinus: Number(row.crystals_minus), times: Number(row.times), lastAt: Date.parse(row.last_at),
  }));
}
