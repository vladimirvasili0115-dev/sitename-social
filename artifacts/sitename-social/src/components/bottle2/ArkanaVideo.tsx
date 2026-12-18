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
} satisfies Record<string, { name: string; price: number; video: string; thumb: string; color: string; light: string; contain?: boolean }>;
export type VideoGiftKind = keyof typeof VIDEO_GIFTS;
// Premium tab order: the dearest first.
export const VIDEO_GIFT_KINDS = (Object.keys(VIDEO_GIFTS) as VideoGiftKind[]).sort((x, y) => VIDEO_GIFTS[y].price - VIDEO_GIFTS[x].price);
export const isVideoGift = (kind: string | null | undefined): kind is VideoGiftKind => !!kind && Object.prototype.hasOwnProperty.call(VIDEO_GIFTS, kind);

export function ArkanaOverlay({ kind = "arkana", from, to, amount, onClose }: { kind?: VideoGiftKind; from: string; to: string; amount: number; onClose: () => void }) {
  const L = useKa();
  const gift: { name: string; video: string; thumb: string; light: string; contain?: boolean } = VIDEO_GIFTS[kind];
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
    <div role="dialog" aria-label={gift.name} className={`absolute inset-0 z-[40] flex flex-col overflow-hidden bg-black ${leaving ? "arkana-out" : "arkana-in"}`}>
      <style>{`
        @keyframes arkanaIn { from { opacity: 0; transform: scale(1.15); } to { opacity: 1; transform: scale(1); } }
        @keyframes arkanaOut { from { opacity: 1; transform: scale(1); } to { opacity: 0; transform: scale(0.92); } }
        @keyframes arkanaBanner { 0% { opacity: 0; transform: translateY(-14px); } 15%, 100% { opacity: 1; transform: translateY(0); } }
        .arkana-in { animation: arkanaIn .35s ease-out both; }
        .arkana-out { animation: arkanaOut .35s ease-in both; }
        .arkana-banner { animation: arkanaBanner 1.2s ease-out both; }
      `}</style>
      <video ref={ref} src={gift.video} poster={gift.thumb} playsInline preload="auto" className={`absolute inset-0 h-full w-full ${gift.contain ? "object-contain" : "object-cover"}`} />
      <div className="arkana-banner relative m-2 self-center rounded-full bg-black/55 px-3 py-1.5 text-center text-[12px] leading-[15px] text-white shadow-[0_2px_10px_rgba(124,58,237,0.6)] backdrop-blur-sm">
        {L("az", "ka") === "ka" ? <><b>{from}</b> → <b>{to}</b>: გაიგზავნა საჩუქარი <b style={{ color: gift.light }}>{KA_NAMES[kind] ?? gift.name}</b>, ღირებულება {amount} კრისტალი</> : <><b>{from}</b> → <b>{to}</b> adlı oyunçuya {amount} Kristal dəyərində <b style={{ color: gift.light }}>{gift.name}</b> hədiyyə göndərildi</>}
      </div>
      <button type="button" aria-label={L("Bağla", "დახურვა")} onClick={() => { setLeaving(true); window.setTimeout(() => close.current(), 350); }} className="absolute right-2 top-2 rounded-full bg-black/50 px-2 py-0.5 text-[14px] text-white">✕</button>
      {muted ? (
        <button type="button" aria-label={L("Səsi aç", "ხმის ჩართვა")} onClick={() => { const video = ref.current; if (video) { video.muted = false; setMuted(false); } }} className="absolute bottom-3 right-3 rounded-full bg-black/60 px-2.5 py-1 text-[16px] text-white">🔊</button>
      ) : null}
    </div>
  );
}
