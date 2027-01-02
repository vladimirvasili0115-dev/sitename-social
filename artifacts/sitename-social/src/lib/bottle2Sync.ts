import { supabase } from "./supabase";
import { rpcEnd, rpcStart } from "./rpcTiming";
import { flashRefusal } from "./flash";

// Live tables of the bottle game. The database owns the game: seats, turns, where the bottle stops, answers and kisses.
export type BottleSeat = { lv?: number; dyn?: boolean; seat: number; id: string; name: string | null; avatar: string | null; gender: string | null; kisses: number; total?: number; smiles?: number; songs?: number; zodiac?: number | null; age: number | null; status?: string | null; frame?: number; pass?: boolean; top?: boolean; vip_badge?: boolean; kicked?: { by: string; at: number }; chain?: { by: string; at: number }; leash?: { by: string } | null | null; muted?: boolean | null; admirer?: { id: string; name: string | null; avatar: string | null; amount: number } | null };
export type BottleChat = { id: number; from: string | null; to: string | null; kind: "text" | "kiss" | "wheel" | "song" | "gift" | "admire" | "admire_lost" | "kick" | "saved" | "kicked" | "chain" | "unchained" | "chained_out" | "leash" | "unleashed" | "compliment" | "bottle" | "gesture" | "booster" | "muted" | "unmuted" | "fresh" | "staff_bonus" | "staff_mute" | "arkana" | "kralaslan" | "kingaslan" | "surprizqutu" | "kicikdost" | "buludpisik" | "qarbebiri" | "arfaperisi" | "kosmikgul" | "goybalina" | "pegas" | "alovejdaha" | "melekdoyusu" | "kralayi" | "melek" | "gepard" | "agmaral" | "qarsahzadesi" | "denizkral" | "king" | "hobo" | "neondrift" | "esreftek" | "boss" | "joker" | "demirlord" | "senbebir" | "aslanailesi" | "qizilbuynuz" | "ulduzyagisi" | "astronavt" | "senkaktus" | "reqqaspisik" | "aslandovsan" | "ucanaslan" | "ayunikornu" | "kosmikbalina" | "feniks" | "periler" | "ildirimqartali" | "qirmiziejdaha" | "ildirimqurd" | "ulduzseyaheti" | "sirena" | "gulkaretasi" | "qaranliqhokmdar" | "sehneesqi" | "tenhaqurd" | "qarapalto" | "lvl_up" | "lvl_join" | "vip_join"; body: string | null; seed?: number | null; role?: "owner" | "mod" | null; fname?: string | null; favatar?: string | null; tname?: string | null };
export type BottleState = {
  session?: string | null;
  table: number; me: string; now: number; hearts: number; chances?: number; winner?: { name: string | null; amount: number } | null;
  phase: "waiting" | "spinning" | "choice" | "result"; phase_at: number;
  turn: string | null; target: string | null; spinner_answer: boolean | null; target_answer: boolean | null; round: number;
  seats: BottleSeat[]; chat: BottleChat[];
  chat_ban?: number | null; // (paket-KG) muted in the chat by the owner / a moderator until this time (ms)
  dynamite?: boolean; // (paket-IC) a "susdurucu dinamit" is on me: no table chat, no private messages, my photo hidden
  hidden?: boolean; // (paket-KC) I sit at this table hidden (owner / moderator): no seat, nobody sees me
  wheel?: boolean; skin?: number; track?: BottleTrack | null; vip?: boolean; frames?: number[]; active?: { secs: number; claimed: number } | null; compliments?: number; room?: { name: string; capacity: number; owner: string; id?: number }; plus?: { owner: string; color: string | null; locked: boolean; bg?: number | null; style?: number | null; ncolor?: string | null } | null; is_plus?: boolean; muted?: boolean | null;
};
export type BottleTrack = { kind: "youtube" | "mp3"; ref: string; title: string | null; by: string | null; to: string | null; at: number };
async function call<T>(name: string, args?: Record<string, unknown>): Promise<T | null> {
  if (!supabase) return null;
  const timed = name.startsWith("bottle2_gift");
  const started = timed ? rpcStart() : 0;
  const { data, error } = await supabase.rpc(name, args);
  if (timed) rpcEnd(started, !error);
  return error ? null : (data as T);
}
export const bottleJoin = () => call<number>("bottle2_join");
// Security log: the server writes down the IP it sees for this request (never an IP sent by the browser). Only admins can read the log.
export type BottleIpRow = { user_id: string; name: string | null; ip: string; event: string; at: string; ua: string | null };
export const bottleAdminIpLookup = (user: string | null, ip: string | null) => call<BottleIpRow[]>("bottle2_admin_ip_lookup", { p_user: user, p_ip: ip });
export const bottleLogIp = (event: "visit" | "login" | "register" | "join" = "visit") => call<null>("bottle2_log_ip", { p_event: event });
export const bottleNameColors = () => call<Record<string, string>>("bottle2_name_colors");
export const bottleLeave = () => call<null>("bottle2_leave");
export const bottleClaim = (token: string) => call<boolean>("bottle2_claim", { p_token: token });
// The gifts that sit on the photos of the people at my table (kept on the server), so a player who comes (back) to the table sees them again.
export type BottleSeatGift = { cid: number; from: string | null; to: string; gift: string; seed: number | null; age: number };
export const bottleTableGifts = (upto: number) => call<BottleSeatGift[]>("bottle2_table_gifts", { p_upto: upto });
export const bottleSync = (after: number) => call<BottleState>("bottle2_sync", { p_after: after });
export const bottleSpin = () => call<boolean>("bottle2_spin");
export const bottleAnswer = (kiss: boolean) => call<null>("bottle2_answer", { p_kiss: kiss });
// A player of the running round (spinner or chosen) came back after a page reload: the round ends and the turn moves on (paket-ID).
export const bottleRoundReset = () => call<boolean>("bottle2_round_reset");
// Moving again at the same table (paket-JJ): my gifts are wiped on the server and the others see a "fresh" row and wipe them too.
export const bottleFresh = () => call<boolean>("bottle2_fresh");
// A line in the table chat. A refused line (for example one with a website address) shows the short notice at the bottom.
// `to`: the player whose name was tapped (paket-LF), so only that player gets the ding, not everybody with the same name.
export async function bottleSay(text: string, to?: string | null): Promise<null> {
  if (!supabase) return null;
  const { error } = await supabase.rpc("bottle2_say", to ? { p_text: text, p_to: to } : { p_text: text });
  if (error) flashRefusal(error.message);
  return null;
}
export const bottleSpend = (amount: number) => call<number>("bottle2_spend", { p_amount: amount });
export const bottleCocktail = (to: string) => call<number>("bottle2_cocktail", { p_to: to });
export const bottleBuyChances = (pack: number) => call<{ hearts: number; chances: number }>("bottle2_buy_chances", { p_pack: pack });
// Restricted gifts (the cherry cocktail) that the admin allowed for this account.
export const bottleGiftAllow = () => call<string[]>("bottle2_my_gift_allow");
// "lovespark" cocktail (paket-NH): how many I may still send; -1 = no limit (owner / moderators), 0 = the gift is hidden.
export const bottleLovesparkLeft = () => call<number>("bottle2_lovespark_left");
// A bank pack bought with the site balance (see the market page); the price is taken from the server's own table.
// Crystal market (paket-II): crystal packs bought with the site balance (the 50 000 pack also gives a month of the Enigma entrance), heart packs bought with crystals.
export const bottleBuyCrystals = (crystals: number) => call<{ crystals?: number; balance?: number; enigma_until?: string; error?: "bad" | "balance"; need?: number }>("bottle2_buy_crystals", { p_crystals: crystals });
export const bottleBuyHeartsCrystals = (hearts: number) => call<{ hearts?: number; crystals?: number; error?: "bad" | "crystals"; need?: number }>("bottle2_buy_hearts_crystals", { p_hearts: hearts });
export const bottleBuyHearts = (hearts: number) => call<{ hearts?: number; balance?: number; bought?: number; error?: "bad" | "balance"; need?: number }>("bottle2_buy_hearts_pack", { p_hearts: hearts });
// "Ayın son şansı" (until 30.11.2026): the lucky ticket and its discount on heart packs (paket-ME.sql). Null when the campaign is over.
export type BottlePromo = { end: string; pct: number | null };
export const bottlePromoState = () => call<BottlePromo>("bottle2_promo_state");
export const bottlePromoOpen = () => call<BottlePromo>("bottle2_promo_open");
export const bottleSmiles = () => call<number>("bottle2_smiles");
export const bottleBuySmiles = (pack: number) => call<{ hearts: number; smiles: number } | null>("bottle2_buy_smiles", { p_pack: pack });
export const bottleWheel = () => call<{ sector: number; hearts: number; chances: number }>("bottle2_wheel_spin");
export const bottleSong = (to: string, kind: "video" | "mp3") => call<number>("bottle2_song", { p_to: to, p_kind: kind });
export type BottleTables = { tables: { id: number; boys: number; girls: number; ban?: number | null; banwhy?: string | null; plus?: boolean; color?: string | null; flag?: string | null; lock?: boolean; skin?: number | null; on?: boolean; mine?: boolean }[]; friends: { id: string; name: string | null; avatar: string | null; table: number; friend?: boolean; mutual?: boolean }[] };
export type BottleMove = { table?: number; full?: boolean; position?: number; gone?: boolean; banned?: boolean; password?: boolean; wait?: number }; // wait: seconds left before the next table change is allowed (paket-GN.sql)
export const bottleTables = () => call<BottleTables>("bottle2_tables_list");
export const bottleMove = (table: number | null, password?: string) => call<BottleMove>("bottle2_move", password ? { p_table: table, p_password: password } : { p_table: table });
// VIP+: own tables (own number, password, number colour), muting players in own table, own name colour. Needs paket-GC.sql.
export type PlusCreate = { table?: number; error?: "plus" | "num" | "has" | "taken" };
export const bottlePlusCreate = (num: number, password: string) => call<PlusCreate>("bottle2_plus_create", { p_num: num, p_password: password });
export const bottlePlusPass = (password: string) => call<boolean>("bottle2_plus_pass", { p_password: password });
export const bottlePlusNumColor = (color: string) => call<boolean>("bottle2_plus_numcolor", { p_color: color });
// VIP+ table flag (paket-TF): the owner sets it ("" = none); anybody reads the flag of a table.
export const bottlePlusFlag = (flag: string) => call<boolean>("bottle2_plus_flag", { p_flag: flag });
// "Masa fonu" market (paket-TH, TJ): photo backgrounds for crystals, 30 days. Anybody buys one and puts it on the Premium table they sit at (the last one put shows);
// premium = I sit at a Premium table, now = the background on it, can_off = I put it or the table is mine. bottle2_tablebg_at says which one a table shows.
export type BottleTableBgInfo = { crystals: number; plus: boolean; premium?: boolean; now?: string | null; can_off?: boolean; put_price?: number; owned: { bg: string; expires_at: string; on: boolean; free?: boolean }[] };
export const bottleTableBgInfo = () => call<BottleTableBgInfo>("bottle2_tablebg_info");
export const bottleTableBgBuy = (bg: string) => call<{ ok?: boolean; crystals?: number; expires_at?: string; put?: boolean; error?: "bad" | "plus" | "crystals"; need?: number }>("bottle2_tablebg_buy", { p_bg: bg });
// Putting an owned background on the table again costs put_price crystals (free: bought away from a table, the first time is free); bottleTableBgSet("") turns it off.
export const bottleTableBgPut = (bg: string) => call<{ ok?: boolean; paid?: number; error?: "bad" | "none" | "where" | "crystals"; need?: number }>("bottle2_tablebg_put", { p_bg: bg });
export const bottleTableBgSet = (bg: string) => call<{ ok?: boolean; error?: "bad" | "plus" | "none" | "where" | "other" }>("bottle2_tablebg_set", { p_bg: bg });
export const bottleTableBgAt = (table: number) => call<string | null>("bottle2_tablebg_at", { p_table: table });
export const bottleTableFlag = (table: number) => call<string | null>("bottle2_table_flag", { p_table: table });
export const bottlePlusNameColor = (color: string) => call<boolean>("bottle2_plus_name_color", { p_color: color });
// VIP+ owner (paket-IB): one look for the whole table. kind bg 0..6 / style 0..5 (level n*10 needed), ncolor = a name colour id or "".
export type PlusLook = { ok?: boolean; error?: "plus" | "owner" | "bad" | "level"; need?: number; left?: number };
export const bottlePlusLook = (kind: "bg" | "style" | "ncolor", value: string) => call<PlusLook>("bottle2_plus_look", { p_kind: kind, p_value: value });
// VIP+ table mute (paket-RF): 10 minutes for 50 hearts of the owner; 'hearts' = the owner has too few hearts.
export const bottlePlusMute = (user: string, on: boolean) => call<"ok" | "hearts" | "bad" | boolean>("bottle2_plus_mute", { p_user: user, p_on: on });
export const bottleUnmuteSelf = () => call<"ok" | "bad" | "plus" | "hearts">("bottle2_unmute_self");
// After a dropped connection: back to the last table (or its queue) for 5 minutes.
export const bottleRejoin = () => call<BottleMove | null>("bottle2_rejoin");
// Coming into the game / a table starts the 8-second wait before the next table change; returns the seconds left (0 for admins). Needs paket-GO.sql.
export const bottleMoveWaitStart = () => call<number>("bottle2_move_wait_start");
export const bottleQueueLeave = () => call<null>("bottle2_queue_leave");
export const bottlePlay = (to: string | null, kind: "youtube" | "mp3", ref: string, title: string, music = false) => call<number>("bottle2_play", { p_to: to, p_kind: kind, p_ref: ref, p_title: title.slice(0, 120), ...(music ? { p_music: true } : {}) });
// VIP room: the room owner (or an admin) moves the YouTube song forward/back for everybody (seconds, negative = back).
export const bottleSeek = (delta: number) => call<boolean>("bottle2_seek", { p_delta: delta });
export type BottleTopRow = { id: string; name: string | null; avatar: string | null; count: number; place: number; gender?: string | null; vip?: boolean };
export type BottleTop = { list: BottleTopRow[]; me: { place: number; count: number } | null };
export const bottleTop = (kind: "kisses" | "songs" | "cocktails" | "smiles" | "dear" | "influence" | "crystals", period: "all" | "month" | "week" | "day") => call<BottleTop>("bottle2_top", { p_kind: kind, p_period: period });
export const bottleGift = (to: string, gift: string, price: number, seed?: number) => call<number>("bottle2_gift", seed ? { p_to: to, p_gift: gift, p_price: price, p_seed: seed } : { p_to: to, p_gift: gift, p_price: price });
export const bottleGiftMany = (items: { to: string; gift: string; price: number; seed: number }[]) => call<number>("bottle2_gift_many", { p_items: items });
export const bottleGiftShare = () => call<{ min: number; pct: number }>("bottle2_gift_share");
export const bottleDaily = (take: boolean) => call<{ day: number; hearts: number; premium?: boolean; total?: number } | null>("bottle2_daily", { p_take: take });
export type BottleProfile = { price: number; price_rank: number | null; harem: number; harem_rank: number | null; kisses: number; kisses_rank: number | null; songs: number; songs_rank: number | null; smiles: number; smiles_rank: number | null; league: number | null;
  user?: { name: string | null; avatar: string | null; gender: string | null; status: string | null; zodiac: number | null; age: number | null } | null;
  admirer?: { id: string; name: string | null; avatar: string | null; amount: number } | null };
