"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ChevronDown, ChevronLeft, ChevronRight, Crown, Gem, Heart, KeyRound, Lock, LockOpen, RefreshCw, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { formatClock } from "@/lib/datetime";
import { userHref } from "@/lib/links";
import { cn } from "@/lib/utils";
import {
  gesturesAll2Get, gesturesAll2Set, grantReport2, plusTableDelete2, plusTables2, roomPass2, rooms2, spendOverview2, spendUser2, vipAll2, vipCount2,
  type Grant2Row, type PlusTable2, type Room2, type Spend2Detail, type Spend2Row,
} from "@/lib/admin2Sync";

// Admin panel 2, part 2: game settings, rooms and Plus tables, spending and the owner's grant report — Butulka V2 only.
const FAILED = "Alınmadı. Yenidən yoxlayın (paket-RQ.sql işə salınıbmı?).";
const num = (value: number) => value.toLocaleString("ru-RU");

function Head({ icon, title, text, open, onToggle, right }: { icon: React.ReactNode; title: string; text: string; open?: boolean; onToggle?: () => void; right?: React.ReactNode }) {
  const body = (
    <>
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-surface-2 text-accent">{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1 text-sm font-semibold">{title}{onToggle ? <ChevronDown size={16} className={cn("shrink-0 text-muted transition-transform", open && "rotate-180")} /> : null}</span>
        <span className="mt-0.5 block text-xs leading-5 text-muted">{text}</span>
      </span>
    </>
  );
  return (
    <div className="flex items-start gap-3">
      {onToggle ? <button type="button" onClick={onToggle} aria-expanded={open} className="flex min-w-0 flex-1 items-start gap-3 text-left">{body}</button> : <div className="flex min-w-0 flex-1 items-start gap-3">{body}</div>}
      {right}
    </div>
  );
}

// ---------- Oyun ayarları ----------
export function Admin2Settings() {
  return <><GesturesAllCard /><VipAllCard /></>;
}

function GesturesAllCard() {
  const [on, setOn] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => { void gesturesAll2Get().then((value) => { if (typeof value === "boolean") setOn(value); else setFailed(true); }); }, []);
  async function flip() {
    if (on === null) return;
    setBusy(true);
    const done = await gesturesAll2Set(!on);
    setBusy(false);
    setFailed(typeof done !== "boolean");
    if (typeof done === "boolean") setOn(done);
  }
  return (
    <Card className="mb-4 p-4">
      <Head icon={<span className="text-xl">😊</span>} title="Bütün jestlər hamıya" text="Açıq olanda V2-də hər oyunçu bütün jestləri işlədə bilir. Bağlı olanda adi açılma qaydası işləyir." />
      <p className={cn("mt-2 text-xs font-semibold", on ? "text-accent" : "text-muted")}>{on === null ? "…" : on ? "İndi: hamıya açıqdır" : "İndi: adi qayda"}</p>
      <div className="mt-3 flex justify-end">
        <button type="button" disabled={busy || on === null} onClick={() => void flip()} className={cn("inline-flex h-9 items-center rounded-xl px-3.5 text-xs font-semibold text-white disabled:opacity-50", on ? "bg-[#6B7280]" : "bg-[#EA580C]")}>{on ? "Adi qaydaya qaytar" : "Hamıya aç"}</button>
      </div>
      {failed ? <p role="status" className="mt-2 text-xs font-semibold text-danger">{FAILED}</p> : null}
    </Card>
  );
}

