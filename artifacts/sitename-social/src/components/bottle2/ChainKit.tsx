"use client";
// "Zəncir + Kəlbətin" (paket-IF): icons, the chain on a photo with its 45-second countdown,
// the bolt-cutter burst when somebody is freed, the chat line and the buy / use window.
import { useEffect, useState } from "react";
import { useTranslation } from "@/i18n/useTranslation";
// Georgian next to the Azerbaijani text: L(az, ka) gives the Georgian one when the site is in Georgian, otherwise the Azerbaijani one as before.
const useKa = () => { const { locale } = useTranslation(); return (az: string, ka: string) => (locale === "ka" ? ka : az); };
import { bottleChainBuy, bottleChain, bottleUnchain, bottleChainItems, type ChainItems } from "@/lib/bottle2Sync";

export const CHAIN_SECONDS = 45;
export const CHAIN_PRICE_CRYSTALS = 500;
export const CHAIN_PRICE_HEARTS = 950;

// The real chain and cutter (paket-IF look, redone from the user's video): pictures and a short video in /bottle2/chain/.
const CK_DIR = "/bottle2/chain/";

export function ChainIcon({ className }: { className?: string }) {
  return <img src={`${CK_DIR}chain.webp`} alt="" aria-hidden="true" draggable={false} className={`rounded-[22%] object-cover ${className ?? ""}`} />;
}

export function CutterIcon({ className }: { className?: string }) {
  return <img src={`${CK_DIR}cutter.webp`} alt="" aria-hidden="true" draggable={false} className={`rounded-[22%] object-cover ${className ?? ""}`} />;
}

/** The shop picture: the cutter biting the chain (a frame of the video). */
export function ChainSetIcon({ className }: { className?: string }) {
  return <img src={`${CK_DIR}set.webp`} alt="" aria-hidden="true" draggable={false} className={`inline-block rounded-[18%] object-cover ${className ?? ""}`} />;
}

// The six chains on a photo, in the order they lock on (| X | _ ‾).
// css: the chain's place and turn; long: the crossing ones (longer, they reach the corners); lock: seconds; flash: its middle on the photo (%).
type CkStrip = { key: string; css: string; long?: boolean; lock: number; flash: [number, number] };
const CK_STRIPS: CkStrip[] = [
  { key: "l", css: "left:4.5%;transform:translate(-50%,-50%)", lock: 0, flash: [4.5, 50] },
  { key: "x1", css: "transform:translate(-50%,-50%) rotate(-45deg)", long: true, lock: 0.32, flash: [50, 50] },
  { key: "x2", css: "transform:translate(-50%,-50%) rotate(45deg)", long: true, lock: 0.52, flash: [50, 50] },
  { key: "r", css: "left:95.5%;transform:translate(-50%,-50%)", lock: 0.8, flash: [95.5, 50] },
  { key: "d", css: "top:95.5%;transform:translate(-50%,-50%) rotate(90deg)", lock: 1.06, flash: [50, 95.5] },
  { key: "t", css: "top:4.5%;transform:translate(-50%,-50%) rotate(90deg)", lock: 1.32, flash: [50, 4.5] },
];

