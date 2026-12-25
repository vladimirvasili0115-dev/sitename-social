import { useEffect, useId, useState, type CSSProperties, type ReactNode } from "react";
import { useTranslation } from "@/i18n/useTranslation";
// Gifter level (TikTok-like): a small 💎 badge with a number next to the name, rising with the gifts a player sends.
// The level is kept on the server (paket-HU: bottle2_gifter, crystal gifts only) and comes with each seat in bottle2_sync.
export const LEVEL_MAX = 60; // 60 = VIP
export const LEVEL_PREMIUM = 30; // from here the badge is "premium" (animated)

export const levelColor = (level: number) =>
  level >= 40 ? "#111827" : level >= 30 ? "#DC2626" : level >= 20 ? "#F97316" : level >= 15 ? "#7C3AED" : level >= 10 ? "#2563EB" : "#9CA3AF";

// Premium looks by level: 30–39 Qızıl, 40–49 Alov, 50–59 Almaz, 60 VIP.
export const PREMIUM_LOOKS = ["Qızıl", "Alov", "Almaz", "VIP"] as const;
const PREMIUM_LOOKS_KA = ["ოქრო", "ცეცხლი", "ალმასი", "VIP"] as const;
export type PremiumLook = 0 | 1 | 2 | 3;
export const lookFor = (level: number): PremiumLook => (level >= 60 ? 3 : level >= 50 ? 2 : level >= 40 ? 1 : 0);

