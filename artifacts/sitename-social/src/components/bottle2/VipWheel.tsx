"use client";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { bottleDayWheelSpin, bottleDayWheelState, type DayWheelState } from "@/lib/bottle2Sync";
import { useTranslation } from "@/i18n/useTranslation";
import { playSfx } from "./sound";
// Georgian next to the Azerbaijani text: L(az, ka) gives the Georgian one when the site is in Georgian, otherwise the Azerbaijani one.
const useKa = () => { const { locale } = useTranslation(); return (az: string, ka: string) => (locale === "ka" ? ka : az); };

// Daily wheel of Butulka v2 (paket-TZ), the look of the v1 wheel. From 13:00 to 18:00 (Baku) anybody who sits at a v2 table for 2.5 hours in total
// gets one spin a day, valid until midnight. The server counts the time and draws the prize; this only shows it.
// Sectors clockwise from the top, the same order as on the server.
const PRIZES: { n: number; gem?: boolean }[] = [{ n: 3000 }, { n: 3500 }, { n: 3000, gem: true }, { n: 4000 }, { n: 5000 }, { n: 6000 }, { n: 7000 }, { n: 5000, gem: true }, { n: 8000 }, { n: 10000 }];
const STEP = 360 / PRIZES.length;
const SPIN_MS = 4500;

