"use client";

// Mərhələ 2b (paket-HI): zip hədiyyələri uçub oturacağa çatandan sonra üstündə Spine animasiyası oynadır.
// Spine player-ı (public/bottle2/lib/spine-player.min.js) bir dəfə yükləyir. Hər hədiyyə üçün tək instance yaradır, animasiya qurtaranda dispose edir.
// Flying sırasındakı hər yeni z: hədiyyəsini izləyir; uçuş müddəti bitəndən sonra Spine oynadır. Brauzeri qorumaq üçün eyni anda ən çox 2 Spine.

import { useEffect, useRef } from "react";
import { ZIP_BY_ID } from "./zipGifts";

type SpineInstance = { dispose?: () => void } | null;
type SpinePlayerCtor = new (id: string, opts: Record<string, unknown>) => SpineInstance;
declare global {
  // eslint-disable-next-line @typescript-eslint/consistent-type-definitions
  interface Window { spine?: { SpinePlayer: SpinePlayerCtor } }
}

let scriptPromise: Promise<void> | null = null;
function loadSpinePlayer(): Promise<void> {
  if (typeof window === "undefined") return Promise.reject(new Error("no window"));
  if (window.spine?.SpinePlayer) return Promise.resolve();
  if (scriptPromise) return scriptPromise;
  scriptPromise = new Promise((resolve, reject) => {
    const css = document.createElement("link");
    css.rel = "stylesheet";
    css.href = "/bottle2/lib/spine-player.min.css";
    document.head.appendChild(css);
    const script = document.createElement("script");
    script.src = "/bottle2/lib/spine-player.min.js";
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => { scriptPromise = null; reject(new Error("spine-player load failed")); };
    document.head.appendChild(script);
  });
  return scriptPromise;
}

export type ZipSpineFlight = { key: number; gift: string; to: number; t0?: number; ms: number };

export function ZipSpineOverlay({ flying, seats }: { flying: ZipSpineFlight[]; seats: readonly (readonly [number, number])[] }) {
  const root = useRef<HTMLDivElement>(null);
  const seen = useRef(new Set<number>());
  const active = useRef<Set<HTMLDivElement>>(new Set());
  const MAX_ACTIVE = 2;

  useEffect(() => {
    const node = root.current;
    if (!node) return;
    const fresh = flying.filter((item) => item.gift.startsWith("z:") && !seen.current.has(item.key) && ZIP_BY_ID.get(item.gift)?.spine);
    if (!fresh.length) return;
    for (const item of fresh) seen.current.add(item.key);
    let cancelled = false;
    void loadSpinePlayer().then(() => {
      if (cancelled || !window.spine?.SpinePlayer) return;
      const ctor = window.spine.SpinePlayer;
      for (const item of fresh) {
        const gift = ZIP_BY_ID.get(item.gift);
        if (!gift?.spine) continue;
        const seat = seats[item.to];
        if (!seat) continue;
        const delay = Math.max(0, (item.t0 ?? performance.now()) + item.ms - performance.now());
        window.setTimeout(() => {
          if (cancelled) return;
          if (active.current.size >= MAX_ACTIVE) return; // skip when too many are already playing
          const holder = document.createElement("div");
          const id = `zspx-${item.key}`;
          holder.id = id;
          holder.style.cssText = `position:absolute;left:${seat[0]}%;top:${seat[1]}%;width:20cqmin;height:20cqmin;transform:translate(-50%,-50%);pointer-events:none;z-index:40;`;
          node.appendChild(holder);
          active.current.add(holder);
          const cleanup = () => { try { player?.dispose?.(); } catch { /* already gone */ } active.current.delete(holder); holder.remove(); };
          let player: SpineInstance = null;
          try {
            player = new ctor(id, {
              jsonUrl: `/bottle2/spine/${gift.spine}.json`,
              atlasUrl: `/bottle2/spine/${gift.spine}.atlas`,
              animation: "animation",
              showControls: false,
              alpha: true,
              premultipliedAlpha: false,
              preserveDrawingBuffer: false,
              viewport: { debugRender: false },
              success: (p: { skeleton: { data: { findAnimation: (n: string) => { duration: number } | null } } }) => {
                const dur = (p.skeleton.data.findAnimation("animation")?.duration || 2) * 1000;
                window.setTimeout(cleanup, dur + 300);
              },
              error: cleanup,
            });
          } catch {
            cleanup();
          }
        }, delay);
      }
    }).catch(() => { /* spine failed to load — gifts still show as still images */ });
    return () => { cancelled = true; };
  }, [flying, seats]);

  // Clean up every active player on unmount (table change, leave).
  useEffect(() => () => { for (const h of active.current) { try { (h as HTMLDivElement & { _player?: SpineInstance })._player?.dispose?.(); } catch { /* ignore */ } h.remove(); } active.current.clear(); }, []);

  return <div ref={root} aria-hidden="true" className="pointer-events-none absolute inset-0 z-[40]" />;
}