// The keyframes for the premium badges and the entry banners; rendered once next to the chat.
export function LvStyle() {
  return (
    <style>{`
      @keyframes lvShine { 0% { background-position: -150% 0 } 60%, 100% { background-position: 250% 0 } }
      @keyframes lvFlame { 0%, 100% { box-shadow: 0 0 3px 1px rgba(249,115,22,.7) } 50% { box-shadow: 0 0 8px 3px rgba(239,68,68,.9) } }
      @keyframes lvHue { from { filter: hue-rotate(0deg) } to { filter: hue-rotate(360deg) } }
      @keyframes lvPop { 0% { transform: scale(.6); opacity: 0 } 60% { transform: scale(1.06); opacity: 1 } 100% { transform: scale(1) } }
      @keyframes lvSlide { 0% { transform: translateX(-30px); opacity: 0 } 100% { transform: translateX(0); opacity: 1 } }
      .lv-gold { background: linear-gradient(110deg,#B45309 0%,#F59E0B 30%,#FEF3C7 45%,#F59E0B 60%,#B45309 100%); background-size: 250% 100%; animation: lvShine 2.6s linear infinite; color: #451A03; box-shadow: 0 0 0 1px #FCD34D, 0 1px 4px rgba(180,83,9,.6) }
      .lv-fire { background: linear-gradient(90deg,#DC2626,#F97316,#DB2777); color: #fff; animation: lvFlame 1.4s ease-in-out infinite }
      .lv-gem { background: #0B0B12; color: #fff; box-shadow: 0 0 0 1px #FCD34D }
      .lv-gem .lv-n { background: linear-gradient(90deg,#F472B6,#60A5FA,#34D399,#FBBF24,#F472B6); -webkit-background-clip: text; background-clip: text; color: transparent; animation: lvHue 3s linear infinite }
      @keyframes lvFlow { from { background-position: 0% 0 } to { background-position: 300% 0 } }
      @keyframes lvGlow { 0%, 100% { box-shadow: 0 0 0 1.5px #FDE68A, 0 0 5px 1px rgba(236,72,153,.6) } 50% { box-shadow: 0 0 0 1.5px #FDE68A, 0 0 11px 4px rgba(168,85,247,.9) } }
      .lv-vip { background: linear-gradient(90deg,#4C1D95,#9333EA,#DB2777,#F59E0B,#DB2777,#9333EA,#4C1D95); background-size: 300% 100%; color: #fff; animation: lvFlow 3s linear infinite, lvGlow 1.6s ease-in-out infinite; text-shadow: 0 1px 1px rgba(0,0,0,.5) }
      .gift-neon-gold { background: linear-gradient(90deg,#FDE68A,#F59E0B,#FDE68A); background-size: 200% 100%; -webkit-background-clip: text; background-clip: text; color: transparent; animation: giftNeonGold 2s linear infinite; }
      @keyframes giftNeonGold { to { background-position: 200% 0; } }
      .gift-neon-spark { position: absolute; width: 6px; height: 6px; background: #fff; clip-path: polygon(50% 0,60% 40%,100% 50%,60% 60%,50% 100%,40% 60%,0 50%,40% 40%); animation: giftNeonSpark 1.6s ease-in-out infinite; pointer-events: none; }
      .gift-neon-tiny { width: 3px; height: 3px; animation-duration: 2.2s; }
      @keyframes giftNeonSpark { 0%,100% { opacity: 0; transform: scale(.3); } 50% { opacity: 1; transform: scale(1.2); } }
      .gift-neon:not(.gift-neon-on) * { animation: none !important; }
      .gift-neon:not(.gift-neon-on) .gift-neon-spark { opacity: .6; transform: scale(.8); }
      @media (prefers-reduced-motion: reduce) { .gift-neon-gold, .gift-neon-spark { animation: none; } .gift-neon-spark { opacity: 0; } }
      .lv-vip-row { background: linear-gradient(90deg,#2E1065,#7E22CE,#BE185D,#B45309,#BE185D,#7E22CE,#2E1065); background-size: 300% 100%; animation: lvFlow 4s linear infinite, lvGlow 1.6s ease-in-out infinite }
      .lv-pop { animation: lvPop .5s ease-out }
      .lvm-row { position: relative; overflow: hidden; border-radius: 14px; background: linear-gradient(90deg,#0B0618,#25082F 60%,#3A0A10); border: 1px solid #FF5A1F; animation: lvPop .5s ease-out }
      .lvm-big { box-shadow: 0 0 22px rgba(255,80,0,.85) }
      .lvm-meteor { position: absolute; z-index: 2; top: 50%; left: -80px; width: 90px; height: 14px; margin-top: -7px; border-radius: 999px; background: linear-gradient(90deg,rgba(255,90,0,0),#FF8A00 60%,#FFF3B0); box-shadow: 0 0 14px #FF6A00; animation: lvmFly 1.1s .2s cubic-bezier(.5,0,.9,.6) forwards }
      @keyframes lvmFly { to { left: calc(100% - 70px); opacity: 0 } }
      .lvm-boom { position: absolute; z-index: 2; right: 10px; top: 50%; width: 70px; height: 70px; margin-top: -35px; border-radius: 50%; background: radial-gradient(circle,#FFF3B0 0%,#FF8A00 35%,rgba(255,60,0,0) 70%); opacity: 0; transform: scale(0); animation: lvmBoom .7s 1.2s ease-out forwards }
      @keyframes lvmBoom { 0% { transform: scale(.2); opacity: 1 } 100% { transform: scale(2.2); opacity: 0 } }
      .lvm-ember { position: absolute; z-index: 2; bottom: 0; width: 3px; height: 3px; border-radius: 50%; background: #FFD27A; box-shadow: 0 0 6px 2px #FF6A00; animation: lvmRise 2s linear infinite }
      @keyframes lvmRise { 0% { transform: translate(0,0); opacity: 1 } 100% { transform: translate(10px,-80px); opacity: 0 } }
      .lvm-num { position: relative; z-index: 3; flex-shrink: 0; font-size: 34px; font-weight: 900; font-style: italic; line-height: 1; padding-right: 2px;
        background: linear-gradient(0deg,#FF2A00 0%,#FF8A00 45%,#FFE45C 80%,#FFFFFF 100%); -webkit-background-clip: text; background-clip: text; color: transparent;
        filter: drop-shadow(0 0 6px rgba(255,100,0,.95)) drop-shadow(0 0 14px rgba(255,60,0,.6)); opacity: 0; animation: lvmShow .3s 1.25s forwards, lvmFlick .18s steps(2) infinite alternate }
      @keyframes lvmShow { to { opacity: 1 } }
      @keyframes lvmFlick { to { filter: drop-shadow(0 0 9px rgba(255,140,0,1)) drop-shadow(0 0 18px rgba(255,60,0,.8)) } }
      .prem-gold { background: linear-gradient(90deg,#B45309,#F59E0B,#FDE68A,#F59E0B,#B45309); background-size: 200% 100%; -webkit-background-clip: text; background-clip: text; color: transparent; animation: giftNeonGold 2s linear infinite, premBlink 1.4s ease-in-out infinite }
      @keyframes premBlink { 0%, 100% { opacity: 1; filter: drop-shadow(0 0 3px rgba(245,158,11,.8)) } 50% { opacity: .45; filter: none } }
      @media (prefers-reduced-motion: reduce) { .prem-gold { animation: none } }
      .lvg-row { animation: lvSlide .45s ease-out }
      .lvg-name { position: relative; font-weight: 900; font-size: 14px; letter-spacing: .5px; animation: lvgIn .9s steps(6) 1 both }
      .lvg-name::before, .lvg-name::after { content: attr(data-t); position: absolute; inset: 0; mix-blend-mode: screen; overflow: hidden; white-space: nowrap }
      .lvg-name::before { color: #0FF; clip-path: inset(0 0 55% 0); animation: lvgA 2.5s steps(1) infinite }
      .lvg-name::after { color: #F0F; clip-path: inset(50% 0 0 0); animation: lvgB 2.5s steps(1) infinite }
      @keyframes lvgIn { 0% { opacity: 0; transform: skewX(30deg) } 30% { opacity: 1; transform: skewX(-20deg) translateX(4px) } 60% { transform: skewX(8deg) translateX(-3px) } 100% { transform: none } }
      @keyframes lvgA { 0%, 88% { transform: translate(-2px,0) } 90% { transform: translate(-6px,1px) } 94% { transform: translate(3px,-1px) } }
      @keyframes lvgB { 0%, 86% { transform: translate(2px,0) } 89% { transform: translate(6px,-1px) } 93% { transform: translate(-3px,1px) } }
      @media (prefers-reduced-motion: reduce) { .lvg-name, .lvg-name::before, .lvg-name::after { animation: none } }
      .lvd-on > .lvg-row { animation: lvdEat 1.1s ease-in forwards }
      @keyframes lvdEat { 0% { clip-path: inset(0 0 0 0) } 100% { clip-path: inset(0 0 0 100%) } }
      .lvd-on { animation: lvdShut .35s ease-in 1.5s forwards }
      @keyframes lvdShut { 0% { max-height: 64px } 100% { max-height: 0; opacity: 0 } }
      .lvd-dust { position: absolute; inset: 0; pointer-events: none }
      .lvd-dust i { position: absolute; border-radius: 1px; opacity: 0; animation: lvdFly .9s ease-out var(--d) both }
      @keyframes lvdFly { 0% { transform: translate(0,0); opacity: 0 } 5% { transform: translate(0,0); opacity: 1 } 100% { transform: translate(var(--dx),var(--dy)) rotate(var(--r)); opacity: 0 } }
      @keyframes lvdFade { to { opacity: 0 } }
      @media (prefers-reduced-motion: reduce) { .lvd-dust { display: none } .lvd-on > .lvg-row { animation: lvdFade .6s ease-in forwards } }
      @media (prefers-reduced-motion: reduce) { .lvm-meteor, .lvm-boom, .lvm-ember { display: none } .lvm-num { opacity: 1; animation: none } }
      .lv-slide { animation: lvSlide .45s ease-out }
    `}</style>
  );
}

