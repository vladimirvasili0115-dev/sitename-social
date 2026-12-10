"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { Heart, LogOut, Send, X } from "lucide-react";
import { bottle2Answer, bottle2GiftMany, bottle2Join, bottle2Leave, bottle2Say, bottle2Spin, bottle2Sync, bottle2TestHearts, type Bottle2Chat, type Bottle2Seat, type Bottle2State } from "@/lib/bottle2Sync";
import { GIFTS2, giftById, giftSrc, type Gift2Tab } from "./gifts2";
import { demoEngine, type Engine } from "./demoEngine";

// Butulka v2 — a new game, separate from the old bottle game (own components, own database functions bottle2_*, own hearts).
// Stage 1: table with 12 seats, spinning the bottle, kiss / refuse, chat, gifts (Standard / Premium / New).

const words = {
  az: {
    title: "Butulka v2", table: "Masa", exit: "Çıx", spin: "Fırlat", spins: "fırladır", yourTurn: "Sənin növbən!", waitPlayers: "Oyunçular gözlənilir…",
    question: "öpüşəcəklər?", kiss: "Öp", refuse: "İmtina", kissed: "öpüşdülər", refused: "öpüşmədilər", joined: "masaya gəldi", left: "masadan getdi",
    chatPlaceholder: "Mesaj yaz…", giftFor: "üçün hədiyyə", standard: "Standart", premium: "Premium", new: "Yeni", noHearts: "Ürəyin çatmır", gone: "Oyunçu masadan gedib",
    fail: "Alınmadı, yenidən yoxla", sent: "Göndərildi!", demo: "Nümunə rejimi: digər oyunçular kompüterdir", test: "+1000 ❤ (sınaq)", tapToGift: "Hədiyyə üçün oyunçunun şəklinə vur",
    loading: "Masaya oturulur…", noSeat: "Masaya oturmaq alınmadı", retry: "Yenidən yoxla",
    giftMany: "nəfərə hədiyyə", everyone: "Hamısı", pickOne: "Kimə göndərək? Ən azı bir nəfər seç", total: "Cəmi",
  },
  en: {
    title: "Bottle v2", table: "Table", exit: "Exit", spin: "Spin", spins: "is spinning", yourTurn: "Your turn!", waitPlayers: "Waiting for players…",
    question: "will they kiss?", kiss: "Kiss", refuse: "Refuse", kissed: "kissed", refused: "did not kiss", joined: "joined the table", left: "left the table",
    chatPlaceholder: "Write a message…", giftFor: "gift for", standard: "Standard", premium: "Premium", new: "New", noHearts: "Not enough hearts", gone: "The player has left",
    fail: "Failed, try again", sent: "Sent!", demo: "Demo mode: the other players are computers", test: "+1000 ❤ (test)", tapToGift: "Tap a player's photo to send a gift",
    loading: "Taking a seat…", noSeat: "Could not take a seat", retry: "Try again",
    giftMany: "players: gift", everyone: "Everyone", pickOne: "Who gets it? Pick at least one player", total: "Total",
  },
};
type Words = typeof words.az;

const POLL_MS = 1500;
const SPIN_MS = 3500;

// Seat positions: 12 places on an oval; my own seat is always at the bottom.
function seatPos(seat: number, mySeat: number) {
  const deg = 90 + (seat - mySeat) * 30;
  const rad = (deg * Math.PI) / 180;
  return { x: 50 + 40 * Math.cos(rad), y: 50 + 38 * Math.sin(rad) };
}

function Avatar({ seat, big }: { seat: Bottle2Seat; big?: boolean }) {
  const letter = (seat.name ?? "?").trim().charAt(0).toUpperCase() || "?";
  return seat.avatar
    ? <img src={seat.avatar} alt="" className="h-full w-full rounded-full object-cover" draggable={false} />
    : <span className={`flex h-full w-full items-center justify-center rounded-full bg-[linear-gradient(135deg,#7C3AED,#0EA5E9)] font-bold text-white ${big ? "text-2xl" : "text-[4cqmin]"}`}>{letter}</span>;
}

