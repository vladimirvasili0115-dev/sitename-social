"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Crown, Gamepad2, Gift, HeartOff, Palette, Smile, Snowflake, Wine } from "lucide-react";
import { VerifiedMark } from "@/components/ui/VerifiedMark";
import { Card } from "@/components/ui/Card";
import { SearchInput } from "@/components/ui/SearchInput";
import { NAME_COLORS, nameColorClass, refreshNameColors, useNameColors } from "@/components/bottle2/nameColors";
import { cherry2, fetchPlayers2, fetchNewPlayers2, flags2, freeze2, gestures2, grant2, nameColor2, pack2, packs2, state2, type Flags2, type Grant2Kind, type Player2, type Stat2, type State2 } from "@/lib/admin2Sync";
import { initialsAvatar } from "@/lib/avatar";
import { userHref } from "@/lib/links";
import { cn } from "@/lib/utils";

// Admin panel 2, tabs "Oyunçular" and "Balanslar": every profile of the site, managed for Butulka V2 only.
// A profile that never played V2 shows 0 hearts; the first grant creates its V2 wallet on the server.
const PAGE = 50;
const MAX = 100000000;
const action = "inline-flex h-9 items-center gap-1.5 rounded-xl border border-border px-2.5 text-xs font-semibold text-text hover:bg-surface-2 disabled:opacity-50";
const num = (value: number) => value.toLocaleString("ru-RU");
const FAILED = "Alınmadı. Yenidən yoxlayın (paket-RN.sql işə salınıbmı?).";

function usePlayers2(fresh = false) {
  const [query, setQuery] = useState("");
  const [rows, setRows] = useState<Player2[] | null>(null);
  const [more, setMore] = useState(false);
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(false);
  const stamp = useRef(0);
  const load = useCallback((search: string, off: number) => {
    const mine = ++stamp.current;
    setLoading(true);
    void (fresh ? fetchNewPlayers2(off, PAGE) : fetchPlayers2(search, off, PAGE)).then((list) => {
      if (mine !== stamp.current) return;
      setLoading(false);
      setFailed(!list);
      if (!list) return off ? undefined : setRows([]);
      setMore(list.length === PAGE);
      setRows((cur) => (off && cur ? [...cur, ...list.filter((row) => !cur.some((old) => old.id === row.id))] : list));
    });
  }, [fresh]);
  useEffect(() => {
    const timer = window.setTimeout(() => load(query, 0), 300);
    return () => window.clearTimeout(timer);
  }, [query, load]);
  return { query, setQuery, rows, more, failed, loading, next: () => load(query, rows?.length ?? 0) };
}

function Foot({ more, loading, next }: { more: boolean; loading: boolean; next: () => void }) {
  return more ? <button type="button" disabled={loading} onClick={next} className="mx-auto mt-4 block h-10 rounded-xl border border-border px-5 text-xs font-semibold hover:bg-surface-2 disabled:opacity-50">{loading ? "…" : "Daha çox"}</button> : null;
}

function Avatar({ row, size }: { row: Player2; size: string }) {
  return <Link href={userHref(row.id)} className="shrink-0"><img src={row.avatar || initialsAvatar(row.name || "?")} alt="" className={cn(size, "rounded-full object-cover")} /></Link>;
}

// "Balanslar": only the V2 heart balances, from the most to the least.
export function Admin2Balances() {
  const list = usePlayers2();
  return (
    <>
      <SearchInput value={list.query} onChange={list.setQuery} label="Ad və ya istifadəçi adı ilə axtar" className="mb-4" />
      {list.failed ? <p role="alert" className="mb-3 rounded-xl border border-danger px-4 py-2.5 text-sm text-danger">{FAILED}</p> : null}
      {list.rows === null ? null : list.rows.length ? (
        <Card className="divide-y divide-border overflow-hidden">
          {list.rows.map((row) => (
            <div key={row.id} className="flex items-center gap-3 px-4 py-2.5">
              <span className={cn("w-9 shrink-0 text-center text-sm font-bold tabular-nums", row.rank <= 3 ? "text-[#D97706]" : "text-muted")}>{row.rank}</span>
              <Avatar row={row} size="h-9 w-9" />
              <Link href={userHref(row.id)} className="min-w-0 flex-1 truncate text-sm font-semibold hover:underline">{row.name || "—"}<VerifiedMark userId={row.id} size={13} /></Link>
              <span className="shrink-0 text-sm font-bold tabular-nums text-[#F4511E]">❤️ {num(row.hearts)}</span>
            </div>
          ))}
        </Card>
      ) : <Card className="p-8 text-center text-sm text-muted">Heç kim tapılmadı.</Card>}
      <Foot more={list.more} loading={list.loading} next={list.next} />
    </>
  );
}