export const bottleAchView = (user: string) => call<Record<string, number> | null>("bottle2_ach_view", { p_user: user });
export const bottleProfile = (user: string) => call<BottleProfile | null>("bottle2_profile", { p_user: user });
export type BottleLeague = { league: number; ends_ms: number; now_ms: number; limit: number; move: number; today: number; kiss_limit?: number; gift_limit?: number; today_kiss?: number; today_gift?: number; prizes: number[]; users: { id: string; name: string | null; avatar: string | null; score: number; place: number }[] };
export const bottleLeagueInfo = () => call<BottleLeague>("bottle2_league_info");
export const bottleLeagueClaim = () => call<{ place: number | null; reward: number; league: number; next: number; score: number; total: number | null } | null>("bottle2_league_claim");
export type BottleItems = { kiss_fire: number; refuse_slap: number };
export const bottleItems = () => call<BottleItems>("bottle2_items_get");
export const bottleItemBuy = (kind: keyof BottleItems) => call<number>("bottle2_item_buy", { p_kind: kind });
export const bottleBooster = (kind: keyof BottleItems) => call<number>("bottle2_booster", { p_kind: kind });
export const bottleTutorial = (finish: boolean) => call<{ done?: boolean; bonus?: number; total?: number }>("bottle2_tutorial", { p_finish: finish });
export const bottleAdminIds = () => call<string[]>("bottle2_admin_ids");
export const bottleOwnerIds = () => call<string[]>("bottle2_owner_ids"); // paket-KN: which of the admins is the owner (ADMIN ribbon instead of MOD)
export const bottleAdmire = (to: string) => call<number>("bottle2_admire", { p_to: to });
export const bottleAdmireLeave = (to: string) => call<number>("bottle2_admire_leave", { p_to: to });
export type BottleRoom = { id: number; name: string; capacity: number; locked: boolean; mine: boolean; owner: { name: string | null; avatar: string | null } | null; boys: number; girls: number };
export type BottleRooms = { vip: boolean; rooms: BottleRoom[] };
export type BottleRoomResult = { table?: number; error?: "password" | "full" | "girls" | "boys" | "gone" | "vip" | "name" | "size" | "banned" };
export const bottleRoomsList = (search: string) => call<BottleRooms>("bottle2_rooms_list", { p_search: search });
export const bottleRoomJoin = (room: number, password: string) => call<BottleRoomResult>("bottle2_room_join", { p_room: room, p_password: password });
export const bottleRoomCreate = (name: string, password: string, capacity: number) => call<BottleRoomResult>("bottle2_room_create", { p_name: name, p_password: password, p_capacity: capacity });
export const bottleRoomDelete = () => call<BottleMove & { error?: string }>("bottle2_room_delete");
export const bottleFrame = (frame: number) => call<{ hearts?: number; frame?: number; frames?: number[]; error?: "hearts" | "vip" | "bad" }>("bottle2_frame", { p_frame: frame });
export const bottleSkin = (skin: number) => call<boolean>("bottle2_skin", { p_skin: skin });
// Table backgrounds (paket-OZ): each player buys them for themselves; only that player sees the chosen one.
export type BottleBgs = { bg: number; bgs: number[]; hearts?: number; error?: "hearts" | "bad" };
export const bottleBgInfo = () => call<BottleBgs>("bottle2_bg_info");
export const bottleBg = (bg: number) => call<BottleBgs>("bottle2_bg", { p_bg: bg });
export const bottleGesturesOpen = () => call<boolean>("bottle2_gestures_open");
// Smileys open for me: open for everyone, or opened for me alone by an admin.
export const bottleGesturesOpenMe = () => call<boolean>("bottle2_gestures_open_me");
export const bottleProgress = () => call<{ kisses: number; friends: number; dj: number; gestures: number; vip: boolean }>("bottle2_progress");
export const bottleGesture = (id: string) => call<number>("bottle2_gesture", { p_id: id });
export const bottleAchSync = () => call<{ values: Record<string, number>; gained: number; new: string[]; hearts: number | null }>("bottle2_ach_sync");
export const bottleStatBump = (metric: string, by: number, max: boolean) => call<null>("bottle2_stat_bump", { p_metric: metric, p_by: by, p_max: max });
export const bottleStatsMerge = (stats: Record<string, number>) => call<Record<string, number>>("bottle2_stats_merge", { p_stats: stats });
export const bottleKick = (to: string) => call<"ok" | "vip" | "bad" | "hearts">("bottle2_kick", { p_to: to });
// The kick price belongs to the player who would be kicked (10 at first, 2x after every kick, back to 10 every Baku day).
export const bottleKickPrice = (user?: string) => call<number>("bottle2_kick_price", user ? { p_user: user } : undefined);
// What the kicked player pays to defend himself: the price of the kick that hit him.
export const bottleKickDefendPrice = (to: string) => call<number>("bottle2_kick_defend_price", { p_to: to });
export const bottleSave = (to: string) => call<boolean>("bottle2_save", { p_to: to });
export const bottleComplimentPeople = () => call<{ id: string; name: string | null; avatar: string | null; here: boolean }[]>("bottle2_compliment_people");
export const bottleCompliment = (to: string, kind: number) => call<{ count?: number; hearts?: number; bonus?: boolean; error?: "bad" | "again" | "wait"; mins?: number }>("bottle2_compliment", { p_to: to, p_kind: kind });
export const bottleActiveClaim = (level: number) => call<number>("bottle2_active_claim", { p_level: level });
export const bottleRefSet = (inviter: string) => call<boolean>("bottle2_ref_set", { p_inviter: inviter });
export const bottleRefStatus = () => call<{ invited: number; done: number; paid: number; hearts: number }>("bottle2_ref_status");
export const bottlePass = () => call<import("@/components/bottle2/PassPanel").PassData>("bottle2_pass");
export const bottlePassClaim = (level: number, premium: boolean) => call<{ hearts?: number; prize?: number; frame?: number | null; error?: string }>("bottle2_pass_claim", { p_level: level, p_premium: premium });
export const bottlePassBuy = () => call<{ hearts?: number; error?: string }>("bottle2_pass_buy");
export const bottlePassChest = () => call<{ hearts?: number; prize?: number; error?: string }>("bottle2_pass_chest");