function BottleArt() {
  return (
    <svg viewBox="0 0 40 120" className="h-full w-full drop-shadow-[0_6px_10px_rgba(0,0,0,0.45)]" aria-hidden="true">
      <defs>
        <linearGradient id="b2-glass" x1="0" x2="1">
          <stop offset="0" stopColor="#0F766E" /><stop offset="0.45" stopColor="#5EEAD4" /><stop offset="1" stopColor="#115E59" />
        </linearGradient>
      </defs>
      <rect x="15" y="2" width="10" height="8" rx="2" fill="#F59E0B" />
      <path d="M16 10h8v22c0 6 12 12 12 24v56a6 6 0 0 1-6 6H10a6 6 0 0 1-6-6V56c0-12 12-18 12-24Z" fill="url(#b2-glass)" stroke="#134E4A" strokeWidth="1.5" />
      <rect x="6" y="66" width="28" height="22" rx="3" fill="#F472B6" opacity="0.9" />
      <path d="M20 72c-3-4-8-1-6 3 1 3 6 6 6 6s5-3 6-6c2-4-3-7-6-3Z" fill="#FFFFFF" />
      <path d="M11 50c-2 10-2 40-1 58" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.55" />
    </svg>
  );
}

type Flight = { key: number; src: string; from: { x: number; y: number }; to: { x: number; y: number } };

function FlyingGift({ flight, onDone }: { flight: Flight; onDone: () => void }) {
  const [there, setThere] = useState(false);
  // onDone is a new function on every render of the game (it re-renders twice a second), so it is read from a ref:
  // with it in the effect's list the timer would restart every time and the gift would never land.
  const doneRef = useRef(onDone);
  doneRef.current = onDone;
  useEffect(() => {
    const raf = requestAnimationFrame(() => requestAnimationFrame(() => setThere(true)));
    const done = window.setTimeout(() => doneRef.current(), 1300);
    return () => { cancelAnimationFrame(raf); window.clearTimeout(done); };
  }, []);
  const at = there ? flight.to : flight.from;
  return (
    <img src={flight.src} alt="" className="pointer-events-none absolute z-30 h-[11cqmin] w-[11cqmin] -translate-x-1/2 -translate-y-1/2 transition-[left,top,transform] duration-[1100ms] ease-[cubic-bezier(0.3,0.7,0.3,1)]"
      style={{ left: `${at.x}%`, top: `${at.y}%`, transform: `translate(-50%,-50%) scale(${there ? 1 : 0.6})` }} />
  );
}

