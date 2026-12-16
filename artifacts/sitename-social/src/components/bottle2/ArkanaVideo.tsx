"use client";

import { useEffect, useRef, useState } from "react";

// Premium video gifts "Arkana" (paket-HO) and "Kral Aslan" (paket-HR), "King Aslan" (paket-HS): the animation is a short video shown only over the table chat (like a TikTok gift), never on the table.
// It covers the whole chat, plays once with sound and closes by itself; when the browser refuses sound without a tap it plays muted with a sound button.
export const ARKANA_PRICE = 1000;
export const ARKANA_VIDEO = "/bottle2/video/arkana.mp4";
export const ARKANA_THUMB = "/bottle2/gifts/g_arkana.webp";

export type VideoGiftKind = "arkana" | "kralaslan" | "kingaslan";
// Premium tab order: King Aslan first, then Kral Aslan, then Arkana.
export const VIDEO_GIFT_KINDS: VideoGiftKind[] = ["kingaslan", "kralaslan", "arkana"];
export const VIDEO_GIFTS: Record<VideoGiftKind, { name: string; price: number; video: string; thumb: string; color: string; light: string }> = {
  arkana: { name: "Arkana", price: ARKANA_PRICE, video: ARKANA_VIDEO, thumb: ARKANA_THUMB, color: "#7C3AED", light: "#C4B5FD" },
  kralaslan: { name: "Kral Aslan", price: 2500, video: "/bottle2/video/kralaslan.mp4", thumb: "/bottle2/gifts/g_kralaslan.webp", color: "#B45309", light: "#FCD34D" },
  kingaslan: { name: "King Aslan", price: 3000, video: "/bottle2/video/kingaslan.mp4", thumb: "/bottle2/gifts/g_kingaslan.webp", color: "#B91C1C", light: "#FCA5A5" },
};
export const isVideoGift = (kind: string | null | undefined): kind is VideoGiftKind => kind === "arkana" || kind === "kralaslan" || kind === "kingaslan";

export function ArkanaOverlay({ kind = "arkana", from, to, amount, onClose }: { kind?: VideoGiftKind; from: string; to: string; amount: number; onClose: () => void }) {
  const gift = VIDEO_GIFTS[kind];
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
    const guard = window.setTimeout(end, 15000); // never stays forever (a video that does not load)
    return () => { gone = true; video.removeEventListener("ended", end); window.clearTimeout(guard); };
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
      <video ref={ref} src={gift.video} poster={gift.thumb} playsInline preload="auto" className="absolute inset-0 h-full w-full object-cover" />
      <div className="arkana-banner relative m-2 self-center rounded-full bg-black/55 px-3 py-1.5 text-center text-[12px] leading-[15px] text-white shadow-[0_2px_10px_rgba(124,58,237,0.6)] backdrop-blur-sm">
        <b>{from}</b> → <b>{to}</b> adlı oyunçuya {amount} Kristal dəyərində <b style={{ color: gift.light }}>{gift.name}</b> hədiyyə göndərildi
      </div>
      <button type="button" aria-label="Bağla" onClick={() => { setLeaving(true); window.setTimeout(() => close.current(), 350); }} className="absolute right-2 top-2 rounded-full bg-black/50 px-2 py-0.5 text-[14px] text-white">✕</button>
      {muted ? (
        <button type="button" aria-label="Səsi aç" onClick={() => { const video = ref.current; if (video) { video.muted = false; setMuted(false); } }} className="absolute bottom-3 right-3 rounded-full bg-black/60 px-2.5 py-1 text-[16px] text-white">🔊</button>
      ) : null}
    </div>
  );
}
