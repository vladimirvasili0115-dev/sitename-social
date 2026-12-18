"use client";
// "Zəncir + Kəlbətin" (paket-IF): icons, the chain on a photo with its 45-second countdown,
// the bolt-cutter burst when somebody is freed, the chat line and the buy / use window.
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "@/i18n/useTranslation";
// Georgian next to the Azerbaijani text: L(az, ka) gives the Georgian one when the site is in Georgian, otherwise the Azerbaijani one as before.
const useKa = () => { const { locale } = useTranslation(); return (az: string, ka: string) => (locale === "ka" ? ka : az); };
import { bottleChainBuy, bottleChain, bottleUnchain, bottleChainItems, type ChainItems } from "@/lib/bottle2Sync";

export const CHAIN_SECONDS = 45;
export const CHAIN_PRICE_CRYSTALS = 500;
export const CHAIN_PRICE_HEARTS = 950;

export function ChainIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="chMetal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#F3F4F6" /><stop offset=".45" stopColor="#9CA3AF" /><stop offset="1" stopColor="#4B5563" /></linearGradient>
      </defs>
      {[0, 1, 2].map((n) => (
        <rect key={n} x={6 + n * 15} y={n % 2 ? 22 : 18} width="24" height={n % 2 ? 20 : 28} rx={n % 2 ? 10 : 12}
          fill="none" stroke="url(#chMetal)" strokeWidth="6" transform={`rotate(${n % 2 ? 0 : -35} ${18 + n * 15} 32)`} />
      ))}
      <rect x="40" y="36" width="18" height="16" rx="3" fill="#F59E0B" stroke="#92400E" strokeWidth="2" />
      <path d="M44 36v-5a5 5 0 0 1 10 0v5" fill="none" stroke="#6B7280" strokeWidth="3" />
      <circle cx="49" cy="43" r="2" fill="#78350F" />
    </svg>
  );
}

export function CutterIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="ctBlade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#E5E7EB" /><stop offset="1" stopColor="#6B7280" /></linearGradient>
      </defs>
      <path d="M30 30 L8 6 Q14 4 20 10 L34 26 Z" fill="url(#ctBlade)" stroke="#374151" strokeWidth="1.5" />
      <path d="M34 30 L56 6 Q50 4 44 10 L30 26 Z" fill="url(#ctBlade)" stroke="#374151" strokeWidth="1.5" />
      <circle cx="32" cy="29" r="4" fill="#9CA3AF" stroke="#374151" strokeWidth="1.5" />
      <path d="M29 32 L14 60" stroke="#DC2626" strokeWidth="8" strokeLinecap="round" />
      <path d="M35 32 L50 60" stroke="#DC2626" strokeWidth="8" strokeLinecap="round" />
      <path d="M27 36 L17 55" stroke="#FCA5A5" strokeWidth="2" strokeLinecap="round" opacity=".7" />
    </svg>
  );
}

/** The shop picture: a chain with the cutter on top of it. */
export function ChainSetIcon({ className }: { className?: string }) {
  return (
    <span className={`relative inline-block ${className ?? ""}`}>
      <ChainIcon className="absolute left-0 top-[8%] h-[78%] w-[78%]" />
      <CutterIcon className="absolute bottom-0 right-0 h-[62%] w-[62%] rotate-[20deg] drop-shadow" />
    </span>
  );
}

