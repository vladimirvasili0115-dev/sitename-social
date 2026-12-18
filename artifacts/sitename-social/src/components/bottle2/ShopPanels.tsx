"use client";
import { useCallback, useEffect, useId, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Check, ChevronRight, Copy, Heart, Lock } from "lucide-react";
import { useTranslation } from "@/i18n/useTranslation";
import type { TranslationKey } from "@/i18n/LanguageProvider";
import { cn } from "@/lib/utils";
import { cartoonAvatar } from "./avatarArt";

// Pictures for the shop are glossy 3D emoji kept in public/gifts.
export const emojiSrc = (emoji: string) => `/gifts/${Array.from(emoji).map((char) => char.codePointAt(0)!.toString(16)).filter((hex) => hex !== "fe0f").join("-")}.webp`;
const Pic = ({ e, className }: { e: string; className?: string }) => <img src={emojiSrc(e)} alt="" draggable={false} className={cn("select-none object-contain drop-shadow-[0_3px_3px_rgba(0,0,0,0.25)]", className)} />;
const H = ({ size = 13 }: { size?: number }) => <Heart size={size} fill="#F2343F" stroke="none" className="inline shrink-0 align-[-2px]" />;

// V2: heart packs are bought with crystals (the manat figure is only what that many crystals are worth).
export const shopPacks: { hearts: number; crystals: number; price: number; bonus?: number; tag?: "best" | "hit"; art: string }[] = [
  { hearts: 360000, crystals: 310000, price: 290, tag: "best", art: "" }, { hearts: 170000, crystals: 150000, price: 150, art: "" }, { hearts: 100000, crystals: 80000, price: 120, art: "" },
  { hearts: 60000, crystals: 50000, price: 75, art: "" }, { hearts: 36000, crystals: 30000, price: 45, tag: "hit", art: "" }, { hearts: 12000, crystals: 10000, price: 15, art: "" },
];