export function ChainStyle() {
  return (
    <style>{`
@keyframes chainSlam{0%{transform:scale(1.9) rotate(-12deg);opacity:0}55%{transform:scale(.92) rotate(3deg);opacity:1}75%{transform:scale(1.05) rotate(-2deg)}100%{transform:scale(1) rotate(0)}}
@keyframes chainShake{0%,100%{transform:translateX(0)}20%{transform:translateX(-3%)}40%{transform:translateX(3%)}60%{transform:translateX(-2%)}80%{transform:translateX(2%)}}
@keyframes chainPulse{0%,100%{box-shadow:0 0 0 0 rgba(245,158,11,.75)}50%{box-shadow:0 0 0 1.2cqmin rgba(245,158,11,0)}}
@keyframes cutterSnap{0%{transform:translate(-50%,-50%) scale(.4) rotate(-40deg);opacity:0}35%{transform:translate(-50%,-50%) scale(1.15) rotate(0);opacity:1}55%{transform:translate(-50%,-50%) scale(1) rotate(0)}100%{transform:translate(-50%,-50%) scale(1.1);opacity:0}}
@keyframes linkFly{0%{transform:translate(-50%,-50%) rotate(0);opacity:1}100%{transform:translate(calc(-50% + var(--dx)),calc(-50% + var(--dy))) rotate(var(--r));opacity:0}}
@keyframes chainFlash{0%{opacity:.9}100%{opacity:0}}
.ck-st{position:absolute;left:50%;top:50%;width:15%;height:100%}.ck-st.ck-long{height:150%}
.ck-st i{position:absolute;left:0;top:0;width:100%;height:100%;background:url(${CK_DIR}links.webp) center top/100% auto repeat-y;filter:drop-shadow(1px 2px 2px rgba(0,0,0,.55))}
.ckr-fresh .ckr-dim{animation:ckrDim .5s ease-out both}
.ckr-fresh .ck-st{animation:ckrRun .26s ease-in var(--d) both}
.ckr-fresh .ck-st i{animation:ckrClick .22s calc(var(--d) + .24s) both}
.ckr-fresh .ckr-shake{animation:ckrShake .14s .25s,ckrShake .14s .57s,ckrShake .14s .77s,ckrShake .14s 1.05s,ckrShake .14s 1.31s,ckrShake .14s 1.57s}
@keyframes ckrDim{0%{opacity:0}100%{opacity:.35}}
@keyframes ckrRun{0%{clip-path:inset(0 0 100% 0)}100%{clip-path:inset(0 0 0 0)}}
@keyframes ckrClick{0%,100%{filter:drop-shadow(1px 2px 2px rgba(0,0,0,.55)) brightness(1)}45%{filter:drop-shadow(1px 2px 2px rgba(0,0,0,.55)) brightness(1.9)}}
@keyframes ckrShake{0%,100%{transform:translate(0,0)}33%{transform:translate(-2%,1%)}66%{transform:translate(2%,-1%)}}
.ckb{position:absolute;inset:0;clip-path:inset(0% round 14%);pointer-events:none;animation:ckbOpen 2.1s both}
@keyframes ckbOpen{0%,36%{clip-path:inset(0% round 14%)}36.5%,100%{clip-path:inset(-300% round 0%)}}
.ckb-dim{position:absolute;inset:0;border-radius:14%;background:#111827;opacity:.35;animation:ckbDim 2.1s both}
@keyframes ckbDim{0%,45%{opacity:.35}80%,100%{opacity:0}}
.ckb .ck-st{overflow:visible}.ckb .ck-pc{position:absolute;left:0;width:100%;overflow:hidden;animation:ckbPiece .6s cubic-bezier(.05,.8,.3,1) var(--d) both}
@keyframes ckbPiece{0%{transform:translate(0,0) rotate(0) scale(1);opacity:1}100%{transform:translate(var(--dx),var(--dy)) rotate(var(--r)) scale(1.3);opacity:0}}
.ckb-white{position:absolute;inset:0;border-radius:14%;background:#fff;opacity:0;animation:ckbWhite .35s .78s both}
@keyframes ckbWhite{0%{opacity:0}10%{opacity:.85}100%{opacity:0}}
.ckb-ring{position:absolute;left:50%;top:50%;width:30%;height:30%;border-radius:50%;border:3px solid rgba(255,236,170,.95);box-shadow:0 0 12px rgba(253,230,138,.9);transform:translate(-50%,-50%) scale(.2);opacity:0;animation:ckbRing .6s .78s ease-out both}
@keyframes ckbRing{0%{transform:translate(-50%,-50%) scale(.2);opacity:0}10%{opacity:1}100%{transform:translate(-50%,-50%) scale(5);opacity:0}}
.ckb-shake{animation:ckbShake .3s .78s}
@keyframes ckbShake{0%,100%{transform:translate(0,0)}20%{transform:translate(-4%,2%)}40%{transform:translate(4%,-2%)}60%{transform:translate(-3%,-1%)}80%{transform:translate(2%,1%)}}
.ckb-sp{position:absolute;left:50%;top:48%;width:2.2%;height:9%;border-radius:2px;background:linear-gradient(#FFF,#FBBF24 40%,#F97316);transform-origin:50% 100%;opacity:0;animation:ckbSpark 2.1s cubic-bezier(.1,.7,.3,1) both}
@keyframes ckbSpark{0%,36%{opacity:0;transform:translate(-50%,-100%) rotate(var(--a)) translateY(0) scaleY(.4)}40%{opacity:1}70%,100%{opacity:0;transform:translate(-50%,-100%) rotate(var(--a)) translateY(calc(-1 * var(--dd))) scaleY(1)}}
.ckb-p{position:absolute;inset:0;pointer-events:none;animation:ckbRise 2.1s linear both}
@keyframes ckbRise{0%{transform:translateY(120%);animation-timing-function:cubic-bezier(.2,.8,.3,1.1)}17%{transform:translateY(0)}36%{transform:translateY(0)}39%{transform:translateY(-3%)}43%{transform:translateY(0)}68%{transform:translateY(0);opacity:1;animation-timing-function:ease-in}86%,100%{transform:translateY(120%);opacity:0}}
.ckb-p svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.ckb-ja,.ckb-jb{animation:ckbJaw 2.1s ease-out both}
@keyframes ckbJaw{0%{transform:rotate(-4deg)}14%,22%{transform:rotate(-16deg)}36%,100%{transform:rotate(1deg);animation-timing-function:ease-in}}
@media (prefers-reduced-motion:reduce){.ckr-fresh .ckr-dim,.ckr-fresh .ck-st,.ckr-fresh .ck-st i,.ckr-fresh .ckr-shake{animation:none}}
`}</style>
  );
}