export function ChainStyle() {
  return (
    <style>{`
@keyframes chainSlam{0%{transform:scale(1.9) rotate(-12deg);opacity:0}55%{transform:scale(.92) rotate(3deg);opacity:1}75%{transform:scale(1.05) rotate(-2deg)}100%{transform:scale(1) rotate(0)}}
@keyframes chainShake{0%,100%{transform:translateX(0)}20%{transform:translateX(-3%)}40%{transform:translateX(3%)}60%{transform:translateX(-2%)}80%{transform:translateX(2%)}}
@keyframes chainPulse{0%,100%{box-shadow:0 0 0 0 rgba(245,158,11,.75)}50%{box-shadow:0 0 0 1.2cqmin rgba(245,158,11,0)}}
@keyframes cutterSnap{0%{transform:translate(-50%,-50%) scale(.4) rotate(-40deg);opacity:0}35%{transform:translate(-50%,-50%) scale(1.15) rotate(0);opacity:1}55%{transform:translate(-50%,-50%) scale(1) rotate(0)}100%{transform:translate(-50%,-50%) scale(1.1);opacity:0}}
@keyframes linkFly{0%{transform:translate(-50%,-50%) rotate(0);opacity:1}100%{transform:translate(calc(-50% + var(--dx)),calc(-50% + var(--dy))) rotate(var(--r));opacity:0}}
@keyframes chainFlash{0%{opacity:.9}100%{opacity:0}}
`}</style>
  );
}