export function Bottle2Game({ locale, demo, onExit }: { locale: string; demo: boolean; onExit: () => void }) {
  const w: Words = locale === "az" ? words.az : words.en;
  const engine = useMemo<Engine>(() => demo ? demoEngine(locale === "az" ? "Sən" : "You") : {
    sync: bottle2Sync, spin: bottle2Spin, answer: bottle2Answer, say: bottle2Say, gift: bottle2GiftMany, leave: bottle2Leave, testHearts: bottle2TestHearts,
  }, [demo, locale]);
  const [state, setState] = useState<Bottle2State | null>(null);
  const [chat, setChat] = useState<Bottle2Chat[]>([]);
  const [joinFail, setJoinFail] = useState(false);
  const [joinTry, setJoinTry] = useState(0);
  const lastId = useRef(0);
  const clockSkew = useRef(0);
  const [nowTick, setNowTick] = useState(() => Date.now());
  const [draft, setDraft] = useState("");
  // The gift sheet: open with the tapped player chosen; more players can be added (one gift to each, paid for each).
  const [giftOpen, setGiftOpen] = useState(false);
  const [giftTo, setGiftTo] = useState<string[]>([]);
  const [giftTab, setGiftTab] = useState<Gift2Tab>("standard");
  const [giftNote, setGiftNote] = useState<string | null>(null);
  const [flights, setFlights] = useState<Flight[]>([]);
  const [badges, setBadges] = useState<Record<string, { src: string; until: number }>>({});
  const [pop, setPop] = useState<{ key: number; kissed: boolean } | null>(null);
  const [rotation, setRotation] = useState(0);
  const [spinAnim, setSpinAnim] = useState(false);
  const spunRound = useRef<string>("");
  const chatEnd = useRef<HTMLDivElement>(null);
  const firstSync = useRef(true);

  const me = state?.me ?? null;
  const seats = useMemo(() => state?.seats ?? [], [state?.seats]);
  const mySeat = seats.find((seat) => seat.id === me)?.seat ?? 0;
  const seatOf = useCallback((id: string | null | undefined) => seats.find((seat) => seat.id === id) ?? null, [seats]);
  const posOf = useCallback((id: string | null | undefined) => { const seat = seatOf(id); return seat ? seatPos(seat.seat, mySeat) : { x: 50, y: 50 }; }, [seatOf, mySeat]);

  // New chat lines: gifts fly from the sender to the receiver, a kiss result pops in the middle.
  const takeLines = useCallback((lines: Bottle2Chat[], positions: (id: string | null) => { x: number; y: number }) => {
    if (!lines.length) return;
    lastId.current = Math.max(lastId.current, ...lines.map((line) => line.id));
    setChat((old) => [...old, ...lines.filter((line) => !old.some((have) => have.id === line.id))].slice(-150));
    if (firstSync.current) return;
    for (const line of lines) {
      if (line.kind === "gift" && line.body && line.to) {
        const src = giftSrc(line.body);
        const to = line.to;
        setFlights((list) => [...list, { key: line.id, src, from: positions(line.from), to: positions(to) }]);
        window.setTimeout(() => setBadges((map) => ({ ...map, [to]: { src, until: Date.now() + 30000 } })), 1100);
      }
      if (line.kind === "kiss") setPop({ key: line.id, kissed: line.body === "yes" });
    }
  }, []);

  // Join a table, then ask the server for the table state every 1.5 s.
  useEffect(() => {
    let alive = true;
    let timer = 0;
    firstSync.current = true;
    lastId.current = 0;
    setChat([]);
    setJoinFail(false);
    const loop = async () => {
      const data = await engine.sync(lastId.current);
      if (!alive) return;
      if (data && data.table) {
        if (data.now) clockSkew.current = data.now - Date.now();
        setState(data);
        const list = data.seats ?? [];
        const mine = list.find((seat) => seat.id === data.me)?.seat ?? 0;
        takeLines(data.chat ?? [], (id) => { const seat = list.find((s) => s.id === id); return seat ? seatPos(seat.seat, mine) : { x: 50, y: 50 }; });
        firstSync.current = false;
      } else if (data && data.table === null && !demo) {
        // I lost my seat (e.g. the tab slept): sit down again.
        const table = await bottle2Join();
        if (!alive) return;
        if (!table) { setJoinFail(true); return; }
      }
      timer = window.setTimeout(loop, POLL_MS);
    };
    void (async () => {
      if (!demo) {
        const table = await bottle2Join();
        if (!alive) return;
        if (!table) { setJoinFail(true); return; }
      }
      void loop();
    })();
    return () => { alive = false; window.clearTimeout(timer); };
  }, [engine, demo, takeLines, joinTry]);

  // Leave the table when the page closes.
  useEffect(() => {
    if (demo) return;
    const bye = () => { void bottle2Leave(); };
    window.addEventListener("pagehide", bye);
    return () => window.removeEventListener("pagehide", bye);
  }, [demo]);

  useEffect(() => { const id = window.setInterval(() => setNowTick(Date.now()), 500); return () => window.clearInterval(id); }, []);
  useEffect(() => { chatEnd.current?.scrollIntoView({ block: "end" }); }, [chat.length]);
  useEffect(() => { if (!pop) return; const id = window.setTimeout(() => setPop(null), 2200); return () => window.clearTimeout(id); }, [pop]);

  // The bottle turns to the chosen player: several full turns, then stops pointing at them.
  const phase = state?.phase ?? "waiting";
  const roundKey = `${state?.round ?? 0}:${state?.target ?? ""}`;
  useEffect(() => {
    if (!state?.target || phase === "waiting") return;
    if (spunRound.current === roundKey) return;
    spunRound.current = roundKey;
    const to = posOf(state.target);
    const want = (Math.atan2(to.y - 50, to.x - 50) * 180) / Math.PI + 90;
    const fresh = phase === "spinning" && Date.now() + clockSkew.current - (state.phase_at ?? 0) < SPIN_MS - 500;
    setSpinAnim(fresh);
    setRotation((old) => {
      const base = old - (((old % 360) + 360) % 360);
      return fresh ? base + 360 * 5 + ((want % 360) + 360) % 360 : base + ((want % 360) + 360) % 360;
    });
  }, [phase, roundKey, state?.target, state?.phase_at, posOf]);

  const now = nowTick + clockSkew.current;
  const turnSeat = seatOf(state?.turn);
  const targetSeat = seatOf(state?.target);
  const myTurn = Boolean(me && state?.turn === me);
  const iAnswer = phase === "choice" && ((myTurn && state?.spinner_answer == null) || (state?.target === me && state?.target_answer == null));
  const waitLeft = phase === "waiting" && state?.phase_at ? Math.max(0, Math.ceil((state.phase_at + 20000 - now) / 1000)) : 0;
  const choiceLeft = phase === "choice" && state?.phase_at ? Math.max(0, Math.ceil((state.phase_at + 12000 - now) / 1000)) : 0;

  async function spin() { if (myTurn && phase === "waiting") await engine.spin(); }
  async function answer(kiss: boolean) { await engine.answer(kiss); }
  async function send(event: FormEvent) {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setDraft("");
    const ok = await engine.say(text);
    if (!ok) setDraft(text);
  }
  async function sendGift(id: string) {
    const to = giftTo.filter((who) => seats.some((seat) => seat.id === who));
    if (!to.length) return setGiftNote(w.pickOne);
    setGiftNote(null);
    const gift = giftById(id);
    if (gift && (state?.hearts ?? 0) < gift.price * to.length) return setGiftNote(w.noHearts);
    const result = await engine.gift(to, id);
    if (!result || result.error) return setGiftNote(result?.error === "hearts" ? w.noHearts : result?.error === "gone" ? w.gone : w.fail);
    if (typeof result.hearts === "number") setState((old) => (old ? { ...old, hearts: result.hearts } : old));
    setGiftNote(w.sent);
  }
  async function testHearts() {
    const hearts = await engine.testHearts?.();
    if (typeof hearts === "number") setState((old) => (old ? { ...old, hearts } : old));
  }
  async function exit() { if (!demo) await bottle2Leave(); onExit(); }

  const lineText = (line: Bottle2Chat) => {
    const from = line.from_name ?? "?";
    if (line.kind === "join") return `${from} ${w.joined}`;
    if (line.kind === "leave") return `${from} ${w.left}`;
    if (line.kind === "kiss") return `${from} ${line.body === "yes" ? "💋" : "🙅"} ${line.to_name ?? "?"} — ${line.body === "yes" ? w.kissed : w.refused}`;
    return null;
  };

  if (joinFail) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-[#120B24] text-white">
        <p>{w.noSeat}</p>
        <button onClick={() => setJoinTry((n) => n + 1)} className="rounded-lg bg-[#7C3AED] px-4 py-2 font-semibold">{w.retry}</button>
        <button onClick={onExit} className="text-sm text-white/70 underline">{w.exit}</button>
      </div>
    );
  }

  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-[radial-gradient(circle_at_30%_20%,#3B1D6E,#120B24_60%)] text-white md:flex-row">
      {/* Table */}
      <section className="relative flex min-h-0 flex-1 flex-col">
        <header className="flex h-12 shrink-0 items-center gap-2 px-3">
          <span className="flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 font-bold tabular-nums"><Heart size={16} fill="#F43F5E" stroke="none" />{state?.hearts ?? "…"}</span>
          {engine.testHearts && (demo || state) ? <button onClick={() => void testHearts()} className="whitespace-nowrap rounded-full bg-white/10 px-3 py-1 text-xs text-white/80 hover:bg-white/20">{w.test}</button> : null}
          <span className="ml-auto whitespace-nowrap text-sm text-white/70"><span className="hidden sm:inline">{w.title} · </span>{w.table} {state?.table ?? "…"}</span>
          <button onClick={() => void exit()} className="flex shrink-0 items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-sm hover:bg-white/20"><LogOut size={15} />{w.exit}</button>
        </header>
        {demo ? <p className="px-3 text-xs text-[#FDE68A]">{w.demo}</p> : null}
        <div className="flex min-h-0 flex-1 items-center justify-center p-2 [container-type:size]">
          <div className="relative [container-type:size]" style={{ width: "min(100cqw, 100cqh)", height: "min(100cqw, 100cqh)" }}>
            <div className="absolute inset-[9%] rounded-full bg-[radial-gradient(circle,#1E6B6B,#0E3B45_70%)] shadow-[inset_0_0_40px_rgba(0,0,0,0.5),0_0_0_6px_rgba(245,196,81,0.25)]" />
            {!state ? <p className="absolute inset-0 flex items-center justify-center text-white/70">{w.loading}</p> : null}
            {/* Bottle */}
            <button onClick={() => void spin()} disabled={!myTurn || phase !== "waiting"} aria-label={w.spin}
              className="absolute left-1/2 top-1/2 z-10 h-[30cqmin] w-[10cqmin] -translate-x-1/2 -translate-y-1/2 disabled:cursor-default">
              <span className="block h-full w-full" style={{ transform: `rotate(${rotation}deg)`, transition: spinAnim ? `transform ${SPIN_MS - 300}ms cubic-bezier(0.15,0.6,0.2,1)` : "none" }}><BottleArt /></span>
            </button>
            {/* Seats */}
            {seats.map((seat) => {
              const pos = seatPos(seat.seat, mySeat);
              const isTurn = seat.id === state?.turn;
              const isTarget = seat.id === state?.target && phase !== "waiting";
              const badge = badges[seat.id];
              const answered = phase === "choice" ? (isTurn ? state?.spinner_answer : isTarget ? state?.target_answer : null) : null;
              return (
                <button key={seat.id} onClick={() => { if (seat.id !== me) { setGiftTo([seat.id]); setGiftOpen(true); setGiftNote(null); } }} title={seat.name ?? ""}
                  className="absolute z-20 flex w-[16cqmin] -translate-x-1/2 -translate-y-1/2 flex-col items-center" style={{ left: `${pos.x}%`, top: `${pos.y}%` }}>
                  <span className={`relative block h-[13cqmin] w-[13cqmin] rounded-full p-[0.6cqmin] ${isTurn ? "bg-[#F5C451] shadow-[0_0_18px_#F5C451]" : isTarget ? "bg-[#F472B6] shadow-[0_0_18px_#F472B6]" : "bg-white/25"}`}>
                    <Avatar seat={seat} />
                    {badge && badge.until > nowTick ? <img src={badge.src} alt="" className="absolute -bottom-[1cqmin] -right-[1cqmin] h-[6cqmin] w-[6cqmin] drop-shadow" /> : null}
                    {answered != null ? <span className="absolute -left-[1cqmin] -top-[1cqmin] text-[5cqmin]">{answered ? "💋" : "🙅"}</span> : null}
                  </span>
                  <span className={`mt-[0.5cqmin] max-w-full truncate rounded-full px-[1.5cqmin] text-[3cqmin] font-semibold ${seat.id === me ? "bg-[#7C3AED]" : "bg-black/40"}`}>{seat.name ?? "?"}</span>
                </button>
              );
            })}
            {/* What happens now */}
            {state ? (
              <div className="pointer-events-none absolute inset-x-[22%] top-[63%] z-20 flex flex-col items-center gap-[1cqmin] text-center text-[3.4cqmin] font-semibold drop-shadow">
                {phase === "waiting" && seats.length < 2 ? <span>{w.waitPlayers}</span> : null}
                {phase === "waiting" && seats.length >= 2 && myTurn ? (
                  <button onClick={() => void spin()} className="pointer-events-auto rounded-full bg-[linear-gradient(180deg,#FBBF24,#F59E0B)] px-[4cqmin] py-[1.4cqmin] text-[4cqmin] font-extrabold text-[#3B1D00] shadow-lg active:scale-95">{w.spin} · {waitLeft}</button>
                ) : null}
                {phase === "waiting" && seats.length >= 2 && !myTurn && turnSeat ? <span>{turnSeat.name} {w.spins}…</span> : null}
                {phase === "choice" && turnSeat && targetSeat ? <span>{turnSeat.name} {locale === "az" ? "və" : "and"} {targetSeat.name} {w.question} · {choiceLeft}</span> : null}
                {iAnswer ? (
                  <span className="pointer-events-auto flex gap-[2cqmin]">
                    <button onClick={() => void answer(true)} className="rounded-full bg-[linear-gradient(180deg,#FB7185,#E11D48)] px-[4cqmin] py-[1.2cqmin] font-bold shadow-lg active:scale-95">💋 {w.kiss}</button>
                    <button onClick={() => void answer(false)} className="rounded-full bg-white/20 px-[4cqmin] py-[1.2cqmin] font-bold shadow-lg active:scale-95">{w.refuse}</button>
                  </span>
                ) : null}
              </div>
            ) : null}
            {pop ? <span key={pop.key} className="pointer-events-none absolute left-1/2 top-[38%] z-30 -translate-x-1/2 -translate-y-1/2 animate-[ping_1s_ease-out_1] text-[18cqmin]">{pop.kissed ? "💋" : "💔"}</span> : null}
            {flights.map((flight) => <FlyingGift key={flight.key} flight={flight} onDone={() => setFlights((list) => list.filter((f) => f.key !== flight.key))} />)}
          </div>
        </div>
      </section>

      {/* Chat */}
      <aside className="flex h-[38%] min-h-0 flex-col border-t border-white/10 bg-black/30 md:h-full md:w-[340px] md:border-l md:border-t-0">
        <div className="min-h-0 flex-1 space-y-1 overflow-y-auto p-3 text-sm [scrollbar-width:thin]">
          <p className="text-xs text-white/50">{w.tapToGift}</p>
          {chat.map((line) => {
            const sys = lineText(line);
            if (sys) return <p key={line.id} className={line.kind === "kiss" ? "text-[#FBCFE8]" : "text-xs text-white/50"}>{sys}</p>;
            if (line.kind === "gift") {
              return (
                <p key={line.id} className="flex items-center gap-1 text-[#FDE68A]">
                  <b>{line.from_name ?? "?"}</b> → <b>{line.to_name ?? "?"}</b>
                  {line.body ? <img src={giftSrc(line.body)} alt={giftById(line.body)?.emoji ?? ""} className="h-6 w-6" /> : null}
                </p>
              );
            }
            return <p key={line.id} className="break-words"><b className={line.from === me ? "text-[#C4B5FD]" : "text-[#67E8F9]"}>{line.from_name ?? "?"}:</b> {line.body}</p>;
          })}
          <div ref={chatEnd} />
        </div>
        <form onSubmit={(event) => void send(event)} className="flex shrink-0 gap-2 border-t border-white/10 p-2">
          <input value={draft} onChange={(event) => setDraft(event.target.value)} maxLength={300} placeholder={w.chatPlaceholder}
            className="min-w-0 flex-1 rounded-full bg-white/10 px-4 py-2 text-sm text-white outline-none placeholder:text-white/40 focus:bg-white/15" />
          <button type="submit" aria-label="Send" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#7C3AED] hover:bg-[#6D28D9]"><Send size={16} /></button>
        </form>
      </aside>

      {/* Gift sheet */}
      {giftOpen ? (() => {
        const others = seats.filter((seat) => seat.id !== me);
        const chosen = others.filter((seat) => giftTo.includes(seat.id));
        const one = chosen.length === 1 ? chosen[0] : null;
        const toggle = (id: string) => { setGiftNote(null); setGiftTo((list) => (list.includes(id) ? list.filter((who) => who !== id) : [...list, id])); };
        const all = others.length > 0 && chosen.length === others.length;
        return (
          <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 md:items-center" onClick={() => setGiftOpen(false)}>
            <div role="dialog" aria-modal="true" aria-label={one ? `${one.name} ${w.giftFor}` : `${chosen.length} ${w.giftMany}`} onClick={(event) => event.stopPropagation()}
              className="flex max-h-[85%] w-full max-w-[480px] flex-col rounded-t-2xl bg-[#1C1236] shadow-2xl md:rounded-2xl">
              <div className="flex items-center gap-3 border-b border-white/10 p-3">
                {one ? <span className="block h-10 w-10 shrink-0"><Avatar seat={one} big /></span> : null}
                <p className="min-w-0 flex-1 truncate font-semibold">{one ? `${one.name} ${w.giftFor}` : `${chosen.length} ${w.giftMany}`}</p>
                <span className="flex items-center gap-1 text-sm font-bold tabular-nums"><Heart size={14} fill="#F43F5E" stroke="none" />{state?.hearts ?? 0}</span>
                <button onClick={() => setGiftOpen(false)} aria-label="Close" className="rounded-full p-1 hover:bg-white/10"><X size={18} /></button>
              </div>
              {/* Receivers: tap to add or remove; "Everyone" picks the whole table */}
              <div className="flex items-center gap-2 overflow-x-auto overflow-y-hidden border-b border-white/10 px-3 pb-3 pt-2 [scrollbar-width:thin]">
                <button onClick={() => { setGiftNote(null); setGiftTo(all ? [] : others.map((seat) => seat.id)); }}
                  className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${all ? "bg-[#7C3AED]" : "bg-white/10 hover:bg-white/20"}`}>{w.everyone}</button>
                {others.map((seat) => {
                  const on = giftTo.includes(seat.id);
                  return (
                    <button key={seat.id} onClick={() => toggle(seat.id)} title={seat.name ?? ""} aria-pressed={on}
                      className={`relative block h-9 w-9 shrink-0 rounded-full p-[2px] ${on ? "bg-[#F5C451]" : "bg-white/15 opacity-60"}`}>
                      <Avatar seat={seat} />
                      {on ? <span className="absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#22C55E] text-[10px] font-bold">✓</span> : null}
                    </button>
                  );
                })}
              </div>
              <div className="flex gap-1 p-2">
                {(["standard", "premium", "new"] as const).map((tab) => (
                  <button key={tab} onClick={() => setGiftTab(tab)} className={`flex-1 rounded-lg py-1.5 text-sm font-semibold ${giftTab === tab ? "bg-[#7C3AED]" : "bg-white/5 text-white/70 hover:bg-white/10"}`}>{w[tab]} <span className="text-xs opacity-60">{GIFTS2.filter((gift) => gift.tab === tab).length}</span></button>
                ))}
              </div>
              {giftNote ? <p role="status" className="px-3 text-xs font-semibold text-[#FDE68A]">{giftNote}</p> : null}
              <ul className="grid min-h-0 flex-1 grid-cols-4 gap-2 overflow-y-auto p-3 [scrollbar-width:thin] sm:grid-cols-5">
                {GIFTS2.filter((gift) => gift.tab === giftTab).map((gift) => (
                  <li key={gift.id}>
                    <button onClick={() => void sendGift(gift.id)} title={chosen.length > 1 ? `${w.total}: ${gift.price * chosen.length}` : undefined}
                      className="flex w-full flex-col items-center gap-1 rounded-xl bg-white/5 p-2 transition-transform hover:-translate-y-0.5 hover:bg-white/10 active:scale-95">
                      <img src={giftSrc(gift.id)} alt={gift.emoji} className="h-10 w-10" />
                      <span className="flex items-center gap-0.5 text-xs font-bold tabular-nums"><Heart size={11} fill="#F43F5E" stroke="none" />{gift.price}{chosen.length > 1 ? <span className="font-normal opacity-60">×{chosen.length}</span> : null}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        );
      })() : null}
    </div>
  );
}
