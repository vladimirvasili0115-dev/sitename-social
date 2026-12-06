"use client";
import { formatManat } from "@/components/gifts/Price";
import { VerifiedMark } from "@/components/ui/VerifiedMark";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { Palette, Eye, EyeOff, KeyRound, HeartOff, Lock, LockOpen, Wine, FileText, BadgeCheck, Ban, ChevronDown, Coins, Crown, Gamepad2, Heart, ShieldCheck, ShieldOff, Trash2, Undo2 } from "lucide-react";
import { useSyncExternalStore } from "react";
import { refreshVerified, verifiedStore } from "@/lib/verifiedSync";
import { DeviceList } from "./DeviceList";
import { setUserPassword, setUserLogin, banUser, deleteUser, fetchAdminUsers, fetchUserDetail, grantCoins, grantHearts, setModerator, setVerified, vipAll, vipCount, gesturesOpenGet, gesturesOpenSet, gesturesUserSet, setNameColor, gameState, gameGrant, gameFlags, statFreezeGet, statFreezeSet, pageAllowGet, pageAllowSet, type PageAllow, giftAllowGet, giftAllowSet, type GiftAllow, type StatKind, type StatFreeze, type GameFlags, type GameState, type AdminUser, type UserDetail } from "@/lib/adminSync";
import { adminBannedList, adminDeletedList, adminRoomPass, adminRooms, adminSpendOverview, adminSpendUser, broadcastCount, broadcastSend, type AdminRoom, type BannedAccount, type DeletedAccount, type SpendDetail, type SpendRow } from "@/lib/adminSync";
import type { TranslationKey } from "@/i18n/LanguageProvider";
import { initialsAvatar } from "@/lib/avatar";
import { formatDay } from "@/lib/datetime";
import { userHref } from "@/lib/links";
import { looksLikePhone, normalizePhone, phoneEmail } from "@/lib/phoneAuth";
import { useTranslation } from "@/i18n/useTranslation";
import { Card } from "@/components/ui/Card";
import { SearchInput } from "@/components/ui/SearchInput";
import { cn } from "@/lib/utils";
import { supabase } from "@/lib/supabase";
import { NAME_COLORS, nameColorClass, refreshNameColors, useNameColors } from "@/components/bottle/nameColors";
import { PlusTablesCard } from "@/components/admin/AdminPlusTables";

// E-mail is hidden until the eye is pressed (a@b.com → a•••@b.com).
const maskEmail = (email: string) => { const [name, domain = ""] = email.split("@"); return `${name.slice(0, 1)}•••@${domain}`; };

const chip = "rounded-full border px-2 py-0.5 text-[10px] font-semibold";
const action = "inline-flex h-9 items-center gap-1.5 rounded-xl border border-border px-2.5 text-xs font-semibold text-text hover:bg-surface-2 disabled:opacity-50";
const danger = "inline-flex h-9 items-center gap-1.5 rounded-xl border border-danger px-2.5 text-xs font-semibold disabled:opacity-50";
const ONLINE_WINDOW = 3 * 60_000;
const durations: { days: number; label: TranslationKey }[] = [{ days: 1, label: "admin.ban1" }, { days: 7, label: "admin.ban7" }, { days: 30, label: "admin.ban30" }, { days: 0, label: "admin.banForever" }];
const counters: { key: "posts" | "comments" | "photos" | "videos" | "tracks" | "groups" | "friends" | "reportsTotal"; label: TranslationKey }[] = [
  { key: "posts", label: "saved.tabPosts" }, { key: "comments", label: "post.comments" }, { key: "photos", label: "nav.photos" }, { key: "videos", label: "nav.videos" },
  { key: "tracks", label: "nav.music" }, { key: "groups", label: "nav.groups" }, { key: "friends", label: "nav.friends" }, { key: "reportsTotal", label: "admin.tabReports" },
];