// ---- The chain look (drawn as one SVG string per frame, 100×100 = the photo) ----
// Wound: a steel chain round the photo's edge (from the bottom middle both ways), two chains across from the corners and a gold
// padlock in the middle. Cut: a big bolt cutter grows in at the middle with open jaws, bites the padlock (flash and sparks), the
// padlock splits in two and drops, the crossing chains spring back to the corners and the edge links scatter outwards.
const CK_R = 14; // the photo's corner radius (rounded-[14%])
const CK_LINK = 6.2;
type CkPt = { x: number; y: number };
type CkLink = CkPt & { deg: number; at: number };
function ckAlong(pts: CkPt[], spacing: number): CkLink[] {
  const lens = [0];
  for (let i = 1; i < pts.length; i++) lens.push(lens[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
  const total = lens[lens.length - 1], count = Math.floor(total / spacing), out: CkLink[] = [];
  for (let n = 0; n < count; n++) {
    const want = (n + 0.5) * (total / count);
    let i = 1; while (i < pts.length - 1 && lens[i] < want) i++;
    const a = pts[i - 1], b = pts[i], f = (want - lens[i - 1]) / Math.max(0.001, lens[i] - lens[i - 1]);
    out.push({ x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, deg: (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI, at: want / total });
  }
  return out;
}
// the edge: a rounded square 2 units outside the photo, walked from the bottom middle
function ckEdge(): CkPt[] {
  const m = -2, s = 104, r = CK_R + 2;
  const lo = s + m, hi = m;
  // walk counter-clockwise on screen: bottom edge to the right, right edge up, top edge left, left edge down, back to the middle
  const out: CkPt[] = [];
  const push = (list: CkPt[]) => out.push(...list);
  const line = (x1: number, y1: number, x2: number, y2: number) => { const l: CkPt[] = []; for (let i = 0; i < 20; i++) l.push({ x: x1 + ((x2 - x1) * i) / 20, y: y1 + ((y2 - y1) * i) / 20 }); return l; };
  const corner = (cx: number, cy: number, a0: number) => { const l: CkPt[] = []; for (let i = 0; i < 12; i++) { const a = a0 - ((Math.PI / 2) * i) / 12; l.push({ x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) }); } return l; };
  push(line(50, lo, lo - r, lo)); push(corner(lo - r, lo - r, Math.PI / 2));
  push(line(lo, lo - r, lo, hi + r)); push(corner(lo - r, hi + r, 0));
  push(line(lo - r, hi, hi + r, hi)); push(corner(hi + r, hi + r, -Math.PI / 2));
  push(line(hi, hi + r, hi, lo - r)); push(corner(hi + r, lo - r, -Math.PI));
  push(line(hi + r, lo, 50, lo)); out.push({ x: 50, y: lo });
  return out;
}
const CK_EDGE = ckAlong(ckEdge(), CK_LINK * 0.74);
const CK_HALVES = [[-4, -4], [104, -4], [104, 104], [-4, 104]].map(([cx, cy]) => ({ dir: { x: cx - 50, y: cy - 50 }, links: ckAlong(Array.from({ length: 60 }, (_, i) => ({ x: 50 + ((cx - 50) * i) / 59, y: 50 + ((cy - 50) * i) / 59 })), CK_LINK * 0.74) }));
const ckRnd = (n: number) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
const CK_DEFS = '<defs>' +
  '<linearGradient id="ckx-st" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="#D1D5DB"/><stop offset=".65" stop-color="#6B7280"/><stop offset="1" stop-color="#374151"/></linearGradient>' +
  '<linearGradient id="ckx-ed" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F9FAFB"/><stop offset=".5" stop-color="#9CA3AF"/><stop offset="1" stop-color="#374151"/></linearGradient>' +
  '<linearGradient id="ckx-gd" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FEF3C7"/><stop offset=".45" stop-color="#F5C542"/><stop offset="1" stop-color="#B45309"/></linearGradient>' +
  '<linearGradient id="ckx-blade" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F9FAFB"/><stop offset=".4" stop-color="#CBD5E1"/><stop offset=".75" stop-color="#64748B"/><stop offset="1" stop-color="#334155"/></linearGradient>' +
  '<linearGradient id="ckx-arm" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#94A3B8"/><stop offset=".45" stop-color="#E2E8F0"/><stop offset="1" stop-color="#475569"/></linearGradient>' +
  '<linearGradient id="ckx-grip" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7F1D1D"/><stop offset=".4" stop-color="#EF4444"/><stop offset="1" stop-color="#991B1B"/></linearGradient>' +
  '<clipPath id="ckx-clip"><rect x="0" y="0" width="100" height="100" rx="' + CK_R + '"/></clipPath>' +
  '<clipPath id="ckx-pl"><rect x="-12" y="-14" width="12" height="30"/></clipPath><clipPath id="ckx-pr"><rect x="0" y="-14" width="12" height="30"/></clipPath>' +
  '<filter id="ckx-sh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx=".6" dy="1.2" stdDeviation=".8" flood-color="#000" flood-opacity=".5"/></filter>' +
  '</defs>';
function ckLink(l: { x: number; y: number; deg: number }, n: number) {
  const k = CK_LINK;
  return n % 2 === 0
    ? '<g transform="translate(' + l.x + ' ' + l.y + ') rotate(' + l.deg + ')"><ellipse rx="' + k * 0.62 + '" ry="' + k * 0.38 + '" fill="none" stroke="#1F2937" stroke-width="' + k * 0.3 + '"/><ellipse rx="' + k * 0.62 + '" ry="' + k * 0.38 + '" fill="none" stroke="url(#ckx-st)" stroke-width="' + k * 0.22 + '"/><path d="M' + -k * 0.42 + ',' + -k * 0.3 + ' Q0,' + -k * 0.46 + ' ' + k * 0.42 + ',' + -k * 0.3 + '" fill="none" stroke="#fff" stroke-width="' + k * 0.07 + '" stroke-linecap="round" opacity=".85"/></g>'
    : '<g transform="translate(' + l.x + ' ' + l.y + ') rotate(' + l.deg + ')"><rect x="' + -k * 0.66 + '" y="' + -k * 0.15 + '" width="' + k * 1.32 + '" height="' + k * 0.3 + '" rx="' + k * 0.15 + '" fill="url(#ckx-ed)" stroke="#1F2937" stroke-width="' + k * 0.05 + '"/></g>';
}
function ckPadlock(scale: number, split: number, rot: number) {
  const half = (side: number) => {
    const dx = side * split * 9, dy = split * split * 30, r = side * split * 35;
    return '<g transform="translate(' + dx + ' ' + dy + ') rotate(' + r + ')" opacity="' + (1 - Math.max(0, split - 0.6) / 0.4) + '"><g clip-path="url(#ckx-' + (side < 0 ? "pl" : "pr") + ')">' +
      '<path d="M-5.5 -1 V-6.5 A5.5 5.5 0 0 1 5.5 -6.5 V-1" fill="none" stroke="#6B7280" stroke-width="2.6"/><path d="M-5.5 -1 V-6.5 A5.5 5.5 0 0 1 5.5 -6.5 V-1" fill="none" stroke="#E5E7EB" stroke-width="1.1"/>' +
      '<rect x="-8" y="-2" width="16" height="13" rx="2.4" fill="url(#ckx-gd)" stroke="#92400E" stroke-width="1"/><circle cx="0" cy="3.6" r="1.7" fill="#78350F"/><rect x="-.6" y="4" width="1.2" height="3.6" fill="#78350F"/></g></g>';
  };
  return '<g transform="translate(50 50) scale(' + scale + ') rotate(' + rot + ')" filter="url(#ckx-sh)">' + half(-1) + half(1) + '</g>';
}
function ckCutter(show: number, open: number, y: number) {
  if (show <= 0) return "";
  const a = 4 + open * 16;
  const grips = [0, 1, 2, 3, 4].map((i) => '<path d="M' + (-6 - i * 0.95) + ' ' + (29 + i * 6) + ' L' + (-3.2 - i * 0.8) + ' ' + (29.4 + i * 6) + '" stroke="#7F1D1D" stroke-width=".6" opacity=".8"/>').join("");
  const arm = (side: number) => '<g transform="scale(' + side + ' 1) rotate(' + -a + ')">' +
    '<path d="M0 0 L-1.2 -5 Q-0.6 -13 4.5 -17 L5.2 -16 Q2.2 -11 2.6 -4 L2.8 0 Z" fill="url(#ckx-blade)" stroke="#1E293B" stroke-width=".55"/>' +
    '<path d="M0.4 -14.8 L4.6 -16.6" stroke="#fff" stroke-width=".5" stroke-linecap="round" opacity=".9"/>' +
    '<path d="M-1.6 1 L-7 30 L-4.4 30.6 L1.8 2 Z" fill="url(#ckx-arm)" stroke="#1E293B" stroke-width=".5"/>' +
    '<path d="M-5.6 22 L-11.5 58 Q-10 61.5 -6.6 60.6 L-2.6 23 Z" fill="url(#ckx-grip)" stroke="#450A0A" stroke-width=".6"/>' + grips + '</g>';
  return '<g transform="translate(50 ' + y + ') scale(' + show * 1.35 + ')" filter="url(#ckx-sh)">' + arm(1) + arm(-1) +
    '<circle r="2.6" fill="#CBD5E1" stroke="#1E293B" stroke-width=".7"/><circle r="1" fill="#475569"/><circle cx="0" cy="9" r="1.5" fill="#94A3B8" stroke="#1E293B" stroke-width=".5"/></g>';
}
const CK_WIND = 1.3, CK_CUT = 2.1; // seconds
// t: seconds since the chain was put on (wind) or since the cut started (cut)
function ckFrame(mode: "wind" | "cut", t: number) {
  let body = "", dim = 0, shake = 0;
  if (mode === "wind") { dim = Math.min(1, t / 0.6) * 0.4; shake = t > CK_WIND - 0.15 && t < CK_WIND + 0.35 ? Math.sin(t * 90) * 1.6 * (1 - (t - CK_WIND + 0.15) / 0.5) : 0; }
  else { dim = Math.max(0, 0.4 - Math.max(0, t - 0.9) * 0.6); shake = t > 0.75 && t < 1.05 ? Math.sin(t * 110) * 1.2 : 0; }
  body += '<g transform="translate(' + shake + ' 0)"><rect width="100" height="100" rx="' + CK_R + '" fill="#111827" opacity="' + dim + '"/>';
  if (mode === "wind") {
    const ease = 1 - Math.pow(1 - Math.min(1, t / 0.9), 3);
    CK_EDGE.forEach((l, n) => { if (Math.min(l.at, 1 - l.at) * 2 <= ease) body += ckLink(l, n); });
    const ce = 1 - Math.pow(1 - Math.min(1, Math.max(0, (t - 0.5) / 0.6)), 3);
    CK_HALVES.forEach((h) => h.links.forEach((l, n) => { if (l.at >= 1 - ce) body += ckLink(l, n); }));
    const lockIn = Math.min(1, Math.max(0, (t - (CK_WIND - 0.2)) / 0.3));
    if (lockIn > 0) body += ckPadlock(lockIn < 1 ? 2 - lockIn * 1.08 : 0.92 + Math.min(1, Math.max(0, (t - CK_WIND - 0.1) / 0.15)) * 0.08, 0, -12 * (1 - lockIn));
  } else {
    const SNAP = 0.75, broken = t >= SNAP;
    CK_EDGE.forEach((l, n) => {
      if (!broken) { body += ckLink(l, n); return; }
      const k = Math.min(1, (t - SNAP - ckRnd(n) * 0.15) / 0.9); if (k >= 1) return;
      const e = Math.max(0, k), dx = l.x - 50, dy = l.y - 50, d = Math.hypot(dx, dy) || 1, push = e * (18 + ckRnd(n + 9) * 16);
      body += '<g opacity="' + (1 - e * e) + '">' + ckLink({ x: l.x + (dx / d) * push, y: l.y + (dy / d) * push + e * e * 10, deg: l.deg + e * (ckRnd(n + 3) - 0.5) * 540 }, n) + '</g>';
    });
    CK_HALVES.forEach((h, hi) => h.links.forEach((l, n) => {
      if (!broken) { body += ckLink(l, n); return; }
      const k = Math.min(1, (t - SNAP) / 0.8); if (k >= 1) return;
      const e = 1 - Math.pow(1 - k, 2), len = Math.hypot(h.dir.x, h.dir.y), ux = h.dir.x / len, uy = h.dir.y / len, push = e * 46, wob = Math.sin(l.at * 9 + k * 14) * e * 4;
      body += '<g opacity="' + (1 - k * k) + '">' + ckLink({ x: l.x + ux * push - uy * wob, y: l.y + uy * push + ux * wob, deg: l.deg + (hi % 2 ? 1 : -1) * e * 90 * (1 - l.at) }, n) + '</g>';
    }));
    const split = broken ? Math.min(1, (t - SNAP) / 0.7) : 0;
    if (split < 1) body += ckPadlock(broken ? 1 : 1 - Math.max(0, t - 0.6) * 0.3, split, 0);
    const show = Math.min(1, t / 0.3) * (t > 1.45 ? Math.max(0, 1 - (t - 1.45) / 0.35) : 1);
    const open = t < 0.45 ? Math.min(1, t / 0.3) : t < SNAP ? 1 - Math.pow((t - 0.45) / (SNAP - 0.45), 3) : 0;
    body += ckCutter(show, open, 73 + (1 - Math.min(1, t / 0.3)) * 25 + (t > 1.45 ? (t - 1.45) * 60 : 0));
    if (broken && t < SNAP + 0.5) {
      const k = (t - SNAP) / 0.5;
      body += '<circle cx="50" cy="50" r="' + (4 + k * 40) + '" fill="#FEF3C7" opacity="' + (1 - k) * 0.55 + '"/>';
      for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 + 0.3, d1 = 4 + k * 22, d2 = d1 + 5 + ckRnd(i) * 6; body += '<line x1="' + (50 + Math.cos(a) * d1) + '" y1="' + (50 + Math.sin(a) * d1) + '" x2="' + (50 + Math.cos(a) * d2) + '" y2="' + (50 + Math.sin(a) * d2) + '" stroke="#FDE68A" stroke-width="1.4" stroke-linecap="round" opacity="' + (1 - k) + '"/>'; }
    }
  }
  return CK_DEFS + body + "</g>";
}
// Plays one look on an SVG: the frames are written straight into the element (no React re-render per frame).
function ChainArt({ mode, skip = false }: { mode: "wind" | "cut"; skip?: boolean }) {
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const end = mode === "wind" ? CK_WIND + 0.6 : CK_CUT;
    if (skip || (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches)) { el.innerHTML = mode === "wind" ? ckFrame("wind", end) : ""; return; }
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => { const t = (now - start) / 1000; el.innerHTML = ckFrame(mode, Math.min(t, end)); if (t < end) raf = requestAnimationFrame(tick); else if (mode === "cut") el.innerHTML = ""; };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [mode, skip]);
  return <svg ref={ref} viewBox="0 0 100 100" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true" />;
}