// Bonus market: crystals are bought with hearts, an effect (a week) with crystals; others ask who has one when somebody sits down.
export type BottleFxInfo = { crystals: number; rate: number; effects: { effect: string; expires_at: string; chosen?: boolean; chosen_at?: string | null; muted?: boolean }[] };
export const bottleEffectsInfo = () => call<BottleFxInfo>("bottle2_effects_info");
// Premium gift "Arkana" (paket-HO): 1000 crystals from the sender, 500 to the receiver, a chat row with a short video for the whole table.
export const bottleGiftArkana = (to: string) => call<{ crystals?: number; error?: "bad" | "crystals" | "busy"; wait?: number }>("bottle2_gift_arkana", { p_to: to });
// Premium gift "Kral Aslan" (paket-HR): 2500 crystals from the sender, 1250 to the receiver, the same kind of chat video.
export const bottleGiftKralAslan = (to: string) => call<{ crystals?: number; error?: "bad" | "crystals" | "busy"; wait?: number }>("bottle2_gift_kralaslan", { p_to: to });
// Premium gift "King Aslan" (paket-HS): 3000 crystals from the sender, 1500 to the receiver, the same kind of chat video.
export const bottleGiftKingAslan = (to: string) => call<{ crystals?: number; error?: "bad" | "crystals" | "busy"; wait?: number }>("bottle2_gift_kingaslan", { p_to: to });
// The other premium video gifts (paket-HT): the server knows each price, takes it from the sender and gives half to the receiver.
export const bottleGiftVideo = (to: string, kind: string) => call<{ crystals?: number; error?: "bad" | "crystals" | "busy"; wait?: number }>("bottle2_gift_video", { p_to: to, p_kind: kind });
// "Zəncir + Kəlbətin" (paket-IF): the set costs 500 crystals or 950 hearts; the chain is thrown, the cutter frees (myself or another player).
export type ChainItems = { chain: number; cutter: number; crystals: number; hearts: number; error?: "bad" | "crystals" | "hearts" | "staff" | "already" | "nochain" | "nocutter" | "gone" };
export const bottleChainItems = () => call<ChainItems>("bottle2_chain_items");
export const bottleChainBuy = (pay: "crystals" | "hearts") => call<ChainItems>("bottle2_chain_buy", { p_pay: pay });
export const bottleChain = (to: string) => call<ChainItems>("bottle2_chain", { p_to: to });
export const bottleUnchain = (to: string) => call<ChainItems>("bottle2_unchain", { p_to: to });
// "It xaltası" (paket-IJ): 200 crystals; the leashed player gets free for 200 crystals or 400 hearts, anybody else for 200 crystals.
export type LeashResult = { ok?: boolean; crystals?: number; hearts?: number; error?: "bad" | "staff" | "already" | "full" | "leashed" | "crystals" | "hearts" | "gone" };
export const bottleLeash = (to: string) => call<LeashResult>("bottle2_leash", { p_to: to });
export const bottleUnleash = (to: string, pay: "crystals" | "hearts") => call<LeashResult>("bottle2_unleash", { p_to: to, p_pay: pay });
// 60 VIP (paket-IH): 3000 crystals a day with the "Götür" button; p_take=false only asks whether it can be taken today.
export const bottleVipDaily = (take: boolean) => call<{ can?: boolean; ok?: boolean; crystals?: number; error?: "bad" | "level" | "taken" }>("bottle2_vip_daily", { p_take: take });
export const bottleExchange =(crystals: number) => call<{ hearts?: number; crystals?: number; error?: "bad" | "hearts" | "closed" }>("bottle2_exchange", { p_crystals: crystals });
export const bottleBuyEffect = (effect: string) => call<{ crystals?: number; expires_at?: string; error?: "bad" | "crystals" }>("bottle2_buy_effect", { p_effect: effect });
export const bottleEffectOf = (user: string) => call<string | null>("bottle2_effect_of", { p_user: user });
// Animation market (paket-IK): which owned effect plays on entrance.
export const bottleSetEffect = (effect: string) => call<{ ok?: boolean; effect?: string; error?: "bad" | "none" }>("bottle2_set_effect", { p_effect: effect });
// paket-RK: the owner turns an animation off (it plays for nobody, the days still run out) or back on.
export const bottleMuteEffect = (effect: string, muted: boolean) => call<{ ok?: boolean; effect?: string; muted?: boolean; error?: "bad" | "none" }>("bottle2_mute_effect", { p_effect: effect, p_muted: muted });

