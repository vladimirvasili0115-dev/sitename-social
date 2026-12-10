import { supabase } from "./supabase";

// Butulka v2 (paket-PA): a separate game with its own tables, hearts and functions (all named bottle2_*).
// Nothing here touches the old bottle game.
export type Bottle2Seat = { seat: number; id: string; name: string | null; avatar: string | null };
export type Bottle2Chat = { id: number; from: string | null; to: string | null; kind: "text" | "gift" | "kiss" | "join" | "leave"; body: string | null; at: number; from_name: string | null; to_name: string | null };
export type Bottle2State = {
  table: number | null; me?: string; now?: number; hearts?: number;
  phase?: "waiting" | "spinning" | "choice"; phase_at?: number; round?: number;
  turn?: string | null; target?: string | null; spinner_answer?: boolean | null; target_answer?: boolean | null;
  seats?: Bottle2Seat[]; chat?: Bottle2Chat[];
};

async function call<T>(name: string, args?: Record<string, unknown>): Promise<T | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.rpc(name, args);
  if (error) { console.error(`[bottle2] ${name}`, error.message); return null; }
  return data as T;
}

export const bottle2Can = () => call<boolean>("bottle2_can");
export const bottle2Join = () => call<number>("bottle2_join");
export const bottle2Leave = () => call<null>("bottle2_leave");
export const bottle2Sync = (after: number) => call<Bottle2State>("bottle2_sync", { p_after: after });
export const bottle2Spin = () => call<boolean>("bottle2_spin");
export const bottle2Answer = (kiss: boolean) => call<boolean>("bottle2_answer", { p_kiss: kiss });
export const bottle2Say = (text: string) => call<boolean>("bottle2_say", { p_text: text });
export const bottle2Gift = (to: string, gift: string) => call<{ hearts?: number; error?: "bad" | "gone" | "hearts" }>("bottle2_gift", { p_to: to, p_gift: gift });
// One gift to several players at once (paket-PB): the price is paid for every receiver.
export type Bottle2GiftResult = { hearts?: number; sent?: number; error?: "bad" | "gone" | "hearts" };
export const bottle2GiftMany = (to: string[], gift: string) => call<Bottle2GiftResult>("bottle2_gift_many", { p_to: to, p_gift: gift });
export const bottle2TestHearts = () => call<number>("bottle2_test_hearts");