/** On a photo while the chain is on: the chain round the edge and across, a padlock, the seconds and (when allowed) the cutter button.
 *  fresh: it was just put on (it winds round); an older chain (the player came to the table later) is drawn at once. */
export function ChainOverlay({ left, canCut, self, onCut, fresh = true }: { left: number; canCut: boolean; self: boolean; onCut: () => void; fresh?: boolean }) {
  const L = useKa();
  return (
    <div className="pointer-events-none absolute left-0 top-0 z-[3] aspect-square w-full">
      <ChainArt mode="wind" skip={!fresh} />
      <span className="absolute left-1/2 top-[24%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-black/55 px-[1.2cqmin] text-[3.6cqmin] font-black tabular-nums text-white [text-shadow:0_1px_3px_rgba(0,0,0,0.7)]">{left}</span>
      {canCut ? (
        <button type="button" onClick={(event) => { event.stopPropagation(); onCut(); }} aria-label={self ? L("Özünü kəlbətinlə xilas et", "გადაირჩინე თავი მარწუხებით") : L("Kəlbətinlə xilas et", "გადაარჩინე მარწუხებით")} title={self ? L("Özünü kəlbətinlə xilas et", "გადაირჩინე თავი მარწუხებით") : L("Kəlbətinlə xilas et", "გადაარჩინე მარწუხებით")}
          className="pointer-events-auto absolute bottom-[1cqmin] left-1/2 flex w-max max-w-[96%] -translate-x-1/2 items-center gap-[0.5cqmin] whitespace-nowrap rounded-full bg-[linear-gradient(180deg,#FBBF24,#D97706)] px-[1.2cqmin] py-[0.4cqmin] text-[2.2cqmin] font-bold text-white shadow-lg">
          <CutterIcon className="h-[2.8cqmin] w-[2.8cqmin]" />{self ? L("Qır", "გაწყვიტე") : L("Xilas et", "გადარჩენა")}
        </button>
      ) : null}
    </div>
  );
}