export function AdminUsers({ owner }: { owner: boolean }) {
  const { t } = useTranslation();
  const [query, setQuery] = useState("");
  const [users, setUsers] = useState<AdminUser[] | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<string | null>(null);
  const [coinsFor, setCoinsFor] = useState<string | null>(null);
  const [gameFor, setGameFor] = useState<string | null>(null);
  // "Set password": the owner types (or generates) a new password for a player who lost the account.
  const [pwFor, setPwFor] = useState<string | null>(null);
  const [pwText, setPwText] = useState("");
  const [pwNote, setPwNote] = useState("");
  // "Set login": the owner gives a player a new login (e-mail or phone); a phone becomes the same hidden e-mail as at sign-up.
  const [loginText, setLoginText] = useState("");
  const [loginNote, setLoginNote] = useState("");
  async function saveLogin(id: string) {
    const raw = loginText.trim();
    if (!raw) return setLoginNote("Login yaz: e-poçt və ya telefon.");
    let email = raw.toLowerCase();
    if (looksLikePhone(raw)) {
      const digits = normalizePhone(raw);
      if (!digits) return setLoginNote("Telefon nömrəsi düzgün deyil.");
      email = await phoneEmail(digits);
    }
    const res = await setUserLogin(id, email);
    const notes: Record<string, string> = {
      ok: `Login dəyişdi: ${raw} — adam bununla və öz şifrəsi ilə girə bilər (köhnə sessiyaları bağlandı).`,
      taken: "Bu login artıq başqa hesabdadır.",
      bad: "Login düzgün deyil.",
      admin: "Admin/moderatorun loginini dəyişmək olmaz.",
      no_user: "Belə hesab tapılmadı.",
      not_owner: "Bunu yalnız sahib və moderator edə bilər.",
    };
    setLoginNote(res ? notes[res] ?? "Alınmadı." : "Alınmadı. paket-HY.sql işlədilib?");
  }
  const makePassword = () => { const chars = "abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789"; const bytes = crypto.getRandomValues(new Uint32Array(10)); setPwText(Array.from(bytes, (n) => chars[n % chars.length]).join("")); };
  const [colorFor, setColorFor] = useState<string | null>(null);
  const nameColors = useNameColors();
  const [grantKind, setGrantKind] = useState<"coins" | "hearts">("coins");
  const [amount, setAmount] = useState("100");
  const [banFor, setBanFor] = useState<string | null>(null);
  const [shown, setShown] = useState<Record<string, boolean>>({});
  const [resetSent, setResetSent] = useState<Record<string, boolean>>({});
  const [banDays, setBanDays] = useState(7);
  const [reason, setReason] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const [detail, setDetail] = useState<UserDetail | null>(null);
  const [failed, setFailed] = useState(false);
  const verified = useSyncExternalStore(verifiedStore.subscribe, verifiedStore.get, verifiedStore.getServer);
  // VIP and TOP of every listed player, so each row shows "VIP et / VIP-i qaytar" and "TOP-a sal / TOP-dan çıxar".
  const [flags, setFlags] = useState<Record<string, GameFlags>>({});
  // Ratings (kisses, songs, smiles) that the admin froze: nobody can change them any more, only the admin.
  const [frozen, setFrozen] = useState<StatFreeze>({});
  // The cherry cocktail is hidden for new accounts: here the admin allows it for a player.
  const [allowed, setAllowed] = useState<GiftAllow>({});
  // Players allowed to open pages (the official game channel and similar).
  const [pageOk, setPageOk] = useState<PageAllow>({});
  const loadFlags = useCallback((ids: string[]) => {
    if (!ids.length) return;
    void gameFlags(ids).then((value) => { if (value && typeof value === "object") setFlags((cur) => ({ ...cur, ...value })); });
    void giftAllowGet(ids).then((value) => { if (value && typeof value === "object") setAllowed((cur) => ({ ...cur, ...Object.fromEntries(ids.map((id) => [id, {}])), ...value })); });
    void pageAllowGet(ids).then((value) => { if (value && typeof value === "object") setPageOk((cur) => ({ ...cur, ...Object.fromEntries(ids.map((id) => [id, false])), ...value })); });
    void statFreezeGet(ids).then((value) => { if (value && typeof value === "object") setFrozen((cur) => ({ ...cur, ...Object.fromEntries(ids.map((id) => [id, {}])), ...value })); });
  }, []);
  const load = useCallback((search: string) => void fetchAdminUsers(search).then((list) => {
    setUsers(list ?? []);
    setFailed(!list);
    loadFlags((list ?? []).map((user) => user.id));
  }), [loadFlags]);
  // Bonus hearts, kisses and songs for one player, typed right under the row; a negative number takes away.
  const [bonus, setBonus] = useState<Record<string, { hearts: string; kisses: string; songs: string; smiles: string; price: string; influence: string }>>({});
  const [bonusNote, setBonusNote] = useState<{ id: string; ok: boolean; max?: boolean } | null>(null);
  async function giveBonus(id: string) {
    const draft = bonus[id] ?? { hearts: "", kisses: "", songs: "", smiles: "", price: "", influence: "" };
    const hearts = Math.trunc(Number(draft.hearts) || 0), kisses = Math.trunc(Number(draft.kisses) || 0), songs = Math.trunc(Number(draft.songs) || 0), smiles = Math.trunc(Number(draft.smiles) || 0), price = Math.trunc(Number(draft.price) || 0), influence = Math.trunc(Number(draft.influence) || 0);
    if (!hearts && !kisses && !songs && !smiles && !price && !influence) return;
    // The server takes at most 100 000 000 at a time; say so instead of a bare "failed".
    if ([hearts, kisses, songs, smiles, price, influence].some((value) => Math.abs(value) > 100000000)) return setBonusNote({ id, ok: false, max: true });
    setBusy(id);
    const results = await Promise.all([hearts ? grantHearts(id, hearts) : 1, kisses ? gameGrant(id, "kisses", kisses) : 1, songs ? gameGrant(id, "dj", songs) : 1, smiles ? gameGrant(id, "smiles", smiles) : 1, price ? gameGrant(id, "price", price) : 1, influence ? gameGrant(id, "influence", influence) : 1]);
    setBusy(null);
    const ok = results.every((value) => value !== null);
    setBonusNote({ id, ok });
    if (ok) setBonus((cur) => ({ ...cur, [id]: { hearts: "", kisses: "", songs: "", smiles: "", price: "", influence: "" } }));
    loadFlags([id]);
  }
  // VIP is given for 30 days; TOP stays until it is taken back (about ten years).
  async function toggleGame(id: string, kind: "vip" | "top", on: boolean) {
    await run(id, async () => (await gameGrant(id, kind, on ? 0 : kind === "vip" ? 30 : 3650)) !== null);
    loadFlags([id]);
  }
  async function toggleAllow(id: string, gift: string, on: boolean) {
    await run(id, async () => (await giftAllowSet(id, gift, !on)) !== null);
    loadFlags([id]);
  }
  async function togglePage(id: string, on: boolean) {
    await run(id, async () => (await pageAllowSet(id, !on)) !== null);
    loadFlags([id]);
  }
  async function toggleFreeze(id: string, kind: StatKind, on: boolean) {
    await run(id, async () => (await statFreezeSet(id, kind, !on)) !== null);
    loadFlags([id]);
  }
  // All smileys open for this one player, or back to the normal kiss rules.
  async function toggleGestures(id: string, on: boolean) {
    await run(id, async () => (await gesturesUserSet(id, !on)) !== null);
    loadFlags([id]);
  }
  // Search as the moderator types, with a short pause.
  useEffect(() => {
    const timer = window.setTimeout(() => load(query), 300);
    return () => window.clearTimeout(timer);
  }, [query, load]);

  async function run(id: string, work: () => Promise<boolean>) {
    setBusy(id);
    setConfirm(null);
    setFailed(false);
    const done = await work();
    setBusy(null);
    if (!done) return setFailed(true);
    load(query);
  }
  function handleBan(event: FormEvent<HTMLFormElement>, id: string) {
    event.preventDefault();
    setBanFor(null);
    void run(id, () => banUser(id, banDays, reason.trim()));
  }
  function toggleDetail(id: string) {
    setDetail(null);
    if (openId === id) return setOpenId(null);
    setOpenId(id);
    void fetchUserDetail(id).then(setDetail);
  }
  function handleCoins(event: FormEvent<HTMLFormElement>, id: string) {
    event.preventDefault();
    // Hearts are whole numbers; the balance is typed in manat and kept in coins (1 ₼ = 100).
    const value = grantKind === "hearts" ? Math.trunc(Number(amount)) : Math.round((Number(amount.replace(",", ".")) || 0) * 100);
    if (!value) return;
    setCoinsFor(null);
    void run(id, async () => (await (grantKind === "hearts" ? grantHearts(id, value) : grantCoins(id, value))) !== null);
  }

  return (
    <>
      <VipAllCard />
      <GesturesOpenCard />
      <RoomPassCard />
      <PlusTablesCard />
      <DeletedCard />
      <BannedCard />
      {owner ? <BroadcastCard /> : null}
      <SearchInput value={query} onChange={setQuery} label={t(owner ? "admin.searchUsers" : "admin.searchUsersMod")} className="mb-4" />
      {failed ? <p role="alert" className="mb-3 rounded-xl border border-danger px-4 py-2.5 text-sm text-danger">{t("report.failed")}</p> : null}
      {users === null ? null : users.length ? (
        <ul className="space-y-3">
          {users.map((user) => {
            const online = Boolean(user.lastSeen) && Date.now() - (user.lastSeen ?? 0) < ONLINE_WINDOW;
            const locked = busy === user.id;
            const asking = confirm === user.id;
            return (
              <li key={user.id}>
                <Card className="p-4">
                  <div className="flex items-center gap-3">
                    <Link href={userHref(user.id)} className="shrink-0"><img src={user.avatar || initialsAvatar(user.name || "?")} alt="" className="h-11 w-11 rounded-full object-cover" /></Link>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Link href={userHref(user.id)} className="truncate text-sm font-semibold hover:underline">{user.name || "—"}<VerifiedMark userId={user.id} size={14} /></Link>
                        {user.owner ? <span className={cn(chip, "border-accent text-accent")}>{t("admin.roleOwner")}</span> : user.moderator ? <span className={cn(chip, "border-accent text-accent")}>{t("admin.roleModerator")}</span> : null}
                        {user.banned ? <span className={cn(chip, "border-danger text-danger")}>{t("admin.statBanned")}</span> : null}
                        {online ? <span className={cn(chip, "border-border text-accent")}>{t("common.onlineNow")}</span> : null}
                      </div>
                      <p className="flex min-w-0 items-center gap-1 text-xs text-muted">{user.email ? <><span className="truncate">{shown[user.id] ? user.email : maskEmail(user.email)}</span><button type="button" onClick={() => setShown((value) => ({ ...value, [user.id]: !value[user.id] }))} aria-label={t(shown[user.id] ? "admin.emailHide" : "admin.emailShow")} title={t(shown[user.id] ? "admin.emailHide" : "admin.emailShow")} className="shrink-0 rounded p-0.5 text-muted hover:text-text">{shown[user.id] ? <EyeOff size={13} /> : <Eye size={13} />}</button><span className="shrink-0">·</span></> : null}<span className="truncate">@{user.handle}</span></p>
                      <p className="mt-0.5 text-[11px] text-muted">{t("admin.joined")}: {formatDay(user.joined)} · {t("gifts.balance")}: <span className="tabular-nums text-text">{formatManat(user.balance)}</span></p>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {owner ? <button disabled={locked} onClick={() => { setGrantKind("coins"); setCoinsFor(coinsFor === user.id && grantKind === "coins" ? null : user.id); setAmount("1"); }} className={action}><Coins size={14} />{t("admin.coins")}</button> : null}
                    <button disabled={locked} onClick={() => void toggleGame(user.id, "vip", Boolean(flags[user.id]?.vip))} className={cn(action, flags[user.id]?.vip ? "border-[#D97706] text-[#D97706]" : "")}><Crown size={14} />{t(flags[user.id]?.vip ? "admin.vipOff" : "admin.vipOn")}</button>
                    <button disabled={locked} onClick={() => void run(user.id, async () => (await gameGrant(user.id, "admire_block", flags[user.id]?.block ? 0 : 1)) !== null)} className={cn(action, flags[user.id]?.block ? "border-danger text-danger" : "")}><HeartOff size={14} />{t(flags[user.id]?.block ? "admin.admireUnblock" : "admin.admireBlock")}</button>
                    <button disabled={locked} onClick={() => void toggleGestures(user.id, Boolean(flags[user.id]?.ges))} className={cn(action, flags[user.id]?.ges ? "border-[#D97706] text-[#D97706]" : "")}>{flags[user.id]?.ges ? <LockOpen size={14} /> : <Lock size={14} />}{flags[user.id]?.ges ? "Smayllar açıq (bağla)" : "Smayllar: aç"}</button>
                    {([["kisses", "Öpüş"], ["songs", "Musiqi"], ["smiles", "Smayl"], ["admire", "Uxaj"]] as [StatKind, string][]).map(([kind, label]) => { const on = Boolean(frozen[user.id]?.[kind]); return <button key={kind} disabled={locked} onClick={() => void toggleFreeze(user.id, kind, on)} className={cn(action, on ? "border-danger text-danger" : "")}>{on ? <LockOpen size={14} /> : <Lock size={14} />}{`${label} ${on ? "dondurulub (aç)" : "dondur"}`}</button>; })}
                    {(() => { const on = Boolean(pageOk[user.id]); return <button disabled={locked} onClick={() => void togglePage(user.id, on)} className={cn(action, on ? "border-accent text-accent" : "")}><FileText size={14} />{on ? "Səhifə icazəli (al)" : "Səhifə açmağa icazə ver"}</button>; })()}
                    {(() => { const on = Boolean(allowed[user.id]?.["c:cherry"]); return <button disabled={locked} onClick={() => void toggleAllow(user.id, "c:cherry", on)} className={cn(action, on ? "border-accent text-accent" : "")}><Wine size={14} />{on ? "Kokteyl icazəli (al)" : "Kokteyl icazə ver"}</button>; })()}
                    <button disabled={locked} onClick={() => setGameFor(gameFor === user.id ? null : user.id)} aria-expanded={gameFor === user.id} className={action}><Gamepad2 size={14} />{t("admin.game")}</button>
                    <button disabled={locked} onClick={() => setColorFor(colorFor === user.id ? null : user.id)} aria-expanded={colorFor === user.id} className={action}><Palette size={14} /><span className={nameColorClass(nameColors[user.id])}>{t("admin.nameColor")}</span></button>
                    {user.email && supabase ? <button disabled={locked || resetSent[user.id]} onClick={() => { if (!supabase || !user.email) return; void supabase.auth.resetPasswordForEmail(user.email, { redirectTo: `${window.location.origin}/reset-password` }).then(({ error }) => setResetSent((value) => ({ ...value, [user.id]: !error }))); }} title={t("admin.resetHint")} className={action}><KeyRound size={14} />{t(resetSent[user.id] ? "admin.resetSent" : "admin.resetPass")}</button> : null}
                    {<button disabled={locked} onClick={() => { setPwFor(pwFor === user.id ? null : user.id); setPwText(""); setPwNote(""); setLoginText(""); setLoginNote(""); }} aria-expanded={pwFor === user.id} className={action}><KeyRound size={14} />Şifrə təyin et</button>}
                    {user.moderator ? null : user.banned
                      ? <button disabled={locked} onClick={() => void run(user.id, () => banUser(user.id, -1, ""))} className={action}><Undo2 size={14} />{t("settings.blkUnblock")}</button>
                      : <button disabled={locked} onClick={() => { setBanFor(banFor === user.id ? null : user.id); setBanDays(7); setReason(""); }} className={cn(danger, "text-danger hover:bg-surface-2")}><Ban size={14} />{t("admin.ban")}</button>}
                    {owner && verified[user.id] !== "official" ? <button disabled={locked} onClick={() => void run(user.id, async () => { const done = await setVerified(user.id, !verified[user.id]); await refreshVerified(); return done; })} className={action}><BadgeCheck size={14} style={{ color: "#3B9DF8" }} />{t(verified[user.id] ? "admin.unverify" : "admin.verify")}</button> : null}
                    {owner && !user.owner ? <button disabled={locked} onClick={() => void run(user.id, () => setModerator(user.id, !user.moderator))} className={action}>{user.moderator ? <ShieldOff size={14} /> : <ShieldCheck size={14} />}{t(user.moderator ? "admin.removeModerator" : "admin.makeModerator")}</button> : null}
                    {user.moderator || !owner ? null : <button disabled={locked} onClick={() => (asking ? void run(user.id, () => deleteUser(user.id)) : setConfirm(user.id))} className={cn(danger, asking ? "bg-danger text-bg" : "text-danger hover:bg-surface-2")}><Trash2 size={14} />{t(asking ? "admin.confirm" : "settings.accDelete")}</button>}
                    <button onClick={() => toggleDetail(user.id)} aria-expanded={openId === user.id} className={cn(action, "ml-auto")}>{t("admin.details")}<ChevronDown size={14} className={openId === user.id ? "rotate-180" : ""} /></button>
                  </div>
                  {pwFor === user.id ? (
                    <form onSubmit={(event) => { event.preventDefault(); if (pwText.length < 8) return setPwNote("Şifrə ən azı 8 simvol olmalıdır."); void setUserPassword(user.id, pwText).then((ok) => setPwNote(ok ? `Şifrə dəyişdi: ${pwText} — bunu adama göndər, o girəndən sonra Ayarlar → Təhlükəsizlik-də özü dəyişsin.` : "Alınmadı. paket-EC.sql işlədilib? (adminə dəyişmək olmur)")); }} className="mt-3 space-y-2">
                      <div className="flex flex-wrap gap-2">
                        <input value={pwText} onChange={(event) => setPwText(event.target.value)} minLength={8} maxLength={72} aria-label="Yeni şifrə" placeholder="Yeni şifrə (ən azı 8 simvol)" autoComplete="off" className="h-10 min-w-0 flex-1 rounded-xl border border-border bg-surface px-3 text-sm outline-none focus:border-accent" />
                        <button type="button" onClick={makePassword} className="h-10 rounded-xl border border-border px-3 text-xs font-semibold hover:bg-surface-2">Təsadüfi</button>
                        <button type="submit" className="h-10 rounded-xl bg-accent px-4 text-xs font-semibold text-bg">Təyin et</button>
                      </div>
                      {pwNote ? <p role="status" className="text-xs font-semibold text-accent">{pwNote}</p> : null}
                    </form>
                  ) : null}
                  {pwFor === user.id ? (
                    <form onSubmit={(event) => { event.preventDefault(); void saveLogin(user.id); }} className="mt-2 space-y-2">
                      <div className="flex flex-wrap gap-2">
                        <input value={loginText} onChange={(event) => { setLoginText(event.target.value); setLoginNote(""); }} maxLength={200} aria-label="Yeni login" placeholder="Yeni login: e-poçt və ya telefon" autoComplete="off" className="h-10 min-w-0 flex-1 rounded-xl border border-border bg-surface px-3 text-sm outline-none focus:border-accent" />
                        <button type="submit" className="h-10 rounded-xl bg-accent px-4 text-xs font-semibold text-bg">Login təyin et</button>
                      </div>
                      {loginNote ? <p role="status" className="text-xs font-semibold text-accent">{loginNote}</p> : null}
                    </form>
                  ) : null}
                  {banFor === user.id ? (
                    <form onSubmit={(event) => handleBan(event, user.id)} className="mt-3 space-y-2">
                      <div className="flex flex-wrap gap-2">
                        {durations.filter((item) => owner || item.days > 0).map((item) => <button key={item.days} type="button" aria-pressed={banDays === item.days} onClick={() => setBanDays(item.days)} className={cn("h-9 rounded-full border px-3.5 text-xs font-semibold", banDays === item.days ? "border-danger bg-surface-2 text-danger" : "border-border text-muted hover:text-text")}>{t(item.label)}</button>)}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <input value={reason} onChange={(event) => setReason(event.target.value)} maxLength={300} aria-label={t("admin.banReason")} placeholder={t("admin.banReason")} autoComplete="off" className="h-10 min-w-0 flex-1 rounded-xl border border-border bg-surface-2 px-3 text-sm text-text outline-none placeholder:text-muted focus:border-accent" />
                        <button type="submit" className="h-10 rounded-xl bg-danger px-4 text-xs font-semibold text-bg">{t("admin.ban")}</button>
                      </div>
                    </form>
                  ) : null}
                  {openId === user.id ? (
                    <div className="mt-3 border-t border-border pt-3">
                      {detail ? (
                        <>
                          <dl className="grid grid-cols-4 gap-2">
                            {counters.map((item) => <div key={item.key} className="rounded-xl bg-surface-2 px-2 py-2 text-center"><dd className="text-sm font-semibold tabular-nums">{detail[item.key] ?? 0}</dd><dt className="truncate text-[10px] capitalize text-muted">{t(item.label)}</dt></div>)}
                          </dl>
                          {detail.ban ? <p className="mt-3 rounded-xl border border-danger px-3 py-2 text-xs leading-5 text-text"><span className="font-semibold text-danger">{t("admin.statBanned")}</span> · {detail.ban.until ? `${t("admin.banUntil")} ${formatDay(Date.parse(detail.ban.until))}` : t("admin.banForever")}{detail.ban.reason ? ` · ${detail.ban.reason}` : ""}</p> : null}
                          {detail.recentPosts.length ? (
                            <>
                              <h4 className="mt-3 text-[11px] font-semibold uppercase tracking-wide text-muted">{t("admin.recentPosts")}</h4>
                              <ul className="mt-1.5 space-y-1.5">
                                {detail.recentPosts.map((post) => <li key={post.id} className="flex items-center gap-2 rounded-xl bg-surface-2 px-3 py-2 text-xs">{post.image ? <img src={post.image} alt="" loading="lazy" className="h-9 w-9 shrink-0 rounded-lg object-cover" /> : null}<span className="min-w-0 flex-1 truncate text-text">{post.text || "—"}</span><span className="shrink-0 tabular-nums text-muted">{formatDay(Date.parse(post.at))}</span></li>)}
                              </ul>
                            </>
                          ) : null}
                          {detail.log.length ? (
                            <>
                              <h4 className="mt-3 text-[11px] font-semibold uppercase tracking-wide text-muted">{t("admin.tabLog")}</h4>
                              <ul className="mt-1.5 space-y-1 text-xs text-muted">
                                {detail.log.map((entry, index) => <li key={index} className="flex gap-2"><span className="shrink-0 tabular-nums">{formatDay(Date.parse(entry.at))}</span><span className="min-w-0 break-words"><span className="text-text">{entry.admin}</span>: {entry.action}{entry.details ? ` (${entry.details})` : ""}</span></li>)}
                              </ul>
                            </>
                          ) : null}
                          {/* The phones and browsers of this account and the "block device" button (same as the game's IP window). */}
                          <div className="mt-3 rounded-xl bg-white px-2.5 pb-2.5 text-[#1F2937] [&>div]:mt-0 [&>div]:border-t-0"><DeviceList userId={user.id} /></div>
                        </>
                      ) : <p className="text-xs text-muted">…</p>}
                    </div>
                  ) : null}
                  <form onSubmit={(event) => { event.preventDefault(); void giveBonus(user.id); }} className="mt-3 flex flex-wrap items-center gap-2 rounded-xl bg-surface-2/60 px-2.5 py-2">
                    <span className="text-xs font-semibold">{t("admin.bonus")}</span>
                    {([["hearts", "❤️", "#F4511E", flags[user.id]?.hearts], ["kisses", "💋", "#DB3100", flags[user.id]?.kisses], ["songs", "🎵", "#B45D8C", flags[user.id]?.songs], ["smiles", "😊", "#FC8300", flags[user.id]?.smiles], ["price", "💘", "#D85723", flags[user.id]?.price], ["influence", "💕", "#AD1700", flags[user.id]?.influence]] as const).map(([key, icon, color, have]) => (
                      <label key={key} className="flex items-center gap-1" title={t(`admin.bonus_${key}` as TranslationKey)}>
                        <span aria-hidden="true">{icon}</span>
                        <span className="min-w-[2.5rem] text-[11px] font-semibold tabular-nums" style={{ color }}>{(have ?? 0).toLocaleString("ru-RU")}</span>
                        <input type="number" step={1} min={-100000000} max={100000000} placeholder="+0" value={bonus[user.id]?.[key] ?? ""} onChange={(event) => setBonus((cur) => ({ ...cur, [user.id]: { ...(cur[user.id] ?? { hearts: "", kisses: "", songs: "", smiles: "", price: "", influence: "" }), [key]: event.target.value } }))} aria-label={t(`admin.bonus_${key}` as TranslationKey)} className="h-8 w-20 rounded-lg border border-border bg-surface px-2 text-xs tabular-nums text-text outline-none focus:border-accent" />
                      </label>
                    ))}
                    <button type="submit" disabled={locked} className="h-8 rounded-lg bg-accent px-3 text-[11px] font-semibold text-bg disabled:opacity-50">{t("admin.bonusGive")}</button>
                    {bonusNote?.id === user.id ? <span role="status" className={cn("text-[11px] font-semibold", bonusNote.ok ? "text-accent" : "text-danger")}>{t(bonusNote.ok ? "admin.gameSaved" : bonusNote.max ? "admin.bonusMax" : "admin.vipFail")}</span> : null}
                  </form>
                  {colorFor === user.id ? (
                    <div className="mt-3 rounded-xl border border-border bg-surface-2/40 p-3">
                      <p className="text-xs font-semibold">{t("admin.nameColor")}: <span className={cn("text-sm", nameColorClass(nameColors[user.id]))}>{user.name || "—"}</span></p>
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        {NAME_COLORS.map((item) => <button key={item.id} type="button" disabled={locked} title={item.id} aria-label={item.id} aria-pressed={nameColors[user.id] === item.id} onClick={() => void run(user.id, async () => { const done = (await setNameColor(user.id, item.id)) !== null; refreshNameColors(); return done; })} className={cn("h-8 w-8 rounded-full border-2 disabled:opacity-50", nameColors[user.id] === item.id ? "border-accent ring-2 ring-accent" : "border-border")} style={{ background: item.swatch }} />)}
                        <button type="button" disabled={locked} onClick={() => void run(user.id, async () => { const done = (await setNameColor(user.id, "")) !== null; refreshNameColors(); return done; })} className="h-8 rounded-full border border-border px-3 text-[11px] font-semibold text-muted hover:text-text disabled:opacity-50">{t("admin.nameColorNone")}</button>
                      </div>
                    </div>
                  ) : null}
                  {gameFor === user.id ? <GamePanel id={user.id} /> : null}
                  {coinsFor === user.id ? (
                    <form onSubmit={(event) => handleCoins(event, user.id)} className="mt-3 flex flex-wrap items-center gap-2">
                      <span className={`flex h-10 items-center gap-1.5 rounded-xl px-3 text-xs font-bold ${grantKind === "hearts" ? "bg-[#F4511E] text-white" : "bg-surface-2 text-text"}`}>{grantKind === "hearts" ? <Heart size={14} fill="currentColor" /> : <span aria-hidden="true">₼</span>}{grantKind === "hearts" ? t("admin.hearts") : "Balans (₼)"}</span>
                      <input type="number" value={amount} onChange={(event) => setAmount(event.target.value)} min={-1000000} max={1000000} step={grantKind === "hearts" ? 1 : 0.01} aria-label={t("admin.coinsAmount")} className="h-10 w-32 rounded-xl border border-border bg-surface-2 px-3 text-sm tabular-nums text-text outline-none focus:border-accent" />
                      <button type="submit" className="h-10 rounded-xl bg-accent px-4 text-xs font-semibold text-bg">{t("admin.coinsApply")}</button>
                      <p className="basis-full text-[11px] text-muted">{grantKind === "hearts" ? t("admin.heartsHint") : "Məbləği manatla yaz: müsbət rəqəm balansı artırır, mənfi azaldır (məsələn 5 və ya 2.50)."}</p>
                    </form>
                  ) : null}
                </Card>
              </li>
            );
          })}
        </ul>
      ) : <Card className="p-8 text-center text-sm text-muted">{t("friends.noResults")}</Card>}
    </>
  );
}