function VipAllCard() {
  const [days, setDays] = useState(7);
  const [sure, setSure] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const [count, setCount] = useState<{ vip: number; plus: number; total: number } | null>(null);
  const loadCount = useCallback(() => void vipCount2().then((value) => { if (value && typeof value === "object") setCount(value); }), []);
  useEffect(() => { loadCount(); }, [loadCount]);
  async function give() {
    if (!sure) return setSure(true);
    setSure(false);
    setBusy(true);
    const done = await vipAll2(days);
    setBusy(false);
    setNote(typeof done === "number" ? { ok: true, text: `${num(done)} oyunçuya ${days} gün VIP verildi.` } : { ok: false, text: FAILED });
    loadCount();
  }
  return (
    <Card className="mb-4 p-4">
      <Head icon={<Crown size={20} className="text-[#D97706]" />} title="Hamıya VIP (V2)" text="Saytdakı bütün profillərə V2 VIP verir. Kimin VIP-i varsa, günlər onun üstünə gəlir." />
      {count ? <p className="mt-2 text-xs text-muted">İndi V2-də VIP: <b className="text-text">{num(count.vip)}</b> · VIP+: <b className="text-text">{num(count.plus)}</b> · cəmi profil: {num(count.total)}</p> : null}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {[1, 7, 30, 365].map((n) => <button key={n} type="button" aria-pressed={days === n} onClick={() => { setDays(n); setSure(false); }} className={cn("h-9 rounded-full border px-3.5 text-xs font-semibold", days === n ? "border-[#D97706] bg-surface-2 text-[#D97706]" : "border-border text-muted hover:text-text")}>{n} gün</button>)}
        <button type="button" disabled={busy} onClick={() => void give()} className={cn("ml-auto inline-flex h-9 items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold text-white disabled:opacity-50", sure ? "bg-danger" : "bg-[#D97706]")}><Crown size={14} />{sure ? `Əminsən? Hamıya ${days} gün` : "Hamıya VIP ver"}</button>
      </div>
      {note ? <p role="status" className={cn("mt-2 text-xs font-semibold", note.ok ? "text-accent" : "text-danger")}>{note.text}</p> : null}
    </Card>
  );
}

// ---------- Otaqlar və Plus masalar ----------
export function Admin2Rooms() {
  return <><RoomsCard /><PlusTablesCard /></>;
}

function RoomsCard() {
  const [rooms, setRooms] = useState<Room2[] | null>(null);
  const [drafts, setDrafts] = useState<Record<number, string>>({});
  const [busy, setBusy] = useState<number | null>(null);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const load = useCallback(() => void rooms2().then((value) => { if (Array.isArray(value)) setRooms(value); else setNote({ ok: false, text: FAILED }); }), []);
  useEffect(() => { load(); }, [load]);
  async function save(room: Room2, password: string) {
    setBusy(room.id);
    const done = await roomPass2(room.id, password);
    setBusy(null);
    setNote(done === true ? { ok: true, text: password ? "Parol dəyişdi." : "Otaq açıq edildi." } : { ok: false, text: FAILED });
    setDrafts((value) => ({ ...value, [room.id]: "" }));
    load();
  }
  return (
    <Card className="mb-4 p-4">
      <Head icon={<KeyRound size={20} />} title="V2 şəxsi otaqları" text="Köhnə parolu görmək olmur. Yeni parol yazıb Qoy bas, ya da Parolu götür ilə otağı açıq et." right={<button type="button" onClick={load} className="h-8 shrink-0 rounded-lg border border-border px-2.5 text-xs font-medium text-muted hover:text-text">Yenilə</button>} />
      {rooms && !rooms.length ? <p className="mt-3 text-xs text-muted">Şəxsi otaq yoxdur.</p> : null}
      <div className="mt-3 space-y-2">
        {(rooms ?? []).map((room) => (
          <div key={room.id} className="rounded-xl border border-border p-3">
            <div className="flex items-center gap-2 text-sm">
              {room.locked ? <Lock size={14} className="shrink-0 text-muted" /> : <LockOpen size={14} className="shrink-0 text-muted" />}
              <span className="min-w-0 flex-1 truncate font-semibold">{room.name || `#${room.id}`}</span>
              <span className="shrink-0 text-[11px] text-muted">{room.locked ? "parollu" : "açıq"} · {room.seated}/{room.capacity} oturur</span>
            </div>
            <p className="mt-0.5 truncate text-[11px] text-muted">Sahib: {room.owner ?? "—"}</p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <input value={drafts[room.id] ?? ""} onChange={(event) => setDrafts((value) => ({ ...value, [room.id]: event.target.value.slice(0, 30) }))} placeholder="Yeni parol" autoComplete="off" className="h-9 min-w-0 flex-1 rounded-lg border border-border bg-surface-2 px-3 text-xs text-text outline-none placeholder:text-muted focus:border-accent" />
              <button type="button" disabled={busy === room.id || !(drafts[room.id] ?? "").trim()} onClick={() => void save(room, (drafts[room.id] ?? "").trim())} className="h-9 rounded-lg bg-accent px-3.5 text-xs font-semibold text-bg disabled:opacity-40">Qoy</button>
              {room.locked ? <button type="button" disabled={busy === room.id} onClick={() => void save(room, "")} className="h-9 rounded-lg border border-border px-3 text-xs font-semibold text-danger hover:bg-surface-2 disabled:opacity-40">Parolu götür</button> : null}
            </div>
          </div>
        ))}
      </div>
      {note ? <p role="status" className={cn("mt-2 text-xs font-semibold", note.ok ? "text-accent" : "text-danger")}>{note.text}</p> : null}
    </Card>
  );
}

