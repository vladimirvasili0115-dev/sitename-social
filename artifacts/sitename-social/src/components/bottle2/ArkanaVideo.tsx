"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslation } from "@/i18n/useTranslation";
// Georgian next to the Azerbaijani text: L(az, ka) gives the Georgian one when the site is in Georgian, otherwise the Azerbaijani one as before.
const useKa = () => { const { locale } = useTranslation(); return (az: string, ka: string) => (locale === "ka" ? ka : az); };
// Georgian names of the video gifts (the Azerbaijani "name" stays for every other language).
const KA_NAMES: Record<string, string> = { surprizqutu: "სიურპრიზ ყუთი", kicikdost: "პატარა მეგობარი", buludpisik: "ღრუბელა კატა", qarbebiri: "თოვლის ჯიქი", arfaperisi: "არფის ფერია", kosmikgul: "კოსმოსური ვარდი", goybalina: "ცისფერი ვეშაპი", alovejdaha: "ცეცხლოვანი დრაკონი", melekdoyusu: "ანგელოზების ბრძოლა", kralayi: "მეფე დათვი" };

// Premium video gifts "Arkana" (paket-HO) and "Kral Aslan" (paket-HR), "King Aslan" (paket-HS) and nine more (paket-HT): the animation is a short video shown only over the table chat (like a TikTok gift), never on the table.
// It covers the whole chat, plays once with sound and closes by itself; when the browser refuses sound without a tap it plays muted with a sound button.
export const ARKANA_PRICE = 1000;
export const ARKANA_VIDEO = "/bottle2/video/arkana.mp4";
export const ARKANA_THUMB = "/bottle2/gifts/g_arkana.webp";

// Arkana, Kral Aslan and King Aslan have their own server functions; the rest go through bottle2_gift_video (paket-HT), which keeps the prices on the server.
export const VIDEO_GIFTS = {
  arkana: { name: "Arkana", price: ARKANA_PRICE, video: ARKANA_VIDEO, thumb: ARKANA_THUMB, color: "#7C3AED", light: "#C4B5FD" },
  kralaslan: { name: "Kral Aslan", price: 2500, video: "/bottle2/video/kralaslan.mp4", thumb: "/bottle2/gifts/g_kralaslan.webp", color: "#B45309", light: "#FCD34D" },
  kingaslan: { name: "King Aslan", price: 3000, video: "/bottle2/video/kingaslan.mp4", thumb: "/bottle2/gifts/g_kingaslan.webp", color: "#B91C1C", light: "#FCA5A5" },
  surprizqutu: { name: "Sürpriz Qutu", price: 100, video: "/bottle2/video/surprizqutu.mp4", thumb: "/bottle2/gifts/g_surprizqutu.webp", color: "#DB2777", light: "#F9A8D4", contain: true },
  kicikdost: { name: "Kiçik Dost", price: 200, video: "/bottle2/video/kicikdost.mp4", thumb: "/bottle2/gifts/g_kicikdost.webp", color: "#DC2626", light: "#FCA5A5" },
  buludpisik: { name: "Bulud Pişik", price: 300, video: "/bottle2/video/buludpisik.mp4", thumb: "/bottle2/gifts/g_buludpisik.webp", color: "#2563EB", light: "#93C5FD", contain: true },
  qarbebiri: { name: "Qar Bəbiri", price: 500, video: "/bottle2/video/qarbebiri.mp4", thumb: "/bottle2/gifts/g_qarbebiri.webp", color: "#0891B2", light: "#A5F3FC" },
  arfaperisi: { name: "Arfa Pərisi", price: 800, video: "/bottle2/video/arfaperisi.mp4", thumb: "/bottle2/gifts/g_arfaperisi.webp", color: "#1D4ED8", light: "#BFDBFE" },
  kosmikgul: { name: "Kosmik Gül", price: 1500, video: "/bottle2/video/kosmikgul.mp4", thumb: "/bottle2/gifts/g_kosmikgul.webp", color: "#C2410C", light: "#FDBA74" },
  goybalina: { name: "Göy Balina", price: 2000, video: "/bottle2/video/goybalina.mp4", thumb: "/bottle2/gifts/g_goybalina.webp", color: "#1E40AF", light: "#93C5FD" },
  pegas: { name: "Pegas", price: 4000, video: "/bottle2/video/pegas.mp4", thumb: "/bottle2/gifts/g_pegas.webp", color: "#BE123C", light: "#FDA4AF" },
  alovejdaha: { name: "Alov Əjdaha", price: 5000, video: "/bottle2/video/alovejdaha.mp4", thumb: "/bottle2/gifts/g_alovejdaha.webp", color: "#B91C1C", light: "#FCA5A5" },
  melekdoyusu: { name: "Mələk Döyüşü", price: 1800, video: "/bottle2/video/melekdoyusu.mp4", thumb: "/bottle2/gifts/g_melekdoyusu.webp", color: "#4338CA", light: "#C7D2FE" },
  kralayi: { name: "Kral Ayı", price: 1600, video: "/bottle2/video/kralayi.mp4", thumb: "/bottle2/gifts/g_kralayi.webp", color: "#B45309", light: "#FDE68A" },
  // Mələk (600): a wide video, shown whole a little above the middle under a pink cloudy sky (sky: true).
  melek: { name: "Mələk", price: 600, video: "/bottle2/video/melek.mp4", thumb: "/bottle2/gifts/g_melek.webp", color: "#DB2777", light: "#FBCFE8", sky: true },
} satisfies Record<string, { name: string; price: number; video: string; thumb: string; color: string; light: string; contain?: boolean; sky?: boolean }>;
export type VideoGiftKind = keyof typeof VIDEO_GIFTS;
// Premium tab order: the dearest first.
export const VIDEO_GIFT_KINDS = (Object.keys(VIDEO_GIFTS) as VideoGiftKind[]).sort((x, y) => VIDEO_GIFTS[y].price - VIDEO_GIFTS[x].price);
export const isVideoGift = (kind: string | null | undefined): kind is VideoGiftKind => !!kind && Object.prototype.hasOwnProperty.call(VIDEO_GIFTS, kind);