/** A one-shot effect on the photo when the chain is cut: the bolt cutter bites the padlock in the middle and the chains fly apart. */
export const CHAIN_BURST_MS = 2200;
export function ChainBurst() {
  return (
    <div className="pointer-events-none absolute left-0 top-0 z-[4] aspect-square w-full">
      <ChainArt mode="cut" />
    </div>
  );
}

export type ChainEvent = { kind: "chain" | "unchained" | "chained_out"; a: string; b: string; self?: boolean };

export function chainText(event: ChainEvent, ka = false) {
  if (ka) {
    if (event.kind === "chain") return <><b>{event.a}</b> ჯაჭვი დაადო: <b>{event.b}</b> — 45 წამი აქვს</>;
    if (event.kind === "unchained") return event.self ? <><b>{event.b}</b> მარწუხებით ჯაჭვი გაწყვიტა და თავი გადაირჩინა</> : <><b>{event.a}</b> მარწუხებით გადაარჩინა: <b>{event.b}</b></>;
    return <><b>{event.b}</b> ჯაჭვს ვერ დააღწია და მაგიდიდან გააგდეს (45 წუთი)</>;
  }
  if (event.kind === "chain") return <><b>{event.a}</b> zəncir vurdu: <b>{event.b}</b> — 45 saniyəsi var</>;
  if (event.kind === "unchained") return event.self ? <><b>{event.b}</b> kəlbətinlə zəncirini qırıb özünü xilas etdi</> : <><b>{event.a}</b> kəlbətinlə xilas etdi: <b>{event.b}</b></>;
  return <><b>{event.b}</b> zəncirdən qurtula bilmədi və masadan atıldı (45 dəqiqə)</>;
}