// One click gives every player VIP for the chosen number of days (the owner and moderators can do it).
// Message to all players. Nothing is sent before the admin confirms the number of people in a window; the sending runs in small batches.
function BroadcastCard() {
  const [text, setText] = useState("");
  const [step, setStep] = useState<"edit" | "confirm" | "sending" | "done">("edit");
  const [total, setTotal] = useState(0);
  const [sent, setSent] = useState(0);
  const [skipped, setSkipped] = useState(0);
  const [error, setError] = useState(false);
  const clean = text.trim();
  async function ask() {
    setError(false);
    const count = await broadcastCount();
    if (typeof count !== "number") { setError(true); return; }
    setTotal(count);
    setStep("confirm");
  }
  async function send() {
    setError(false);
    setSent(0);
    setSkipped(0);
    setStep("sending");
    let after: string | null = null;
    let doneSent = 0;
    let doneSkipped = 0;
    for (let round = 0; round < 1000; round += 1) {
      const batch = await broadcastSend(clean, after);
      if (!batch || typeof batch !== "object") { setError(true); setStep("done"); return; }
      doneSent += batch.sent;
      doneSkipped += batch.skipped;
      setSent(doneSent);
      setSkipped(doneSkipped);
      if (batch.done) break;
      after = batch.last;
    }
    setStep("done");
    setText("");
  }
  return (
    <Card className="mb-4 p-4">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#DBEAFE] text-xl">📣</span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold">Hamıya mesaj</p>
          <p className="mt-0.5 text-xs leading-5 text-muted">Mesaj sənin hesabından hər oyunçunun Mesajlar qutusuna düşür. Göndərməzdən əvvəl neçə nəfərə gedəcəyi göstərilir və təsdiq soruşulur.</p>
        </div>
      </div>
      <textarea value={text} onChange={(event) => { setText(event.target.value); if (step === "done") setStep("edit"); }} disabled={step === "sending" || step === "confirm"} maxLength={1000} rows={3} aria-label="Hamıya mesaj" placeholder="Mesajın mətni (1000 simvola qədər)" className="mt-3 w-full resize-y rounded-xl border border-border bg-surface-2 p-3 text-sm text-text outline-none placeholder:text-muted focus:border-accent disabled:opacity-60" />
      {step === "confirm" ? (
        <div role="alertdialog" aria-label="Təsdiq" className="mt-3 rounded-xl border border-danger px-4 py-3">
          <p className="text-sm font-semibold text-danger">{total} nəfərə göndərilsin?</p>
          <p className="mt-1 whitespace-pre-wrap break-words text-xs text-muted">{clean}</p>
          <p className="mt-1 text-xs font-semibold text-danger">Göndərildikdən sonra geri qaytarmaq olmur.</p>
          <div className="mt-3 flex justify-end gap-2">
            <button type="button" onClick={() => setStep("edit")} className="inline-flex h-9 items-center rounded-xl border border-border px-3.5 text-xs font-semibold hover:bg-surface-2">Ləğv et</button>
            <button type="button" onClick={() => void send()} className="inline-flex h-9 items-center rounded-xl bg-danger px-3.5 text-xs font-semibold text-white hover:brightness-110">Təsdiq et</button>
          </div>
        </div>
      ) : (
        <div className="mt-3 flex items-center justify-end gap-3">
          {step === "sending" ? <span className="text-xs font-semibold text-muted">Göndərilir… {sent}</span> : null}
          <button type="button" disabled={!clean || step === "sending"} onClick={() => void ask()} className="inline-flex h-9 items-center rounded-xl bg-[#2563EB] px-3.5 text-xs font-semibold text-white hover:brightness-110 disabled:opacity-50">Göndər</button>
        </div>
      )}
      {step === "done" && !error ? <p role="status" className="mt-2 text-xs font-semibold text-accent">Göndərildi: {sent}{skipped ? ` (keçildi: ${skipped} — məxfilik ayarı və ya başqa səbəb)` : ""}</p> : null}
      {error ? <p role="status" className="mt-2 text-xs font-semibold text-danger">Xəta oldu.{sent ? ` Artıq göndərilən: ${sent}.` : ""} Yenidən basma, əvvəlcə yoxla.</p> : null}
    </Card>
  );
}