export function LvBadge({ level, className = "" }: { level: number; className?: string }) {
  const ka = useTranslation().locale === "ka";
  if (level <= 0) return null;
  const base = `inline-flex shrink-0 items-center gap-[1px] rounded-full px-[5px] font-[Arial,Helvetica,sans-serif] text-[10px] font-bold leading-[14px] ${className}`;
  const look = lookFor(level);
  if (level >= LEVEL_MAX) {
    return (
      <span title={ka ? `დონე ${level} VIP` : `Səviyyə ${level} VIP`} className={`${base} lv-vip`}>
        VIP {level}<span aria-hidden="true" className="ml-[1px] text-[9px]">👑</span>
      </span>
    );
  }
  if (level >= LEVEL_PREMIUM) {
    const cls = look === 1 ? "lv-fire" : look === 2 ? "lv-gem" : "lv-gold";
    const icon = look === 1 ? "🔥" : look === 2 ? "💠" : "👑";
    return (
      <span title={ka ? `დონე ${level} (${PREMIUM_LOOKS_KA[look]})` : `Səviyyə ${level} (${PREMIUM_LOOKS[look]})`} className={`${base} ${cls}`}>
        <span aria-hidden="true" className="text-[8px]">{icon}</span><span className="lv-n">{level}</span>
      </span>
    );
  }
  return (
    <span title={ka ? `დონე ${level}` : `Səviyyə ${level}`} className={`${base} text-white`} style={{ background: levelColor(level) }}>
      <span aria-hidden="true" className="text-[8px]">💎</span>{level}
    </span>
  );
}