export type ChainTarget = { mode: "chain" | "cut"; id?: string; name?: string; avatar?: string; self?: boolean; blocked?: string };

/** The window: what I have, buying the set (500 crystals or 950 hearts), and the action itself. */
export function ChainModal({ target, online, onClose, onDone }: { target: ChainTarget; online: boolean; onClose: () => void; onDone: () => void }) {
  const L = useKa();
  const [items, setItems] = useState<ChainItems | null>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  useEffect(() => { if (online) void bottleChainItems().then((value) => { if (value) setItems(value); }); }, [online]);
  const cut = target.mode === "cut";
  const run = async (job: () => Promise<ChainItems | null>, after?: () => void) => {
    setBusy(true); setNote(null);
    try {
      const result = await job();
      if (!result || result.error) {
        const errors: Record<string, string> = {
          crystals: L(`Kristal çatmır (${CHAIN_PRICE_CRYSTALS} 💎 lazımdır)`, `კრისტალი არ გყოფნის (საჭიროა ${CHAIN_PRICE_CRYSTALS} 💎)`), hearts: L(`Ürək çatmır (${CHAIN_PRICE_HEARTS} ❤ lazımdır)`, `გული არ გყოფნის (საჭიროა ${CHAIN_PRICE_HEARTS} ❤)`),
          staff: L("Sahibə və moderatorlara zəncir vurmaq olmaz", "მფლობელსა და მოდერატორებს ჯაჭვს ვერ დაადებ"), already: L("Bu oyunçu artıq zəncirlidir: xilas olunmayınca yeni zəncir vurulmur", "ეს მოთამაშე უკვე ჯაჭვშია: სანამ არ გადაარჩენენ, ახალ ჯაჭვს ვერ დაადებ"),
          nochain: L("Zənciriniz yoxdur: əvvəl dəst alın", "ჯაჭვი არ გაქვს: ჯერ იყიდე ნაკრები"), nocutter: L("Kəlbətininiz yoxdur: əvvəl dəst alın", "მარწუხები არ გაქვს: ჯერ იყიდე ნაკრები"), gone: L("Zəncir artıq qırılıb və ya vaxt bitib", "ჯაჭვი უკვე გაწყვეტილია ან დრო ამოიწურა"),
        };
        setNote(errors[result?.error ?? ""] ?? L("Alınmadı", "ვერ მოხერხდა"));
        return;
      }
      setItems(result);
      after?.();
    } finally { setBusy(false); }
  };
  const actionBlocked = !online ? L("Yalnız onlayn masada işləyir", "მუშაობს მხოლოდ ონლაინ მაგიდასთან") : target.blocked ?? (!target.id ? L("Əvvəl masada bir oyunçu seçin", "ჯერ აირჩიე მოთამაშე მაგიდასთან") : null);
  const have = cut ? items?.cutter ?? 0 : items?.chain ?? 0;
  return (
    <div className="absolute inset-0 z-[60] flex items-center justify-center bg-black/50 p-3" onClick={onClose}>
      <ChainStyle />
      <div role="dialog" aria-label={L("Zəncir və kəlbətin", "ჯაჭვი და მარწუხები")} className="w-full max-w-[340px] rounded-2xl bg-white p-4 text-[#1F2937] shadow-2xl" onClick={(event) => event.stopPropagation()}>
        <div className="flex items-center gap-3">
          <ChainSetIcon className="h-16 w-16 shrink-0" />
          <div className="min-w-0">
            <p className="text-base font-black">{L("Zəncir + Kəlbətin", "ჯაჭვი + მარწუხები")}</p>
            <p className="text-[12px] leading-4 text-[#6B7280]">{L("Zəncir vurulan oyunçunun 45 saniyəsi var. Özü və ya masadakı başqası kəlbətinlə qırmasa, masadan atılır və 45 dəqiqə ora qayıda bilmir.", "ჯაჭვდადებულ მოთამაშეს 45 წამი აქვს. თუ თვითონ ან მაგიდასთან სხვა ვინმე მარწუხებით არ გაწყვეტს, მაგიდიდან გააგდებენ და 45 წუთის განმავლობაში ვერ დაბრუნდება.")}</p>
          </div>
        </div>
        <div className="mt-3 flex items-center justify-around rounded-xl bg-[#F3F4F6] py-2 text-sm font-bold">
          <span className="flex items-center gap-1"><ChainIcon className="h-6 w-6" />{L("Zəncir", "ჯაჭვი")}: <span className="tabular-nums">{items ? items.chain : "…"}</span></span>
          <span className="flex items-center gap-1"><CutterIcon className="h-6 w-6" />{L("Kəlbətin", "მარწუხები")}: <span className="tabular-nums">{items ? items.cutter : "…"}</span></span>
        </div>
        <p className="mt-3 text-[12px] font-bold text-[#6B7280]">{L("Dəst al (1 zəncir + 1 kəlbətin)", "იყიდე ნაკრები (1 ჯაჭვი + 1 მარწუხები)")}</p>
        <div className="mt-1 grid grid-cols-2 gap-2">
          <button type="button" disabled={busy || !online} onClick={() => void run(() => bottleChainBuy("crystals"))} className="h-11 rounded-xl bg-[linear-gradient(180deg,#60A5FA,#2563EB)] text-sm font-bold text-white disabled:opacity-50">💎 {CHAIN_PRICE_CRYSTALS}</button>
          <button type="button" disabled={busy || !online} onClick={() => void run(() => bottleChainBuy("hearts"))} className="h-11 rounded-xl bg-[linear-gradient(180deg,#FB7185,#E11D48)] text-sm font-bold text-white disabled:opacity-50">❤ {CHAIN_PRICE_HEARTS}</button>
        </div>
        {items ? <p className="mt-1 text-center text-[11px] text-[#9CA3AF]">{L("Sizdə", "შენთან")}: {items.crystals} 💎 · {items.hearts} ❤</p> : null}
        <button type="button" disabled={busy || Boolean(actionBlocked) || have < 1}
          onClick={() => void run(() => (cut ? bottleUnchain(target.id!) : bottleChain(target.id!)), () => { onDone(); onClose(); })}
          className="mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[linear-gradient(180deg,#FBBF24,#D97706)] text-[15px] font-black text-white shadow disabled:opacity-50">
          {cut ? <CutterIcon className="h-7 w-7" /> : <ChainIcon className="h-7 w-7" />}
          <span className="truncate">{cut ? (target.self ? L("Zənciri qır, özünü xilas et", "გაწყვიტე ჯაჭვი, გადაირჩინე თავი") : L(`Kəlbətinlə xilas et: ${target.name ?? ""}`, `გადაარჩინე მარწუხებით: ${target.name ?? ""}`)) : L(`Zəncir vur: ${target.name ?? "…"}`, `დაადე ჯაჭვი: ${target.name ?? "…"}`)}</span>
        </button>
        {actionBlocked ? <p className="mt-1.5 text-center text-[12px] font-semibold text-[#B45309]">{actionBlocked}</p> : have < 1 && items ? <p className="mt-1.5 text-center text-[12px] font-semibold text-[#B45309]">{cut ? L("Kəlbətininiz yoxdur: yuxarıdan dəst alın", "მარწუხები არ გაქვს: იყიდე ნაკრები ზემოთ") : L("Zənciriniz yoxdur: yuxarıdan dəst alın", "ჯაჭვი არ გაქვს: იყიდე ნაკრები ზემოთ")}</p> : null}
        {note ? <p role="status" className="mt-1.5 rounded-lg bg-[#FEE2E2] p-2 text-center text-[12px] font-semibold text-[#991B1B]">{note}</p> : null}
        <button type="button" onClick={onClose} className="mt-3 h-10 w-full rounded-xl bg-[#F3F4F6] text-sm font-bold text-[#374151]">{L("Bağla", "დახურვა")}</button>
      </div>
    </div>
  );
}