function GesturesOpenCard() {
  const { t } = useTranslation();
  const [on, setOn] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => { void gesturesOpenGet().then((value) => setOn(value === true)); }, []);
  async function flip() {
    if (on === null) return;
    setBusy(true);
    const done = await gesturesOpenSet(!on);
    setBusy(false);
    setFailed(typeof done !== "boolean");
    if (typeof done === "boolean") setOn(done);
  }
  return (
    <Card className="mb-4 p-4">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FFEDD5] text-xl">😊</span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold">{t("admin.gesOpenTitle")}</p>
          <p className="mt-0.5 text-xs leading-5 text-muted">{t("admin.gesOpenText")}</p>
          <p className={cn("mt-1 text-xs font-semibold", on ? "text-accent" : "text-muted")}>{on === null ? "…" : t(on ? "admin.gesOpenOn" : "admin.gesOpenOff")}</p>
        </div>
      </div>
      <div className="mt-3 flex justify-end">
        <button type="button" disabled={busy || on === null} onClick={() => void flip()} className={cn("inline-flex h-9 items-center rounded-xl px-3.5 text-xs font-semibold text-white disabled:opacity-50", on ? "bg-[#6B7280] hover:brightness-110" : "bg-[#EA580C] hover:brightness-110")}>{t(on ? "admin.gesOpenUndo" : "admin.gesOpenDo")}</button>
      </div>
      {failed ? <p role="status" className="mt-2 text-xs font-semibold text-danger">{t("admin.vipFail")}</p> : null}
    </Card>
  );
}

