"use client";
// Butterfly swarm entrance effects of the animation market (paket-RW "bflies" = pink, paket-RX the other 15).
// Drawn by WingsV2 (public/bottle2/wings/wings-v2.js, the scene of the swarm): butterflies fly around the seat for about 6 s.
// Two canvases: the "back" layer under the photo (the seat button is an isolated stacking context) and the "front" layer over it. Butterflies are drawn at 0.55 of their size
// (window.__bfScale) while the ring keeps its width, so the photo stays visible. The effect removes itself when it is over.
import { useEffect, useRef, useState } from "react";
import { isWholeWing, isWingEffect } from "./butterflySwarms";

type WingsScene = unknown;
type Wings = { has: (key: string) => boolean; scene: (key: string, opts: { seed: number; dur?: number }) => WingsScene & { dur?: number; items?: { rx?: number; ry?: number }[] }; draw2d: (ctx: CanvasRenderingContext2D, scene: WingsScene, t: number, x: number, y: number, scale: number, layer: "back" | "front") => void };
type Legacy = { has: (key: string) => boolean; wings: (ctx: CanvasRenderingContext2D, key: string, t: number, x: number, y: number, scale: number) => void; rain: (ctx: CanvasRenderingContext2D, key: string, t: number, x: number, y: number, scale: number, width: number, height: number) => void };
declare global {
  // eslint-disable-next-line @typescript-eslint/consistent-type-definitions
  interface Window { WingsV2?: Wings; LegacyWings?: Legacy; __bfScale?: number }
}

export const BFLIES_PRICE = 3000;
const SRC = "/bottle2/wings/wings-v2.js?v=6";
const DURATION = 6.05;
const SIZE = 720; // canvas pixels; the canvas is 4.36 seats wide, centred on the seat
const SCALE = 3.17; // 35% smaller than at first (4.875): the butterflies and the ring they fly in
// Wings (paket-RY): 40% smaller than in the zip videos, and each half moved a little outwards so the photo stays free between them.
const WING_SCALE = 1.8;
const WING_SPREAD = 22;
// Wolves (paket-SB): 45% of the zip size (the wings above are 60%), drawn whole.
const WOLF_SCALE = 1.35;
// paket-SC (angel, classic, flag, skull, crown wings and 3 stained-glass): 55% of the zip size, drawn whole.
const WHOLE_SCALE = 1.65;
const LEGACY_SRC = "/bottle2/wings/legacy-wings.js?v=1";
const LEGACY_LENGTH = 6.2; // the classic wings have no length of their own; the zip videos are 6.2 s

let loading: Promise<Wings | null> | null = null;
function loadWings(): Promise<Wings | null> {
  if (typeof window === "undefined") return Promise.resolve(null);
  if (window.WingsV2) return Promise.resolve(window.WingsV2);
  if (!loading) {
    loading = new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = SRC;
      script.async = true;
      script.onload = () => resolve(window.WingsV2 ?? null);
      script.onerror = () => { loading = null; resolve(null); };
      document.head.appendChild(script);
    });
  }
  return loading;
}

// The classic wings ("lw_*" effects) are drawn by a second, small engine.
let loadingLegacy: Promise<Legacy | null> | null = null;
function loadLegacy(): Promise<Legacy | null> {
  if (typeof window === "undefined") return Promise.resolve(null);
  if (window.LegacyWings) return Promise.resolve(window.LegacyWings);
  if (!loadingLegacy) {
    loadingLegacy = new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = LEGACY_SRC;
      script.async = true;
      script.onload = () => resolve(window.LegacyWings ?? null);
      script.onerror = () => { loadingLegacy = null; resolve(null); };
      document.head.appendChild(script);
    });
  }
  return loadingLegacy;
}

// Starts loading the engine early (when the market opens), so the first entrance does not wait for the file.
export const preloadButterflies = () => { void loadWings(); };