function PlusTablesCard() {
  const [rows, setRows] = useState<PlusTable2[] | null>(null);
  const [sure, setSure] = useState<number | null>(null);
  const [busy, setBusy] = useState<number | null>(null);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const load = useCallback(() => void plusTables2().then((value) => { if (Array.isArray(value)) setRows(value); else setNote({ ok: false, text: FAILED }); }), []);
  useEffect(() => { load(); }, [load]);
  async function remove(row: PlusTable2) {
    if (sure !== row.id) return setSure(row.id);
    setSure(null);
    setBusy(row.id);
    const done = await plusTableDelete2(row.id);
    setBusy(null);
    setNote(done === true ? { ok: true, text: `Masa ${row.num} ləğv edildi.` } : { ok: false, text: FAILED });
    load();
  }
  return (
    <Card className="mb-4 p-4">
      <Head icon={<Crown size={20} className="text-[#7C3AED]" />} title="V2 Plus masaları" text="VIP+ oyunçuların öz masaları. Ləğv edəndə masa sahibindən alınır (VIP+ bitəndə olduğu kimi) və oturanlar masadan çıxarılır." right={<button type="button" onClick={load} className="h-8 shrink-0 rounded-lg border border-border px-2.5 text-xs font-medium text-muted hover:text-text">Yenilə</button>} />
      {rows && !rows.length ? <p className="mt-3 text-xs text-muted">Plus masa yoxdur.</p> : null}
      <div className="mt-3 space-y-2">
        {(rows ?? []).map((row) => (
          <div key={row.id} className="flex flex-wrap items-center gap-2 rounded-xl border border-border p-3 text-sm">
            <span className="font-bold tabular-nums">№ {row.num}</span>
            <span className="min-w-0 flex-1 truncate">{row.owner ? <Link href={userHref(row.owner)} className="font-semibold text-accent hover:underline">{row.owner_name || "—"}</Link> : "—"}</span>
            <span className="shrink-0 text-[11px] text-muted">{row.seated} oturur{row.until ? ` · VIP+ ${new Date(row.until).toLocaleDateString()} tarixinədək` : " · VIP+ bitib"}</span>
            <button type="button" disabled={busy === row.id} onClick={() => void remove(row)} className={cn("inline-flex h-8 items-center gap-1 rounded-lg border px-2.5 text-[11px] font-semibold disabled:opacity-40", sure === row.id ? "border-danger bg-danger text-white" : "border-border text-danger hover:bg-surface-2")}><Trash2 size={13} />{sure === row.id ? "Əminsən? Ləğv et" : "Ləğv et"}</button>
          </div>
        ))}
      </div>
      {note ? <p role="status" className={cn("mt-2 text-xs font-semibold", note.ok ? "text-accent" : "text-danger")}>{note.text}</p> : null}
    </Card>
  );
}