function VipAllCard() {
  const { t } = useTranslation();
  const [days, setDays] = useState(7);
  const [sure, setSure] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const [count, setCount] = useState<{ vip: number; plus?: number; total: number } | null>(null);
  const loadCount = useCallback(() => void vipCount().then((value) => { if (value && typeof value === "object") setCount(value); }), []);
  useEffect(() => { loadCount(); }, [loadCount]);
  async function give() {
    if (!sure) return setSure(true);
    setSure(false);
    setBusy(true);
    const done = await vipAll(days);
    setBusy(false);
    setNote(typeof done === "number" ? { ok: true, text: t("admin.vipDone").replace("{n}", String(done)) } : { ok: false, text: t("admin.vipFail") });
    loadCount();
  }
  return (
    <Card className="mb-4 p-4">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FEF3C7] text-[#D97706]"><Crown size={20} /></span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold">{t("admin.vipAllTitle")}</p>
          <p className="mt-0.5 text-xs leading-5 text-muted">{t("admin.vipAllText")}</p>
          {count ? <p className="mt-1 text-xs text-muted">{t("admin.vipNow").replace("{vip}", String(count.vip)).replace("{total}", String(count.total))}{typeof count.plus === "number" ? ` · VIP+: ${count.plus}` : ""}</p> : null}
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {[1, 7, 30, 365].map((n) => <button key={n} type="button" aria-pressed={days === n} onClick={() => { setDays(n); setSure(false); }} className={cn("h-9 rounded-full border px-3.5 text-xs font-semibold", days === n ? "border-[#D97706] bg-surface-2 text-[#D97706]" : "border-border text-muted hover:text-text")}>{t("admin.vipDays").replace("{n}", String(n))}</button>)}
        <button type="button" disabled={busy} onClick={() => void give()} className={cn("ml-auto inline-flex h-9 items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold text-white disabled:opacity-50", sure ? "bg-danger" : "bg-[#D97706] hover:brightness-110")}><Crown size={14} />{sure ? t("admin.vipSure").replace("{n}", String(days)) : t("admin.vipGive")}</button>
      </div>
      {note ? <p role="status" className={cn("mt-2 text-xs font-semibold", note.ok ? "text-accent" : "text-danger")}>{note.text}</p> : null}
    </Card>
  );
}