// YouTube searches are shared between all players through the database, so one search is paid from the daily YouTube limit once, not once per player.
export type BottleYtTrack = { id: string; title: string; duration?: string };
export const bottleYtGet = (q: string) => call<BottleYtTrack[]>("bottle2_yt_get", { p_q: q });
export const bottleYtPut = (q: string, list: BottleYtTrack[]) => call<null>("bottle2_yt_put", { p_q: q, p_list: list });

// "Accept kisses" setting: kept on the server so a player who switches it off really stops receiving kisses.
export const bottleGetAccept = () => call<boolean>("bottle2_get_accept");
// Hidden mode for the owner and moderators (paket-KC): watch a table without taking a seat. full: the table has no free seat to show up again.
export const bottleSetHidden = (on: boolean) => call<{ hidden: boolean; full?: boolean }>("bottle2_set_hidden", { p_on: on });
// The owner / a moderator mutes a player in the chat of every table (paket-KG): 15, 600 or 1440 minutes; 0 lifts it.
export const bottleStaffMute = (user: string, minutes: 0 | 15 | 600 | 1440) => call<{ ok?: boolean; error?: string }>("bottle2_staff_mute", { p_user: user, p_minutes: minutes });
export const bottleSetAccept = (accept: boolean) => call<boolean>("bottle2_set_accept", { p_accept: accept });

