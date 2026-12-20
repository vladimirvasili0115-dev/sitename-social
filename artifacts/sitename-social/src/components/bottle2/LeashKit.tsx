"use client";
// "It xaltası" (DEMO): one player puts a dog collar on another; a metal leash runs from the owner's hand (bottom-right of
// the owner's photo) to the ring on the collar of the other photo. The collar costs 200 crystals; the leashed player gets free for
// 200 crystals or 400 hearts, anybody else frees him for 200 crystals. Only the look and the demo flow live here: no server calls yet.
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/i18n/useTranslation";

export const LEASH_PRICE_CRYSTALS = 200;
export const LEASH_FREE_CRYSTALS = 200; // the leashed player or anybody else
export const LEASH_FREE_HEARTS = 400; // only the leashed player frees himself with hearts
export const LEASH_TABLE_MAX = 3; // at most 3 collars at one table

export type Leash = { by: string; to: string; at: number };

// "It sümüyü" (DEMO): 50 crystals, thrown only at a leashed player: the bone flies (bigger than a gift) into the puppy's mouth
// with a hop, the puppy barks once and holds the bone for 1 minute; then the bone is gone.
export const BONE_PRICE_CRYSTALS = 50;
export const BONE_BARK_MS = 1000; // a bone: the puppy barks once
export const BONE_BARK_SHORT_MS = 1000; // a bone while it still holds one: it barks once
export const BONE_HOLD_MS = 60_000; // the bone stays in the mouth 1 minute
export const BONE_CHEW_EVERY_MS = 25_000; // all the time the player is leashed, every 25 s the puppy growls ("Mırr…"); with a bone it also chews it
const BONE_CHEW_MS = 2500;
// Where the puppy's mouth is on a photo (offset from the photo centre, in photo widths): the bone flies there.
export const DOG_MOUTH = { x: -0.21, y: 0.25 };
// The bone as a picture for the gift flight (it flies from the sender's photo like the tomato does).
const BONE_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><g transform="rotate(-35 32 32)"><g stroke="#A8895A" stroke-width="2.2" fill="#F5EDDA"><circle cx="14" cy="25" r="7"/><circle cx="14" cy="39" r="7"/><circle cx="50" cy="25" r="7"/><circle cx="50" cy="39" r="7"/><rect x="13" y="25" width="38" height="14" rx="5"/></g><g fill="#F5EDDA"><circle cx="14" cy="25" r="5.9"/><circle cx="14" cy="39" r="5.9"/><circle cx="50" cy="25" r="5.9"/><circle cx="50" cy="39" r="5.9"/><rect x="14" y="26.1" width="36" height="11.8" rx="4"/></g><path d="M20 29 H44" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".85"/></g></svg>';
export const BONE_URL = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(BONE_SVG)}`;
export function BoneIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs><linearGradient id="bone-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFFDF5" /><stop offset=".6" stopColor="#F1E6CC" /><stop offset="1" stopColor="#D6C29A" /></linearGradient></defs>
      <g transform="rotate(-35 32 32)">
        <g stroke="#A8895A" strokeWidth="2.2" fill="url(#bone-fill)">
          <circle cx="14" cy="25" r="7" /><circle cx="14" cy="39" r="7" /><circle cx="50" cy="25" r="7" /><circle cx="50" cy="39" r="7" />
          <rect x="13" y="25" width="38" height="14" rx="5" />
        </g>
        <g fill="url(#bone-fill)"><circle cx="14" cy="25" r="5.9" /><circle cx="14" cy="39" r="5.9" /><circle cx="50" cy="25" r="5.9" /><circle cx="50" cy="39" r="5.9" /><rect x="14" y="26.1" width="36" height="11.8" rx="4" /></g>
        <path d="M20 29 H44" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" opacity=".85" />
      </g>
    </svg>
  );
}
export type LeashTarget = { mode: "put" | "free"; id?: string; name?: string; avatar?: string; blocked?: string; self?: boolean };
// A seat in the table box: x / y in % of the box, dx in cqmin (the two kissing players stand off the centre), size in cqmin.
export type LeashSeat = { x: number; y: number; dx: number; size: number };

// The gallery tile picture: a red studded collar with a gold ring and a short chain.
export function CollarIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="clr-band" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#EF4444" /><stop offset=".55" stopColor="#B91C1C" /><stop offset="1" stopColor="#7F1D1D" /></linearGradient>
        <linearGradient id="clr-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FEF3C7" /><stop offset=".45" stopColor="#F5C542" /><stop offset="1" stopColor="#B45309" /></linearGradient>
      </defs>
      <ellipse cx="28" cy="30" rx="21" ry="13" fill="none" stroke="url(#clr-band)" strokeWidth="8" />
      {[[9, 25], [16, 39], [28, 43], [40, 39], [47, 25], [28, 17]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="2" fill="url(#clr-gold)" stroke="#92400E" strokeWidth=".5" />)}
      <circle cx="28" cy="47" r="4.2" fill="none" stroke="url(#clr-gold)" strokeWidth="2.4" />
      <path d="M31 50 Q44 58 56 50" fill="none" stroke="#9CA3AF" strokeWidth="3.4" strokeDasharray="4 2.4" strokeLinecap="round" />
      <path d="M31 50 Q44 58 56 50" fill="none" stroke="#F3F4F6" strokeWidth="1.1" strokeDasharray="4 2.4" strokeLinecap="round" />
      <ellipse cx="57" cy="46" rx="4.5" ry="6" fill="none" stroke="#78350F" strokeWidth="2.6" />
    </svg>
  );
}

// Where the leash ends on a leashed photo: the ring on the dog's collar (offset from the photo centre, in photo widths).
export const DOG_RING = { x: -0.21, y: 0.35 };

// The chained dog on a leashed photo: a sad puppy sitting in the lower-left corner, a red studded collar with the ring the
// leash hangs from; it blinks, its ears sway and a tear rolls while it waits to be freed.
// button: "Qurtul" for the leashed player, "Azad et" for the others (null: no button).
// fresh: the collar was just thrown on (not one that was already there): 3 s later the puppy laughs, lifts a hind leg and pees
// on the photo for 10 seconds (a yellow spot stays a moment), then sits as before.
export const PEE_DELAY_MS = 3000;
const PEE_MS = 10_000; // the puppy pees for 10 seconds
export function CollarOverlay({ button, onFree, fresh = false, boneAt, boneShort = false, onBark }: { button: string | null; onFree: () => void; fresh?: boolean; boneAt?: number; boneShort?: boolean; onBark?: (times: number) => void }) {
  const [chew, setChew] = useState(false);
  // the collar was just thrown on: the puppy barks twice ("Hav! Hav!", 2 s); onBark plays the two barks
  const [twice, setTwice] = useState(false);
  const barkSound = useRef(onBark);
  barkSound.current = onBark;
  const [pee, setPee] = useState(false);
  // a bone was thrown at this player (boneAt = when it landed): it hops into the puppy's mouth, the puppy barks for 3 s,
  // then holds the bone for 1 minute (it fades out at the end). A new bone starts all of it again.
  const [bark, setBark] = useState<number | null>(null);
  const [hold, setHold] = useState<number | null>(null);
  const [holdEnd, setHoldEnd] = useState(false);
  useEffect(() => {
    if (!boneAt) return undefined;
    const left = boneAt + BONE_HOLD_MS - Date.now();
    if (left <= 0) { setHold(null); setBark(null); return undefined; }
    const barkLeft = boneAt + (boneShort ? BONE_BARK_SHORT_MS : BONE_BARK_MS) - Date.now();
    setHold(boneAt); setHoldEnd(false); setBark(barkLeft > 0 ? boneAt : null);
    const timers = [
      window.setTimeout(() => setBark(null), Math.max(0, barkLeft)),
      window.setTimeout(() => setHoldEnd(true), Math.max(0, left - 800)),
      window.setTimeout(() => { setHold(null); setHoldEnd(false); }, left),
    ];
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [boneAt]); // eslint-disable-line react-hooks/exhaustive-deps
  // every minute while leashed, a puppy with no bone in its mouth barks once ("Hav!")
  const holdNow = useRef(hold);
  holdNow.current = hold;
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (holdNow.current) return;
      const at = Date.now();
      setBark(at); setTwice(false); barkSound.current?.(1);
      window.setTimeout(() => setBark((value) => (value === at ? null : value)), BONE_BARK_MS);
    }, 60_000);
    return () => window.clearInterval(timer);
  }, []);
  // while the player is leashed (this overlay is shown): every 25 s the puppy shows "Mırr… mırr…" for 2.5 s (no sound)
  useEffect(() => {
    let off = 0;
    const timer = window.setInterval(() => {
      setChew(true);
      window.clearTimeout(off);
      off = window.setTimeout(() => setChew(false), BONE_CHEW_MS);
    }, BONE_CHEW_EVERY_MS);
    return () => { window.clearInterval(timer); window.clearTimeout(off); };
  }, []);
  const [spot, setSpot] = useState(false);
  const freshAtMount = useRef(fresh);
  useEffect(() => {
    if (!freshAtMount.current) return undefined;
    const at = Date.now();
    setBark(at); setTwice(true); barkSound.current?.(2);
    const timers = [
      window.setTimeout(() => { setTwice(false); setBark((value) => (value === at ? null : value)); }, BONE_BARK_MS * 2),
      window.setTimeout(() => setPee(true), PEE_DELAY_MS),
      window.setTimeout(() => setSpot(true), PEE_DELAY_MS + 700),
      window.setTimeout(() => setPee(false), PEE_DELAY_MS + PEE_MS),
      window.setTimeout(() => setSpot(false), PEE_DELAY_MS + PEE_MS + 2500),
    ];
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, []);
  return (
    <div className="dog-pop pointer-events-none absolute left-0 top-0 z-[4] aspect-square w-full">
      {spot ? <span className="pee-spot absolute left-[44%] top-[44%] h-[24%] w-[30%] rounded-[50%] bg-[radial-gradient(ellipse_at_center,rgba(250,204,21,0.75),rgba(234,179,8,0.45)_55%,rgba(234,179,8,0)_75%)]" aria-hidden="true" /> : null}
      {bark ? <>
        <span key={`hav-${bark}`} className="dog-hav absolute left-[30%] top-[22%] whitespace-nowrap rounded-full bg-white px-[1.2cqmin] py-[0.2cqmin] text-[2.6cqmin] font-black text-[#7C2D12] shadow-[0_1px_4px_rgba(0,0,0,0.4)]" style={{ animationDuration: twice ? "2s" : "1s" }}>{twice ? "Hav! Hav!" : "Hav!"}</span>
      </> : null}
      {chew && !bark && !pee ? <span className="dog-hav absolute left-[30%] top-[22%] whitespace-nowrap rounded-full bg-white px-[1.2cqmin] py-[0.2cqmin] text-[2.6cqmin] font-black italic text-[#78350F] shadow-[0_1px_4px_rgba(0,0,0,0.4)]">Mırr… mırr…</span> : null}
      <svg viewBox="0 0 100 100" className={cn("absolute left-[-6%] top-[36%] h-[70%] w-[70%] overflow-visible", pee ? "dog-giggle" : bark ? "dog-bark" : chew && hold ? "dog-chew" : "dog-breathe")} aria-hidden="true">
        <defs>
          <radialGradient id="dog-fur" cx=".4" cy=".35" r=".7"><stop offset="0" stopColor="#E2A970" /><stop offset=".7" stopColor="#C0824A" /><stop offset="1" stopColor="#8E5A2E" /></radialGradient>
          <radialGradient id="dog-muzzle" cx=".5" cy=".4" r=".6"><stop offset="0" stopColor="#FFF1DC" /><stop offset="1" stopColor="#E9C79C" /></radialGradient>
          <linearGradient id="dog-ear" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7A4A24" /><stop offset="1" stopColor="#4A2A12" /></linearGradient>
          <linearGradient id="dog-band" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F87171" /><stop offset=".55" stopColor="#B91C1C" /><stop offset="1" stopColor="#7F1D1D" /></linearGradient>
          <linearGradient id="dog-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FEF3C7" /><stop offset=".45" stopColor="#F5C542" /><stop offset="1" stopColor="#B45309" /></linearGradient>
        </defs>
        <ellipse cx="50" cy="97" rx="32" ry="4" fill="rgba(0,0,0,0.3)" />
        {pee ? <>
          <path className="dog-leg-up" d="M66 84 C74 76 86 70 94 72 C98 74 97 80 92 81 C84 81 76 86 72 92 Z" fill="#B47A45" />
          <ellipse cx="95" cy="75.5" rx="4.2" ry="3.4" fill="#F3D2A6" />
        </> : null}
        {/* body and front legs */}
        <path d="M24 96 C20 74 30 60 50 60 C70 60 80 74 76 96 Z" fill="url(#dog-fur)" />
        <path d="M38 96 C36 80 42 68 50 68 C58 68 64 80 62 96 Z" fill="#F3D2A6" />
        <rect x="34" y="78" width="11" height="19" rx="5.5" fill="#C98B52" /><rect x="55" y="78" width="11" height="19" rx="5.5" fill="#C98B52" />
        <ellipse cx="39.5" cy="96" rx="7" ry="3.6" fill="#F3D2A6" /><ellipse cx="60.5" cy="96" rx="7" ry="3.6" fill="#F3D2A6" />
        {/* droopy ears (behind the head) */}
        <path className="dog-ear-l" d="M30 24 C16 26 13 48 20 60 C26 62 31 52 33 40 Z" fill="url(#dog-ear)" />
        <path className="dog-ear-r" d="M70 24 C84 26 87 48 80 60 C74 62 69 52 67 40 Z" fill="url(#dog-ear)" />
        {/* head */}
        <circle cx="50" cy="38" r="23" fill="url(#dog-fur)" />
        <ellipse cx="50" cy="50" rx="14" ry="10.5" fill="url(#dog-muzzle)" />
        {pee ? <>
          {/* laughing: eyes squeezed shut, a wide open mouth with the tongue out */}
          <path d="M34 36 Q41 29 48 36" fill="none" stroke="#2B1B12" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M52 36 Q59 29 66 36" fill="none" stroke="#2B1B12" strokeWidth="2.8" strokeLinecap="round" />
          <ellipse cx="33" cy="43" rx="4" ry="2.4" fill="#F87171" opacity=".45" /><ellipse cx="67" cy="43" rx="4" ry="2.4" fill="#F87171" opacity=".45" />
          <ellipse cx="50" cy="46" rx="4.8" ry="3.4" fill="#2B1B12" /><ellipse cx="48.6" cy="44.9" rx="1.5" ry=".9" fill="#fff" opacity=".6" />
          <path d="M41 51 Q50 64 59 51 Z" fill="#5B1A1A" stroke="#2B1B12" strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M45.5 56.5 Q50 62.5 54.5 56.5 Q50 54.5 45.5 56.5 Z" fill="#F472B6" />
        </> : <>
        {hold ? <>
          {/* happy with the bone: brows raised in an arch, shining eyes looking ahead, pink cheeks */}
          <path d="M34 25 Q40 19 46 24" fill="none" stroke="#5B3416" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M54 24 Q60 19 66 25" fill="none" stroke="#5B3416" strokeWidth="2.2" strokeLinecap="round" />
          <ellipse cx="41" cy="36" rx="6.4" ry="7" fill="#fff" /><ellipse cx="59" cy="36" rx="6.4" ry="7" fill="#fff" />
          <circle cx="41" cy="37" r="4.6" fill="#2B1B12" /><circle cx="59" cy="37" r="4.6" fill="#2B1B12" />
          <circle cx="42.6" cy="35" r="1.8" fill="#fff" /><circle cx="60.6" cy="35" r="1.8" fill="#fff" />
          <circle cx="39.6" cy="38.8" r=".9" fill="#fff" opacity=".85" /><circle cx="57.6" cy="38.8" r=".9" fill="#fff" opacity=".85" />
          <path d="M36 42.5 Q41 45.5 46 42.5" fill="none" stroke="#5B3416" strokeWidth="1.1" strokeLinecap="round" opacity=".55" />
          <path d="M54 42.5 Q59 45.5 64 42.5" fill="none" stroke="#5B3416" strokeWidth="1.1" strokeLinecap="round" opacity=".55" />
          <ellipse cx="32" cy="45" rx="4" ry="2.4" fill="#F87171" opacity=".5" /><ellipse cx="68" cy="45" rx="4" ry="2.4" fill="#F87171" opacity=".5" />
          <g className="dog-blink"><ellipse cx="41" cy="36" rx="6.8" ry="7.4" fill="#C0824A" /><ellipse cx="59" cy="36" rx="6.8" ry="7.4" fill="#C0824A" /></g>
        </> : <>
        {/* sad brows: the inner ends raised */}
        <path d="M33 27 Q39 27 45 23" fill="none" stroke="#5B3416" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M67 27 Q61 27 55 23" fill="none" stroke="#5B3416" strokeWidth="2.2" strokeLinecap="round" />
        {/* big wet eyes looking up */}
        <ellipse cx="41" cy="36" rx="6.4" ry="7.4" fill="#fff" /><ellipse cx="59" cy="36" rx="6.4" ry="7.4" fill="#fff" />
        <circle cx="41.5" cy="34.5" r="4.9" fill="#2B1B12" /><circle cx="58.5" cy="34.5" r="4.9" fill="#2B1B12" />
        <circle cx="43" cy="32.6" r="1.7" fill="#fff" /><circle cx="60" cy="32.6" r="1.7" fill="#fff" />
        <circle cx="40" cy="36.6" r=".8" fill="#fff" opacity=".8" /><circle cx="57" cy="36.6" r=".8" fill="#fff" opacity=".8" />
        <path d="M35.5 41.5 Q41 44 46.5 41.5" fill="none" stroke="#93C5FD" strokeWidth="1.2" opacity=".8" />
        <g className="dog-blink"><ellipse cx="41" cy="36" rx="6.8" ry="7.8" fill="#C0824A" /><ellipse cx="59" cy="36" rx="6.8" ry="7.8" fill="#C0824A" /></g>
        <path className="dog-tear" d="M37 44 q-1.6 3 0 4.2 q1.6 -1.2 0 -4.2 z" fill="#7DD3FC" />
        </>}
        {/* nose and a small frown */}
        <ellipse cx="50" cy="47" rx="4.8" ry="3.4" fill="#2B1B12" /><ellipse cx="48.6" cy="45.9" rx="1.5" ry=".9" fill="#fff" opacity=".6" />
        <path d="M50 50.4 V53" stroke="#2B1B12" strokeWidth="1.2" strokeLinecap="round" />
        {bark ? (
          <g className="dog-jaw">
            <path d="M40 52 Q50 67 60 52 Z" fill="#5B1A1A" stroke="#2B1B12" strokeWidth="1.3" strokeLinejoin="round" />
            <path d="M44.5 58 Q50 63.5 55.5 58 Q50 56 44.5 58 Z" fill="#F472B6" />
            <path d="M42 52.6 l2 2.6 l2 -2.4 M54 52.6 l2 2.6 l2 -2.4" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth=".4" />
          </g>
        ) : <path d="M44.5 56.5 Q50 53 55.5 56.5" fill="none" stroke="#2B1B12" strokeWidth="1.4" strokeLinecap="round" />}
        </>}
        {hold && !pee ? (
          <g key={`hold-${hold}`} className={holdEnd ? "bone-out" : "bone-hop"}><g className={chew && !bark ? "bone-chew" : undefined}>
            <g stroke="#A8895A" strokeWidth="1.6" fill="#F5EDDA">
              <circle cx="31" cy="51" r="4.6" /><circle cx="31" cy="59" r="4.6" /><circle cx="69" cy="51" r="4.6" /><circle cx="69" cy="59" r="4.6" />
              <rect x="31" y="51" width="38" height="8" rx="3" />
            </g>
            <g fill="#F5EDDA"><circle cx="31" cy="51" r="3.8" /><circle cx="31" cy="59" r="3.8" /><circle cx="69" cy="51" r="3.8" /><circle cx="69" cy="59" r="3.8" /><rect x="31.5" y="51.8" width="37" height="6.4" rx="2.6" /></g>
            <path d="M36 53.5 H64" stroke="#FFFFFF" strokeWidth="1.3" strokeLinecap="round" opacity=".85" />
          </g></g>
        ) : null}
        {/* the collar with studs and the ring */}
        <path d="M30 62 Q50 72 70 62" fill="none" stroke="#450A0A" strokeOpacity=".35" strokeWidth="7.5" strokeLinecap="round" transform="translate(0 1.2)" />
        <path d="M30 62 Q50 72 70 62" fill="none" stroke="url(#dog-band)" strokeWidth="7" strokeLinecap="round" />
        {[35, 42, 58, 65].map((x) => { const t = (x - 30) / 40; return <circle key={x} cx={x} cy={(1 - t) * (1 - t) * 62 + 2 * (1 - t) * t * 72 + t * t * 62} r="1.6" fill="url(#dog-gold)" />; })}
        <circle cx="50" cy="70" r="3.6" fill="none" stroke="url(#dog-gold)" strokeWidth="2.2" />
        {pee ? (
          <g>
            <path d="M93 78 Q112 40 104 14" fill="none" stroke="#FACC15" strokeOpacity=".35" strokeWidth="5" strokeLinecap="round" />
            <path className="pee-stream" d="M93 78 Q112 40 104 14" fill="none" stroke="#FDE047" strokeWidth="2.6" strokeLinecap="round" strokeDasharray="7 4" />
            {[0, 1, 2, 3, 4].map((i) => <circle key={i} className="pee-drop" style={{ animationDelay: `${i * 0.16}s` }} cx={100 + (i % 3) * 3} cy={16} r={1.5} fill="#FDE047" />)}
          </g>
        ) : null}
      </svg>
      {button ? (
        <button type="button" onClick={(event) => { event.stopPropagation(); onFree(); }} className="pointer-events-auto absolute right-[3%] top-[4%] whitespace-nowrap rounded-full bg-[linear-gradient(180deg,#F59E0B,#B45309)] px-[1.4cqmin] py-[0.3cqmin] text-[2.2cqmin] font-black text-white shadow-[0_1px_4px_rgba(0,0,0,0.45)] ring-1 ring-white/70 active:scale-95">{button}</button>
      ) : null}
    </div>
  );
}

// The leash: a heavy steel chain (round flat links and edge-on links with highlights, a soft shadow on the table) that
// sags from the leather handle in the owner's hand to the ring on the dog's collar and sways a little.
// The photos fly to the middle (and back) with a CSS transition of 1100 ms ease-in-out: the chain ends follow the same curve.
const FLY_MS = 1100;
function easeInOut(x: number) {
  // cubic-bezier(.42, 0, .58, 1), solved for x by bisection
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const bez = (t: number, a: number, b: number) => 3 * a * t * (1 - t) * (1 - t) + 3 * b * t * t * (1 - t) + t * t * t;
  let lo = 0, hi = 1;
  for (let i = 0; i < 20; i++) { const mid = (lo + hi) / 2; if (bez(mid, 0.42, 0.58) < x) lo = mid; else hi = mid; }
  return bez((lo + hi) / 2, 0, 1);
}
type Pt = { x: number; y: number };
// One chain end gliding to a new place instead of jumping there.
function useGlide(x: number, y: number, now: number): Pt {
  const glide = useRef<{ from: Pt; to: Pt; start: number } | null>(null);
  const g = glide.current;
  const at = (state: { from: Pt; to: Pt; start: number }, time: number) => { const f = easeInOut((time - state.start) / FLY_MS); return { x: state.from.x + (state.to.x - state.from.x) * f, y: state.from.y + (state.to.y - state.from.y) * f }; };
  if (!g) { glide.current = { from: { x, y }, to: { x, y }, start: 0 }; return { x, y }; }
  if (g.to.x !== x || g.to.y !== y) {
    const time = performance.now();
    glide.current = { from: at(g, time), to: { x, y }, start: time };
  }
  return at(glide.current!, now);
}

function LeashChain({ hx: hx0, hy: hy0, rx: rx0, ry: ry0, link, noFade = false }: { hx: number; hy: number; rx: number; ry: number; link: number; noFade?: boolean }) {
  const [phase, setPhase] = useState(0);
  useEffect(() => {
    let raf = 0, last = 0;
    const tick = (t: number) => { if (t - last > 16) { last = t; setPhase(t / 1000); } raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  const now = typeof performance === "undefined" ? 0 : performance.now();
  const hand = useGlide(hx0, hy0, now), ring = useGlide(rx0, ry0, now);
  const hx = hand.x, hy = hand.y, rx = ring.x, ry = ring.y;
  const dist = Math.hypot(rx - hx, ry - hy);
  const sag = Math.max(18, dist * 0.22) * (1 + 0.08 * Math.sin(phase * 2.4));
  const side = dist * 0.03 * Math.sin(phase * 1.2);
  const cx = (hx + rx) / 2 + side, cy = (hy + ry) / 2 + sag;
  const at = (t: number) => ({ x: (1 - t) * (1 - t) * hx + 2 * (1 - t) * t * cx + t * t * rx, y: (1 - t) * (1 - t) * hy + 2 * (1 - t) * t * cy + t * t * ry });
  const samples = 90, pts = Array.from({ length: samples + 1 }, (_, i) => at(i / samples));
  const lens = [0];
  for (let i = 1; i <= samples; i++) lens.push(lens[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
  const total = lens[samples], count = Math.max(2, Math.floor(total / (link * 0.74)));
  const links = Array.from({ length: count }, (_, n) => {
    const want = (n + 0.5) * (total / count);
    let i = 1; while (i < samples && lens[i] < want) i++;
    const a = pts[i - 1], b = pts[i], f = (want - lens[i - 1]) / Math.max(0.001, lens[i] - lens[i - 1]);
    return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, deg: (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI };
  });
  const shade = `M${hx + 3},${hy + 7} Q${cx + 3},${cy + 9} ${rx + 3},${ry + 7}`;
  return (
    <g className={noFade ? undefined : "leash-in"}>
      <path d={shade} fill="none" stroke="rgba(30,15,5,0.35)" strokeWidth={link * 0.8} strokeLinecap="round" filter="url(#leash-blur)" />
      {links.map((l, n) => (
        <g key={n} transform={`translate(${l.x} ${l.y}) rotate(${l.deg})`}>
          {n % 2 === 0 ? <>
            <ellipse rx={link * 0.62} ry={link * 0.38} fill="none" stroke="#1F2937" strokeWidth={link * 0.3} />
            <ellipse rx={link * 0.62} ry={link * 0.38} fill="none" stroke="url(#leash-steel)" strokeWidth={link * 0.22} />
            <path d={`M${-link * 0.42},${-link * 0.3} Q0,${-link * 0.46} ${link * 0.42},${-link * 0.3}`} fill="none" stroke="#FFFFFF" strokeWidth={link * 0.07} strokeLinecap="round" opacity=".85" />
          </> : <>
            <rect x={-link * 0.66} y={-link * 0.15} width={link * 1.32} height={link * 0.3} rx={link * 0.15} fill="url(#leash-edge)" stroke="#1F2937" strokeWidth={link * 0.05} />
            <line x1={-link * 0.45} y1={-link * 0.06} x2={link * 0.45} y2={-link * 0.06} stroke="#FFFFFF" strokeWidth={link * 0.05} strokeLinecap="round" opacity=".8" />
          </>}
        </g>
      ))}
      {/* the leather handle in the owner's hand (lower-left corner of the photo), with stitches */}
      <g transform={`rotate(25 ${hx - link * 0.3} ${hy + link * 0.7})`}>
        <ellipse cx={hx - link * 0.3} cy={hy + link * 0.7} rx={link * 0.8} ry={link * 1.15} fill="none" stroke="#5B3416" strokeWidth={link * 0.46} />
        <ellipse cx={hx - link * 0.3} cy={hy + link * 0.7} rx={link * 0.8} ry={link * 1.15} fill="none" stroke="#A16207" strokeWidth={link * 0.3} />
        <ellipse cx={hx - link * 0.3} cy={hy + link * 0.7} rx={link * 0.8} ry={link * 1.15} fill="none" stroke="#FDE68A" strokeWidth={link * 0.04} strokeDasharray={`${link * 0.16} ${link * 0.16}`} />
      </g>
      <circle cx={hx} cy={hy} r={link * 0.32} fill="url(#leash-gold)" />
      <circle cx={rx} cy={ry} r={link * 0.55} fill="none" stroke="url(#leash-gold)" strokeWidth={link * 0.28} />
    </g>
  );
}

// ---- The throw: a NEW collar is whirled three times above the owner's photo like a lasso (faster and faster), let go, flies
// in an arc tumbling in the air with the chain uncoiling behind it, snaps onto the neck with a golden flash, and the chain
// (a small verlet rope) swings and settles. Leashes that were already there when the player came to the table are not thrown.
const THROW_SPIN = 1.25, THROW_FLY = 0.8; // seconds
export const THROW_MS = 2050; // the ring is on the neck: the dog shows up
const THROW_SETTLE_MS = 1500; // the chain keeps swinging, then the usual chain takes over
type ThrowState = { at: number; landed: boolean };
// keys: "by-to" of the leashes now; ready: the table data is there; scope: the table (a new table = nothing to throw)
export function useLeashThrows(keys: string[], ready: boolean, scope: string) {
  const seen = useRef<{ scope: string; keys: Set<string> } | null>(null);
  const timers = useRef<number[]>([]);
  const [throws, setThrows] = useState<Record<string, ThrowState>>({});
  const sig = keys.join("|");
  useEffect(() => {
    if (!ready) return;
    if (!seen.current || seen.current.scope !== scope) { seen.current = { scope, keys: new Set(keys) }; return; }
    const fresh = keys.filter((key) => !seen.current!.keys.has(key));
    seen.current.keys = new Set(keys); // a leash taken off and put on again is thrown again
    if (!fresh.length) return;
    const at = typeof performance === "undefined" ? 0 : performance.now();
    setThrows((list) => { const next = { ...list }; for (const key of fresh) next[key] = { at, landed: false }; return next; });
    timers.current.push(window.setTimeout(() => setThrows((list) => { const next = { ...list }; for (const key of fresh) if (next[key]?.at === at) next[key] = { at, landed: true }; return next; }), THROW_MS));
    timers.current.push(window.setTimeout(() => setThrows((list) => { const next = { ...list }; for (const key of fresh) if (next[key]?.at === at) delete next[key]; return next; }), THROW_MS + THROW_SETTLE_MS));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sig, ready, scope]);
  useEffect(() => () => { timers.current.forEach((id) => window.clearTimeout(id)); }, []);
  return throws;
}

type RopeNode = { x: number; y: number; px: number; py: number };
const ROPE_N = 30;
function LeashThrow({ hx, hy, rx, ry, link, q, at }: { hx: number; hy: number; rx: number; ry: number; link: number; q: number; at: number }) {
  const [, setFrame] = useState(0);
  const props = useRef({ hx, hy, rx, ry, link, q });
  props.current = { hx, hy, rx, ry, link, q };
  const state = useRef<{ rope: RopeNode[]; last: number; release: Pt | null; trail: { x: number; y: number; rot: number; tilt: number }[]; ring: Pt; rot: number; tilt: number; land: boolean; restLen: number } | null>(null);
  useEffect(() => {
    let raf = 0;
    const tick = (now: number) => {
      const p = props.current, h = { x: p.hx, y: p.hy }, target = { x: p.rx, y: p.ry };
      let s = state.current;
      if (!s) s = state.current = { rope: Array.from({ length: ROPE_N }, () => ({ x: h.x, y: h.y, px: h.x, py: h.y })), last: now, release: null, trail: [], ring: h, rot: 0, tilt: 1, land: false, restLen: 1 };
      const dt = Math.min(0.033, (now - s.last) / 1000); s.last = now;
      const t = (now - at) / 1000;
      const center = { x: h.x - p.q * 9, y: h.y - p.q * 14 }, ex = p.q * 12, ey = p.q * 5;
      const dist = Math.hypot(target.x - h.x, target.y - h.y);
      if (t < THROW_SPIN) {
        const a = Math.PI * 2 * 3 * (t / THROW_SPIN) ** 2 + Math.PI;
        s.ring = { x: center.x + ex * Math.cos(a), y: center.y + ey * Math.sin(a) }; s.rot = a * 0.5; s.tilt = 0.35 + 0.25 * Math.sin(a); s.land = false;
        s.restLen = (Math.hypot(s.ring.x - h.x, s.ring.y - h.y) * 1.05) / (ROPE_N - 1);
        s.trail.push({ ...s.ring, rot: s.rot, tilt: s.tilt }); if (s.trail.length > 7) s.trail.shift();
      } else if (t < THROW_SPIN + THROW_FLY) {
        if (!s.release) { const a = Math.PI * 7; s.release = { x: center.x + ex * Math.cos(a), y: center.y + ey * Math.sin(a) }; }
        const f = (t - THROW_SPIN) / THROW_FLY, e = 1 - Math.pow(1 - f, 2.2), arc = Math.min(p.q * 22, dist * 0.35) * 4 * e * (1 - e);
        s.ring = { x: s.release.x + (target.x - s.release.x) * e, y: s.release.y + (target.y - s.release.y) * e - arc }; s.rot = 14 * f; s.tilt = Math.cos(f * Math.PI * 5);
        s.restLen = Math.max(Math.hypot(s.ring.x - h.x, s.ring.y - h.y) * 1.04, Math.hypot(s.release.x - h.x, s.release.y - h.y)) / (ROPE_N - 1);
        s.trail.push({ ...s.ring, rot: s.rot, tilt: s.tilt }); if (s.trail.length > 6) s.trail.shift();
      } else {
        // the slack eases from 12% (it swings) to the usual sag of the chain
        s.ring = target; s.rot = 0; s.tilt = 0.55; s.land = true; s.trail = [];
        s.restLen = (dist * 1.12) / (ROPE_N - 1);
      }
      const g = p.q * 112;
      for (let step = 0; step < 3; step++) {
        const d = dt / 3, rope = s.rope;
        for (let i = 1; i < ROPE_N - 1; i++) { const n = rope[i], vx = (n.x - n.px) * 0.985, vy = (n.y - n.py) * 0.985; n.px = n.x; n.py = n.y; n.x += vx; n.y += vy + g * d * d; }
        for (let k = 0; k < 24; k++) {
          rope[0].x = h.x; rope[0].y = h.y; rope[ROPE_N - 1].x = s.ring.x; rope[ROPE_N - 1].y = s.ring.y;
          for (let i = 0; i < ROPE_N - 1; i++) {
            const a = rope[i], b = rope[i + 1], dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 0.001;
            if (len <= s.restLen) continue; // a chain bunches up but does not stretch
            const f = (len - s.restLen) / len, w1 = i === 0 ? 0 : 0.5, w2 = i + 1 === ROPE_N - 1 ? 0 : 0.5, sum = w1 + w2 || 1;
            a.x += dx * f * (w1 / sum); a.y += dy * f * (w1 / sum); b.x -= dx * f * (w2 / sum); b.y -= dy * f * (w2 / sum);
          }
        }
        rope[0].x = h.x; rope[0].y = h.y; rope[ROPE_N - 1].x = s.ring.x; rope[ROPE_N - 1].y = s.ring.y;
      }
      setFrame((n) => n + 1);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [at]);
  const s = state.current;
  if (!s) return null;
  const now = typeof performance === "undefined" ? 0 : performance.now();
  const pts = s.rope.map((n) => ({ x: n.x, y: n.y }));
  const lens = [0];
  for (let i = 1; i < pts.length; i++) lens.push(lens[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
  const total = lens[lens.length - 1], count = Math.max(2, Math.floor(total / (link * 0.74)));
  const links = Array.from({ length: count }, (_, n) => {
    const want = (n + 0.5) * (total / count);
    let i = 1; while (i < pts.length - 1 && lens[i] < want) i++;
    const a = pts[i - 1], b = pts[i], f = (want - lens[i - 1]) / Math.max(0.001, lens[i] - lens[i - 1]);
    return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, deg: (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI };
  });
  const R = link * (s.land ? 0.55 : 1.1);
  const ring = (p: { x: number; y: number; rot: number; tilt: number }, r: number, key: string | number, opacity = 1) => (
    <g key={key} transform={`translate(${p.x} ${p.y}) rotate(${(p.rot * 180) / Math.PI})`} opacity={opacity}>
      <ellipse rx={r} ry={Math.max(r * 0.12, r * Math.abs(p.tilt))} fill="none" stroke="#5B3416" strokeWidth={r * 0.5} />
      <ellipse rx={r} ry={Math.max(r * 0.12, r * Math.abs(p.tilt))} fill="none" stroke="url(#leash-gold)" strokeWidth={r * 0.34} />
    </g>
  );
  const flash = s.land ? (now - at) / 1000 - THROW_SPIN - THROW_FLY : -1;
  return (
    <g>
      <path d={`M${pts.map((p) => `${p.x + 3},${p.y + 7}`).join(" L")}`} fill="none" stroke="rgba(30,15,5,0.35)" strokeWidth={link * 0.8} strokeLinecap="round" strokeLinejoin="round" filter="url(#leash-blur)" />
      {s.trail.slice(0, -1).map((p, i) => ring(p, R, `t${i}`, 0.08 + i * 0.05))}
      {links.map((l, n) => (
        <g key={n} transform={`translate(${l.x} ${l.y}) rotate(${l.deg})`}>
          {n % 2 === 0 ? <>
            <ellipse rx={link * 0.62} ry={link * 0.38} fill="none" stroke="#1F2937" strokeWidth={link * 0.3} />
            <ellipse rx={link * 0.62} ry={link * 0.38} fill="none" stroke="url(#leash-steel)" strokeWidth={link * 0.22} />
            <path d={`M${-link * 0.42},${-link * 0.3} Q0,${-link * 0.46} ${link * 0.42},${-link * 0.3}`} fill="none" stroke="#FFFFFF" strokeWidth={link * 0.07} strokeLinecap="round" opacity=".85" />
          </> : <>
            <rect x={-link * 0.66} y={-link * 0.15} width={link * 1.32} height={link * 0.3} rx={link * 0.15} fill="url(#leash-edge)" stroke="#1F2937" strokeWidth={link * 0.05} />
            <line x1={-link * 0.45} y1={-link * 0.06} x2={link * 0.45} y2={-link * 0.06} stroke="#FFFFFF" strokeWidth={link * 0.05} strokeLinecap="round" opacity=".8" />
          </>}
        </g>
      ))}
      <g transform={`rotate(25 ${hx - link * 0.3} ${hy + link * 0.7})`}>
        <ellipse cx={hx - link * 0.3} cy={hy + link * 0.7} rx={link * 0.8} ry={link * 1.15} fill="none" stroke="#5B3416" strokeWidth={link * 0.46} />
        <ellipse cx={hx - link * 0.3} cy={hy + link * 0.7} rx={link * 0.8} ry={link * 1.15} fill="none" stroke="#A16207" strokeWidth={link * 0.3} />
        <ellipse cx={hx - link * 0.3} cy={hy + link * 0.7} rx={link * 0.8} ry={link * 1.15} fill="none" stroke="#FDE68A" strokeWidth={link * 0.04} strokeDasharray={`${link * 0.16} ${link * 0.16}`} />
      </g>
      <circle cx={hx} cy={hy} r={link * 0.32} fill="url(#leash-gold)" />
      {ring({ ...s.ring, rot: s.rot, tilt: s.tilt }, R, "ring")}
      {flash >= 0 && flash < 0.6 ? (
        <g opacity={1 - flash / 0.6} stroke="#FDE68A" strokeWidth={3} fill="none" strokeLinecap="round">
          <circle cx={s.ring.x} cy={s.ring.y} r={link * (0.6 + flash * 4)} />
          {Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2, d1 = link * (0.8 + flash * 3), d2 = d1 + link * 0.8; return <line key={i} x1={s.ring.x + Math.cos(a) * d1} y1={s.ring.y + Math.sin(a) * d1} x2={s.ring.x + Math.cos(a) * d2} y2={s.ring.y + Math.sin(a) * d2} />; })}
        </g>
      ) : null}
    </g>
  );
}

export function LeashLayer({ leashes, throws = {} }: { leashes: { key: string; from: LeashSeat; to: LeashSeat }[]; throws?: Record<string, ThrowState> }) {
  const ref = useRef<SVGSVGElement>(null);
  const thrown = useRef(new Set<string>()); // after its throw a chain does not fade in again
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);
  useEffect(() => {
    const el = ref.current?.parentElement;
    if (!el) return;
    const read = () => setBox({ w: el.clientWidth, h: el.clientHeight });
    read();
    const watch = new ResizeObserver(read);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  return (
    <svg ref={ref} className="pointer-events-none absolute inset-0 z-[30] h-full w-full overflow-visible" aria-hidden="true">
      <defs>
        <linearGradient id="leash-steel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFFFFF" /><stop offset=".3" stopColor="#D1D5DB" /><stop offset=".65" stopColor="#6B7280" /><stop offset="1" stopColor="#374151" /></linearGradient>
        <linearGradient id="leash-edge" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F9FAFB" /><stop offset=".5" stopColor="#9CA3AF" /><stop offset="1" stopColor="#374151" /></linearGradient>
        <linearGradient id="leash-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FEF3C7" /><stop offset=".45" stopColor="#F5C542" /><stop offset="1" stopColor="#B45309" /></linearGradient>
        <filter id="leash-blur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.2" /></filter>
      </defs>
      {box ? leashes.map(({ key, from, to }) => {
        const q = Math.min(box.w, box.h) / 100;
        const sFrom = from.size * q, sTo = to.size * q;
        const hx = (from.x / 100) * box.w + from.dx * q - sFrom * 0.4, hy = (from.y / 100) * box.h + sFrom * 0.42, rx = (to.x / 100) * box.w + to.dx * q + sTo * DOG_RING.x, ry = (to.y / 100) * box.h + sTo * DOG_RING.y, link = Math.max(8, q * 2.6);
        const flying = throws[key];
        if (flying) { thrown.current.add(key); return <LeashThrow key={`throw-${key}-${flying.at}`} hx={hx} hy={hy} rx={rx} ry={ry} link={link} q={q} at={flying.at} />; }
        return <LeashChain key={key} noFade={thrown.current.has(key)} hx={(from.x / 100) * box.w + from.dx * q - sFrom * 0.4} hy={(from.y / 100) * box.h + sFrom * 0.42} rx={(to.x / 100) * box.w + to.dx * q + sTo * DOG_RING.x} ry={(to.y / 100) * box.h + sTo * DOG_RING.y} link={Math.max(8, q * 2.6)} />;
      }) : null}
    </svg>
  );
}

export function LeashStyle() {
  return (
    <style>{`
      @keyframes leashIn { from { opacity: 0 } to { opacity: 1 } }
      @keyframes dogPop { from { transform: scale(.2); opacity: 0 } 70% { transform: scale(1.08); opacity: 1 } to { transform: scale(1) } }
      .dog-pop { transform-origin: 20% 70%; animation: dogPop .35s ease-out both }
      .leash-in { animation: leashIn .6s ease-out both }
      @keyframes dogBreathe { 0%, 100% { transform: scale(1) } 50% { transform: scale(1.025) } }
      .dog-breathe { transform-origin: 50% 100%; animation: dogBreathe 2.4s ease-in-out infinite }
      @keyframes dogEarL { 0%, 100% { transform: rotate(0) } 50% { transform: rotate(5deg) } }
      @keyframes dogEarR { 0%, 100% { transform: rotate(0) } 50% { transform: rotate(-5deg) } }
      .dog-ear-l { transform-box: fill-box; transform-origin: 70% 5%; animation: dogEarL 2.4s ease-in-out infinite }
      .dog-ear-r { transform-box: fill-box; transform-origin: 30% 5%; animation: dogEarR 2.4s ease-in-out infinite }
      @keyframes dogBlink { 0%, 92%, 100% { transform: scaleY(0) } 95% { transform: scaleY(1) } }
      .dog-blink { transform-box: fill-box; transform-origin: 50% 0; animation: dogBlink 4s ease-in-out infinite }
      @keyframes dogTear { 0%, 30% { opacity: 0; transform: translateY(0) } 45% { opacity: 1 } 100% { opacity: 0; transform: translateY(9px) } }
      .dog-tear { animation: dogTear 3.2s ease-in infinite }
      @keyframes dogGiggle { 0%, 100% { transform: rotate(-2deg) translateY(0) } 25% { transform: rotate(2deg) translateY(-1.5%) } 50% { transform: rotate(-2deg) translateY(0) } 75% { transform: rotate(2deg) translateY(-1%) } }
      .dog-giggle { transform-origin: 50% 100%; animation: dogGiggle .45s ease-in-out infinite }
      @keyframes dogLegUp { from { transform: rotate(35deg) } to { transform: rotate(0) } }
      .dog-leg-up { transform-box: fill-box; transform-origin: 0% 100%; animation: dogLegUp .3s ease-out both }
      @keyframes peeFlow { from { stroke-dashoffset: 22 } to { stroke-dashoffset: 0 } }
      @keyframes peeIn { from { opacity: 0 } to { opacity: 1 } }
      .pee-stream { animation: peeFlow .25s linear infinite, peeIn .3s ease-out both }
      @keyframes peeDrop { 0% { opacity: 0; transform: translate(0, 0) } 20% { opacity: 1 } 100% { opacity: 0; transform: translate(var(--dx, 4px), 14px) } }
      .pee-drop { animation: peeDrop .8s ease-in infinite }
      @keyframes peeSpot { from { opacity: 0; transform: scale(.3) } 30% { opacity: 1 } to { opacity: .9; transform: scale(1) } }
      .pee-spot { animation: peeSpot 1.6s ease-out both }
      @keyframes boneHop { 0% { transform: translateY(-14px) rotate(-12deg) scale(1.15) } 35% { transform: translateY(0) rotate(4deg) scale(1) } 55% { transform: translateY(-6px) rotate(-3deg) } 75% { transform: translateY(0) rotate(1deg) } 88% { transform: translateY(-2px) } 100% { transform: translateY(0) rotate(0) } }
      .bone-hop { transform-box: fill-box; transform-origin: 50% 50%; animation: boneHop .7s ease-out both }
      @keyframes boneOut { to { opacity: 0; transform: translateY(4px) } }
      .bone-out { transform-box: fill-box; animation: boneOut .8s ease-in both }
      @keyframes boneChew { 0%, 100% { transform: rotate(0) translateY(0) } 25% { transform: rotate(-7deg) translateY(1px) } 50% { transform: rotate(0) translateY(-1px) } 75% { transform: rotate(7deg) translateY(1px) } }
      .bone-chew { transform-box: fill-box; transform-origin: 50% 50%; animation: boneChew .28s ease-in-out infinite }
      @keyframes dogChew { 0%, 100% { transform: rotate(0) } 50% { transform: rotate(-2deg) translateY(1%) } }
      .dog-chew { transform-origin: 50% 100%; animation: dogChew .28s ease-in-out infinite }
      @keyframes dogBark { 0%, 100% { transform: rotate(0) translateY(0) } 25% { transform: rotate(-4deg) translateY(-2%) } 50% { transform: rotate(0) translateY(0) } 75% { transform: rotate(4deg) translateY(-2%) } }
      .dog-bark { transform-origin: 50% 100%; animation: dogBark .35s ease-in-out infinite }
      @keyframes dogJaw { 0%, 100% { transform: scaleY(.35) } 50% { transform: scaleY(1) } }
      .dog-jaw { transform-box: fill-box; transform-origin: 50% 0; animation: dogJaw .35s ease-in-out infinite }
      @keyframes dogHav { 0% { opacity: 0; transform: scale(.4) } 15% { opacity: 1; transform: scale(1.1) } 25%, 85% { opacity: 1; transform: scale(1) } 100% { opacity: 0; transform: scale(.9) translateY(-30%) } }
      .dog-hav { z-index: 3; animation: dogHav 3s ease-out both }
      @media (prefers-reduced-motion: reduce) { .dog-breathe, .dog-ear-l, .dog-ear-r, .dog-blink, .dog-tear, .dog-giggle, .pee-stream, .pee-drop, .dog-bark, .dog-jaw { animation: none } .dog-blink { transform: scaleY(0) } }
    `}</style>
  );
}

// Put a collar on somebody, or free a player (the player himself: crystals or hearts; anybody else: crystals).
// onPut / onFree answer null when done, or the message to show.
export function LeashModal({ target, onClose, onPut, onFree }: { target: LeashTarget; onClose: () => void; onPut: () => Promise<string | null>; onFree: (pay: "crystals" | "hearts") => Promise<string | null> }) {
  const put = target.mode === "put";
  const ka = useTranslation().locale === "ka";
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const run = (job: () => Promise<string | null>) => { if (busy) return; setBusy(true); setNote(null); void job().then((message) => { setBusy(false); if (message) setNote(message); else onClose(); }, () => { setBusy(false); setNote(ka ? "ვერ მოხერხდა, ისევ სცადე" : "Alınmadı, yenidən cəhd et"); }); };
  return (
    <div className="absolute inset-0 z-[60] flex items-center justify-center bg-black/55 p-4" onClick={onClose}>
      <div role="dialog" aria-label={ka ? (put ? "საყელოს გაკეთება" : target.self ? "საყელოსგან თავის დაღწევა" : "საყელოსგან გათავისუფლება") : put ? "Xalta tax" : target.self ? "Xaltadan qurtul" : "Xaltadan azad et"} onClick={(event) => event.stopPropagation()} className="w-full max-w-[320px] rounded-[18px] bg-[linear-gradient(180deg,#FFF7ED,#FFFFFF)] p-4 text-center shadow-2xl ring-1 ring-[#F5C542]/60">
        <div className="relative mx-auto mb-2 h-[96px] w-[96px] [container-type:size]">
          {target.avatar ? <span className="absolute inset-0 rounded-[14px] bg-cover bg-top" style={{ backgroundImage: `url(${target.avatar})` }} /> : <span className="absolute inset-0 rounded-[14px] bg-[#E5E7EB]" />}
          <CollarOverlay button={null} onFree={() => {}} />
        </div>
        <p className="text-[17px] font-black text-[#7F1D1D]">{ka ? (put ? "🐕 ძაღლის საყელო" : target.self ? "საყელოსგან თავის დაღწევა" : "საყელოსგან გათავისუფლება") : put ? "🐕 It xaltası" : target.self ? "Xaltadan qurtul" : "Xaltadan azad et"}</p>
        <p className="mt-1 text-[13px] leading-snug text-[#57534E]">
          {ka ? (put ? <>{target.name ? <b>{target.name}</b> : "მოთამაშეს"} კისერზე საყელო გაუკეთდება, ჯაჭვი შენს ხელში იქნება.</> : target.self ? <>გადაიხადე, რომ საყელოს თავი დააღწიო.</> : <><b>{target.name ?? "მოთამაშე"}</b> გელოდება: გადაიხადე და გაათავისუფლე საყელოსგან.</>) : put ? <>{target.name ? <b>{target.name}</b> : "Oyunçu"} boğazına xalta taxılacaq, zənciri sənin əlində olacaq.</> : target.self ? <>Xaltadan qurtulmaq üçün ödə.</> : <><b>{target.name ?? "Oyunçu"}</b> səni gözləyir: ödə, onu xaltadan azad et.</>}
        </p>
        {target.blocked ? <p className="mt-3 rounded-lg bg-[#FEE2E2] px-2 py-1.5 text-[13px] font-bold text-[#991B1B]">{target.blocked}</p> : put ? (
          <button type="button" disabled={busy} onClick={() => run(onPut)} className="mt-3 w-full disabled:opacity-60 rounded-xl bg-[linear-gradient(180deg,#7C3AED,#5B21B6)] py-2.5 text-[16px] font-black text-white shadow active:scale-[0.98]">{ka ? "საყელოს გაკეთება" : "Xalta tax"} · 💎{LEASH_PRICE_CRYSTALS}</button>
        ) : (
          <div className="mt-3 flex gap-2">
            <button type="button" disabled={busy} onClick={() => run(() => onFree("crystals"))} className="flex-1 disabled:opacity-60 rounded-xl bg-[linear-gradient(180deg,#7C3AED,#5B21B6)] py-2.5 text-[15px] font-black text-white shadow active:scale-[0.98]">💎{LEASH_FREE_CRYSTALS}</button>
            {target.self ? <button type="button" disabled={busy} onClick={() => run(() => onFree("hearts"))} className="flex-1 disabled:opacity-60 rounded-xl bg-[linear-gradient(180deg,#F43F5E,#BE123C)] py-2.5 text-[15px] font-black text-white shadow active:scale-[0.98]">❤{LEASH_FREE_HEARTS}</button> : null}
          </div>
        )}
        {note ? <p className="mt-2 rounded-lg bg-[#FEE2E2] px-2 py-1.5 text-[13px] font-bold text-[#991B1B]">{note}</p> : null}
        <button type="button" onClick={onClose} className={cn("mt-2 text-[13px] font-bold text-[#78716C]")}>{ka ? "დახურვა" : "Bağla"}</button>
      </div>
    </div>
  );
}