// VIP rooms of the bottle game: the old password cannot be shown (only a hash is stored); here the admin sets a new one, or opens the room.
const roomWords = {
  az: { title: "VIP otaqların parolu", text: "Köhnə parolu görmək olmur. Yeni parol yaz və Qoy bas, ya da Parolu götür ilə otağı açıq et.", none: "Şəxsi otaq yoxdur.", set: "Qoy", clear: "Parolu götür", ph: "Yeni parol", locked: "parollu", open: "açıq", owner: "Sahib", seats: "oturur", saved: "Parol dəyişdi.", opened: "Otaq açıq edildi.", fail: "Alınmadı.", refresh: "Yenilə" },
  en: { title: "VIP room passwords", text: "The old password cannot be shown. Type a new one and press Set, or press Remove password to open the room.", none: "No private rooms.", set: "Set", clear: "Remove password", ph: "New password", locked: "locked", open: "open", owner: "Owner", seats: "seated", saved: "Password changed.", opened: "Room opened.", fail: "Failed.", refresh: "Refresh" },
} as const;

function RoomPassCard() {
  const { locale } = useTranslation();
  const w = locale === "az" ? roomWords.az : roomWords.en;
  const [rooms, setRooms] = useState<AdminRoom[] | null>(null);
  const [drafts, setDrafts] = useState<Record<number, string>>({});
  const [busy, setBusy] = useState<number | null>(null);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const [open, setOpen] = useState(false);
  const load = useCallback(() => void adminRooms().then((value) => { if (Array.isArray(value)) setRooms(value); }), []);
  useEffect(() => { load(); }, [load]);
  async function save(room: AdminRoom, password: string) {
    setBusy(room.id);
    const done = await adminRoomPass(room.id, password);
    setBusy(null);
    setNote(done === true ? { ok: true, text: password ? w.saved : w.opened } : { ok: false, text: w.fail });
    setDrafts((value) => ({ ...value, [room.id]: "" }));
    load();
  }
  return (
    <Card className="mb-4 p-4">
      <div className="flex items-start gap-3">
        <button type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open} className="flex min-w-0 flex-1 items-start gap-3 text-left">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-surface-2 text-accent"><KeyRound size={20} /></span>
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1 text-sm font-semibold">{w.title}<ChevronDown size={16} className={cn("shrink-0 text-muted transition-transform", open && "rotate-180")} /></p>
            <p className="mt-0.5 text-xs leading-5 text-muted">{w.text}</p>
          </div>
        </button>
        {open ? <button type="button" onClick={load} className="h-8 shrink-0 rounded-lg border border-border px-2.5 text-xs font-medium text-muted hover:text-text">{w.refresh}</button> : null}
      </div>
      {open ? <>
      {rooms && !rooms.length ? <p className="mt-3 text-xs text-muted">{w.none}</p> : null}
      <div className="mt-3 space-y-2">
        {(rooms ?? []).map((room) => (
          <div key={room.id} className="rounded-xl border border-border p-3">
            <div className="flex items-center gap-2 text-sm">
              {room.locked ? <Lock size={14} className="shrink-0 text-muted" /> : <LockOpen size={14} className="shrink-0 text-muted" />}
              <span className="min-w-0 flex-1 truncate font-semibold">{room.name || `#${room.id}`}</span>
              <span className="shrink-0 text-[11px] text-muted">{room.locked ? w.locked : w.open} · {room.seated}/{room.capacity} {w.seats}</span>
            </div>
            <p className="mt-0.5 truncate text-[11px] text-muted">{w.owner}: {room.owner ?? "—"}</p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <input value={drafts[room.id] ?? ""} onChange={(event) => setDrafts((value) => ({ ...value, [room.id]: event.target.value.slice(0, 30) }))} placeholder={w.ph} autoComplete="off" className="h-9 min-w-0 flex-1 rounded-lg border border-border bg-surface-2 px-3 text-xs text-text outline-none placeholder:text-muted focus:border-accent" />
              <button type="button" disabled={busy === room.id || !(drafts[room.id] ?? "").trim()} onClick={() => void save(room, (drafts[room.id] ?? "").trim())} className="h-9 rounded-lg bg-accent px-3.5 text-xs font-semibold text-bg disabled:opacity-40">{w.set}</button>
              {room.locked ? <button type="button" disabled={busy === room.id} onClick={() => void save(room, "")} className="h-9 rounded-lg border border-border px-3 text-xs font-semibold text-danger hover:bg-surface-2 disabled:opacity-40">{w.clear}</button> : null}
            </div>
          </div>
        ))}
      </div>
      {note ? <p role="status" className={cn("mt-2 text-xs font-semibold", note.ok ? "text-accent" : "text-danger")}>{note.text}</p> : null}
      </> : null}
    </Card>
  );
}

// Where players spend: gifts sent to other players (all history) and "məftun" raises (this week only; older weeks are cleared by the server).
const spendWords = {
  az: { title: "Xərclərin izlənməsi", text: "Hər oyunçunun başqalarına göndərdiyi hədiyyələr (bütün tarix) və bu həftəki məftun etmələr. Məftun qeydləri həftə bitəndə silinir.", none: "Hələ qeyd yoxdur.", bonus: "Admin bonusu", gifts: "Hədiyyə", admires: "Məftun (bu həftə)", people: "nəfərə", giftsTo: "Hədiyyələr (kimə)", admiresTo: "Məftun etdiyi (bu həftə)", by: "Bu profilin məftun sayını artıranlar (bu həftə)", amount: "Cari məftun sayı", times: "dəfə", refresh: "Yenilə", loading: "Yüklənir…", empty: "Yoxdur", search: "Ad ilə axtar" },
  en: { title: "Spending tracker", text: "Gifts each player sent to others (all history) and this week's admire raises. Admire records are cleared when the week ends.", none: "No records yet.", bonus: "Admin bonus", gifts: "Gifts", admires: "Admires (week)", people: "people", giftsTo: "Gifts (to whom)", admiresTo: "Admired (this week)", by: "Who raised this profile's admire count (this week)", amount: "Current admire count", times: "times", refresh: "Refresh", loading: "Loading…", empty: "None", search: "Search by name" },
} as const;

