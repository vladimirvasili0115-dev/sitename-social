import { supabase } from "./supabase";

// PK tables of Butulka Global (paket-TX): the owner and the testers he added, or everybody after paket-UC. Every rule and every crystal is counted by the database.
export type PkWho = { id: string; name: string; avatar: string | null; wins: number; losses: number; streak: number; hat?: string | null; female?: boolean | null };
export type PkMode = "duel" | "team" | "king";
export type PkFighter = PkWho & { side: 0 | 1; state: "invited" | "in" | "gone"; points: number; raw: number; base: number; paid: number; mic: boolean; left: number };
export type PkGift = { id: number; from: string; name: string; avatar: string | null; to: string; side: 0 | 1; gift: string; amount: number; points: number };
export type PkSay = { id: number; side: 0 | 1; from: string; name: string; fighter: boolean; text: string };
export type PkData = {
  now: number; me: string; id: string; mode: PkMode; mins: number; host: string; status: "lobby" | "live" | "done" | "off";
  starts: number | null; ends: number | null; done: number | null; winner: 0 | 1 | null; boost: 0 | 1; next: string | null; crystals: number; views: number;
  fighters: PkFighter[]; sup: (PkWho & { sum: number })[][]; gifts: PkGift[]; votes: Record<string, number>; myvote: string | null; queue: PkWho[]; chat: PkSay[]; banned: boolean;
  voices: Record<string, number>; calls: Record<string, "new" | "yes" | "no" | "late">; // paket-UB: voice server streams of this table; supporters I have called
  again?: string | null; // paket-UD: the other fighter wants a rematch and waits at this table
};
export type PkInvite = { pk: string; mode: PkMode; mins: number; left: number; by: PkWho; side: 0 | 1 };
export type PkState = { can: boolean; all?: boolean; owner?: boolean; invite?: PkInvite | null; call?: PkInvite | null; mine?: string | null };
export type PkPerson = PkWho & { on: boolean; busy: boolean; table: number | null; same: boolean; friend: boolean };
export type PkRow = { id: string; mode: PkMode; mins: number; status: "lobby" | "live"; now: number; ends: number | null; views: number; sides: { who: PkWho[] | null; points: number }[] };
export type PkTopRow = PkWho & { n: number; place: number };
type Err = { ok?: boolean; pk?: string; error?: "bad" | "over" | "off" | "busy" | "full" | "crystals" | "fighter" | "owner" | "none" | "muted" | "link" | "wait" | "twice" | "limit" | "here" };

async function call<T>(name: string, args?: Record<string, unknown>): Promise<T | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.rpc(`bottle2_pk_${name}`, args);
  return error ? null : (data as T);
}
export const pkState = () => call<PkState>("state");
export const pkTester = (handle: string, on: boolean) => call<Err & { who?: PkWho }>("tester", { p_handle: handle, p_on: on });
export const pkPeople = () => call<PkPerson[]>("people");
export const pkList = () => call<PkRow[]>("list");
export const pkCreate = (mode: PkMode, mins: number) => call<Err>("create", { p_mode: mode, p_mins: mins });
export const pkInvite = (pk: string, to: string, side: 0 | 1) => call<Err>("invite", { p_pk: pk, p_to: to, p_side: side });
export const pkAnswer = (pk: string, yes: boolean) => call<Err>("answer", { p_pk: pk, p_yes: yes });
// paket-UD: both fighters who ask for a rematch land at the same table and the fight begins
export const pkRematch = (pk: string) => call<Err & { asked?: boolean }>("rematch", { p_pk: pk });
export const pkLeave = (pk: string) => call<null>("leave", { p_pk: pk });
export const pkMic = (pk: string, on: boolean) => call<null>("mic", { p_pk: pk, p_on: on });
export const pkQueue = (pk: string, on: boolean) => call<Err>("queue", { p_pk: pk, p_on: on });
export const pkGift = (pk: string, to: string, kind: string) => call<Err & { crystals?: number; pays?: boolean; need?: number }>("gift", { p_pk: pk, p_to: to, p_kind: kind });
export const pkVote = (pk: string, hat: string) => call<Err>("vote", { p_pk: pk, p_hat: hat });
export const pkSync = (pk: string, after: number, chat: number) => call<PkData>("sync3", { p_pk: pk, p_after: after, p_chat: chat }); // paket-UB
export const pkSay = (pk: string, side: 0 | 1, text: string) => call<Err>("say", { p_pk: pk, p_side: side, p_text: text }); // paket-TY
// paket-UB: a fighter calls a supporter to their own side; the answer of the one who was called
export const pkCall = (pk: string, to: string) => call<Err>("call", { p_pk: pk, p_to: to });
export const pkCallAnswer = (pk: string, yes: boolean) => call<Err & { side?: 0 | 1 }>("call_answer", { p_pk: pk, p_yes: yes });
export const pkTop = (kind: "got" | "sent" | "streak", period: "day" | "week" | "month") => call<{ list: PkTopRow[]; me: PkTopRow | null }>("top", { p_kind: kind, p_period: period });