// A red gift box with a gold ribbon and bow. The lid lifts a little when the spin is ready.
function GiftBox({ ready }: { ready: boolean }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 64 64" className="h-full w-full overflow-visible" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#7F1D1D" /><stop offset=".5" stopColor="#EF4444" /><stop offset="1" stopColor="#6B0F0F" /></linearGradient>
        <linearGradient id={`${id}l`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F87171" /><stop offset="1" stopColor="#B91C1C" /></linearGradient>
        <linearGradient id={`${id}r`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#B7791F" /><stop offset=".45" stopColor="#FDE68A" /><stop offset=".6" stopColor="#F6C445" /><stop offset="1" stopColor="#A16207" /></linearGradient>
        <linearGradient id={`${id}v`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FDE68A" /><stop offset="1" stopColor="#B7791F" /></linearGradient>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".25" stopColor="#fff" stopOpacity=".35" /><stop offset=".45" stopColor="#fff" stopOpacity="0" /></linearGradient>
      </defs>
      <rect x="10" y="30" width="44" height="28" rx="3" fill={`url(#${id}b)`} />
      <rect x="10" y="30" width="44" height="6" fill="#000" opacity=".18" />
      <rect x="28" y="30" width="8" height="28" fill={`url(#${id}r)`} />
      <rect x="10" y="30" width="44" height="28" rx="3" fill={`url(#${id}s)`} />
      <g className={ready ? "motion-safe:animate-[vipgift-lid_1.2s_ease-in-out_infinite]" : undefined} style={{ transformBox: "fill-box", transformOrigin: "50% 100%" }}>
        <rect x="7" y="21" width="50" height="11" rx="3" fill={`url(#${id}l)`} />
        <rect x="7" y="21" width="50" height="3" rx="2" fill="#fff" opacity=".35" />
        <rect x="27" y="21" width="10" height="11" fill={`url(#${id}v)`} />
        <path d="M32 22 C22 6 8 10 14 19 C17 23 26 23 32 22Z" fill={`url(#${id}v)`} stroke="rgba(0,0,0,0.2)" strokeWidth=".8" />
        <path d="M32 22 C42 6 56 10 50 19 C47 23 38 23 32 22Z" fill={`url(#${id}v)`} stroke="rgba(0,0,0,0.2)" strokeWidth=".8" />
        <path d="M20 14 C24 13 28 17 30 20" stroke="#fff" strokeOpacity=".55" strokeWidth="1.5" fill="none" strokeLinecap="round" />
        <path d="M44 14 C40 13 36 17 34 20" stroke="#000" strokeOpacity=".2" strokeWidth="1.5" fill="none" strokeLinecap="round" />
        <path d="M30 22 L25 31 L29 30 Z M34 22 L39 31 L35 30 Z" fill={`url(#${id}r)`} />
        <ellipse cx="32" cy="21" rx="4.5" ry="3.6" fill={`url(#${id}r)`} stroke="rgba(0,0,0,0.2)" strokeWidth=".8" />
        <ellipse cx="31" cy="20" rx="1.6" ry="1" fill="#fff" opacity=".6" />
      </g>
    </svg>
  );
}

// The wheel: green sectors in a gold rim with blinking lamps, a gold arrow on the left. Sector i is centred at i * STEP degrees clockwise from the top.
const R = 150;
const at = (r: number, deg: number) => [r * Math.cos(((deg - 90) * Math.PI) / 180), r * Math.sin(((deg - 90) * Math.PI) / 180)];
function sector(i: number) {
  const [x0, y0] = at(R, (i - 0.5) * STEP);
  const [x1, y1] = at(R, (i + 0.5) * STEP);
  return `M0 0L${x0.toFixed(2)} ${y0.toFixed(2)}A${R} ${R} 0 0 1 ${x1.toFixed(2)} ${y1.toFixed(2)}Z`;
}
const HEART = "M0 6 C-10 -2 -12 -10 -6 -13 C-3 -14.5 -1 -13 0 -10.5 C1 -13 3 -14.5 6 -13 C12 -10 10 -2 0 6Z";
function Heart({ x, y, s, fill }: { x: number; y: number; s: number; fill: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d={HEART} fill={fill} stroke="#7F1D1D" strokeWidth="0.9" />
      <ellipse cx="-4.5" cy="-9" rx="2.2" ry="1.4" fill="#fff" opacity=".75" />
    </g>
  );
}
function hearts(prize: number, fill: string) {
  if (prize >= 8000) return <><Heart x={-11} y={-104} s={1.05} fill={fill} /><Heart x={11} y={-104} s={1.05} fill={fill} /><Heart x={0} y={-116} s={1.1} fill={fill} /></>;
  if (prize >= 5000) return <><Heart x={-8} y={-108} s={1.05} fill={fill} /><Heart x={8} y={-108} s={1.05} fill={fill} /></>;
  return <Heart x={0} y={-108} s={1.3} fill={fill} />;
}

// A violet cut crystal for the two crystal sectors.
function Gem({ y, s }: { y: number; s: number }) {
  return (
    <g transform={`translate(0 ${y}) scale(${s})`}>
      <path d="M-9 -8 H9 L15 0 L0 16 L-15 0 Z" fill="#7C3AED" /><path d="M-9 -8 L-15 0 H-5 Z M9 -8 L15 0 H5 Z" fill="#A855F7" /><path d="M-9 -8 H9 L5 0 H-5 Z" fill="#DDD6FE" /><path d="M-5 0 H5 L0 16 Z" fill="#A78BFA" />
      <path d="M-9 -8 H9 L15 0 L0 16 L-15 0 Z M-15 0 H15" fill="none" stroke="#FDE68A" strokeWidth="1.4" strokeLinejoin="round" />
    </g>
  );
}

export function VipWheel({ online, wide, onHearts, onCrystals }: { online: boolean; wide: boolean; onHearts: (hearts: number) => void; onCrystals: (crystals: number) => void }) {
  const L = useKa();
  const [state, setState] = useState<DayWheelState | null>(null);
  const [open, setOpen] = useState(false);
  const [turn, setTurn] = useState(0);
  const [busy, setBusy] = useState(false);
  const [won, setWon] = useState<{ n: number; gem: boolean } | null>(null);
  const [note, setNote] = useState("");

  // The server says when to ask again: once a minute while the time is being counted, otherwise at the next 13:00 or midnight.
  const timer = useRef(0);
  const last = useRef(0);
  const live = useRef(false);
  const pull = useCallback(async () => {
    window.clearTimeout(timer.current);
    last.current = Date.now();
    const value = await bottleDayWheelState();
    if (!live.current) return;
    if (value) setState(value);
    window.clearTimeout(timer.current);
    // Up to 20 s of spread, so that everybody does not ask in the same second at 13:00.
    timer.current = window.setTimeout(() => void pull(), !value || value.next <= 60 ? 60000 : value.next * 1000 + Math.random() * 20000);
  }, []);
  useEffect(() => {
    if (!online) return undefined;
    live.current = true;
    void pull();
    // A sleeping phone stops the timers: ask again when the game is back on the screen.
    const wake = () => { if (document.visibilityState === "visible" && Date.now() - last.current > 60000) void pull(); };
    document.addEventListener("visibilitychange", wake);
    return () => { live.current = false; window.clearTimeout(timer.current); document.removeEventListener("visibilitychange", wake); };
  }, [online, pull]);

  if (!online || !state) return null;
  // 13:00 – 18:00 for everybody; after 18:00 only for those who have collected the time and have not spun yet.
  const ready = !state.spun && state.secs >= state.need;
  const box = !state.spun && (state.open || ready);
  if (!box && !open) return null;
  const minutes = Math.floor(state.secs / 60);
  const needMin = Math.round(state.need / 60);

  const hint = ready ? L("Çarx hazırdır", "ბორბალი მზადაა") : `${L("Gündəlik çarx", "ყოველდღიური ბორბალი")}: ${minutes}/${needMin} ${L("dəq", "წთ")}`;

  const spin = async () => {
    if (busy || !ready) return;
    setBusy(true);
    setWon(null);
    setNote("");
    playSfx("roulette_spin");
    const res = await bottleDayWheelSpin();
    if (!res || res.sector === undefined || res.prize === undefined) {
      setBusy(false);
      setNote(res?.error === "done" ? L("Bu gün artıq fırlatmısan.", "დღეს უკვე დაატრიალე.") : res?.error === "time" ? L("Hələ 2 saat 30 dəqiqə dolmayıb.", "2 საათი და 30 წუთი ჯერ არ გასულა.") : res?.error === "ban" ? L("Blokda olanlar fırlada bilməz.", "დაბლოკილებს დატრიალება არ შეუძლიათ.") : L("Alınmadı, bir az sonra yenə yoxla.", "ვერ მოხერხდა, ცოტა ხანში სცადე."));
      void pull();
      return;
    }
    const sector = res.sector;
    setTurn((current) => current - (current % 360) + 5 * 360 + ((270 - sector * STEP + 360) % 360));
    window.setTimeout(() => {
      const gem = res.kind === "crystals";
      setWon({ n: res.prize ?? 0, gem });
      if (gem) { if (typeof res.crystals === "number") onCrystals(res.crystals); } else if (typeof res.hearts === "number") onHearts(res.hearts);
      if (gem || (res.prize ?? 0) >= 7000) { playSfx("jackpot_fanfare"); playSfx("jackpot_coins"); } else playSfx("roulette_reward");
      setBusy(false);
      setState((value) => (value ? { ...value, spun: true, prize: res.prize ?? null, kind: res.kind ?? null } : value));
    }, SPIN_MS + 100);
  };

  return (
    <>
      {box ? (
        // A gift box next to the balance (under it on a wide table). It sways while the time is collecting and shakes and glows when the spin is ready; the minutes are in the window.
        <button type="button" onClick={() => { setWon(null); setNote(""); setOpen(true); }} aria-label={hint} title={hint}
          className={`relative flex shrink-0 items-center justify-center ${wide ? "h-[min(44px,8cqmin)] w-[min(44px,8cqmin)]" : "h-[7cqmin] max-h-9 w-[7cqmin] max-w-9"}`}>
          {ready ? <span aria-hidden="true" className="absolute -inset-1.5 rounded-full bg-[radial-gradient(circle,rgba(253,224,71,0.55),transparent_70%)] motion-safe:animate-[vipgift-glow_1.2s_ease-in-out_infinite]" /> : null}
          <span className={`relative block h-full w-full origin-[50%_90%] drop-shadow-[0_3px_3px_rgba(0,0,0,0.4)] ${ready ? "motion-safe:animate-[vipgift-shake_1.2s_ease-in-out_infinite]" : "motion-safe:animate-[vipgift-sway_3s_ease-in-out_infinite]"}`}><GiftBox ready={ready} /></span>
          {ready ? <>
            <span aria-hidden="true" className="absolute -left-1 top-0 text-[10px] motion-safe:animate-[vipgift-twinkle_1.2s_ease-in-out_infinite]">✨</span>
            <span aria-hidden="true" className="absolute -right-1 top-1.5 text-[10px] motion-safe:animate-[vipgift-twinkle_1.2s_ease-in-out_0.4s_infinite]">✨</span>
            <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[linear-gradient(135deg,#F59E0B,#EC4899)] px-1 text-[8px] font-black leading-[12px] text-white shadow">{L("Aç!", "გახსენი!")}</span>
          </> : null}
        </button>
      ) : null}
      {open ? createPortal(
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/60 p-4" onClick={() => { if (!busy) setOpen(false); }}>
          <div role="dialog" aria-modal="true" aria-label={L("Gündəlik çarx", "ყოველდღიური ბორბალი")} onClick={(event) => event.stopPropagation()}
            className="w-full max-w-[340px] rounded-3xl bg-[rgba(17,24,39,0.88)] p-5 text-center text-white shadow-2xl">
            <p className="text-lg font-extrabold">🎁 {L("Gündəlik çarx", "ყოველდღიური ბორბალი")}</p>
            <p className="mt-1 text-[12px] opacity-80">{L("Hər gün 13:00 – 18:00 arası masada 2 saat 30 dəqiqə otur, 00:00-a qədər bir dəfə fırlat: 10 000 ❤ və ya 5 000 💎-dək qazan.", "ყოველდღე 13:00 – 18:00 (ბაქოს დროით) მაგიდასთან 2 საათი და 30 წუთი იჯექი და 00:00-მდე ერთხელ დაატრიალე: მოიგე 10 000 ❤ ან 5 000 💎-მდე.")}</p>
            <div className="relative mx-auto mt-3 aspect-square w-[min(280px,78vw)]">
              <svg viewBox="-185 -185 370 370" className="h-full w-full drop-shadow-[0_8px_14px_rgba(0,0,0,0.5)]" aria-hidden="true">
                <defs>
                  <radialGradient id="vw-rim" r=".5"><stop offset=".80" stopColor="#FFE27A" /><stop offset=".88" stopColor="#F5B301" /><stop offset=".95" stopColor="#D98A00" /><stop offset="1" stopColor="#A86200" /></radialGradient>
                  <radialGradient id="vw-a" r=".5"><stop offset=".15" stopColor="#4FE3CC" /><stop offset="1" stopColor="#11A08D" /></radialGradient>
                  <radialGradient id="vw-b" r=".5"><stop offset=".15" stopColor="#22BFA9" /><stop offset="1" stopColor="#0B7C6D" /></radialGradient>
                  <radialGradient id="vw-p" r=".5"><stop offset=".15" stopColor="#A78BFA" /><stop offset="1" stopColor="#5B21B6" /></radialGradient>
                  <radialGradient id="vw-j" r=".5"><stop offset=".15" stopColor="#FFF3B0" /><stop offset="1" stopColor="#F5B301" /></radialGradient>
                  <linearGradient id="vw-hr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FF7A6B" /><stop offset="1" stopColor="#D3261A" /></linearGradient>
                  <linearGradient id="vw-hg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FF5C8A" /><stop offset="1" stopColor="#B8123E" /></linearGradient>
                  <radialGradient id="vw-hub" r=".5"><stop offset="0" stopColor="#FFFFFF" /><stop offset=".7" stopColor="#E5E7EB" /><stop offset="1" stopColor="#9CA3AF" /></radialGradient>
                </defs>
                <circle r="180" fill="url(#vw-rim)" />
                <circle r="172" fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth="2" />
                {Array.from({ length: 24 }, (_, i) => { const [x, y] = at(164, i * 15); return <circle key={i} cx={x} cy={y} r="4.2" fill={i % 2 ? "#FFFBEB" : "#FDE047"} className={i % 2 ? "motion-safe:animate-[vipwheel-lamp_0.9s_steps(1)_infinite]" : "motion-safe:animate-[vipwheel-lamp_0.9s_steps(1)_0.45s_infinite]"} />; })}
                <circle r="153" fill="#0A6E5F" />
                <g style={{ transform: `rotate(${turn}deg)`, transition: busy ? `transform ${SPIN_MS}ms cubic-bezier(0.17,0.67,0.12,0.99)` : "none" }}>
                  {PRIZES.map(({ n: prize, gem }, i) => {
                    const gold = prize === 10000;
                    const [x0, y0] = at(R, (i - 0.5) * STEP);
                    return (
                      <g key={i}>
                        <path d={sector(i)} fill={`url(#vw-${gold ? "j" : gem ? "p" : i % 2 ? "a" : "b"})`} stroke="#0A6E5F" strokeWidth="2" />
                        <line x1="0" y1="0" x2={x0} y2={y0} stroke="#7FF0D8" strokeOpacity=".35" strokeWidth="1" />
                        <g transform={`rotate(${i * STEP})`}>
                          {gem ? <Gem y={-110} s={1.15} /> : hearts(prize, gold ? "url(#vw-hg)" : "url(#vw-hr)")}
                          <text y="-83" textAnchor="middle" fontSize={gold ? 12.5 : 14} fontWeight="900" fill={gold ? "#7C2D12" : "#fff"} stroke={gold ? "#FFF7D6" : gem ? "#3B0764" : "#0A5E52"} strokeWidth="3" paintOrder="stroke" fontFamily="'Arial Black',Arial,sans-serif">{prize.toLocaleString("ru-RU")}</text>
                        </g>
                      </g>
                    );
                  })}
                </g>
                <circle r="30" fill="url(#vw-rim)" />
                <circle r="23" fill="#F59E0B" />
                <path d="M0 12 C-17 0 -20 -12 -10 -17 C-5 -19 -1 -16 0 -12 C1 -16 5 -19 10 -17 C20 -12 17 0 0 12Z" fill="url(#vw-hub)" stroke="#9CA3AF" />
              </svg>
              <svg viewBox="0 0 70 60" aria-hidden="true" className="absolute left-[-4%] top-1/2 h-[17%] w-[20%] -translate-y-1/2 rotate-180 drop-shadow-[0_3px_3px_rgba(0,0,0,0.5)]">
                <defs><linearGradient id="vw-ar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFE27A" /><stop offset=".55" stopColor="#F5A300" /><stop offset="1" stopColor="#B86E00" /></linearGradient></defs>
                <path d="M4 30 L30 6 L30 18 L66 18 L66 42 L30 42 L30 54 Z" fill="url(#vw-ar)" stroke="#8A4B00" strokeWidth="2.5" strokeLinejoin="round" />
                <path d="M12 30 L30 13 L30 22 L62 22" fill="none" stroke="#FFF7D6" strokeWidth="2" strokeOpacity=".7" />
              </svg>
            </div>
            {won !== null ? (
              <p className="mt-3 text-3xl font-extrabold text-[#FDE047]">+{won.n.toLocaleString("ru-RU")} {won.gem ? "💎" : "❤"}</p>
            ) : state.spun ? (
              <p className="mt-3 text-sm font-bold">{L("Bu gün artıq fırlatmısan", "დღეს უკვე დაატრიალე")}{state.prize ? `: +${state.prize.toLocaleString("ru-RU")} ${state.kind === "crystals" ? "💎" : "❤"}` : ""}. {L("Sabah yenə!", "ხვალ ისევ!")}</p>
            ) : !ready ? (
              <div className="mt-3">
                <div className="h-2.5 overflow-hidden rounded-full bg-white/20"><div className="h-full rounded-full bg-[#F59E0B]" style={{ width: `${Math.min(100, (state.secs / state.need) * 100)}%` }} /></div>
                <p className="mt-1 text-[12px]">{minutes} / {needMin} {L("dəqiqə (13:00 – 18:00, masada)", "წუთი (13:00 – 18:00, მაგიდასთან)")}</p>
              </div>
            ) : null}
            {note ? <p className="mt-2 text-[12px] font-bold text-[#FCA5A5]">{note}</p> : null}
            <div className="mt-4 flex gap-2">
              <button type="button" onClick={() => setOpen(false)} disabled={busy} className="flex-1 rounded-full bg-white/15 py-2.5 text-sm font-bold disabled:opacity-50">{L("Bağla", "დახურვა")}</button>
              {ready && won === null ? <button type="button" onClick={() => void spin()} disabled={busy} className="flex-1 rounded-lg bg-[#8CC63F] py-2.5 text-base font-bold shadow-[0_3px_0_#5E8F22] hover:brightness-110 disabled:opacity-60">{busy ? L("Fırlanır…", "ტრიალებს…") : L("Fırlat!", "დაატრიალე!")}</button> : null}
            </div>
          </div>
        </div>,
        document.body,
      ) : null}
    </>
  );
}