function SpendCard() {
  const { locale } = useTranslation();
  const w = locale === "az" ? spendWords.az : spendWords.en;
  const [shownCard, setShownCard] = useState(false);
  const [rows, setRows] = useState<SpendRow[] | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [detail, setDetail] = useState<Record<string, SpendDetail | null>>({});
  const [query, setQuery] = useState("");
  const load = useCallback(() => void adminSpendOverview().then((value) => { if (Array.isArray(value)) setRows(value); }), []);
  // The list is fetched only when the card is opened.
  useEffect(() => { if (shownCard) load(); }, [shownCard, load]);
  function toggle(id: string) {
    if (open === id) return setOpen(null);
    setOpen(id);
    void adminSpendUser(id).then((value) => setDetail((cur) => ({ ...cur, [id]: value && typeof value === "object" ? value : null })));
  }
  const shown = (rows ?? []).filter((row) => !query.trim() || (row.name ?? "").toLowerCase().includes(query.trim().toLowerCase()));
  const line = "flex items-center justify-between gap-3 py-1 text-xs";
  const chip = "rounded-full bg-surface-2 px-2 py-0.5 text-[11px] font-medium text-muted";
  const section = (title: string, items: { key: string; left: string; right: string }[]) => (
    <div>
      <p className="mb-1 text-xs font-bold">{title}</p>
      {items.length ? <ul className="divide-y divide-border rounded-lg border border-border px-2.5">{items.map((item) => <li key={item.key} className={line}><span className="min-w-0 flex-1 truncate">{item.left}</span><span className="shrink-0 font-semibold">{item.right}</span></li>)}</ul> : <p className="text-xs text-muted">{w.empty}</p>}
    </div>
  );
  return (
    <Card className="mb-4 p-4">
      <button type="button" onClick={() => setShownCard((value) => !value)} aria-expanded={shownCard} className="flex w-full items-center gap-3 text-left">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-surface-2 text-accent"><Coins size={20} /></span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold">{w.title}</span>
          <span className="mt-0.5 block text-xs leading-5 text-muted">{w.text}</span>
        </span>
        <ChevronDown size={18} className={cn("shrink-0 text-muted transition-transform", shownCard && "rotate-180")} />
      </button>
      {shownCard ? (
        <div className="mt-3">
          <div className="flex items-center gap-2">
            <input value={query} onChange={(event) => setQuery(event.target.value.slice(0, 40))} placeholder={w.search} autoComplete="off" className="h-9 min-w-0 flex-1 rounded-lg border border-border bg-surface px-3 text-sm outline-none focus:border-accent" />
            <button type="button" onClick={load} className="h-9 shrink-0 rounded-lg border border-border px-3 text-xs font-medium text-muted hover:text-text">{w.refresh}</button>
          </div>
          {rows === null ? <p className="mt-3 text-xs text-muted">{w.loading}</p> : null}
          {rows && !rows.length ? <p className="mt-3 text-xs text-muted">{w.none}</p> : null}
          <div className="mt-3 space-y-2">
            {shown.map((row) => {
              const data = detail[row.id];
              const isOpen = open === row.id;
              return (
                <div key={row.id} className="rounded-xl border border-border">
                  <button type="button" onClick={() => toggle(row.id)} aria-expanded={isOpen} className="w-full p-3 text-left">
                    <span className="flex items-center gap-2">
                      <span className="min-w-0 flex-1 truncate text-sm font-semibold">{row.name || row.id.slice(0, 8)}</span>
                      <ChevronDown size={16} className={cn("shrink-0 text-muted transition-transform", isOpen && "rotate-180")} />
                    </span>
                    <span className="mt-1.5 flex flex-wrap gap-1.5">
                      <span className={chip}>{w.bonus}: <b className="text-text">{row.bonus}</b></span>
                      <span className={chip}>{w.gifts}: <b className="text-text">{row.gifts}</b> ({row.giftPeople} {w.people})</span>
                      <span className={chip}>{w.admires}: <b className="text-text">{row.admires}</b></span>
                    </span>
                  </button>
                  {isOpen ? (
                    <div className="space-y-3 border-t border-border p-3">
                      {data === undefined ? <p className="text-xs text-muted">{w.loading}</p> : data === null ? <p className="text-xs text-danger">—</p> : (
                        <>
                          {section(w.giftsTo, data.gifts.map((item, index) => ({ key: `g${index}`, left: item.to ?? "—", right: `${item.gift} × ${item.n}` })))}
                          {section(w.admiresTo, data.admires.map((item, index) => ({ key: `a${index}`, left: item.to ?? "—", right: `${item.n} ${w.times} · ${item.amount}` })))}
                          {section(`${w.by} · ${w.amount}: ${data.amount}`, data.admiredBy.map((item, index) => ({ key: `b${index}`, left: item.from ?? "—", right: `${item.n} ${w.times}` })))}
                        </>
                      )}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      ) : null}
    </Card>
  );
}

// Game grants for one player: hearts, VIP and TOP (days), DJ score, chances and boosters. Owner and moderators.
export function GamePanel({ id }: { id: string }) {
  const { t } = useTranslation();
  const [data, setData] = useState<GameState | null>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const [drafts, setDrafts] = useState<Record<string, string>>({ hearts: "100", kisses: "100", smiles: "100", dj: "10", chances: "5", kiss_fire: "5", refuse_slap: "5" });
  useEffect(() => { void gameState(id).then((value) => { if (value && typeof value === "object") setData(value); }); }, [id]);
  async function apply(work: () => Promise<unknown>) {
    setBusy(true);
    const done = await work();
    setBusy(false);
    setNote(done === null ? { ok: false, text: t("admin.vipFail") } : { ok: true, text: t("admin.gameSaved") });
    const fresh = await gameState(id);
    if (fresh && typeof fresh === "object") setData(fresh);
  }
  const day = (value: string | null) => (value ? new Date(value).toLocaleDateString() : null);
  const days = (kind: "vip" | "top" | "plus", list: number[], until: string | null, color: string) => (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="w-20 shrink-0 text-xs font-semibold" style={{ color }}>{kind === "vip" ? "VIP" : kind === "plus" ? "VIP+" : "TOP"}</span>
      <span className="min-w-[110px] text-[11px] text-muted">{until ? t("admin.gameUntil").replace("{d}", day(until) ?? "") : t("admin.gameNone")}</span>
      {list.map((n) => <button key={n} type="button" disabled={busy} onClick={() => void apply(() => gameGrant(id, kind, n))} className="h-8 rounded-full border border-border px-2.5 text-[11px] font-semibold text-text hover:bg-surface-2 disabled:opacity-50">+{t("admin.vipDays").replace("{n}", String(n))}</button>)}
      {until ? <button type="button" disabled={busy} onClick={() => void apply(() => gameGrant(id, kind, 0))} className="h-8 rounded-full border border-danger px-2.5 text-[11px] font-semibold text-danger hover:bg-surface-2 disabled:opacity-50">{t("admin.gameRemove")}</button> : null}
    </div>
  );
  const amountRow = (key: "hearts" | "kisses" | "smiles" | "dj" | "chances" | "kiss_fire" | "refuse_slap", label: string, have: number | undefined, color: string) => (
    <form key={key} onSubmit={(event) => { event.preventDefault(); const value = Math.trunc(Number(drafts[key])); if (!value) return; if (Math.abs(value) > 100000000) { setNote({ ok: false, text: t("admin.bonusMax") }); return; } void apply(() => (key === "hearts" ? grantHearts(id, value) : gameGrant(id, key, value))); }} className="flex flex-wrap items-center gap-1.5">
      <span className="w-20 shrink-0 text-xs font-semibold" style={{ color }}>{label}</span>
      <span className="min-w-[110px] text-[11px] text-muted">{t("admin.gameHave").replace("{n}", String(have ?? 0))}</span>
      <input type="number" step={1} value={drafts[key]} onChange={(event) => setDrafts((cur) => ({ ...cur, [key]: event.target.value }))} aria-label={label} className="h-8 w-24 rounded-lg border border-border bg-surface-2 px-2 text-xs tabular-nums text-text outline-none focus:border-accent" />
      <button type="submit" disabled={busy} className="h-8 rounded-lg bg-accent px-3 text-[11px] font-semibold text-bg disabled:opacity-50">{t("admin.gameGive")}</button>
    </form>
  );
  return (
    <div className="mt-3 space-y-2 rounded-xl border border-border bg-surface-2/40 p-3">
      <p className="text-xs font-semibold">{t("admin.gameTitle")}</p>
      {amountRow("hearts", t("admin.hearts"), data?.hearts, "#F4511E")}
      {amountRow("kisses", t("admin.bonus_kisses"), data?.kisses, "#DB3100")}
      {amountRow("smiles", t("admin.bonus_smiles"), data?.smiles, "#FC8300")}
      {days("vip", [1, 7, 30, 365], data?.vip_until ?? null, "#D97706")}
      {days("plus", [1, 7, 30, 365], data?.plus_until ?? null, "#7C3AED")}
      {amountRow("dj", t("admin.gameDj"), data?.dj, "#B45D8C")}
      {amountRow("chances", t("admin.gameChances"), data?.chances, "#12998C")}
      {amountRow("kiss_fire", t("admin.gameFire"), data?.kiss_fire, "#E2401F")}
      {amountRow("refuse_slap", t("admin.gameSlap"), data?.refuse_slap, "#7C4DDB")}
      <p className="text-[11px] leading-4 text-muted">{t("admin.gameHint")}</p>
      {note ? <p role="status" className={cn("text-xs font-semibold", note.ok ? "text-accent" : "text-danger")}>{note.text}</p> : null}
    </div>
  );
}

const accountWords = {
  az: {
    delTitle: "Silinən hesablar", delText: "Admin tərəfindən və sahibi özü tərəfindən silinən profillər (ən son silinən yuxarıda).",
    banTitle: "Bloklanan hesablar", banText: "Hazırda blokda olan profillər.",
    all: "Hamısı", byAdmin: "Admin sildi", bySelf: "Özü sildi", search: "Ad və ya e-poçt", refresh: "Yenilə", loading: "Yüklənir…",
    noDel: "Silinmiş hesab yoxdur.", noBan: "Blokda olan hesab yoxdur.", forever: "müddətsiz", until: "bitir", reason: "Səbəb", by: "Qoyan", admin: "Admin", self: "Özü", noName: "(adsız)", total: "Cəmi",
  },
  en: {
    delTitle: "Deleted accounts", delText: "Profiles deleted by an admin or by the owner (latest first).",
    banTitle: "Blocked accounts", banText: "Profiles that are blocked right now.",
    all: "All", byAdmin: "Deleted by admin", bySelf: "Deleted by owner", search: "Name or e-mail", refresh: "Refresh", loading: "Loading…",
    noDel: "No deleted accounts.", noBan: "No blocked accounts.", forever: "forever", until: "ends", reason: "Reason", by: "By", admin: "Admin", self: "Owner", noName: "(no name)", total: "Total",
  },
} as const;

function formatWhen(value: string | null, locale: string): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString(locale === "az" ? "az-AZ" : "en-GB", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

function DeletedCard() {
  const { locale } = useTranslation();
  const w = locale === "az" ? accountWords.az : accountWords.en;
  const [shownCard, setShownCard] = useState(false);
  const [rows, setRows] = useState<DeletedAccount[] | null>(null);
  const [kind, setKind] = useState<"all" | "admin" | "self">("all");
  const [query, setQuery] = useState("");
  const load = useCallback(() => void adminDeletedList().then((value) => { if (Array.isArray(value)) setRows(value); }), []);
  // The list is fetched only when the card is opened.
  useEffect(() => { if (shownCard) load(); }, [shownCard, load]);
  const needle = query.trim().toLowerCase();
  const shown = (rows ?? []).filter((row) => (kind === "all" || row.by === kind) && (!needle || `${row.name} ${row.email}`.toLowerCase().includes(needle)));
  const tab = (value: "all" | "admin" | "self", label: string) => (
    <button key={value} type="button" onClick={() => setKind(value)} className={cn("rounded-full border px-3 py-1 text-xs font-medium", kind === value ? "border-accent bg-accent text-white" : "border-border text-muted hover:text-text")}>{label}</button>
  );
  return (
    <Card className="mb-4 p-4">
      <button type="button" onClick={() => setShownCard((value) => !value)} aria-expanded={shownCard} className="flex w-full items-center gap-3 text-left">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-surface-2 text-accent"><Trash2 size={20} /></span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold">{w.delTitle}</span>
          <span className="mt-0.5 block text-xs leading-5 text-muted">{w.delText}</span>
        </span>
        <ChevronDown size={18} className={cn("shrink-0 text-muted transition-transform", shownCard && "rotate-180")} />
      </button>
      {shownCard ? (
        <div className="mt-3">
          <div className="flex flex-wrap gap-1.5">{tab("all", w.all)}{tab("admin", w.byAdmin)}{tab("self", w.bySelf)}</div>
          <div className="mt-2 flex items-center gap-2">
            <input value={query} onChange={(event) => setQuery(event.target.value.slice(0, 60))} placeholder={w.search} autoComplete="off" className="h-9 min-w-0 flex-1 rounded-lg border border-border bg-surface px-3 text-sm outline-none focus:border-accent" />
            <button type="button" onClick={load} className="h-9 shrink-0 rounded-lg border border-border px-3 text-xs font-medium text-muted hover:text-text">{w.refresh}</button>
          </div>
          {rows === null ? <p className="mt-3 text-xs text-muted">{w.loading}</p> : <p className="mt-3 text-xs text-muted">{w.total}: <b className="text-text">{shown.length}</b></p>}
          {rows && !shown.length ? <p className="mt-2 text-xs text-muted">{w.noDel}</p> : null}
          <ul className="mt-2 divide-y divide-border rounded-xl border border-border">
            {shown.map((row) => (
              <li key={row.id} className="px-3 py-2.5">
                <div className="flex items-center gap-2">
                  <span className="min-w-0 flex-1 truncate text-sm font-semibold">{row.name || w.noName}</span>
                  <span className={cn("shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium", row.by === "admin" ? "border border-danger text-danger" : "bg-surface-2 text-muted")}>
                    {row.by === "admin" ? `${w.admin}${row.byName ? `: ${row.byName}` : ""}` : w.self}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-xs text-muted">{row.email || "—"}</p>
                <p className="mt-0.5 text-[11px] text-muted">{formatWhen(row.at, locale)}</p>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </Card>
  );
}

function BannedCard() {
  const { locale } = useTranslation();
  const w = locale === "az" ? accountWords.az : accountWords.en;
  const [shownCard, setShownCard] = useState(false);
  const [rows, setRows] = useState<BannedAccount[] | null>(null);
  const [query, setQuery] = useState("");
  const load = useCallback(() => void adminBannedList().then((value) => { if (Array.isArray(value)) setRows(value); }), []);
  useEffect(() => { if (shownCard) load(); }, [shownCard, load]);
  const needle = query.trim().toLowerCase();
  const shown = (rows ?? []).filter((row) => !needle || `${row.name} ${row.email}`.toLowerCase().includes(needle));
  return (
    <Card className="mb-4 p-4">
      <button type="button" onClick={() => setShownCard((value) => !value)} aria-expanded={shownCard} className="flex w-full items-center gap-3 text-left">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-surface-2 text-accent"><Ban size={20} /></span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold">{w.banTitle}</span>
          <span className="mt-0.5 block text-xs leading-5 text-muted">{w.banText}</span>
        </span>
        <ChevronDown size={18} className={cn("shrink-0 text-muted transition-transform", shownCard && "rotate-180")} />
      </button>
      {shownCard ? (
        <div className="mt-3">
          <div className="flex items-center gap-2">
            <input value={query} onChange={(event) => setQuery(event.target.value.slice(0, 60))} placeholder={w.search} autoComplete="off" className="h-9 min-w-0 flex-1 rounded-lg border border-border bg-surface px-3 text-sm outline-none focus:border-accent" />
            <button type="button" onClick={load} className="h-9 shrink-0 rounded-lg border border-border px-3 text-xs font-medium text-muted hover:text-text">{w.refresh}</button>
          </div>
          {rows === null ? <p className="mt-3 text-xs text-muted">{w.loading}</p> : <p className="mt-3 text-xs text-muted">{w.total}: <b className="text-text">{shown.length}</b></p>}
          {rows && !shown.length ? <p className="mt-2 text-xs text-muted">{w.noBan}</p> : null}
          <ul className="mt-2 divide-y divide-border rounded-xl border border-border">
            {shown.map((row) => (
              <li key={row.id} className="px-3 py-2.5">
                <div className="flex items-center gap-2">
                  <span className="min-w-0 flex-1 truncate text-sm font-semibold">{row.name || w.noName}</span>
                  <span className="shrink-0 rounded-full border border-danger px-2 py-0.5 text-[11px] font-medium text-danger">{row.until ? `${w.until}: ${formatWhen(row.until, locale)}` : w.forever}</span>
                </div>
                <p className="mt-0.5 truncate text-xs text-muted">{row.email || "—"}</p>
                {row.reason ? <p className="mt-0.5 text-xs">{w.reason}: <span className="text-muted">{row.reason}</span></p> : null}
                <p className="mt-0.5 text-[11px] text-muted">{row.byName ? `${w.by}: ${row.byName} · ` : ""}{formatWhen(row.at, locale)}</p>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </Card>
  );
}
