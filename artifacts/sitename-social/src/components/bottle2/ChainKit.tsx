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

/** On a photo while the chain is on: chains across, a padlock, the seconds and (when allowed) the cutter button. */
export function ChainOverlay({ left, canCut, self, onCut }: { left: number; canCut: boolean; self: boolean; onCut: () => void }) {
  const L = useKa();
  return (
    <div className="pointer-events-none absolute left-0 top-0 z-[3] aspect-square w-full overflow-hidden rounded-[14%] bg-[#1F2937]/45 ring-[0.6cqmin] ring-[#F59E0B] [animation:chainPulse_1.2s_ease-in-out_infinite]">
      <div className="absolute inset-0 [animation:chainSlam_.55s_cubic-bezier(.2,.9,.3,1.3)_both,chainShake_.4s_.55s_ease-in-out]">
        <ChainIcon className="absolute left-[-14%] top-[18%] h-[64%] w-[128%] rotate-[32deg] opacity-95" />
        <ChainIcon className="absolute left-[-14%] top-[18%] h-[64%] w-[128%] -rotate-[32deg] -scale-x-100 opacity-95" />
      </div>
      <span className="absolute left-1/2 top-[30%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-black/55 px-[1.2cqmin] text-[3.6cqmin] font-black tabular-nums text-white [text-shadow:0_1px_3px_rgba(0,0,0,0.7)]">{left}</span>
      {canCut ? (
        <button type="button" onClick={(event) => { event.stopPropagation(); onCut(); }} aria-label={self ? L("Özünü kəlbətinlə xilas et", "გადაირჩინე თავი მარწუხებით") : L("Kəlbətinlə xilas et", "გადაარჩინე მარწუხებით")} title={self ? L("Özünü kəlbətinlə xilas et", "გადაირჩინე თავი მარწუხებით") : L("Kəlbətinlə xilas et", "გადაარჩინე მარწუხებით")}
          className="pointer-events-auto absolute bottom-[1cqmin] left-1/2 flex w-max max-w-[96%] -translate-x-1/2 items-center gap-[0.5cqmin] whitespace-nowrap rounded-full bg-[linear-gradient(180deg,#FBBF24,#D97706)] px-[1.2cqmin] py-[0.4cqmin] text-[2.2cqmin] font-bold text-white shadow-lg">
          <CutterIcon className="h-[2.8cqmin] w-[2.8cqmin]" />{self ? L("Qır", "გაწყვიტე") : L("Xilas et", "გადარჩენა")}
        </button>
      ) : null}
    </div>
  );
}

/** A one-shot effect on the photo when the chain is cut: the cutter snaps and the links fly off. */
export function ChainBurst() {
  const links: [string, string, string][] = [["-140%", "-120%", "220deg"], ["150%", "-110%", "-200deg"], ["-150%", "120%", "160deg"], ["140%", "130%", "-240deg"], ["0%", "-160%", "300deg"], ["0%", "160%", "-180deg"]];
  return (
    <div className="pointer-events-none absolute left-0 top-0 z-[4] aspect-square w-full">
      <span className="absolute inset-0 rounded-[14%] bg-[#FDE68A] [animation:chainFlash_.6s_ease-out_forwards]" />
      {links.map(([dx, dy, r], n) => (
        <span key={n} className="absolute left-1/2 top-1/2 h-[30%] w-[30%]" style={{ animation: "linkFly 1s .25s ease-out both", ["--dx" as string]: dx, ["--dy" as string]: dy, ["--r" as string]: r }}>
          <ChainIcon className="h-full w-full" />
        </span>
      ))}
      <span className="absolute left-1/2 top-1/2 h-[70%] w-[70%]" style={{ animation: "cutterSnap 1.1s ease-out forwards" }}><CutterIcon className="h-full w-full drop-shadow-lg" /></span>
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
