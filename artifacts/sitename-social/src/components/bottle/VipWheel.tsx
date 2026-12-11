"use client";
import { useCallback, useEffect, useId, useState } from "react";
import { createPortal } from "react-dom";
import { bottleVipWheelSpin, bottleVipWheelState, type VipWheelState } from "@/lib/bottleSync";
import { playSfx } from "./sound";

// VIP+ daily wheel (paket-OW). After 20:00 (Baku) a VIP+ player who has sat at a table for 2 hours in total
// gets one spin a day for 3 000 – 10 000 hearts. The server counts the time and draws the prize; this only shows it.
// Sectors clockwise from the top, the same order as on the server.
const PRIZES = [3000, 3500, 4000, 5000, 6000, 7000, 8000, 10000];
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

// The wheel: green sectors in a gold rim with blinking lamps, a gold arrow on the left. Sector i is centred at i * 45° clockwise from the top.
const R = 150;
const at = (r: number, deg: number) => [r * Math.cos(((deg - 90) * Math.PI) / 180), r * Math.sin(((deg - 90) * Math.PI) / 180)];
function sector(i: number) {
  const [x0, y0] = at(R, i * 45 - 22.5);
  const [x1, y1] = at(R, i * 45 + 22.5);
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

export function VipWheel({ online, isPlus, wide, onHearts }: { online: boolean; isPlus: boolean; wide: boolean; onHearts: (hearts: number) => void }) {
  const [state, setState] = useState<VipWheelState | null>(null);
  const [open, setOpen] = useState(false);
  const [turn, setTurn] = useState(0);
  const [busy, setBusy] = useState(false);
  const [won, setWon] = useState<number | null>(null);
  const [note, setNote] = useState("");

  const pull = useCallback(() => { void bottleVipWheelState().then((value) => { if (value) setState(value); }); }, []);
  useEffect(() => {
    if (!online || !isPlus) return undefined;
    pull();
    const timer = window.setInterval(pull, 60000);
    return () => window.clearInterval(timer);
  }, [online, isPlus, pull]);

  if (!online || !isPlus || !state || !state.plus) return null;
  const ready = state.evening && !state.spun && state.secs >= state.need;
  const showButton = (state.evening && !state.spun) || open;
  if (!showButton) return null;
  const minutes = Math.floor(state.secs / 60);
  const needMin = Math.round(state.need / 60);

  const spin = async () => {
    if (busy || !ready) return;
    setBusy(true);
    setWon(null);
    setNote("");
    playSfx("roulette_spin");
    const res = await bottleVipWheelSpin();
    if (!res || res.sector === undefined || res.prize === undefined) {
      setBusy(false);
      setNote(res?.error === "done" ? "Bu gün artıq fırlatmısan." : res?.error === "time" ? "Hələ 2 saat dolmayıb." : res?.error === "ban" ? "Blokda olanlar fırlada bilməz." : "Alınmadı, bir az sonra yenə yoxla.");
      pull();
      return;
    }
    const sector = res.sector;
    setTurn((current) => current - (current % 360) + 5 * 360 + ((270 - sector * 45 + 360) % 360));
    window.setTimeout(() => {
      setWon(res.prize ?? 0);
      if (typeof res.hearts === "number") onHearts(res.hearts);
      if ((res.prize ?? 0) >= 7000) { playSfx("jackpot_fanfare"); playSfx("jackpot_coins"); } else playSfx("roulette_reward");
      setBusy(false);
      setState((value) => (value ? { ...value, spun: true, prize: res.prize ?? null } : value));
    }, SPIN_MS + 100);
  };

  return (
    <>
      {state.evening && !state.spun ? (
        // A gift box next to the balance (under it on a wide table). It sways while the time is collecting and shakes and glows when the spin is ready; the minutes are in the window.
        <button type="button" onClick={() => setOpen(true)} aria-label={ready ? "VIP+ çarx hazırdır" : `VIP+ çarx: ${minutes}/${needMin} dəq`} title={ready ? "VIP+ çarx hazırdır" : `VIP+ çarx: ${minutes}/${needMin} dəq`}
          className={`relative flex shrink-0 items-center justify-center ${wide ? "h-[min(44px,8cqmin)] w-[min(44px,8cqmin)]" : "h-[7cqmin] max-h-9 w-[7cqmin] max-w-9"}`}>
          {ready ? <span aria-hidden="true" className="absolute -inset-1.5 rounded-full bg-[radial-gradient(circle,rgba(253,224,71,0.55),transparent_70%)] motion-safe:animate-[vipgift-glow_1.2s_ease-in-out_infinite]" /> : null}
          <span className={`relative block h-full w-full origin-[50%_90%] drop-shadow-[0_3px_3px_rgba(0,0,0,0.4)] ${ready ? "motion-safe:animate-[vipgift-shake_1.2s_ease-in-out_infinite]" : "motion-safe:animate-[vipgift-sway_3s_ease-in-out_infinite]"}`}><GiftBox ready={ready} /></span>
          {ready ? <>
            <span aria-hidden="true" className="absolute -left-1 top-0 text-[10px] motion-safe:animate-[vipgift-twinkle_1.2s_ease-in-out_infinite]">✨</span>
            <span aria-hidden="true" className="absolute -right-1 top-1.5 text-[10px] motion-safe:animate-[vipgift-twinkle_1.2s_ease-in-out_0.4s_infinite]">✨</span>
            <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[linear-gradient(135deg,#F59E0B,#EC4899)] px-1 text-[8px] font-black leading-[12px] text-white shadow">Aç!</span>
          </> : null}
        </button>
      ) : null}
      {open ? createPortal(
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/60 p-4" onClick={() => { if (!busy) setOpen(false); }}>
          <div role="dialog" aria-modal="true" aria-label="VIP+ gündəlik çarx" onClick={(event) => event.stopPropagation()}
            className="w-full max-w-[340px] rounded-3xl bg-[rgba(17,24,39,0.88)] p-5 text-center text-white shadow-2xl">
            <p className="text-lg font-extrabold">👑 VIP+ gündəlik çarx</p>
            <p className="mt-1 text-[12px] opacity-80">Hər gün 20:00-dan sonra masada 2 saat otur — gündə bir dəfə 3 000 – 10 000 ❤ qazan.</p>
            <div className="relative mx-auto mt-3 aspect-square w-[min(280px,78vw)]">
              <svg viewBox="-185 -185 370 370" className="h-full w-full drop-shadow-[0_8px_14px_rgba(0,0,0,0.5)]" aria-hidden="true">
                <defs>
                  <radialGradient id="vw-rim" r=".5"><stop offset=".80" stopColor="#FFE27A" /><stop offset=".88" stopColor="#F5B301" /><stop offset=".95" stopColor="#D98A00" /><stop offset="1" stopColor="#A86200" /></radialGradient>
                  <radialGradient id="vw-a" r=".5"><stop offset=".15" stopColor="#4FE3CC" /><stop offset="1" stopColor="#11A08D" /></radialGradient>
                  <radialGradient id="vw-b" r=".5"><stop offset=".15" stopColor="#22BFA9" /><stop offset="1" stopColor="#0B7C6D" /></radialGradient>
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
                  {PRIZES.map((prize, i) => {
                    const gold = prize === 10000;
                    const [x0, y0] = at(R, i * 45 - 22.5);
                    return (
                      <g key={prize}>
                        <path d={sector(i)} fill={`url(#vw-${gold ? "j" : i % 2 ? "a" : "b"})`} stroke="#0A6E5F" strokeWidth="2" />
                        <line x1="0" y1="0" x2={x0} y2={y0} stroke="#7FF0D8" strokeOpacity=".35" strokeWidth="1" />
                        <g transform={`rotate(${i * 45})`}>
                          {hearts(prize, gold ? "url(#vw-hg)" : "url(#vw-hr)")}
                          <text y="-74" textAnchor="middle" fontSize={gold ? 17 : 18} fontWeight="900" fill={gold ? "#7C2D12" : "#fff"} stroke={gold ? "#FFF7D6" : "#0A5E52"} strokeWidth="3" paintOrder="stroke" fontFamily="'Arial Black',Arial,sans-serif">{prize.toLocaleString("ru-RU")}</text>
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
              <p className="mt-3 text-3xl font-extrabold text-[#FDE047]">+{won.toLocaleString("ru-RU")} ❤</p>
            ) : state.spun ? (
              <p className="mt-3 text-sm font-bold">Bu gün artıq fırlatmısan{state.prize ? `: +${state.prize.toLocaleString("ru-RU")} ❤` : ""}. Sabah yenə!</p>
            ) : !ready ? (
              <div className="mt-3">
                <div className="h-2.5 overflow-hidden rounded-full bg-white/20"><div className="h-full rounded-full bg-[#F59E0B]" style={{ width: `${Math.min(100, (state.secs / state.need) * 100)}%` }} /></div>
                <p className="mt-1 text-[12px]">{minutes} / {needMin} dəqiqə (20:00-dan sonra masada)</p>
              </div>
            ) : null}
            {note ? <p className="mt-2 text-[12px] font-bold text-[#FCA5A5]">{note}</p> : null}
            <div className="mt-4 flex gap-2">
              <button type="button" onClick={() => setOpen(false)} disabled={busy} className="flex-1 rounded-full bg-white/15 py-2.5 text-sm font-bold disabled:opacity-50">Bağla</button>
              {ready && won === null ? <button type="button" onClick={() => void spin()} disabled={busy} className="flex-1 rounded-lg bg-[#8CC63F] py-2.5 text-base font-bold shadow-[0_3px_0_#5E8F22] hover:brightness-110 disabled:opacity-60">{busy ? "Fırlanır…" : "Fırlat!"}</button> : null}
            </div>
          </div>
        </div>,
        document.body,
      ) : null}
    </>
  );
}