const ckCss = (css: string) => Object.fromEntries(css.split(";").map((rule) => { const [k, v] = rule.split(":"); return [k.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase()), v]; })) as React.CSSProperties;

/** On a photo while the chain is on: real chains round the photo's edge and two across it, the seconds and (when allowed) the cutter button.
 *  fresh: it was just put on (the chains lock on one by one: | X | _ ‾); an older chain (the player came to the table later) is drawn at once. */
export function ChainOverlay({ left, canCut, self, onCut, fresh = true }: { left: React.ReactNode; canCut: boolean; self: boolean; onCut: () => void; fresh?: boolean }) {
  const L = useKa();
  return (
    <div className="pointer-events-none absolute left-0 top-0 z-[3] aspect-square w-full">
      <div aria-hidden="true" className={`absolute inset-0 overflow-hidden rounded-[14%] ${fresh ? "ckr-fresh" : ""}`}>
        <div className="ckr-dim absolute inset-0 bg-[#111827] opacity-[.35]" />
        <div className="ckr-shake absolute inset-0">
          {CK_STRIPS.map((strip) => <div key={strip.key} className={`ck-st ${strip.long ? "ck-long" : ""}`} style={{ ...ckCss(strip.css), "--d": `${strip.lock}s` } as React.CSSProperties}><i /></div>)}
        </div>
      </div>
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

/** A one-shot effect on the photo when the chain is cut: the red-handled cutter comes up from under the photo, bites the middle, then the
 *  a white flash, a shock ring and a shake: every chain bursts at once into pieces that fly far off past the photo; the cutter drops away (about 2 s). */
export const CHAIN_BURST_MS = 2200;
const CKB_SPARKS = Array.from({ length: 12 }, (_, i) => ({ a: `${Math.round(i * 30 + (i % 3) * 7)}deg`, d: `${180 + ((i * 53) % 140)}%` }));
const CKB_N = 6, CKB_AT = 0.78;
const ckbRnd = (n: number) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
const CKB_PIECES = CK_STRIPS.map((strip, si) => {
  const deg = Number(/rotate\((-?\d+)deg\)/.exec(strip.css)?.[1] ?? 0), th = (deg * Math.PI) / 180, len = strip.long ? 1.5 : 1;
  const [cx, cy] = [strip.flash[0] / 100, strip.flash[1] / 100];
  return Array.from({ length: CKB_N }, (_, i) => {
    const k = si * 31 + i, oy = ((i + 0.5) / CKB_N - 0.5) * len;
    // where this piece sits on the photo (0..1) and its way out from the middle
    const px = cx - oy * Math.sin(th) - 0.5, py = cy + oy * Math.cos(th) - 0.5, dl = Math.hypot(px, py);
    const ang = dl > 0.02 ? Math.atan2(py, px) : ckbRnd(k + 9) * Math.PI * 2, dist = 1.1 + ckbRnd(k) * 0.7;
    const gx = Math.cos(ang) * dist, gy = Math.sin(ang) * dist;
    // the same move inside the turned chain, as % of the piece's own size
    const lx = gx * Math.cos(th) + gy * Math.sin(th), ly = -gx * Math.sin(th) + gy * Math.cos(th);
    return { dx: `${((lx / 0.15) * 100).toFixed(1)}%`, dy: `${((ly / (len / CKB_N)) * 100).toFixed(1)}%`, r: `${((ckbRnd(k + 5) - 0.5) * 1080).toFixed(0)}deg`, d: `${(CKB_AT + 0.02 + ckbRnd(k) * 0.05).toFixed(3)}s` };
  });
});
function CutterArm() {
  return (
    <>
      <path d="M0.3 -1 C-4 -2 -9.6 -6 -9.7 -11.6 C-9.8 -15.6 -6 -18.5 -0.2 -18.7 L0.3 -18.7 Z" fill="url(#ckbSteel)" stroke="#020617" strokeWidth=".5" />
      <path d="M-8.3 -12.8 C-7.8 -15.9 -5.2 -17.5 -1.4 -17.8" fill="none" stroke="#E2E8F0" strokeWidth=".8" strokeLinecap="round" opacity=".85" />
      <path d="M-4.6 -18.1 L0 -18.5" stroke="#F8FAFC" strokeWidth=".7" strokeLinecap="round" />
      <path d="M-2 1 C0 5 1.8 10 2.6 15 L7 14.4 C5.8 9 4 4 2.4 -0.8 Z" fill="url(#ckbSteel)" stroke="#020617" strokeWidth=".5" />
      <path d="M1.8 2.6 C2.8 6 3.8 10 4.4 13.5" fill="none" stroke="#94A3B8" strokeWidth=".6" opacity=".8" />
      <path d="M2.4 13.5 C3.6 30 4.6 48 5.6 66 Q8.6 69.8 11.6 66 C11 48 9.8 30 7.6 12.8 Z" fill="url(#ckbRed)" stroke="#450A0A" strokeWidth=".5" />
      <path d="M4.4 16 C5.4 32 6.2 48 6.9 63" fill="none" stroke="#FECACA" strokeWidth="1" strokeLinecap="round" opacity=".7" />
    </>
  );
}
export function ChainBurst() {
  return (
    <div className="ckb-shake pointer-events-none absolute left-0 top-0 z-[4] aspect-square w-full" aria-hidden="true">
      <div className="ckb">
        <div className="ckb-dim" />
        {CK_STRIPS.map((strip, s) => (
          <div key={strip.key} className={`ck-st ${strip.long ? "ck-long" : ""}`} style={ckCss(strip.css)}>
            {CKB_PIECES[s].map((piece, i) => (
              <div key={i} className="ck-pc" style={{ top: `${(i * 100) / CKB_N}%`, height: `${100 / CKB_N + 0.6}%`, "--dx": piece.dx, "--dy": piece.dy, "--r": piece.r, "--d": piece.d } as React.CSSProperties}>
                <i style={{ top: `-${i * 100}%`, height: `${CKB_N * 100}%` }} />
              </div>
            ))}
          </div>
        ))}
        <div className="ckb-white" />
        <div className="ckb-ring" />
        {CKB_SPARKS.map((spark, i) => <span key={i} className="ckb-sp" style={{ "--a": spark.a, "--dd": spark.d } as React.CSSProperties} />)}
      </div>
      <div className="ckb-p">
        <svg viewBox="0 0 100 100">
          <defs>
            <linearGradient id="ckbSteel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#64748B" /><stop offset=".35" stopColor="#1E293B" /><stop offset=".7" stopColor="#0F172A" /><stop offset="1" stopColor="#334155" /></linearGradient>
            <linearGradient id="ckbRed" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#7F1D1D" /><stop offset=".35" stopColor="#DC2626" /><stop offset=".6" stopColor="#EF4444" /><stop offset="1" stopColor="#991B1B" /></linearGradient>
            <filter id="ckbSh" x="-40%" y="-40%" width="180%" height="180%"><feDropShadow dx=".8" dy="1.4" stdDeviation="1" floodColor="#000" floodOpacity=".6" /></filter>
          </defs>
          <g transform="translate(50 74) scale(1.3)" filter="url(#ckbSh)">
            <g transform="scale(-1 1)"><g className="ckb-jb"><CutterArm /></g></g>
            <g className="ckb-ja"><CutterArm /></g>
            <circle r="2.8" fill="#475569" stroke="#020617" strokeWidth=".6" /><circle r="1" fill="#CBD5E1" />
          </g>
        </svg>
      </div>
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