const STATS = [["kisses", "💋", "#DB3100"], ["songs", "🎵", "#B45D8C"], ["smiles", "😊", "#FC8300"], ["price", "💘", "#D85723"], ["influence", "💕", "#AD1700"]] as const;
const FREEZE: { kind: Stat2; label: string }[] = [{ kind: "songs", label: "Mahnı" }, { kind: "kisses", label: "Öpüş" }, { kind: "smiles", label: "Gülüş" }, { kind: "admire", label: "Uxaj" }];

// "Oyunçular": place, V2 hearts and ratings of every profile, with the V2 game controls under each one.
export function Admin2Players() {
  const [fresh, setFresh] = useState(false);
  const list = usePlayers2(fresh);
  const nameColors = useNameColors();
  const [flags, setFlags] = useState<Record<string, Flags2>>({});
  const [packs, setPacks] = useState<Record<string, boolean>>({}); // paket-TT: who has had the pack; no entry = not known yet, no button
  const [open, setOpen] = useState<string | null>(null);
  const [panel, setPanel] = useState<"game" | "color" | "freeze" | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [bad, setBad] = useState(false);
  const loadFlags = useCallback((ids: string[]) => {
    if (!ids.length) return;
    void flags2(ids).then((value) => { if (value && typeof value === "object") setFlags((cur) => ({ ...cur, ...value })); });
  }, []);
  useEffect(() => {
    const fresh = (list.rows ?? []).map((row) => row.id).filter((id) => !flags[id]);
    if (fresh.length) loadFlags(fresh);
  }, [list.rows, flags, loadFlags]);
  const askedPacks = useRef(new Set<string>());
  useEffect(() => {
    const ids = (list.rows ?? []).map((row) => row.id).filter((id) => !askedPacks.current.has(id));
    if (!ids.length) return;
    ids.forEach((id) => askedPacks.current.add(id));
    void packs2(ids).then((had) => {
      if (Array.isArray(had)) setPacks((cur) => ({ ...cur, ...Object.fromEntries(ids.map((id) => [id, had.includes(id)])) }));
      else ids.forEach((id) => askedPacks.current.delete(id));
    });
  }, [list.rows]);
  async function givePack(id: string) {
    const done = await pack2(id);
    if (done !== null) setPacks((cur) => ({ ...cur, [id]: true })); // false: somebody gave it a moment ago
    return done !== null;
  }
  async function run(id: string, work: () => Promise<boolean>) {
    setBusy(id);
    setBad(false);
    const done = await work();
    setBusy(null);
    if (!done) setBad(true);
    loadFlags([id]);
  }
  return (
    <>
      {/* paket-SZ: all players by rating, or the newest sign-ups first (to give them a start by hand) */}
      <div className="mb-3 flex gap-2">
        <button type="button" onClick={() => setFresh(false)} aria-pressed={!fresh} className={cn(action, !fresh ? "border-accent text-accent" : "")}>Hamısı</button>
        <button type="button" onClick={() => setFresh(true)} aria-pressed={fresh} className={cn(action, fresh ? "border-accent text-accent" : "")}>Yeni gələnlər</button>
      </div>
      {fresh ? null : <SearchInput value={list.query} onChange={list.setQuery} label="Ad və ya istifadəçi adı ilə axtar" className="mb-4" />}
      {list.failed || bad ? <p role="alert" className="mb-3 rounded-xl border border-danger px-4 py-2.5 text-sm text-danger">{FAILED}</p> : null}
      {list.rows === null ? null : list.rows.length ? (
        <ul className="space-y-3">
          {list.rows.map((row) => {
            const flag = flags[row.id];
            const locked = busy === row.id;
            const isOpen = open === row.id;
            return (
              <li key={row.id}>
                <Card className="p-4">
                  <div className="flex items-center gap-3">
                    {row.joined ? <span title="Qeydiyyat tarixi" className="w-11 shrink-0 text-center text-[11px] font-semibold leading-tight tabular-nums text-muted">{new Date(row.joined).toLocaleDateString("ru-RU", { day: "2-digit", month: "2-digit" })}<br />{new Date(row.joined).toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" })}</span> : <span className={cn("w-8 shrink-0 text-center text-sm font-bold tabular-nums", row.rank <= 3 ? "text-[#D97706]" : "text-muted")}>{row.rank}</span>}
                    <Avatar row={row} size="h-11 w-11" />
                    <div className="min-w-0 flex-1">
                      <Link href={userHref(row.id)} className="block truncate text-sm font-semibold hover:underline"><span className={nameColorClass(nameColors[row.id])}>{row.name || "—"}</span><VerifiedMark userId={row.id} size={14} /></Link>
                      <p className="truncate text-xs text-muted">@{row.handle}{flag?.vip ? " · VIP" : ""}{flag?.plus ? " · VIP+" : ""}{flag?.top ? " · TOP" : ""}</p>
                    </div>
                    <span className="shrink-0 text-sm font-bold tabular-nums text-[#F4511E]">❤️ {num(flag?.hearts ?? row.hearts)}</span>
                  </div>
                  <p className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[11px] font-semibold tabular-nums">
                    {STATS.map(([key, icon, color]) => <span key={key} style={{ color }}>{icon} {num(flag?.[key] ?? 0)}</span>)}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button disabled={locked} onClick={() => { setOpen(isOpen ? null : row.id); setPanel(null); }} aria-expanded={isOpen} className={cn(action, isOpen ? "border-accent text-accent" : "")}><Gamepad2 size={14} />İdarə et</button>
                    <button disabled={locked} onClick={() => void run(row.id, async () => (await grant2(row.id, "vip", flag?.vip ? 0 : 30)) !== null)} className={cn(action, flag?.vip ? "border-[#D97706] text-[#D97706]" : "")}><Crown size={14} />{flag?.vip ? "VIP-i götür" : "VIP ver (30 gün)"}</button>
                    {packs[row.id] === undefined ? null : <button disabled={locked || packs[row.id]} title="30 000 kristal, 30 000 ürək, 100 000 mahnı, 100 məftun, VIP 30 gün" onClick={() => void run(row.id, () => givePack(row.id))} className={cn(action, packs[row.id] ? "" : "border-[#16A34A] text-[#16A34A]")}><Gift size={14} />{packs[row.id] ? "Paket verilib ✓" : "Paket ver"}</button>}
                  </div>
                  {isOpen ? (
                    <div className="mt-3 border-t border-border pt-3">
                      <div className="flex flex-wrap gap-2">
                        <button disabled={locked} onClick={() => setPanel(panel === "game" ? null : "game")} aria-expanded={panel === "game"} className={cn(action, panel === "game" ? "border-accent text-accent" : "")}><Gamepad2 size={14} />Ürək / VIP / oyun payları</button>
                        <button disabled={locked} onClick={() => setPanel(panel === "color" ? null : "color")} aria-expanded={panel === "color"} className={cn(action, panel === "color" ? "border-accent text-accent" : "")}><Palette size={14} /><span className={nameColorClass(nameColors[row.id])}>Ad rəngi</span></button>
                        <button disabled={locked} onClick={() => setPanel(panel === "freeze" ? null : "freeze")} aria-expanded={panel === "freeze"} className={cn(action, panel === "freeze" ? "border-accent text-accent" : "")}><Snowflake size={14} />Reytinqi dondur</button>
                        <button disabled={locked} onClick={() => void run(row.id, async () => (await grant2(row.id, "admire_block", flag?.block ? 0 : 1)) !== null)} className={cn(action, flag?.block ? "border-danger text-danger" : "")}><HeartOff size={14} />{flag?.block ? "Uxaj blokunu aç" : "Uxaj ala bilməsin"}</button>
                        <button disabled={locked} onClick={() => void run(row.id, async () => (await cherry2(row.id, !flag?.cherry)) !== null)} className={cn(action, flag?.cherry ? "border-accent text-accent" : "")}><Wine size={14} />{flag?.cherry ? "Kokteyl icazəli (al)" : "Kokteyl icazə ver"}</button>
                        <button disabled={locked} onClick={() => void run(row.id, async () => (await gestures2(row.id, !flag?.ges)) !== null)} className={cn(action, flag?.ges ? "border-accent text-accent" : "")}><Smile size={14} />{flag?.ges ? "Jestlər açıq (bağla)" : "Bütün jestləri aç"}</button>
                      </div>
                      {panel === "game" ? <GamePanel2 key={packs[row.id] ? "pack" : "none"} id={row.id} onDone={() => loadFlags([row.id])} /> : null}
                      {panel === "freeze" ? (
                        <div className="mt-3 rounded-xl border border-border bg-surface-2/40 p-3">
                          <p className="text-xs font-semibold">Dondurulan reytinq artmır (oyunçu yenə oynayır, sadəcə sayğac dayanır).</p>
                          <div className="mt-2 flex flex-wrap gap-2">
                            {FREEZE.map(({ kind, label }) => {
                              const on = Boolean(flag?.frozen?.[kind]);
                              return <button key={kind} type="button" disabled={locked} aria-pressed={on} onClick={() => void run(row.id, async () => (await freeze2(row.id, kind, !on)) !== null)} className={cn(action, on ? "border-[#0EA5E9] text-[#0EA5E9]" : "")}><Snowflake size={13} />{label}: {on ? "donub (aç)" : "açıq"}</button>;
                            })}
                          </div>
                        </div>
                      ) : null}
                      {panel === "color" ? (
                        <div className="mt-3 rounded-xl border border-border bg-surface-2/40 p-3">
                          <p className="text-xs font-semibold">Ad rəngi: <span className={cn("text-sm", nameColorClass(nameColors[row.id]))}>{row.name || "—"}</span></p>
                          <div className="mt-2 flex flex-wrap items-center gap-2">
                            {NAME_COLORS.map((item) => <button key={item.id} type="button" disabled={locked} title={item.id} aria-label={item.id} aria-pressed={nameColors[row.id] === item.id} onClick={() => void run(row.id, async () => { const done = (await nameColor2(row.id, item.id)) !== null; refreshNameColors(); return done; })} className={cn("h-8 w-8 rounded-full border-2 disabled:opacity-50", nameColors[row.id] === item.id ? "border-accent ring-2 ring-accent" : "border-border")} style={{ background: item.swatch }} />)}
                            <button type="button" disabled={locked} onClick={() => void run(row.id, async () => { const done = (await nameColor2(row.id, "")) !== null; refreshNameColors(); return done; })} className="h-8 rounded-full border border-border px-3 text-[11px] font-semibold text-muted hover:text-text disabled:opacity-50">Rəngsiz</button>
                          </div>
                        </div>
                      ) : null}
                    </div>
                  ) : null}
                </Card>
              </li>
            );
          })}
        </ul>
      ) : <Card className="p-8 text-center text-sm text-muted">Heç kim tapılmadı.</Card>}
      <Foot more={list.more} loading={list.loading} next={list.next} />
    </>
  );
}

type AmountKey = "hearts" | "crystals" | "kisses" | "smiles" | "dj" | "chances" | "kiss_fire" | "refuse_slap" | "price" | "influence";
const AMOUNTS: { key: AmountKey; label: string; color: string; have: (s: State2 | null, f?: Flags2) => number | undefined }[] = [
  { key: "hearts", label: "❤️ Ürək", color: "#F4511E", have: (s) => s?.hearts },
  { key: "crystals", label: "💎 Kristal", color: "#0EA5E9", have: (s) => s?.crystals },
  { key: "kisses", label: "💋 Öpüş", color: "#DB3100", have: (s) => s?.kisses },
  { key: "smiles", label: "😊 Gülüş", color: "#FC8300", have: (s) => s?.smiles },
  { key: "dj", label: "🎵 DJ mahnı", color: "#B45D8C", have: (s) => s?.dj },
  { key: "chances", label: "🎲 Şans", color: "#12998C", have: (s) => s?.chances },
  { key: "price", label: "💘 Uxaj qiyməti", color: "#D85723", have: (_, f) => f?.price },
  { key: "influence", label: "💕 Nüfuz", color: "#AD1700", have: (_, f) => f?.influence },
  { key: "kiss_fire", label: "🔥 Atəşli öpüş", color: "#E2401F", have: (s) => s?.kiss_fire },
  { key: "refuse_slap", label: "🖐 Rədd şilləsi", color: "#7C4DDB", have: (s) => s?.refuse_slap },
];
const DEFAULTS: Record<AmountKey, string> = { hearts: "100", crystals: "10", kisses: "100", smiles: "100", dj: "10", chances: "5", kiss_fire: "5", refuse_slap: "5", price: "100", influence: "10" };

function GamePanel2({ id, onDone }: { id: string; onDone: () => void }) {
  const [data, setData] = useState<State2 | null>(null);
  const [flag, setFlag] = useState<Flags2 | undefined>(undefined);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const [drafts, setDrafts] = useState<Record<AmountKey, string>>(DEFAULTS);
  const refresh = useCallback(async () => {
    const [fresh, flagged] = await Promise.all([state2(id), flags2([id])]);
    if (fresh && typeof fresh === "object") setData(fresh);
    if (flagged && typeof flagged === "object") setFlag(flagged[id]);
  }, [id]);
  useEffect(() => { void refresh(); }, [refresh]);
  async function apply(kind: Grant2Kind, amount: number) {
    setBusy(true);
    const done = await grant2(id, kind, amount);
    setBusy(false);
    setNote(done === null ? { ok: false, text: FAILED } : { ok: true, text: "Yadda saxlandı." });
    await refresh();
    onDone();
  }
  const day = (value: string | null | undefined) => (value ? new Date(value).toLocaleDateString() : null);
  const days = (kind: "vip" | "plus" | "top", label: string, until: string | null | undefined, color: string) => (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="w-28 shrink-0 text-xs font-semibold" style={{ color }}>{label}</span>
      <span className="min-w-[110px] text-[11px] text-muted">{until ? `${day(until)} tarixinədək` : "yoxdur"}</span>
      {[1, 7, 30, 365].map((n) => <button key={n} type="button" disabled={busy} onClick={() => void apply(kind, n)} className="h-8 rounded-full border border-border px-2.5 text-[11px] font-semibold text-text hover:bg-surface-2 disabled:opacity-50">+{n} gün</button>)}
      {until ? <button type="button" disabled={busy} onClick={() => void apply(kind, 0)} className="h-8 rounded-full border border-danger px-2.5 text-[11px] font-semibold text-danger hover:bg-surface-2 disabled:opacity-50">Götür</button> : null}
    </div>
  );
  return (
    <div className="mt-3 space-y-2 rounded-xl border border-border bg-surface-2/40 p-3">
      <p className="text-xs font-semibold">Butulka V2 hesabı</p>
      {AMOUNTS.map(({ key, label, color, have }) => (
        <form key={key} onSubmit={(event) => { event.preventDefault(); const value = Math.trunc(Number(drafts[key])); if (!value) return; if (Math.abs(value) > MAX) { setNote({ ok: false, text: "Məbləğ çox böyükdür." }); return; } void apply(key, value); }} className="flex flex-wrap items-center gap-1.5">
          <span className="w-28 shrink-0 text-xs font-semibold" style={{ color }}>{label}</span>
          <span className="min-w-[110px] text-[11px] text-muted">var: {num(have(data, flag) ?? 0)}</span>
          <input type="number" step={1} value={drafts[key]} onChange={(event) => setDrafts((cur) => ({ ...cur, [key]: event.target.value }))} aria-label={label} className="h-8 w-24 rounded-lg border border-border bg-surface-2 px-2 text-xs tabular-nums text-text outline-none focus:border-accent" />
          <button type="submit" disabled={busy} className="h-8 rounded-lg bg-accent px-3 text-[11px] font-semibold text-bg disabled:opacity-50">Ver</button>
        </form>
      ))}
      {days("vip", "👑 VIP", data?.vip_until, "#D97706")}
      {days("plus", "💜 VIP+", data?.plus_until, "#7C3AED")}
      {days("top", "🏆 TOP nişanı", data?.top_until, "#B45309")}
      <p className="text-[11px] leading-4 text-muted">Müsbət rəqəm əlavə edir, mənfi rəqəm (məsələn −100) çıxır. Hər əməliyyat jurnala yazılır.</p>
      {note ? <p role="status" className={cn("text-xs font-semibold", note.ok ? "text-accent" : "text-danger")}>{note.text}</p> : null}
    </div>
  );
}