// ---------- Xərclər ----------
export function Admin2Spend() {
  const [rows, setRows] = useState<Spend2Row[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const [detail, setDetail] = useState<Record<string, Spend2Detail | null>>({});
  const [query, setQuery] = useState("");
  const load = useCallback(() => void spendOverview2().then((value) => { setFailed(!Array.isArray(value)); setRows(Array.isArray(value) ? value : []); }), []);
  useEffect(() => { load(); }, [load]);
  function toggle(id: string) {
    if (open === id) return setOpen(null);
    setOpen(id);
    void spendUser2(id).then((value) => setDetail((cur) => ({ ...cur, [id]: value && typeof value === "object" ? value : null })));
  }
  const shown = (rows ?? []).filter((row) => !query.trim() || (row.name ?? "").toLowerCase().includes(query.trim().toLowerCase()));
  const chip = "rounded-full bg-surface-2 px-2 py-0.5 text-[11px] font-medium text-muted";
  const section = (title: string, items: { key: string; left: string; right: string }[]) => (
    <div>
      <p className="mb-1 text-xs font-bold">{title}</p>
      {items.length ? <ul className="divide-y divide-border rounded-lg border border-border px-2.5">{items.map((item) => <li key={item.key} className="flex items-center justify-between gap-3 py-1 text-xs"><span className="min-w-0 flex-1 truncate">{item.left}</span><span className="shrink-0 font-semibold">{item.right}</span></li>)}</ul> : <p className="text-xs text-muted">Yoxdur</p>}
    </div>
  );
  return (
    <>
      <p className="mb-3 px-1 text-xs leading-5 text-muted">Hər oyunçunun V2-də başqalarına göndərdiyi hədiyyələr (bütün tarix) və bu həftəki uxajları. Uxaj qeydləri həftə bitəndə silinir; V2 uxajları paket-RQ-dan sonra yazılmağa başlayır.</p>
      <div className="mb-3 flex items-center gap-2">
        <input value={query} onChange={(event) => setQuery(event.target.value.slice(0, 40))} placeholder="Ad ilə axtar" autoComplete="off" className="h-10 min-w-0 flex-1 rounded-xl border border-border bg-surface px-3 text-sm outline-none focus:border-accent" />
        <button type="button" onClick={load} className="h-10 shrink-0 rounded-xl border border-border px-3 text-xs font-medium text-muted hover:text-text">Yenilə</button>
      </div>
      {failed ? <p role="alert" className="mb-3 rounded-xl border border-danger px-4 py-2.5 text-sm text-danger">{FAILED}</p> : null}
      {rows === null ? <p className="text-xs text-muted">Yüklənir…</p> : null}
      {rows && !rows.length && !failed ? <Card className="p-8 text-center text-sm text-muted">Hələ qeyd yoxdur.</Card> : null}
      <div className="space-y-2">
        {shown.map((row) => {
          const data = detail[row.id];
          const isOpen = open === row.id;
          return (
            <Card key={row.id}>
              <button type="button" onClick={() => toggle(row.id)} aria-expanded={isOpen} className="w-full p-3 text-left">
                <span className="flex items-center gap-2">
                  <span className="min-w-0 flex-1 truncate text-sm font-semibold">{row.name || row.id.slice(0, 8)}</span>
                  <ChevronDown size={16} className={cn("shrink-0 text-muted transition-transform", isOpen && "rotate-180")} />
                </span>
                <span className="mt-1.5 flex flex-wrap gap-1.5">
                  <span className={chip}>Admin ürəyi: <b className="text-text">{num(row.bonus)}</b></span>
                  <span className={chip}>Hədiyyə: <b className="text-text">{num(row.gifts)}</b> ({row.giftPeople} nəfərə)</span>
                  <span className={chip}>Uxaj (bu həftə): <b className="text-text">{num(row.admires)}</b></span>
                </span>
              </button>
              {isOpen ? (
                <div className="space-y-3 border-t border-border p-3">
                  {data === undefined ? <p className="text-xs text-muted">Yüklənir…</p> : data === null ? <p className="text-xs text-danger">—</p> : (
                    <>
                      {section("Hədiyyələr (kimə)", data.gifts.map((item, index) => ({ key: `g${index}`, left: item.to ?? "—", right: `${item.gift} × ${item.n}` })))}
                      {section("Uxaj etdiyi (bu həftə)", data.admires.map((item, index) => ({ key: `a${index}`, left: item.to ?? "—", right: `${item.n} dəfə · ${item.amount}` })))}
                      {section(`Bu oyunçuya uxaj edənlər (bu həftə) · indiki qiymət: ${data.amount}`, data.admiredBy.map((item, index) => ({ key: `b${index}`, left: item.from ?? "—", right: `${item.n} dəfə` })))}
                    </>
                  )}
                </div>
              ) : null}
            </Card>
          );
        })}
      </div>
    </>
  );
}

// ---------- Yükləmələr (yalnız sahib) ----------
function bakuToday() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Baku", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}
function shiftDay(day: string, by: number) {
  const date = new Date(`${day}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + by);
  return date.toISOString().slice(0, 10);
}

export function Admin2Grants() {
  const [day, setDay] = useState(bakuToday);
  const [rows, setRows] = useState<Grant2Row[] | null>(null);
  const [failed, setFailed] = useState(false);
  const load = useCallback(() => {
    setRows(null);
    void grantReport2(day).then((list) => { setFailed(list === null); setRows(list ?? []); });
  }, [day]);
  useEffect(() => load(), [load]);
  const today = bakuToday();
  const groups: { adminId: string; admin: string; rows: Grant2Row[] }[] = [];
  for (const row of rows ?? []) {
    const group = groups.find((item) => item.adminId === row.adminId);
    if (group) group.rows.push(row);
    else groups.push({ adminId: row.adminId, admin: row.admin, rows: [row] });
  }
  const sum = (list: Grant2Row[], key: "heartsPlus" | "heartsMinus" | "crystalsPlus" | "crystalsMinus") => list.reduce((total, row) => total + row[key], 0);
  const amounts = (hp: number, hm: number, cp: number, cm: number) => (
    <span className="flex flex-wrap items-center justify-end gap-x-3 gap-y-0.5 text-xs font-semibold tabular-nums">
      {hp || hm ? <span className="inline-flex items-center gap-1 text-[#F4511E]"><Heart size={12} fill="currentColor" />{hp ? `+${num(hp)}` : ""}{hp && hm ? " / " : ""}{hm ? <span className="text-danger">−{num(hm)}</span> : ""}</span> : null}
      {cp || cm ? <span className="inline-flex items-center gap-1 text-[#0EA5E9]"><Gem size={12} />{cp ? `+${num(cp)}` : ""}{cp && cm ? " / " : ""}{cm ? <span className="text-danger">−{num(cm)}</span> : ""}</span> : null}
    </span>
  );
  const btn = "inline-flex h-10 items-center justify-center rounded-xl border border-border px-3 text-xs font-semibold hover:bg-surface-2 disabled:opacity-40";
  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <button type="button" className={cn(btn, "w-10 px-0")} onClick={() => setDay((value) => shiftDay(value, -1))} aria-label="Əvvəlki gün"><ChevronLeft size={16} /></button>
        <input type="date" value={day} max={today} onChange={(event) => { if (event.target.value) setDay(event.target.value); }} aria-label="Gün" className="h-10 rounded-xl border border-border bg-surface-2 px-3 text-sm tabular-nums text-text outline-none focus:border-accent" />
        <button type="button" className={cn(btn, "w-10 px-0")} disabled={day >= today} onClick={() => setDay((value) => shiftDay(value, 1))} aria-label="Növbəti gün"><ChevronRight size={16} /></button>
        <button type="button" className={cn(btn, "ml-auto gap-1.5")} onClick={load}><RefreshCw size={14} />Yenilə</button>
        <p className="basis-full px-1 text-xs text-muted">Moderatorların seçilən gündə (Bakı vaxtı) kimə nə qədər V2 ürəyi və kristalı yüklədiyi. Mənfi rəqəm götürülən məbləğdir. Bunu yalnız sən görürsən.</p>
      </div>
      {failed ? <p role="alert" className="mb-3 rounded-xl border border-danger px-4 py-2.5 text-sm text-danger">{FAILED}</p> : null}
      {rows === null ? null : groups.length ? (
        <div className="space-y-4">
          {groups.map((group) => (
            <Card key={group.adminId} className="divide-y divide-border">
              <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                <Link href={userHref(group.adminId)} className="font-semibold hover:underline">{group.admin || "—"}</Link>
                {amounts(sum(group.rows, "heartsPlus"), sum(group.rows, "heartsMinus"), sum(group.rows, "crystalsPlus"), sum(group.rows, "crystalsMinus"))}
              </div>
              {group.rows.map((row) => (
                <div key={row.targetId ?? row.target} className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-sm">
                  <span className="min-w-0">
                    {row.targetId ? <Link href={userHref(row.targetId)} className="font-medium text-accent hover:underline">{row.target || "—"}</Link> : <span className="font-medium">{row.target || "—"}</span>}
                    <span className="ml-2 text-[11px] tabular-nums text-muted">{row.times} dəfə · son {formatClock(row.lastAt)}</span>
                  </span>
                  {amounts(row.heartsPlus, row.heartsMinus, row.crystalsPlus, row.crystalsMinus)}
                </div>
              ))}
            </Card>
          ))}
        </div>
      ) : failed ? null : <Card className="p-8 text-center text-sm text-muted">Bu tarixdə moderatorlar V2-də heç nə yükləməyib.</Card>}
    </>
  );
}