// The cloud frame of a "sky" card: small misty puffs along its edge — [x %, y %, width % of the card].
const CARD_PUFFS: [number, number, number][] = (() => {
  const sizes = [16.5, 12.4, 14.9, 10.8, 14.1];
  const out: [number, number, number][] = [];
  let k = 0;
  for (let x = 5; x <= 95; x += 7.5) { out.push([x, 6 + (k % 2 ? 1 : -1), sizes[k++ % 5]]); out.push([x, 94 + (k % 2 ? -1 : 1), sizes[k++ % 5]]); }
  for (let y = 16; y <= 84; y += 9) { out.push([5 + (k % 2 ? 1 : -1), y, sizes[k++ % 5]]); out.push([95 + (k % 2 ? -1 : 1), y, sizes[k++ % 5]]); }
  return out;
})();

export function ArkanaOverlay({ kind = "arkana", from, to, amount, onClose }: { kind?: VideoGiftKind; from: string; to: string; amount: number; onClose: () => void }) {
  const L = useKa();
  const gift: { name: string; video: string; thumb: string; light: string; contain?: boolean; sky?: boolean } = VIDEO_GIFTS[kind];
  const ref = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const close = useRef(onClose);
  close.current = onClose;

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    let gone = false;
    const end = () => { if (gone) return; gone = true; setLeaving(true); window.setTimeout(() => close.current(), 350); };
    video.muted = false;
    video.play().catch(() => {
      video.muted = true;
      setMuted(true);
      void video.play().catch(end);
    });
    video.addEventListener("ended", end);
    // never stays forever (a video that does not load): 17 s, or the video length + 3 s once it is known (Kral Ayı is 30 s)
    let guard = window.setTimeout(end, 17000);
    const fit = () => { if (Number.isFinite(video.duration) && video.duration > 0) { window.clearTimeout(guard); guard = window.setTimeout(end, video.duration * 1000 + 3000); } };
    video.addEventListener("loadedmetadata", fit);
    return () => { gone = true; video.removeEventListener("ended", end); video.removeEventListener("loadedmetadata", fit); window.clearTimeout(guard); };
  }, []);

  return (
    <div role="dialog" aria-label={gift.name} className={`absolute inset-0 z-[40] flex flex-col overflow-hidden ${gift.sky ? "pointer-events-none" : "bg-black"} ${leaving ? "arkana-out" : "arkana-in"}`}>
      <style>{`
        .arkana-card { position: absolute; left: 4%; right: 4%; top: 7%; aspect-ratio: 290 / 240; pointer-events: none; }
        .arkana-haze { position: absolute; inset: -2%; border-radius: 40px; background: radial-gradient(ellipse 55% 55% at 50% 50%, rgba(253,232,237,0.75) 0%, rgba(255,243,246,0.45) 70%, rgba(255,245,247,0) 100%);
          -webkit-backdrop-filter: blur(5px); backdrop-filter: blur(5px);
          -webkit-mask-image: radial-gradient(ellipse 52% 52% at 50% 50%, #000 70%, transparent 100%); mask-image: radial-gradient(ellipse 52% 52% at 50% 50%, #000 70%, transparent 100%); }
        .arkana-card-video { position: absolute; left: 6%; top: 6%; width: 88%; height: 88%; object-fit: cover; border-radius: 30px;
          -webkit-mask-image: radial-gradient(ellipse 56% 56% at 50% 50%, #000 66%, transparent 100%); mask-image: radial-gradient(ellipse 56% 56% at 50% 50%, #000 66%, transparent 100%); }
        .arkana-puff { position: absolute; aspect-ratio: 1; border-radius: 50%; filter: blur(4px); opacity: 0.55; transform: translate(-50%, -50%);
          background: radial-gradient(circle at 45% 42%, rgba(255,255,255,0.95) 0%, rgba(255,246,248,0.7) 35%, rgba(253,232,238,0.35) 60%, rgba(253,232,238,0) 75%); }
        .arkana-spark { position: absolute; width: 4px; height: 4px; border-radius: 50%; background: #FFF6C8; box-shadow: 0 0 6px 2px rgba(255,220,120,0.8); animation: arkanaTw 2.4s ease-in-out infinite; pointer-events: none; }
        @keyframes arkanaTw { 0%, 100% { opacity: .2; transform: scale(.6); } 50% { opacity: 1; transform: scale(1.2); } }
        @keyframes arkanaIn { from { opacity: 0; transform: scale(1.15); } to { opacity: 1; transform: scale(1); } }
        @keyframes arkanaOut { from { opacity: 1; transform: scale(1); } to { opacity: 0; transform: scale(0.92); } }
        @keyframes arkanaBanner { 0% { opacity: 0; transform: translateY(-14px); } 15%, 100% { opacity: 1; transform: translateY(0); } }
        .arkana-in { animation: arkanaIn .35s ease-out both; }
        .arkana-out { animation: arkanaOut .35s ease-in both; }
        .arkana-banner { animation: arkanaBanner 1.2s ease-out both; }
      `}</style>
      {gift.sky ? (
        // A card near the top of the chat with soft see-through cloud edges; the chat stays visible around it (and blurred behind it).
        <div aria-hidden="true" className="arkana-card">
          <div className="arkana-haze" />
          <video ref={ref} src={gift.video} poster={gift.thumb} playsInline preload="auto" className="arkana-card-video" />
          {CARD_PUFFS.map(([x, y, s], n) => <div key={n} className="arkana-puff" style={{ left: `${x}%`, top: `${y}%`, width: `${s}%` }} />)}
          {[[6, 10, 0], [90, 14, 0.8], [12, 86, 1.4], [86, 84, 0.4]].map(([x, y, d], n) => <span key={n} className="arkana-spark" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${d}s` }} />)}
        </div>
      ) : (
        <video ref={ref} src={gift.video} poster={gift.thumb} playsInline preload="auto" className={`absolute inset-0 h-full w-full ${gift.contain ? "object-contain" : "object-cover"}`} />
      )}
      <div className="arkana-banner relative m-2 self-center rounded-full bg-black/55 px-3 py-1.5 text-center text-[12px] leading-[15px] text-white shadow-[0_2px_10px_rgba(124,58,237,0.6)] backdrop-blur-sm">
        {L("az", "ka") === "ka" ? <><b>{from}</b> → <b>{to}</b>: გაიგზავნა საჩუქარი <b style={{ color: gift.light }}>{KA_NAMES[kind] ?? gift.name}</b>, ღირებულება {amount} კრისტალი</> : <><b>{from}</b> → <b>{to}</b> adlı oyunçuya {amount} Kristal dəyərində <b style={{ color: gift.light }}>{gift.name}</b> hədiyyə göndərildi</>}
      </div>
      <button type="button" aria-label={L("Bağla", "დახურვა")} onClick={() => { setLeaving(true); window.setTimeout(() => close.current(), 350); }} className="pointer-events-auto absolute right-2 top-2 rounded-full bg-black/50 px-2 py-0.5 text-[14px] text-white">✕</button>
      {muted ? (
        <button type="button" aria-label={L("Səsi aç", "ხმის ჩართვა")} onClick={() => { const video = ref.current; if (video) { video.muted = false; setMuted(false); } }} className="pointer-events-auto absolute bottom-3 right-3 rounded-full bg-black/60 px-2.5 py-1 text-[16px] text-white">🔊</button>
      ) : null}
    </div>
  );
}