export function ButterflyEffect({ scene: sceneKey = "bf_pink" }: { scene?: string }) {
  const back = useRef<HTMLCanvasElement>(null);
  const front = useRef<HTMLCanvasElement>(null);
  const [over, setOver] = useState(false);
  useEffect(() => {
    let frame = 0;
    let gone = false;
    const guard = window.setTimeout(() => setOver(true), 11000);
    const wing = isWingEffect(sceneKey);
    const fade = (t: number, length: number) => Math.min(1, Math.max(0, (length - t) / 0.8));
    if (sceneKey.startsWith("lw_")) {
      // classic wings: one layer behind the photo, whole, 55%
      const key = sceneKey.slice(3);
      void loadLegacy().then((legacy) => {
        if (gone) return;
        if (!legacy || !legacy.has(key)) { setOver(true); return; }
        const start = performance.now();
        const draw = (now: number) => {
          if (gone) return;
          const t = (now - start) / 1000;
          const ctx = back.current?.getContext("2d");
          if (ctx) {
            ctx.clearRect(0, 0, SIZE, SIZE);
            ctx.globalAlpha = fade(t, LEGACY_LENGTH);
            try {
              legacy.wings(ctx, key, t, SIZE / 2, SIZE / 2, WHOLE_SCALE);
              legacy.rain(ctx, key, t, SIZE / 2, SIZE / 2, WHOLE_SCALE, SIZE, SIZE);
            } catch { /* a broken frame is skipped */ }
          }
          if (t < LEGACY_LENGTH) frame = requestAnimationFrame(draw);
          else setOver(true);
        };
        frame = requestAnimationFrame(draw);
      });
      return () => { gone = true; cancelAnimationFrame(frame); window.clearTimeout(guard); };
    }
    void loadWings().then((wings) => {
      if (gone) return;
      if (!wings || !wings.has(sceneKey)) { setOver(true); return; }
      window.__bfScale = wing ? 1 : 0.55; // read while the scene is made, so other seats' effects keep their own size
      const seed = Math.floor(Math.random() * 1000);
      // Wings play their own length (they open, stay and close: 6.2–8.8 s); a swarm is cut after 6 s as before.
      const scene = wing ? wings.scene(sceneKey, { seed }) : wings.scene(sceneKey, { seed, dur: 99999 });
      const shower = sceneKey.startsWith("fl_");
      const wolf = sceneKey.startsWith("wf_");
      const whole = isWholeWing(sceneKey);
      // feather wings (12 s) and flowers (16 s) are cut at 9 s
      const length = wing ? Math.min(sceneKey.startsWith("ag_") || shower ? 9 : 9.5, scene.dur || 6.2) : DURATION;
      // Flowers, hearts and brilliants land on the bottom edge of the photo frame (the seat is 92 units wide here, its bottom edge at +46),
      // not in a heap on the photo as the engine puts them.
      if (shower) for (const item of scene.items ?? []) {
        if (item.rx === undefined || item.ry === undefined) continue;
        const u = Math.random();
        item.rx = (item.rx / 37) * 46;
        item.ry = 50 - 10 * u * u;
      }
      const start = performance.now();
      const draw = (now: number) => {
        if (gone) return;
        const t = (now - start) / 1000;
        for (const [canvas, layer] of [[back.current, "back"], [front.current, "front"]] as const) {
          const ctx = canvas?.getContext("2d");
          if (!ctx) continue;
          ctx.clearRect(0, 0, SIZE, SIZE);
          try {
            ctx.globalAlpha = shower || wolf || whole ? fade(t, length) : 1; // flowers, wolves and the paket-SC wings fade out before the cut
            if (!wing || shower || wolf || whole) wings.draw2d(ctx, scene, t, SIZE / 2, SIZE / 2, wolf ? WOLF_SCALE : whole ? WHOLE_SCALE : shower ? WING_SCALE : SCALE, layer);
            else for (const side of [-1, 1]) { // the left half moves left and the right half right
              ctx.save(); ctx.beginPath(); ctx.rect(side < 0 ? 0 : SIZE / 2, 0, SIZE / 2, SIZE); ctx.clip();
              wings.draw2d(ctx, scene, t, SIZE / 2 + side * WING_SPREAD, SIZE / 2, WING_SCALE, layer);
              ctx.restore();
            }
          } catch { /* a broken frame is skipped */ }
        }
        if (t < length) frame = requestAnimationFrame(draw);
        else setOver(true);
      };
      frame = requestAnimationFrame(draw);
    });
    return () => { gone = true; cancelAnimationFrame(frame); window.clearTimeout(guard); };
  }, [sceneKey]);
  if (over) return null;
  const box = "pointer-events-none absolute -inset-[168%] h-[436%] w-[436%] motion-reduce:hidden";
  return (
    <>
      <canvas ref={back} aria-hidden="true" width={SIZE} height={SIZE} className={`${box} -z-[1]`} />
      <canvas ref={front} aria-hidden="true" width={SIZE} height={SIZE} className={`${box} z-[8]`} />
    </>
  );
}