// Gem badge for the profile card: a gold-framed cut gem, one shape per 10 levels (Yuvarlaq, Ürək, Brilyant, Zümrüd, Alov, Ulduz, VIP taclı).
// Inside a tier the glow and sparkle grow with the level. Shown only on the card (not at the table).
const GEM_TIERS = [
  { a: "#F8FAFC", b: "#94A3B8", c: "#334155" },
  { a: "#DBEAFE", b: "#3B82F6", c: "#1E3A8A" },
  { a: "#F3E8FF", b: "#A855F7", c: "#3B0764" },
  { a: "#FEF9C3", b: "#F59E0B", c: "#78350F" },
  { a: "#FFEDD5", b: "#F97316", c: "#7F1D1D" },
  { a: "#FFFFFF", b: "#67E8F9", c: "#155E75" },
  { a: "#FAE8FF", b: "#C026D3", c: "#3B0764" },
] as const;
const GEM_PATHS: { o: string; f: string; t: string; crown?: boolean }[] = [
  { o: "M20 4a16 16 0 1 0 .01 0z", f: "M20 4V13M20 36V27M4 20h9M36 20h-9M9 9l6 6M31 9l-6 6M9 31l6-6M31 31l-6-6", t: "M15 13h10l2 7-2 7H15l-2-7z" },
  { o: "M20 35C9 27 4 21 4 14a8 8 0 0 1 16-3 8 8 0 0 1 16 3c0 7-5 13-16 21z", f: "M4 14h32M12 7l3 7M28 7l-3 7M15 14l5 21M25 14l-5 21", t: "M15 14l5-4 5 4-5 7z" },
  { o: "M7 15L14 6h12l7 9-13 21z", f: "M7 15h26M14 6l2 9M26 6l-2 9M20 6v9M16 15l4 21M24 15l-4 21M10 15l10 21M30 15l-10 21", t: "M14 6l6 9 6-9" },
  { o: "M11 4h18l6 6v20l-6 6H11l-6-6V10z", f: "M11 4l3 5M29 4l-3 5M5 10l5 3M35 10l-5 3M5 30l5-3M35 30l-5-3M11 36l3-5M29 36l-3-5", t: "M14 9h12l4 4v14l-4 4H14l-4-4V13z" },
  { o: "M20 3c3 7 13 11 13 21a13 13 0 0 1-26 0c0-6 4-9 6-13 1 4 3 5 4 5 0-5 1-9 3-13z", f: "M20 3v33M8 24h24M13 13l7 23M27 15l-7 21", t: "M20 18c2 4 6 6 6 11a6 6 0 0 1-12 0c0-4 4-6 6-11z" },
  { o: "M20 2l5 9 10-1-5 10 5 10-10-1-5 9-5-9-10 1 5-10-5-10 10 1z", f: "M20 2v36M5 10l30 20M35 10L5 30", t: "M20 13l6 3.5v7L20 27l-6-3.5v-7z" },
  { o: "M7 19L14 12h12l7 7-13 19z", f: "M7 19h26M14 12l2 7M26 12l-2 7M20 12v7M16 19l4 19M24 19l-4 19M10 19l10 19M30 19l-10 19", t: "M14 12l6 7 6-7", crown: true },
];