// VIP and TOP ribbons of a player who is not at my table (the card of an admirer or of someone from the ratings).
export const bottleBadges = (user: string) => call<{ vip: boolean; top: boolean }>("bottle2_badges", { p_user: user });

export type BottleWeekTop = { kind: string; prize: number; prizes?: number[]; rows: { id: string; name: string | null; avatar: string | null; score: number }[]; me: { score: number; rank: number } | null; left: number };
export const bottleWeekTop = (kind: "active" | "spend" | "kisses" | "songs") => call<BottleWeekTop>("bottle2_week_top", { p_kind: kind });
export const bottleWeekPrizes = () => call<{ week: string; kind: string; amount: number; place?: number }[]>("bottle2_week_prizes");
export const bottleWeekClaim = () => call<{ got: number; hearts: number }>("bottle2_week_claim");
// VIP+ daily wheel (paket-OW): after 20:00 (Baku), 2 hours at a table opens one spin a day for 3 000 – 10 000 hearts.
export type VipWheelState = { plus: boolean; evening: boolean; secs: number; need: number; spun: boolean; prize: number | null };
export const bottleVipWheelState = () => call<VipWheelState>("bottle2_vipwheel_state");
export const bottleVipWheelSpin = () => call<{ sector?: number; prize?: number; hearts?: number; error?: string; secs?: number }>("bottle2_vipwheel_spin");
// Daily wheel for everybody (paket-TZ): 2.5 hours at a v2 table between 13:00 and 18:00 (Baku) opens one spin, valid until midnight.
export type DayWheelState = { open: boolean; secs: number; need: number; spun: boolean; prize: number | null; kind: "hearts" | "crystals" | null; next: number };
export const bottleDayWheelState = () => call<DayWheelState>("bottle2_day_wheel_state");
export const bottleDayWheelSpin = () => call<{ sector?: number; prize?: number; kind?: "hearts" | "crystals"; hearts?: number; crystals?: number; error?: string }>("bottle2_day_wheel_spin");
// VIP+ table mute (paket-OY): 15 minutes after being muted the player can pay 100 crystals to speak again.
export const bottleMuteInfo = () => call<{ left: number; price: number } | null>("bottle2_mute_info");
// paket-RF: the muted player pays 100 hearts (burnt) to speak again at once; the mute ends by itself after 10 minutes.
export const bottleMutePay = () => call<{ hearts?: number; crystals?: number; error?: "bad" | "none" | "wait" | "crystals" | "hearts"; left?: number }>("bottle2_mute_pay");

