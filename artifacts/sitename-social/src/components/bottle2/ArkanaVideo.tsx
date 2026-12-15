"use client";

import { useEffect, useRef, useState } from "react";

// Premium gift "Arkana" (paket-HO): its animation is a short video shown only in the table chat, never on the table.
// A new gift plays once by itself with sound; when the browser refuses sound without a tap, it plays muted with a sound button.
export const ARKANA_PRICE = 1000;
export const ARKANA_VIDEO = "/bottle2/video/arkana.mp4";
export const ARKANA_THUMB = "/bottle2/gifts/g_arkana.webp";

export function ArkanaVideo({ auto }: { auto: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(false);
  const [done, setDone] = useState(!auto);

  useEffect(() => {
    const video = ref.current;
    if (!video || !auto) return;
    video.muted = false;
    video.play().catch(() => {
      video.muted = true;
      setMuted(true);
      void video.play().catch(() => setDone(true));
    });
  }, [auto]);

  const replay = () => {
    const video = ref.current;
    if (!video) return;
    video.currentTime = 0;
    video.muted = false;
    setMuted(false);
    setDone(false);
    void video.play().catch(() => { video.muted = true; setMuted(true); void video.play().catch(() => setDone(true)); });
  };

  return (
    <span className="relative mt-1 block h-[180px] w-[101px] shrink-0 overflow-hidden rounded-lg bg-black shadow-[0_2px_8px_rgba(0,0,0,0.35)]">
      <video ref={ref} src={ARKANA_VIDEO} poster={ARKANA_THUMB} playsInline preload={auto ? "auto" : "none"} onEnded={() => setDone(true)} className="h-full w-full object-cover" />
      {muted && !done ? (
        <button type="button" aria-label="Səsi aç" onClick={() => { const video = ref.current; if (video) { video.muted = false; setMuted(false); } }} className="absolute bottom-1 right-1 rounded-full bg-black/60 px-1.5 py-0.5 text-[13px] text-white">🔊</button>
      ) : null}
      {done ? (
        <button type="button" aria-label="Yenidən oynat" onClick={replay} className="absolute inset-0 flex items-center justify-center bg-black/25 text-[26px] text-white">▶</button>
      ) : null}
    </span>
  );
}
