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

export function ChainStyle() {
  return (
    <style>{`
@keyframes chainSlam{0%{transform:scale(1.9) rotate(-12deg);opacity:0}55%{transform:scale(.92) rotate(3deg);opacity:1}75%{transform:scale(1.05) rotate(-2deg)}100%{transform:scale(1) rotate(0)}}
@keyframes chainShake{0%,100%{transform:translateX(0)}20%{transform:translateX(-3%)}40%{transform:translateX(3%)}60%{transform:translateX(-2%)}80%{transform:translateX(2%)}}
@keyframes chainPulse{0%,100%{box-shadow:0 0 0 0 rgba(245,158,11,.75)}50%{box-shadow:0 0 0 1.2cqmin rgba(245,158,11,0)}}
@keyframes cutterSnap{0%{transform:translate(-50%,-50%) scale(.4) rotate(-40deg);opacity:0}35%{transform:translate(-50%,-50%) scale(1.15) rotate(0);opacity:1}55%{transform:translate(-50%,-50%) scale(1) rotate(0)}100%{transform:translate(-50%,-50%) scale(1.1);opacity:0}}
@keyframes linkFly{0%{transform:translate(-50%,-50%) rotate(0);opacity:1}100%{transform:translate(calc(-50% + var(--dx)),calc(-50% + var(--dy))) rotate(var(--r));opacity:0}}
@keyframes chainFlash{0%{opacity:.9}100%{opacity:0}}
.ckr-strip{position:absolute;left:50%;top:50%;width:15%;height:150%;background:url(${CK_DIR}links.webp) center top/100% auto repeat-y;filter:drop-shadow(1px 2px 2px rgba(0,0,0,.55))}
.ckr-a{transform:translate(-50%,-50%) rotate(45deg)}.ckr-b{transform:translate(-50%,-50%) rotate(-45deg)}
.ckr-e{height:100%}.ckr-l{left:6%;transform:translate(-50%,-50%)}.ckr-r{left:94%;transform:translate(-50%,-50%)}.ckr-t{top:6%;transform:translate(-50%,-50%) rotate(90deg)}.ckr-d{top:94%;transform:translate(-50%,-50%) rotate(90deg)}
.ckr-fresh .ckr-dim{animation:ckrDim .5s ease-out both}
.ckr-fresh .ckr-e{animation:ckrEdge .45s ease-out both}
.ckr-fresh .ckr-a{animation:ckrA .55s cubic-bezier(.2,.9,.3,1.2) both}.ckr-fresh .ckr-b{animation:ckrB .55s .18s cubic-bezier(.2,.9,.3,1.2) both}
@keyframes ckrDim{0%{opacity:0}100%{opacity:.35}}
@keyframes ckrEdge{0%{opacity:0}100%{opacity:1}}
@keyframes ckrA{0%{opacity:0;transform:translate(-50%,-50%) rotate(45deg) scale(1.8)}100%{opacity:1;transform:translate(-50%,-50%) rotate(45deg) scale(1)}}
@keyframes ckrB{0%{opacity:0;transform:translate(-50%,-50%) rotate(-45deg) scale(1.8)}100%{opacity:1;transform:translate(-50%,-50%) rotate(-45deg) scale(1)}}
@media (prefers-reduced-motion:reduce){.ckr-fresh .ckr-dim,.ckr-fresh .ckr-e,.ckr-fresh .ckr-a,.ckr-fresh .ckr-b{animation:none}}
`}</style>
  );
}

/** On a photo while the chain is on: real chains round the photo's edge and two across it, the seconds and (when allowed) the cutter button.
 *  fresh: it was just put on (the chains slam in); an older chain (the player came to the table later) is drawn at once. */
export function ChainOverlay({ left, canCut, self, onCut, fresh = true }: { left: number; canCut: boolean; self: boolean; onCut: () => void; fresh?: boolean }) {
  const L = useKa();
  return (
    <div className="pointer-events-none absolute left-0 top-0 z-[3] aspect-square w-full">
      <div aria-hidden="true" className={`absolute inset-0 overflow-hidden rounded-[14%] ${fresh ? "ckr-fresh" : ""}`}>
        <div className="ckr-dim absolute inset-0 bg-[#111827] opacity-[.35]" />
        <div className="ckr-strip ckr-e ckr-l" />
        <div className="ckr-strip ckr-e ckr-r" />
        <div className="ckr-strip ckr-e ckr-t" />
        <div className="ckr-strip ckr-e ckr-d" />
        <div className="ckr-strip ckr-a" />
        <div className="ckr-strip ckr-b" />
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

/** A one-shot effect on the photo when the chain is cut: the video of the cutter breaking a link plays over the photo (about 3 s). */
export const CHAIN_BURST_MS = 3200;
export function ChainBurst() {
  return (
    <div className="pointer-events-none absolute left-0 top-0 z-[4] aspect-square w-full overflow-hidden rounded-[14%]">
      <video src={`${CK_DIR}cut.mp4`} autoPlay muted playsInline preload="auto" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover" />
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