// The premium crystal: a violet cut gem in a gold frame with a soft glow and a moving shine (the market pictures).
export function PremiumGem({ size = 40, className, glow = true }: { size?: number; className?: string; glow?: boolean }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 100 88" width={size} height={size * 0.88} className={cn("shrink-0 overflow-visible", className)} aria-hidden="true">
      <defs>
        <linearGradient id={`g${id}gold`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFF3B0" /><stop offset=".35" stopColor="#F5C542" /><stop offset=".7" stopColor="#B7791F" /><stop offset="1" stopColor="#FDE68A" /></linearGradient>
        <linearGradient id={`g${id}a`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#C084FC" /><stop offset="1" stopColor="#6D28D9" /></linearGradient>
        <linearGradient id={`g${id}b`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#7C3AED" /><stop offset="1" stopColor="#3B0764" /></linearGradient>
        <linearGradient id={`g${id}c`} x1="1" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#A855F7" /><stop offset="1" stopColor="#4C1D95" /></linearGradient>
        <radialGradient id={`g${id}glow`} cx=".5" cy=".55" r=".5"><stop offset="0" stopColor="#C084FC" stopOpacity=".75" /><stop offset="1" stopColor="#C084FC" stopOpacity="0" /></radialGradient>
        <linearGradient id={`g${id}shine`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".5" stopColor="#fff" stopOpacity=".7" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
        <clipPath id={`g${id}clip`}><path d="M22 6 H78 L96 30 L50 84 L4 30 Z" /></clipPath>
      </defs>
      {glow ? <ellipse cx="50" cy="48" rx="56" ry="48" fill={`url(#g${id}glow)`} className="[animation:pgGlow_2.4s_ease-in-out_infinite]" /> : null}
      <g clipPath={`url(#g${id}clip)`}>
        <path d="M4 30 L22 6 L36 30 Z" fill={`url(#g${id}a)`} /><path d="M22 6 H50 L36 30 Z" fill="#D8B4FE" /><path d="M50 6 H78 L64 30 Z" fill="#C4B5FD" />
        <path d="M78 6 L96 30 L64 30 Z" fill={`url(#g${id}c)`} /><path d="M36 30 L50 6 L64 30 Z" fill="#A78BFA" />
        <path d="M4 30 H36 L50 84 Z" fill={`url(#g${id}b)`} /><path d="M36 30 H64 L50 84 Z" fill="#7C3AED" /><path d="M64 30 H96 L50 84 Z" fill={`url(#g${id}c)`} />
        <rect x="-60" y="0" width="40" height="88" fill={`url(#g${id}shine)`} transform="skewX(-20)" className="[animation:pgShine_2.8s_ease-in-out_infinite]" />
      </g>
      <path d="M22 6 H78 L96 30 L50 84 L4 30 Z M4 30 H96 M22 6 L36 30 L50 84 L64 30 L78 6 M36 30 L50 6 L64 30" fill="none" stroke={`url(#g${id}gold)`} strokeWidth="3.2" strokeLinejoin="round" />
      <circle cx="30" cy="16" r="2.2" fill="#fff" className="[animation:pgSpark_1.8s_ease-in-out_infinite]" />
      <style>{"@keyframes pgShine{0%,35%{transform:translateX(0) skewX(-20deg)}100%{transform:translateX(190px) skewX(-20deg)}}@keyframes pgGlow{0%,100%{opacity:.55}50%{opacity:1}}@keyframes pgSpark{0%,100%{opacity:0;transform:scale(.4)}50%{opacity:1;transform:scale(1.3)}}"}</style>
    </svg>
  );
}
// "Qızıl çərçivə" crystal: a solid CSS-3D gem (8 crown + 8 pavilion facets + the table) with gold edges.
// It turns around its own axis and every facet is lit from the upper left as it turns (shade + shine).
const GEM_N = 8;
const GEM_L = (() => { const v = [-0.45, 0.75, 0.6], m = Math.hypot(...v); return v.map((x) => x / m); })();
const GEM_H = (() => { const v = [GEM_L[0], GEM_L[1], GEM_L[2] + 1], m = Math.hypot(...v); return v.map((x) => x / m); })();
type GemFacet = { az: number; h: number; v: number; crown: boolean };
const gemSpinners = new Set<(t: number) => void>();
let gemRaf = 0;
const gemLoop = (t: number) => { gemSpinners.forEach((f) => f(t)); gemRaf = gemSpinners.size ? requestAnimationFrame(gemLoop) : 0; };
export const SpinGem = ({ size = 40, glow = true, className, delay = 0 }: { size?: number; glow?: boolean; className?: string; delay?: number }) => {
  const rotRef = useRef<HTMLSpanElement>(null);
  const fillRefs = useRef<(SVGPolygonElement | null)[]>([]);
  const gid = useId().replace(/:/g, "");
  const geo = useMemo(() => {
    const R = size * 0.5, Hc = size * 0.22, Hp = size * 0.56, r = R * 0.56, half = Math.PI / GEM_N;
    const side = 2 * R * Math.sin(half), ap = R * Math.cos(half), ts = 2 * r * Math.sin(half), apT = r * Math.cos(half);
    const Lp = Math.hypot(ap, Hp), al = (Math.atan2(ap, Hp) * 180) / Math.PI, Lc = Math.hypot(ap - apT, Hc), be = (Math.atan2(ap - apT, Hc) * 180) / Math.PI;
    const ins = ((side - ts) / 2 / side) * 100;
    const oct = Array.from({ length: GEM_N }, (_, k) => { const t = ((k + 0.5) * 2 * Math.PI) / GEM_N; return `${50 + 50 * Math.sin(t)},${50 - 50 * Math.cos(t)}`; }).join(" ");
    const faces: { w: number; h: number; pts: string; style: CSSProperties; f: GemFacet }[] = [];
    for (let k = 0; k < GEM_N; k++) {
      const ph = (k * 360) / GEM_N;
      faces.push({ w: side, h: Lp, pts: "0,0 100,0 50,100", style: { marginLeft: -side / 2, transformOrigin: "50% 0", transform: `rotateY(${ph}deg) translateZ(${ap}px) rotateX(${-al}deg)` }, f: { az: ph, h: Hp / Lp, v: -ap / Lp, crown: false } });
      faces.push({ w: side, h: Lc, pts: `${ins},0 ${100 - ins},0 100,100 0,100`, style: { marginLeft: -side / 2, marginTop: -Lc, transformOrigin: "50% 100%", transform: `rotateY(${ph}deg) translateZ(${ap}px) rotateX(${be}deg)` }, f: { az: ph, h: Hc / Lc, v: (ap - apT) / Lc, crown: true } });
    }
    faces.push({ w: 2 * r, h: 2 * r, pts: oct, style: { marginLeft: -r, marginTop: -r, backfaceVisibility: "visible", transform: `translateY(${-Hc}px) rotateX(90deg)` }, f: { az: 0, h: 0, v: 1, crown: true } });
    return faces;
  }, [size]);
  useEffect(() => {
    const paint = (t: number) => {
      const th = ((t / 1000 + delay) * 40) % 360;
      if (rotRef.current) rotRef.current.style.transform = `rotateX(-16deg) rotateY(${th}deg)`;
      geo.forEach(({ f }, i) => {
        const a = ((f.az + th) * Math.PI) / 180, n = [Math.sin(a) * f.h, f.v, Math.cos(a) * f.h];
        const d = Math.max(0, n[0] * GEM_L[0] + n[1] * GEM_L[1] + n[2] * GEM_L[2]);
        const sp = Math.pow(Math.max(0, n[0] * GEM_H[0] + n[1] * GEM_H[1] + n[2] * GEM_H[2]), 16);
        fillRefs.current[i]?.setAttribute("fill", `hsl(268,82%,${Math.min(96, 20 + 40 * d + (f.crown ? 4 : 0) + 70 * sp)}%)`);
      });
    };
    gemSpinners.add(paint);
    if (!gemRaf) gemRaf = requestAnimationFrame(gemLoop);
    return () => { gemSpinners.delete(paint); };
  }, [geo, delay]);
  const box = size * 1.2;
  return (
    <span className={cn("relative inline-block shrink-0", className)} style={{ width: box, height: box }}>
      {glow ? <span className="absolute inset-[-20%] rounded-full bg-[radial-gradient(circle,rgba(245,197,66,0.4),rgba(245,197,66,0)_62%)]" /> : null}
      <span className="absolute inset-0" style={{ perspective: size * 6 }}>
        <span ref={rotRef} className="absolute left-1/2 top-[40%] [transform-style:preserve-3d]">
          {geo.map(({ w, h, pts, style }, i) => (
            <span key={i} className="absolute left-1/2 top-1/2 [backface-visibility:hidden]" style={{ width: w, height: h, ...style }}>
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="block h-full w-full overflow-visible">
                <defs><linearGradient id={`${gid}s`} x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".35" /><stop offset=".6" stopColor="#fff" stopOpacity="0" /></linearGradient></defs>
                <polygon ref={(el) => { fillRefs.current[i] = el; }} points={pts} fill="hsl(268,82%,40%)" />
                <polygon points={pts} fill={`url(#${gid}s)`} stroke="#F5C542" strokeWidth={size >= 36 ? 2.2 : 1.4} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
              </svg>
            </span>
          ))}
        </span>
      </span>
    </span>
  );
};
const Gem = ({ size = 13 }: { size?: number }) => <PremiumGem size={size} glow={false} className="inline-block align-[-2px]" />;
// Sale: until this moment the packs cost the listed price; after it the server (paket-HW) charges double.
export const SALE_END = Date.parse("2026-11-10T23:59:00+04:00");
const saleWords: Record<string, { title: string; d: string; h: string; m: string; s: string }> = {
  az: { title: "ENDİRİM BİTİR!", d: "Gün", h: "Saat", m: "Dəq", s: "San" },
  tr: { title: "İNDİRİM BİTİYOR!", d: "Gün", h: "Saat", m: "Dak", s: "San" },
  ru: { title: "СКИДКА ЗАКАНЧИВАЕТСЯ!", d: "Дн", h: "Час", m: "Мин", s: "Сек" },
  ka: { title: "ფასდაკლება მთავრდება!", d: "დღე", h: "სთ", m: "წთ", s: "წმ" },
  en: { title: "SALE ENDS SOON!", d: "Days", h: "Hrs", m: "Min", s: "Sec" },
};
// Only this small banner ticks every second, so the rest of the shop is not redrawn.
function SaleBanner({ locale, onEnd }: { locale: string; onEnd: () => void }) {
  const x = saleWords[locale] ?? saleWords.en;
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  const left = Math.max(0, Math.floor((SALE_END - now) / 1000));
  useEffect(() => { if (left === 0) onEnd(); }, [left, onEnd]);
  const cells: [number, string][] = [[Math.floor(left / 86400), x.d], [Math.floor((left % 86400) / 3600), x.h], [Math.floor((left % 3600) / 60), x.m], [left % 60, x.s]];
  return (
    <div role="timer" className="relative mx-2.5 mb-1.5 shrink-0 rounded-[10px] bg-[#E0242F] px-2 pb-2 pt-1.5 text-center text-white shadow-[0_2px_4px_-1px_rgba(0,0,0,0.25)]">
      <p className="text-[15px] font-extrabold tracking-wide">{x.title}</p>
      <div className="mt-1.5 flex justify-center gap-1.5">
        {cells.map(([n, label]) => (
          <span key={label} className="w-[52px] rounded-md bg-white py-0.5 text-[#A3121B]"><b className="block text-[18px] leading-tight tabular-nums">{String(n).padStart(2, "0")}</b><small className="block text-[10px] font-bold">{label}</small></span>
        ))}
      </div>
    </div>
  );
}

// Active play rewards: minutes of play today → hearts.
// [minutes, hearts, level number sent to the server]. The 1 hour level is number 4 (bit 8) so the claims already made today by the 4/8/12 hour levels (bits 1, 2, 4) stay valid.
// Activity bonus (paket-KQ): 250 hearts for every full hour played today, at most 12 times a day; hours not taken yet stay to be taken.
export const ACTIVE_HOUR_PRIZE = 400; // V2 (Kristal market): 400 hearts + 100 crystals every played hour
export const ACTIVE_HOUR_CRYSTALS = 100;
// V2 Kristal market: crystal packs bought with the manat balance (the 50 ₼ pack also gives the "Enigma" entrance for a month).
export const crystalPacks: { crystals: number; price: number; bonus?: number; enigma?: boolean; tag?: "best" }[] = [
  { crystals: 10000, price: 15 }, { crystals: 30000, price: 45 }, { crystals: 50000, price: 75, enigma: true },
  { crystals: 80000, price: 120 }, { crystals: 150000, price: 150 }, { crystals: 310000, price: 290, tag: "best" },
];
export const ACTIVE_HOUR_MAX = 12;
// How many hourly bonuses are taken today: the count sits above the 4 old bits; the old 1-hour bonus (bit 8) counts as the first one.
export const activeTaken = (claimed: number) => Math.max(claimed >> 4, claimed & 8 ? 1 : 0);
export const formatActive = (secs: number, t: (key: TranslationKey) => string) => `${Math.floor(secs / 3600)}${t("bottle.hourShort")} ${Math.floor((secs % 3600) / 60)}${t("bottle.minShort")}`;

// The original bank (bottle-html5 BankDialog + bank CSS): a pink window with the heart pattern on top and
// 90×146 white cards, each with a coloured stripe, a picture and a small button. Our own cards (active play,
// season pass, channel, VIP, friends, compliments) are drawn the same way as the original's.
// "Masa fonu" card logo: three real table backgrounds fanned out like cards in gold frames, a bottle on the front one, twinkling sparks.
function TableBgLogo() {
  const tile = (id: number, rot: number, x: number, z: number, big = false) => (
    <span className={cn("absolute top-1/2 block overflow-hidden rounded-[5px] bg-cover bg-center shadow-[0_2px_5px_rgba(0,0,0,0.35)] ring-[1.5px] ring-[#F5C542]", big ? "h-[38px] w-[32px]" : "h-[31px] w-[26px]")} style={{ backgroundImage: `url(/bottle2/bgl/l${id}.svg)`, left: `calc(50% + ${x}px)`, transform: `translate(-50%, -50%) rotate(${rot}deg)`, zIndex: z }} />
  );
  return (
    <span aria-hidden="true" className="relative block h-[46px] w-[76px]">
      {tile(4, -18, -17, 1)}
      {tile(2, 18, 17, 1)}
      {tile(1, 0, 0, 2, true)}
      <svg viewBox="0 0 10 24" className="absolute left-1/2 top-1/2 z-[3] h-[22px] w-[10px] -translate-x-1/2 -translate-y-1/2 rotate-[35deg] [filter:drop-shadow(0_1px_1px_rgba(0,0,0,0.5))]">
        <path d="M3.6 0h2.8v5.5c0 1 2.6 2.4 2.6 5.2V22a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V10.7c0-2.8 2.6-4.2 2.6-5.2z" fill="#4ADE80" stroke="#fff" strokeWidth=".9" />
        <path d="M2.4 11v10" stroke="#B7F5C0" strokeWidth="1.1" strokeLinecap="round" opacity=".8" />
      </svg>
      <span className="tbg-spark absolute left-[6px] top-[2px] z-[4] text-[10px] leading-none text-[#F5C542]">✦</span>
      <span className="tbg-spark absolute right-[4px] top-[30px] z-[4] text-[8px] leading-none text-[#F5C542] [animation-delay:.7s]">✦</span>
      <span className="tbg-spark absolute right-[10px] top-[-2px] z-[4] text-[7px] leading-none text-white [animation-delay:1.3s]">✦</span>
      <style>{`@keyframes tbgSpark { 0%, 100% { opacity: .2; transform: scale(.6) } 50% { opacity: 1; transform: scale(1.15) } } .tbg-spark { animation: tbgSpark 1.8s ease-in-out infinite } @media (prefers-reduced-motion: reduce) { .tbg-spark { animation: none } }`}</style>
    </span>
  );
}

export function ShopPanel({ onTableBg, onAnimations, crystalMode, onCrystalMarket, crystals, onCrystal, hearts, coins, activeSecs, payNote, onActive, onVip, onPlus, onInvite, onCompliments, onPack, onPass, packNote, promoPct }: {
  onTableBg?: () => void; onAnimations?: () => void; crystalMode?: boolean; onCrystalMarket?: () => void; crystals?: number | null; onCrystal?: (pack: { crystals: number; price: number }) => void; hearts: number; coins?: number | null; activeSecs: number; payNote: boolean; packNote?: ReactNode; onActive: () => void; onVip: () => void; onPlus: () => void; onInvite: () => void; onCompliments: () => void; onPack: (pack: { hearts: number; price: number }) => void; onPass: () => void; promoPct?: number | null;
}) {
  const { t, locale } = useTranslation();
  const [saleOn, setSaleOn] = useState(() => Date.now() < SALE_END);
  const endSale = useCallback(() => setSaleOn(false), []);
  const priceOf = (price: number) => (saleOn ? price : price * 2);
  // "Ayın son şansı" discount (until 30.11.2026): the same rounding as the server (whole coins, rounded up).
  const promoOf = (price: number) => (promoPct ? Math.ceil((Math.round(priceOf(price) * 100) * (100 - promoPct)) / 100) / 100 : priceOf(price));
  const O = "/custom/orig/";
  const bg = (name: string) => ({ backgroundImage: `url(${O}${name}.svg)` });
  const heart = (n: number, big = false) => <span className={cn("whitespace-nowrap bg-no-repeat font-bold text-[rgb(255,62,0)]", big ? "pl-[18px] [background-position:left_-1px] [background-size:17px_18px]" : "pl-3 [background-position:left_1px] [background-size:11px_9px]")} style={bg("bank_heart")}>{n.toLocaleString("ru-RU")}</span>;
  const withHeart = (text: string, n: number) => { const [a, b = ""] = text.split("{n}"); return <>{a}{heart(n)}{b}</>; };
  const card = (key: string, stripe: string, desc: ReactNode, icon: ReactNode, button: ReactNode, label?: ReactNode) => (
    <li key={key} className="relative box-border flex h-[146px] w-[90px] flex-col items-center justify-between rounded-[10px] bg-white p-2 shadow-[0_2px_4px_-1px_rgba(0,0,0,0.2)]">
      {label}
      <span aria-hidden="true" className="absolute left-0 top-7 h-[65px] w-[90px] bg-[length:90px_65px] bg-no-repeat" style={bg(stripe)} />
      <div className="relative z-0 mt-1.5 flex flex-1 flex-col items-center text-center text-[16px] leading-tight">{desc}</div>
      <div className="relative z-0 flex items-center justify-center">{icon}</div>
      {button}
    </li>
  );
  const btn = (color: string, onClick: () => void, children: ReactNode) => <button type="button" onClick={onClick} className={cn("mt-[11px] flex h-[26px] w-[74px] shrink-0 items-center justify-center overflow-hidden text-ellipsis whitespace-nowrap rounded-[5px] px-0.5 leading-[26px] text-white active:brightness-90", typeof children === "string" && children.length > 9 ? "text-[12px]" : "text-[14px]")} style={{ backgroundColor: color }}>{children}</button>;
  const blue = "rgb(47,137,233)", green = "rgb(151,202,49)", cyan = "rgb(7,189,240)";
  const icon = (name: string, w: number, h: number) => <span aria-hidden="true" className="block bg-contain bg-center bg-no-repeat" style={{ ...bg(name), width: w, height: h }} />;
  const small = "text-[10px] leading-[1.1] text-[#424242]";
  return (
    <div className="relative flex max-h-full min-h-0 flex-col overflow-hidden rounded-[17px]">
      <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-0 h-[238px] rounded-t-[17px] bg-repeat-x [background-position-y:-8px] [background-size:auto_238px]" style={bg("bank_bg")} />
      <div className="relative flex shrink-0 flex-col items-center">
        {crystalMode && onCrystalMarket ? <button type="button" onClick={onCrystalMarket} className="absolute left-2.5 top-3 z-[2] rounded-full bg-white/30 px-2.5 py-1 text-[12px] font-bold text-white hover:bg-white/40">{locale === "ka" ? "← გულები" : "← Ürək al"}</button> : null}
        <p className="mb-1 mt-[15px] text-[14px] font-bold text-white">{crystalMode ? <span className="inline-flex items-center gap-1"><Gem size={16} /> Crystal Market</span> : t("bottle.bankTitle")}</p>
        <p className="mb-2.5 flex items-center gap-1 rounded-full bg-white/25 px-2.5 py-0.5 text-[12px] font-bold text-white">{t("bottle.balance")}: <span className="pl-[14px] bg-no-repeat [background-position:left_center] [background-size:12px_12px]" style={bg("bank_heart")}>{hearts.toLocaleString("ru-RU")}</span></p>
        {true ? <p className="-mt-1.5 mb-2.5 rounded-full bg-white/25 px-2.5 py-0.5 text-[12px] font-bold tabular-nums text-white inline-flex items-center gap-1"><PremiumGem size={16} glow={false} /> {crystals == null ? "…" : crystals.toLocaleString("ru-RU")}</p> : null}
        {coins == null || !crystalMode ? null : <p className="-mt-1.5 mb-2.5 rounded-full bg-white/25 px-2.5 py-0.5 text-[12px] font-bold tabular-nums text-white">₼ {(coins / 100).toLocaleString("ru-RU", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>}
      </div>
      {saleOn ? <SaleBanner locale={locale} onEnd={endSale} /> : null}
      <ul className="relative grid min-h-0 grid-cols-3 gap-[5px] overflow-y-auto px-2.5 pb-2.5 pt-[3px] [scrollbar-width:none] [@media(min-width:700px)]:grid-cols-4">
        {crystalMode ? null : <>
        {onCrystalMarket ? card("crystalmarket", "bank_cyan_bg", <><span className="mt-auto flex translate-y-0.5 flex-col items-center leading-none"><span className="text-[17px] font-black text-[#6D28D9]">CRYSTAL</span><span className="mt-[2px] text-[11px] font-bold tracking-[0.2em] text-[#7C3AED]">MARKET</span></span></>, <span className="relative flex items-end"><SpinGem size={24} className="-mr-3" glow={false} /><SpinGem size={40} delay={0.4} className="relative z-[1] -translate-y-1" /><SpinGem size={24} delay={0.8} className="-ml-3" glow={false} /></span>, btn("rgb(37,99,235)", onCrystalMarket, locale === "ka" ? "ნახვა" : "Bax"), <span className="absolute -left-1 -right-1 -top-1 z-[1] mx-auto flex h-[18px] w-fit items-center justify-center rounded-[3px] bg-[linear-gradient(90deg,#2563EB,#7C3AED)] px-1.5 text-[8.5px] font-bold text-white shadow"><span className="whitespace-nowrap">{locale === "ka" ? "ახალი" : "Yeni"}</span></span>) : null}
        {card("vip", "bank_gold_bg", <><span className="font-bold text-[rgb(255,144,0)]">VIP</span><span className="-mt-[3px] text-[11px] text-[rgb(255,144,0)]">{t("bottle.bankStatus")}</span></>, icon("bank_vip", 55, 37), btn(blue, onVip, t("bottle.details")))}
        </>}
        {crystalMode ? <>{card("anim", "bank_violet_bg", <span className={cn(small, "font-bold")}>{locale === "az" ? "Animasiya marketi" : locale === "ka" ? "ანიმაციების მარკეტი" : "Animation market"}</span>, <span aria-hidden="true" className="flex h-[40px] items-center gap-0.5 text-[24px] leading-none"><span className="[filter:drop-shadow(0_0_4px_#a855f7)]">🔮</span><span>🌼</span></span>, btn(blue, onAnimations ?? onInvite, t("bottle.details")))}{card("tablebg", "bank_cyan_bg", <span className={cn(small, "font-bold")}>{locale === "az" ? "Masa fonu" : locale === "ka" ? "მაგიდის ფონი" : "Table background"}</span>, <TableBgLogo />, <button type="button" disabled aria-disabled="true" className="mt-[11px] flex h-[26px] w-[74px] shrink-0 cursor-not-allowed items-center justify-center whitespace-nowrap rounded-[5px] bg-[#B0B7C3] px-0.5 text-[12px] leading-[26px] text-white">{t("bottle.details")}</button>, <span className="absolute -top-2 left-1/2 z-[1] -translate-x-1/2 whitespace-nowrap rounded-full bg-[#F59E0B] px-2 py-px text-[11px] font-extrabold text-white shadow">{locale === "az" ? "Tezliklə" : locale === "ka" ? "მალე" : locale === "ru" ? "Скоро" : "Soon"}</span>)}</> : null}{/* "Masa fonu" is frozen for now (owner, 19.12.2026): the card says "Tezliklə" and its button does nothing. Was: btn(blue, onTableBg ?? onCompliments, t("bottle.details")) */}
        {card("active", "bank_blue_bg", <span className={small}>{t("bottle.activeTitle")}<b className="mt-0.5 block text-[rgb(47,137,233)]">{formatActive(activeSecs, t)}</b></span>, <Pic e="⏰" className="h-10 w-10" />, btn(cyan, onActive, t("bottle.details")))}
        {crystalMode ? null : <>{card("friends", "bank_violet_bg", <span className={small}>{withHeart(t("bottle.bankInvite"), 3000)}</span>, icon("bank_friends", 68, 40), btn(blue, onInvite, t("bottle.details")))}{card("compliments", "bank_cyan_bg", <span className={small}>{withHeart(t("bottle.bankCompliment"), 10)}</span>, icon("bank_compliment", 70, 47), btn(blue, onCompliments, t("bottle.details")))}</>}
        {crystalMode ? <>
        {crystalPacks.map((pack, i) => card(`c${pack.crystals}`, "bank_cyan_bg",
          <><span className="whitespace-nowrap text-[15px] font-black tabular-nums text-[#6D28D9]"><Gem size={14} />{pack.crystals.toLocaleString("ru-RU")}</span>{pack.bonus ? <span className="-mt-[2px] text-[11px] font-bold text-[#0EA5E9]">+{pack.bonus}% bonus</span> : null}</>,
          <span className="relative flex items-end justify-center">{(() => { const count = Math.min(3, 1 + Math.floor(i / 2)); return Array.from({ length: count }, (_, n) => <SpinGem key={n} delay={n * 0.4} size={count === 1 ? 44 + i * 4 : n === 1 ? 40 : 28} glow={n === 1 || count === 1} className={cn(count > 1 && (n === 0 ? "-mr-3" : n === 2 ? "-ml-3" : "relative z-[1] -translate-y-1"))} />); })()}</span>,
          btn(green, () => onCrystal?.(pack), <span className="tabular-nums">{pack.price} ₼</span>),
          pack.enigma ? <span className="absolute -left-1 -right-1 -top-1 z-[1] mx-auto flex h-[18px] w-fit max-w-[98px] items-center justify-center rounded-[3px] bg-[linear-gradient(90deg,#7C3AED,#DB2777)] px-1.5 text-[8.5px] font-bold text-white shadow-[0_1px_2px_rgba(0,0,0,0.25)]"><span className="whitespace-nowrap">🎁 {locale === "ka" ? "+1 თვე Enigma" : "+1 ay Enigma"}</span></span> : pack.tag ? <span className="absolute -left-1 -right-1 -top-1 z-[1] mx-auto flex h-[18px] w-fit max-w-[98px] items-center justify-center rounded-[3px] px-1.5 text-[8.5px] font-bold text-white shadow-[0_1px_2px_rgba(0,0,0,0.25)]" style={{ backgroundColor: "#E6007E" }}><span className="whitespace-nowrap">{locale === "ka" ? "ყველაზე მომგებიანი" : "Ən sərfəli"}</span></span> : undefined))}
        </> : <>
        {shopPacks.map((pack, i) => card(`p${pack.hearts}`, "bank_gold_bg",
          <><span className="pl-[18px] font-bold text-[rgb(255,62,0)] bg-no-repeat [background-position:left_-1px] [background-size:17px_18px]" style={bg("bank_heart")}>{pack.hearts.toLocaleString("ru-RU")}</span>{pack.bonus ? <span className="-mt-[3px] text-[11px] text-[rgb(255,143,0)]">{pack.bonus}% {t("bottle.bankBonus")}</span> : null}</>,
          <span className="relative block bg-contain bg-no-repeat" style={{ ...bg(`bank_opt_${shopPacks.length - i}`), ...[{ w: 50, h: 24 }, { w: 72, h: 33 }, { w: 55, h: 41 }, { w: 68, h: 42 }, { w: 63, h: 50 }, { w: 88, h: 52 }, { w: 86, h: 53 }].map(({ w, h }) => ({ width: w, height: h }))[Math.min(6, shopPacks.length - i - 1)] }} />,
          <><span className="-mb-[10px] mt-0.5 text-[10px] font-bold tabular-nums leading-none text-[#7A6A6C]">= {pack.price} ₼</span>{btn(green, () => { if (crystals != null && crystals < pack.crystals) onCrystalMarket?.(); else onPack(pack); }, <span className="inline-flex items-center gap-[2px] text-[13px] tabular-nums"><PremiumGem size={15} glow={false} />{pack.crystals.toLocaleString("ru-RU")}</span>)}</>,
          pack.tag ? <span className="absolute -left-1 -right-1 -top-1 z-[1] mx-auto flex h-[18px] w-fit min-w-16 max-w-[98px] justify-center rounded-[3px] px-1.5 text-[8.5px] font-bold text-white shadow-[0_1px_2px_rgba(0,0,0,0.25)]" style={{ backgroundColor: pack.tag === "best" ? "#E6007E" : "#A24DC2" }}><span className="mt-[2px] whitespace-nowrap">{t(pack.tag === "best" ? "bottle.bankProfit" : "bottle.bankHit")}</span></span> : undefined))}
        </>}
      </ul>
      {packNote ? <div role="status" className="relative mx-2.5 mb-2.5 rounded-[5px] border border-[rgb(239,102,102)] bg-[rgb(255,245,207)] px-2 py-1.5 text-center text-[12px] font-bold text-[#424242]">{packNote}</div> : null}
      {payNote ? <p role="status" className="relative mx-2.5 mb-2.5 rounded-[5px] border border-[rgb(239,102,102)] bg-[rgb(255,245,207)] px-2 py-1.5 text-center text-[12px] font-bold text-[#424242]">{t("bottle.paySoon")}</p> : null}
    </div>
  );
}

// What came back from taking an activity bonus: "ok", or why it was not given.
export type ActiveClaimResult = "ok" | "day" | "time" | "got" | "net";
const ACTIVE_FAIL: Record<Exclude<ActiveClaimResult, "ok">, TranslationKey> = { day: "bottle.activeFailDay", time: "bottle.activeFailTime", got: "bottle.activeFailGot", net: "bottle.activeFailNet" };
export function ActivePanel({ secs, claimed, live, onClaim }: { secs: number; claimed: number; live: boolean; onClaim: () => Promise<ActiveClaimResult> }) {
  const { t } = useTranslation();
  // While a request is on its way the button is locked (no double taps); when the bonus was not given, the reason is shown.
  const [busy, setBusy] = useState(false);
  const [fail, setFail] = useState<Exclude<ActiveClaimResult, "ok"> | null>(null);
  useEffect(() => { if (!fail) return; const timer = window.setTimeout(() => setFail(null), 5000); return () => window.clearTimeout(timer); }, [fail]);
  const taken = activeTaken(claimed);
  const done = taken >= ACTIVE_HOUR_MAX;
  const ready = Math.max(0, Math.min(ACTIVE_HOUR_MAX, Math.floor(secs / 3600)) - taken); // full hours not taken yet
  const next = (taken + 1) * 3600; // played seconds the next bonus needs
  const take = () => {
    if (busy) return;
    setBusy(true); setFail(null);
    void onClaim().then((result) => { if (result !== "ok") setFail(result); }).catch(() => setFail("net")).finally(() => setBusy(false));
  };
  return (
    <div className="max-h-[calc(100cqh-56px)] overflow-y-auto overscroll-contain text-[#1F2937] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <div className="flex flex-col items-center"><Pic e="⏰" className="h-11 w-11" /><p className="text-sm text-[#6B7280]">{t("bottle.activeToday")}</p><p className="text-2xl font-black tabular-nums text-[#7C3AED]">{formatActive(secs, t)}</p></div>
      {/* the bar fills up towards the next full hour */}
      <div className="my-2 h-2.5 overflow-hidden rounded-full bg-[#EDE9FE]"><span className="block h-full rounded-full bg-[linear-gradient(90deg,#A16BFF,#7C3AED)]" style={{ width: `${done || ready ? 100 : Math.min(100, ((secs - taken * 3600) / 3600) * 100)}%` }} /></div>
      <div className={cn("flex items-center gap-3 rounded-xl border p-2", done ? "border-[#BBF7D0] bg-[#F0FDF4]" : "border-[#E5E7EB] bg-white")}>
        <span className="w-16 shrink-0 text-sm font-bold">1 {t("bottle.hourLong")}</span>
        <span className="flex flex-1 items-center gap-1 text-base font-black text-[#E8352B]"><H size={16} />{ACTIVE_HOUR_PRIZE}<span className="ml-1 text-[#2563EB]">+ 💎{ACTIVE_HOUR_CRYSTALS}</span></span>
        {done ? <span className="flex items-center gap-1 text-xs font-bold text-[#16A34A]"><Check size={15} strokeWidth={3} />{t("bottle.claimed")}</span>
          : <button disabled={!ready || !live || busy} onClick={take} className="flex h-8 items-center gap-1 rounded-lg bg-[linear-gradient(180deg,#9BD65A,#6DB33F)] px-3 text-xs font-bold text-white shadow disabled:bg-none disabled:bg-[#E5E7EB] disabled:text-[#9CA3AF] disabled:shadow-none">{ready ? <>{t("bottle.claim")}{ready > 1 ? ` (${ready})` : ""}</> : <><Lock size={12} />{formatActive(Math.max(0, next - secs), t)}</>}</button>}
      </div>
      <p className="mt-1.5 text-center text-xs font-bold tabular-nums text-[#6B7280]">{t("bottle.claimed")}: {taken} / {ACTIVE_HOUR_MAX}</p>
      {fail ? <p role="status" className="mt-2 rounded-lg bg-[#FEF2F2] p-2 text-center text-xs font-semibold text-[#B91C1C]">{t(ACTIVE_FAIL[fail])}</p> : null}
      <p className="mt-2 text-center text-[11px] text-[#6B7280]">{t(live ? "bottle.activeHint" : "bottle.liveOnly")}</p>
    </div>
  );
}

export function InvitePanel({ link, invited, done }: { link: string | null; invited: number; done: number }) {
  const { t } = useTranslation();
  const [copied, setCopied] = useState(false);
  const copy = () => { if (link) void navigator.clipboard?.writeText(link).then(() => { setCopied(true); window.setTimeout(() => setCopied(false), 2500); }); };
  return (
    <div className="text-center text-[#1F2937]">
      <div className="flex justify-center gap-5">
        {[false, true].map((female) => (
          <span key={String(female)} className="flex flex-col items-center">
            <img src={cartoonAvatar(female ? 4 : 7, female)} alt="" className="h-20 w-20 rounded-full object-cover ring-4 ring-[#8CC63F]" />
            <span className="-mt-3 flex items-center gap-0.5 rounded-full bg-[#8CC63F] px-2 py-0.5 text-sm font-black text-white shadow">+<H size={13} />3000</span>
          </span>
        ))}
      </div>
      <p className="mt-3 text-sm leading-snug">{t("bottle.inviteText1")} <b className="whitespace-nowrap text-[#E11D48]"><H />3000</b> {t("bottle.inviteText2")}</p>
      <p className="mt-2 rounded-lg bg-[#FEF9C3] px-2 py-1.5 text-xs font-semibold text-[#713F12]">{t("bottle.inviteStats")}: <b>{invited}</b> · {t("bottle.inviteDone")}: <b>{done}</b></p>
      {link ? <p className="mt-2 truncate rounded-lg bg-[#F3F4F6] px-2 py-1.5 font-mono text-[11px] text-[#4B5563]">{link}</p> : <p className="mt-2 text-xs text-[#6B7280]">{t("bottle.liveOnly")}</p>}
      <button onClick={copy} disabled={!link} className="mt-3 inline-flex h-10 items-center gap-2 rounded-xl bg-[linear-gradient(180deg,#9BD65A,#6DB33F)] px-6 text-sm font-bold text-white shadow hover:brightness-105 disabled:opacity-50">{copied ? <><Check size={16} />{t("bottle.copied")}</> : <><Copy size={15} />{t("bottle.inviteBtn")}</>}</button>
    </div>
  );
}

// Compliments: 15 kinds, each with a picture and a colour (a few are playful teasing).
export const complimentKinds: { emoji: string; tone: string; src?: string }[] = [
  { emoji: "😊", tone: "#FDE68A" }, { emoji: "👀", tone: "#FDE68A" }, { emoji: "✋", tone: "#E9D5FF" }, { emoji: "👍", tone: "#A7F3D0" }, { emoji: "😴", tone: "#F5DEB3" }, { emoji: "💪", tone: "#A7F3D0" },
  { emoji: "🎨", tone: "#E9D5FF" }, { emoji: "😂", tone: "#FDE68A" }, { emoji: "💼", tone: "#FBCFE8" }, { emoji: "🗣️", tone: "#FCA5A5" }, { emoji: "🐱", tone: "#FCA5A5" }, { emoji: "✨", tone: "#FBCFE8" },
  { emoji: "👠", tone: "#FBCFE8", src: "/custom/ui/cmp-legs2.webp" }, { emoji: "😍", tone: "#E9D5FF" }, { emoji: "🐵", tone: "#F5DEB3" },
];
export const ComplimentPill = ({ kind, onClick, big }: { kind: number; onClick?: () => void; big?: boolean }) => {
  const { t } = useTranslation();
  const item = complimentKinds[kind - 1];
  if (!item) return null;
  return (
    <button type="button" onClick={onClick} disabled={!onClick} className={cn("flex w-full items-center gap-2 rounded-xl border-b-[3px] border-black/10 px-2.5 text-left font-bold text-[#3F3F46] shadow-sm transition-transform enabled:hover:-translate-y-0.5", big ? "h-12 justify-center text-base" : "h-11 text-[13px]")} style={{ background: item.tone }}>
      {item.src ? <img src={item.src} alt="" draggable={false} className="h-6 w-6 shrink-0 select-none object-contain" /> : <Pic e={item.emoji} className="h-6 w-6 shrink-0" />}<span className="min-w-0 truncate">{t(`bottle.cmp${kind}` as TranslationKey)}</span>
    </button>
  );
};

export function ComplimentsPanel({ people, left, onSend }: { people: { id: string; name: string; avatar: string }[]; left: number; onSend: (to: string, kind: number) => Promise<string | null> }) {
  const { t } = useTranslation();
  const [turn, setTurn] = useState(0);
  const [skip, setSkip] = useState<string[]>([]);
  const [note, setNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const pool = people.filter((person) => !skip.includes(person.id));
  const person = pool.length ? pool[turn % pool.length] : null;
  const options = useMemo(() => {
    const all = complimentKinds.map((_, n) => n + 1);
    for (let n = all.length - 1; n > 0; n--) { const m = Math.floor(Math.random() * (n + 1)); [all[n], all[m]] = [all[m], all[n]]; }
    return all.slice(0, 6);
  }, [turn, person?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  async function send(kind: number) {
    if (!person || busy) return;
    setBusy(true);
    const result = await onSend(person.id, kind);
    setBusy(false);
    if (result === "again") { setNote(t("bottle.cmpAgain")); setSkip((list) => [...list, person.id]); return; }
    if (result?.startsWith("wait:")) return setNote(`${t("bottle.cmpWait")} ${result.slice(5)} ${t("bottle.minLong")}`);
    if (result === "bad") return setNote(t("bottle.cmpFail"));
    setNote(result === "bonus" ? t("bottle.cmpBonus") : null);
    setSkip((list) => [...list, person.id]);
    setTurn((n) => n + 1);
  }
  return (
    <div className="text-[#1F2937]">
      <p className="mb-3 rounded-xl bg-[#FEF3C7] px-3 py-2 text-center text-sm font-bold leading-snug"><H size={14} />10 {t("bottle.cmpLeft1")} {left} {t("bottle.cmpLeft2")}</p>
      {person ? (
        <>
          <div className="flex items-center gap-3 rounded-xl bg-[#F3F4F6] p-2.5">
            <img src={person.avatar} alt="" className="h-20 w-20 shrink-0 rounded-xl object-cover shadow" />
            <div className="min-w-0"><p className="truncate text-xs font-semibold text-[#6B7280]">{person.name}</p><p className="text-[15px] font-semibold leading-snug">{t("bottle.cmpAsk")}</p></div>
          </div>
          <div className={cn("mt-3 grid grid-cols-2 gap-2", busy && "pointer-events-none opacity-60")}>{options.map((kind) => <ComplimentPill key={kind} kind={kind} onClick={() => void send(kind)} />)}</div>
        </>
      ) : <p className="rounded-xl bg-[#F3F4F6] px-3 py-6 text-center text-sm text-[#6B7280]">{t("bottle.cmpNobody")}</p>}
      {note ? <p role="status" className="mt-2 text-center text-xs font-semibold text-[#B45309]">{note}</p> : null}
    </div>
  );
}