// Butulka v2: only the owner and the testers in bottle2_testers may play (paket-PA / PE).
export const bottle2Can = () => call<boolean>("bottle2_can");
// Repair break (paket-UG): true = closed for the caller (never for the owner). Also answers visitors who are not signed in.
export const bottle2Paused = () => call<boolean>("bottle2_paused");
// 1-hour invite link (paket-SD): the owner makes it in Admin panel 2; a signed-in user who opens it may play until the link ends.
export type Bottle2Invite = { code?: string; expires_at?: string; ok?: boolean; error?: "owner" | "login" | "expired" };
export const bottle2MakeInvite = () => call<Bottle2Invite>("bottle2_make_invite");
export const bottle2UseInvite = (code: string) => call<Bottle2Invite>("bottle2_use_invite", { p_code: code });

// Film table (paket-SN): a VIP+ player's 30-day, 12-seat, password table with a YouTube film the owner controls; no bottle.
export type BottleFilm = { id: number; name: string | null; owner: string; active: boolean; until: number; now: number; ref: string | null; title: string | null; paused: boolean; pos: number; dur?: number | null; ended?: boolean; solo: string[]; asks: { from: string; name: string | null; avatar: string | null }[]; sent: string | null };
export type BottleFilmRow = { id: number; name: string; locked: boolean; mine: boolean; title: string | null; until: number | null; n: number; owner: { name: string | null; avatar: string | null } | null };
export type BottleFilmResult = { table?: number; error?: string; crystals?: number };
export const bottleFilmGet = () => call<BottleFilm>("bottle2_film_get");
export const bottleFilmList = () => call<{ plus: boolean; crystals: number; films: BottleFilmRow[] }>("bottle2_film_list");
export const bottleFilmCreate = (name: string, password: string) => call<BottleFilmResult>("bottle2_film_create", { p_name: name, p_password: password });
export const bottleFilmJoin = (room: number, password: string) => call<BottleFilmResult>("bottle2_film_join", { p_room: room, p_password: password });
export const bottleFilmPut = (ref: string, title: string | null) => call<boolean>("bottle2_film_put", { p_ref: ref, p_title: title });
export const bottleFilmDelete = () => call<{ table?: number; wait?: number; error?: "owner" | "people" } | null>("bottle2_film_delete");
export const bottleFilmCtl = (action: "pause" | "play" | "seek" | "stop" | "dur", pos?: number) => call<boolean>("bottle2_film_ctl", { p_action: action, p_pos: pos ?? null });
export const bottleFilmSolo = () => call<{ hearts?: number; error?: string }>("bottle2_film_solo");
export const bottleFilmSwapAsk = (to: string) => call<{ ok?: boolean; error?: string }>("bottle2_film_swap_ask", { p_to: to });
export const bottleFilmSwapAnswer = (from: string, yes: boolean) => call<{ ok?: boolean; error?: string }>("bottle2_film_swap_answer", { p_from: from, p_yes: yes });