export function GemBadge({ level, size = 26, className = "" }: { level: number; size?: number; className?: string }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const ka = useTranslation().locale === "ka";
  if (level <= 0) return null;
  const tier = level >= LEVEL_MAX ? 6 : Math.min(5, Math.floor(level / 10));
  const c = GEM_TIERS[tier], p = GEM_PATHS[tier];
  const glow = level >= LEVEL_MAX ? 1 : (level % 10) / 9;
  const g = `gm${uid}`;
  return (
    <span title={level >= LEVEL_MAX ? `VIP ${level}` : ka ? `დონე ${level}` : `Səviyyə ${level}`} className={`gem-b inline-flex shrink-0 items-center gap-[3px] ${className}`}>
      <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true" className={tier >= 3 ? "gem-pulse" : undefined} style={{ overflow: "visible", ["--gem-c" as string]: c.b }}>
        <defs>
          <linearGradient id={`${g}b`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={c.a} /><stop offset=".45" stopColor={c.b} /><stop offset="1" stopColor={c.c} /></linearGradient>
          <linearGradient id={`${g}f`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFF6C2" /><stop offset=".45" stopColor="#E6AE2E" /><stop offset="1" stopColor="#7A4A06" /></linearGradient>
          <radialGradient id={`${g}h`}><stop offset="0" stopColor="#fff" stopOpacity=".95" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
          <radialGradient id={`${g}g`}><stop offset="0" stopColor={c.b} stopOpacity=".9" /><stop offset="1" stopColor={c.b} stopOpacity="0" /></radialGradient>
          <clipPath id={`${g}c`}><path d={p.o} /></clipPath>
        </defs>
        <circle cx="20" cy="21" r="20" fill={`url(#${g}g)`} opacity={0.25 + 0.55 * glow} />
        <path d={p.o} fill={`url(#${g}b)`} stroke={`url(#${g}f)`} strokeWidth="2.4" strokeLinejoin="round" />
        <path d={p.f} stroke={`url(#${g}f)`} strokeWidth="0.9" fill="none" opacity=".8" />
        <path d={p.t} fill="#fff" fillOpacity=".3" stroke={`url(#${g}f)`} strokeWidth="0.9" strokeLinejoin="round" />
        <g clipPath={`url(#${g}c)`}><g transform="rotate(25 20 20)"><rect className="gem-shine" x="-30" y="-10" width="10" height="60" fill="#fff" opacity=".55" /></g></g>
        {p.crown ? <><path d="M11 12l2-8 4 4 3-6 3 6 4-4 2 8z" fill={`url(#${g}f)`} stroke="#6B3F02" strokeWidth=".6" strokeLinejoin="round" /><circle cx="20" cy="2.6" r="1.5" fill="#F0ABFC" /><circle cx="13" cy="4.6" r="1" fill="#A5F3FC" /><circle cx="27" cy="4.6" r="1" fill="#A5F3FC" /></> : null}
        <ellipse cx="14" cy={p.crown ? 18 : 13} rx="4" ry="2.4" fill={`url(#${g}h)`} opacity={0.45 + 0.5 * glow} />
        <path className="gem-spark" d="M28 8l1 3 3 1-3 1-1 3-1-3-3-1 3-1z" fill="#fff" style={{ transformOrigin: "28px 12px", transform: `scale(${(0.55 + 0.6 * glow).toFixed(2)})` }} />
      </svg>
      <span className={`gem-n font-[Arial,Helvetica,sans-serif] font-extrabold leading-none ${level >= LEVEL_MAX ? "lv-vip-n" : ""}`}>{level >= LEVEL_MAX ? `VIP ${level}` : level}</span>
    </span>
  );
}

// Keyframes for GemBadge; rendered with the card.
export function GemStyle() {
  return (
    <style>{`
.gem-b .gem-n{font-size:13px;color:#FDE68A;text-shadow:0 1px 2px rgba(0,0,0,.85),0 0 6px rgba(234,179,8,.55)}
.gem-b .gem-n.lv-vip-n{background:linear-gradient(90deg,#FDE68A,#F0ABFC,#FDE68A);background-size:200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:gemVip 2.4s linear infinite;text-shadow:none;filter:drop-shadow(0 1px 1px rgba(0,0,0,.8))}
.gem-b .gem-shine{animation:gemShine 3.2s ease-in-out infinite}
.gem-b .gem-spark{animation:gemSpark 1.8s ease-in-out infinite}
.gem-b .gem-pulse{animation:gemPulse 2.2s ease-in-out infinite}
@keyframes gemShine{0%,55%{transform:translateX(0)}100%{transform:translateX(80px)}}
@keyframes gemSpark{0%,100%{opacity:.35}50%{opacity:1}}
@keyframes gemPulse{0%,100%{filter:drop-shadow(0 0 1px var(--gem-c))}50%{filter:drop-shadow(0 0 5px var(--gem-c))}}
@keyframes gemVip{to{background-position:200% 0}}
@media (prefers-reduced-motion:reduce){.gem-b .gem-shine,.gem-b .gem-spark,.gem-b .gem-pulse,.gem-b .gem-n{animation:none}}
`}</style>
  );
}

// The "joined the table" line of an ordinary player (glitch look) turns to dust 5 s after it appears: it is eaten from left to
// right while grains drift up and away, then its place in the chat closes. A line that has gone stays gone (also after re-renders).
const joinGone = new Set<number>();
const dustRnd = (n: number) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
const DUST_COLORS = ["#0A0A0F", "#1F1F2E", "#F0F", "#0FF", "#C4B5FD", "#9CA3AF"];
const DUST = Array.from({ length: 80 }, (_, i) => {
  const x = dustRnd(i) * 100, size = 2 + dustRnd(i + 5) * 4;
  return { left: `${x.toFixed(1)}%`, top: `${(dustRnd(i + 3) * 100).toFixed(1)}%`, size, color: DUST_COLORS[i % DUST_COLORS.length], dx: `${(30 + dustRnd(i + 7) * 70).toFixed(0)}px`, dy: `${(-30 - dustRnd(i + 9) * 60).toFixed(0)}px`, r: `${(dustRnd(i) * 360).toFixed(0)}deg`, d: `${(x / 100).toFixed(2)}s` };
});
export const JOIN_SHOW_MS = 5000;
export function JoinDust({ id, children }: { id: number; children: ReactNode }) {
  const [phase, setPhase] = useState<"show" | "dust" | "gone">(() => (joinGone.has(id) ? "gone" : "show"));
  useEffect(() => {
    if (phase === "show") { const timer = window.setTimeout(() => setPhase("dust"), JOIN_SHOW_MS); return () => window.clearTimeout(timer); }
    if (phase === "dust") { joinGone.add(id); const timer = window.setTimeout(() => setPhase("gone"), 1900); return () => window.clearTimeout(timer); }
    return undefined;
  }, [phase, id]);
  if (phase === "gone") return null;
  return (
    <div className={`relative mx-[7px] w-fit max-w-[calc(100%-14px)] ${phase === "dust" ? "lvd-on" : ""}`}>
      {children}
      {phase === "dust" ? (
        <span aria-hidden="true" className="lvd-dust">
          {DUST.map((grain, i) => <i key={i} style={{ left: grain.left, top: grain.top, width: grain.size, height: grain.size, background: grain.color, "--dx": grain.dx, "--dy": grain.dy, "--r": grain.r, "--d": grain.d } as CSSProperties} />)}
        </span>
      ) : null}
    </div>
  );
}