// One still frame of an effect for the cards of the animation market: drawn once (and again when the engine's pictures have come),
// on the same two canvases round a seat-like box as the real effect, so the player's own photo sits between the layers.
const STILL_TIME = { swarm: 2.6, wing: 3.6, whole: 3.6, wolf: 4.2, shower: 6.5, legacy: 2.5 } as const;
export function WingsStill({ scene: sceneKey }: { scene: string }) {
  const back = useRef<HTMLCanvasElement>(null);
  const front = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let gone = false;
    const timers: number[] = [];
    const clear = () => { for (const canvas of [back.current, front.current]) canvas?.getContext("2d")?.clearRect(0, 0, SIZE, SIZE); };
    if (sceneKey.startsWith("lw_")) {
      const key = sceneKey.slice(3);
      void loadLegacy().then((legacy) => {
        if (gone || !legacy || !legacy.has(key)) return;
        const ctx = back.current?.getContext("2d");
        if (!ctx) return;
        clear();
        try {
          legacy.wings(ctx, key, STILL_TIME.legacy, SIZE / 2, SIZE / 2, WHOLE_SCALE);
          legacy.rain(ctx, key, STILL_TIME.legacy, SIZE / 2, SIZE / 2, WHOLE_SCALE, SIZE, SIZE);
        } catch { /* nothing drawn */ }
      });
      return () => { gone = true; };
    }
    void loadWings().then((wings) => {
      if (gone || !wings || !wings.has(sceneKey)) return;
      const wing = isWingEffect(sceneKey);
      const shower = sceneKey.startsWith("fl_");
      const wolf = sceneKey.startsWith("wf_");
      const whole = isWholeWing(sceneKey);
      const kind = !wing ? "swarm" : shower ? "shower" : wolf ? "wolf" : whole ? "whole" : "wing";
      window.__bfScale = wing ? 1 : 0.55;
      const scene = wing ? wings.scene(sceneKey, { seed: 7 }) : wings.scene(sceneKey, { seed: 7, dur: 99999 });
      if (shower) (scene.items ?? []).forEach((item, index) => {
        if (item.rx === undefined || item.ry === undefined) return;
        const u = ((index * 37) % 100) / 100;
        item.rx = (item.rx / 37) * 46;
        item.ry = 50 - 10 * u * u;
      });
      const t = STILL_TIME[kind];
      const paint = () => {
        if (gone) return;
        clear();
        for (const [canvas, layer] of [[back.current, "back"], [front.current, "front"]] as const) {
          const ctx = canvas?.getContext("2d");
          if (!ctx) continue;
          try {
            if (kind === "wing") for (const side of [-1, 1]) {
              ctx.save(); ctx.beginPath(); ctx.rect(side < 0 ? 0 : SIZE / 2, 0, SIZE / 2, SIZE); ctx.clip();
              wings.draw2d(ctx, scene, t, SIZE / 2 + side * WING_SPREAD, SIZE / 2, WING_SCALE, layer);
              ctx.restore();
            }
            else wings.draw2d(ctx, scene, t, SIZE / 2, SIZE / 2, wolf ? WOLF_SCALE : whole ? WHOLE_SCALE : shower ? WING_SCALE : SCALE, layer);
          } catch { /* nothing drawn */ }
        }
      };
      paint();
      timers.push(...[900, 2500, 5000, 9000].map((ms) => window.setTimeout(paint, ms))); // the engine's pictures load lazily
    });
    return () => { gone = true; timers.forEach((timer) => window.clearTimeout(timer)); };
  }, [sceneKey]);
  const box = "pointer-events-none absolute -inset-[168%] h-[436%] w-[436%]";
  return (
    <>
      <canvas ref={back} aria-hidden="true" width={SIZE} height={SIZE} className={`${box} -z-[1]`} />
      <canvas ref={front} aria-hidden="true" width={SIZE} height={SIZE} className={`${box} z-[8]`} />
    </>
  );
}
