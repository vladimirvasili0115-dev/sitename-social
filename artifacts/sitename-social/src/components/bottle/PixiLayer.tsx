"use client";

import { useEffect, useRef, type MutableRefObject } from "react";
import type { CanvasFlight, FlightGeometry } from "./FlightCanvas";
import { snowSpin } from "./FlightCanvas";
import { infoOf } from "./OnceImg";
import { LAND, dotsAt, drawLook, fxEnd, giftAnim, poseAt, pourOf, trailOf, type Dot, type Look } from "../bottle2/giftFx";
import type { SeatGiftData } from "./SeatGiftCanvas";

// Test (owner and moderators only for now): ONE PixiJS (WebGL) layer over the table paints the flying gifts, the gifts lying
// on the photos and the fireworks / heart bursts. It replaces FlightCanvas, SeatGiftCanvas and the DOM Fireworks / HeartBurst.
// It sits above the seats (also the two players in the middle), so the gifts on the photos are never hidden.
// It only draws a frame while something moves; when the table is still it costs nothing.

export type PixiFx = {
  shows: { key: number; to: number; level: number }[];
  bursts: { key: number; to: number; amount?: number }[];
  seats: readonly (readonly [number, number])[];
  // the whole-table shower (petals, confetti…) and the kiss-fire / slap booster over the pair in the middle
  shower?: { key: number; emoji: string[] } | null;
  boost?: { key: number; kind: string; fromLeft: boolean } | null;
  cx?: number; cy?: number;
};
// CSS-like keyframes: [time 0..1, value] stops, each part eased out (like `ease-out` per keyframe interval).
function kf(p: number, stops: [number, number][]) {
  if (p <= stops[0][0]) return stops[0][1];
  for (let i = 1; i < stops.length; i++) {
    const [t1, v1] = stops[i];
    const [t0, v0] = stops[i - 1];
    if (p <= t1) { const q = t1 > t0 ? (p - t0) / (t1 - t0) : 1; return v0 + (v1 - v0) * (1 - (1 - q) ** 2); }
  }
  return stops[stops.length - 1][1];
}
const SHOWER_SECONDS = 10;

// --- curves (the same ones the canvas / CSS versions use) ---
function bezier(p1x: number, p1y: number, p2x: number, p2y: number) {
  const cx = 3 * p1x, bx = 3 * (p2x - p1x) - cx, ax = 1 - cx - bx;
  const cy = 3 * p1y, by = 3 * (p2y - p1y) - cy, ay = 1 - cy - by;
  const x = (t: number) => ((ax * t + bx) * t + cx) * t;
  const y = (t: number) => ((ay * t + by) * t + cy) * t;
  const dx = (t: number) => (3 * ax * t + 2 * bx) * t + cx;
  return (p: number) => {
    let t = p;
    for (let i = 0; i < 6; i++) { const d = dx(t); if (Math.abs(d) < 1e-6) break; t -= (x(t) - p) / d; t = Math.min(1, Math.max(0, t)); }
    return y(t);
  };
}
const flightEase = bezier(0.3, 0.6, 0.7, 0.9);
const rocketEase = bezier(0.2, 0.7, 0.4, 1);
const sparkEase = bezier(0.1, 0.8, 0.3, 1);
const inOut = (p: number) => (p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2);
const easeOut = (p: number) => 1 - (1 - p) ** 2;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
function scaleAt(p: number, end: number) {
  if (p < 0.1) return 0.8 + 0.4 * inOut(p / 0.1);
  if (p < 0.85) return 1.2;
  return 1.2 + (end - 1.2) * inOut((p - 0.85) / 0.15);
}
// Same random numbers as Fireworks.tsx, so the show looks the same on every screen.
function rand(seed: number) {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}
const FW_COLORS = ["#FFD84D", "#FF5A7A", "#5BD1FF", "#9BFF6B", "#C38BFF", "#FF9F43", "#FFFFFF"];
const hex = (c: string) => parseInt(c.slice(1), 16);
const HEART_SPREAD: [number, number][] = [[-7, -8], [7, -8], [-10, -1], [10, -1], [-4, -12], [4, -12]];

// Gift effects (giftFx.ts): on = this viewer sees them, lite = the phone is struggling (nothing extra is drawn), wide = computer.
export type GiftFxMode = { on: boolean; lite: boolean; wide: boolean };
export function PixiLayer({ flights, geometry, seatData, fx, giftFx, onFail }: {
  onFail?: () => void;
  flights: MutableRefObject<CanvasFlight[]>;
  geometry: MutableRefObject<FlightGeometry>;
  seatData: MutableRefObject<SeatGiftData>;
  fx: MutableRefObject<PixiFx>;
  giftFx: MutableRefObject<GiftFxMode>;
}) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let dead = false;
    let stop = () => {};
    void (async () => {
      let PIXI: typeof import("pixi.js");
      try { PIXI = await import("pixi.js"); } catch (error) { console.error("[pixi] load failed", error); if (!dead) onFail?.(); return; }
      const node = host.current;
      if (dead || !node) return;
      const app = new PIXI.Application();
      try {
        await app.init({ backgroundAlpha: 0, antialias: true, autoStart: false, autoDensity: true, resolution: Math.min(2, window.devicePixelRatio || 1), resizeTo: node, preference: "webgl", powerPreference: "low-power" });
      } catch (error) {
        console.error("[pixi] init failed", error);
        if (!dead) onFail?.(); // no WebGL here: the game goes back to the old drawing
        return;
      }
      if (dead) { app.destroy(true, { children: true }); return; }
      app.ticker.stop();
      const view = app.canvas as HTMLCanvasElement;
      view.style.position = "absolute"; view.style.inset = "0"; view.style.width = "100%"; view.style.height = "100%"; view.style.pointerEvents = "none";
      node.appendChild(view);
      console.info("[pixi] on", app.renderer.name);

      const seatLayer = new PIXI.Container(); seatLayer.sortableChildren = true;
      const trailLayer = new PIXI.Container(); // under the flying gifts: their trails and the empty glasses
      const flightLayer = new PIXI.Container();
      const dotLayer = new PIXI.Container(); // over the gifts: smoke, steam, sparkles
      const fxLayer = new PIXI.Container();
      app.stage.addChild(seatLayer, trailLayer, flightLayer, dotLayer, fxLayer);
      // Animated gift pictures play as <img> right over the canvas (WebGL shows only the first frame of an animated WebP).
      const animHost = document.createElement("div");
      animHost.style.cssText = "position:absolute;inset:0;pointer-events:none;overflow:hidden";
      node.appendChild(animHost);
      // Snowball (gift c:snowball1): its shadow under the flying balls, and the white flash with snow crumbs where it hits.
      const snowShadows = new PIXI.Graphics();
      flightLayer.addChild(snowShadows);
      const snowHits = new PIXI.Graphics();
      fxLayer.addChild(snowHits);
      const SNOW_BURST_MS = 650;
      const snowBursts: { x: number; y: number; t0: number; r: number; crumbs: [number, number, number][] }[] = [];
      const snowDone = new Set<number>();

      // Pictures: loaded once as <img>, turned into textures when ready (an animated webp shows its first frame, like the canvas version).
      const textures = new Map<string, import("pixi.js").Texture | null>();
      const texture = (url: string) => {
        const have = textures.get(url);
        if (have !== undefined) return have;
        textures.set(url, null);
        const img = new Image(); img.decoding = "async"; img.crossOrigin = "anonymous";
        img.onload = () => { if (!dead) { textures.set(url, PIXI.Texture.from(img)); dirtyUntil = performance.now() + 50; } };
        img.src = url;
        return null;
      };
      // A small heart picture for the heart bursts.
      const heartGfx = new PIXI.Graphics()
        .moveTo(15, 27).bezierCurveTo(4, 19, 0, 13, 0, 8.5).bezierCurveTo(0, 3.5, 4, 0, 8.3, 0).bezierCurveTo(11.2, 0, 13.6, 1.6, 15, 4)
        .bezierCurveTo(16.4, 1.6, 18.8, 0, 21.7, 0).bezierCurveTo(26, 0, 30, 3.5, 30, 8.5).bezierCurveTo(30, 13, 26, 19, 15, 27).closePath()
        .fill(0xE8352B).stroke({ width: 2, color: 0xFFFFFF });
      const heartTex = app.renderer.generateTexture({ target: heartGfx, resolution: 2 });
      heartGfx.destroy();

      const flightSprites = new Map<number, import("pixi.js").Sprite>();
      const seatSprites = new Map<string, import("pixi.js").Sprite>();
      type Show = { t0: number; g: import("pixi.js").Graphics; end: number };
      type Burst = { t0: number; c: import("pixi.js").Container; hearts: import("pixi.js").Sprite[]; plus: import("pixi.js").Container };
      const shows = new Map<number, Show>();
      const bursts = new Map<number, Burst>();
      let lastVersion = -1, busyUntil = 0, dirtyUntil = 0, drewSeats = false, w = 0, h = 0, raf = 0;

      const sprite = (map: Map<string | number, import("pixi.js").Sprite>, key: string | number, layer: import("pixi.js").Container, tex: import("pixi.js").Texture) => {
        let s = map.get(key);
        if (!s) { s = new PIXI.Sprite(tex); map.set(key, s); layer.addChild(s); }
        else if (s.texture !== tex) s.texture = tex;
        s.visible = true;
        return s;
      };
      const sweep = (map: Map<string | number, import("pixi.js").Sprite>, seen: Set<string | number>) => {
        for (const [key, s] of map) if (!seen.has(key)) { s.destroy(); map.delete(key); }
      };

      // Where each photo REALLY is on the screen right now (its centre and side, in px of this layer).
      // The photos move with CSS (to the middle for the kiss and back, the wobble while spinning); reading their box every
      // frame keeps the gifts glued to the frame: they never lag behind or run ahead, whatever the curve or the frame rate.
      const seatEls = new Map<string, HTMLElement>();
      const seatBox = new Map<string, { x: number; y: number; side: number }>();
      let measuredAt = -1, seatsMoving = false;
      const measure = (now: number) => {
        if (measuredAt === now) return;
        measuredAt = now;
        seatsMoving = false;
        const root = node.parentElement;
        if (!root) return;
        const base = node.getBoundingClientRect();
        const ids = seatData.current.ids;
        for (const id of ids) {
          let el = seatEls.get(id);
          if (!el || !el.isConnected) {
            el = root.querySelector<HTMLElement>(`[data-seat="${CSS.escape(id)}"]`) ?? undefined;
            if (el) seatEls.set(id, el); else { seatEls.delete(id); seatBox.delete(id); continue; }
          }
          const r = el.getBoundingClientRect();
          const next = { x: r.left + r.width / 2 - base.left, y: r.top + r.height / 2 - base.top, side: r.width };
          const prev = seatBox.get(id);
          if (!prev || Math.abs(prev.x - next.x) > 0.2 || Math.abs(prev.y - next.y) > 0.2 || Math.abs(prev.side - next.side) > 0.2) seatsMoving = true;
          seatBox.set(id, next);
        }
        for (const id of [...seatBox.keys()]) if (!ids.includes(id)) { seatBox.delete(id); seatEls.delete(id); }
      };
      // Fallback (photo not in the page yet): the position worked out from the seat numbers, as before.
      const seatAt = (index: number, unit: number) => {
        const id = seatData.current.ids[index];
        const box = id ? seatBox.get(id) : undefined;
        if (box) return [box.x, box.y] as const;
        const g = geometry.current;
        if (g.staged && (index === g.turn || index === g.target)) return [(g.cx / 100) * w + (index === g.turn ? -12.5 : 12.5) * unit, (g.cy / 100) * h] as const;
        const seat = g.seats[index] ?? [50, 50];
        return [(seat[0] / 100) * w, (seat[1] / 100) * h] as const;
      };

      // --- gift effects: one entry per gift from the moment it takes off until its last effect is over ---
      type Sprite = import("pixi.js").Sprite;
      type Anim = { img: HTMLImageElement; blob: string; t0: number; ms: number };
      type Live = { gift: string; t0: number; ms: number; landed: number; end: number; seen: number; lastDot: number; anim: Anim | null; asked: boolean; gone: boolean; at: Sprite | null; flying: boolean; ghost: Sprite | null; mask: import("pixi.js").Graphics | null };
      const lives = new Map<number, Live>();
      let animsBusy = 0;
      const looks = new Map<Look, import("pixi.js").Texture>();
      const lookTex = (look: Look) => { let tex = looks.get(look); if (!tex) { tex = PIXI.Texture.from(drawLook(look)); looks.set(look, tex); } return tex; };
      const endAnim = (live: Live) => { if (!live.anim) return; live.anim.img.remove(); URL.revokeObjectURL(live.anim.blob); live.anim = null; animsBusy -= 1; };
      const endPour = (live: Live) => { if (live.at && !live.at.destroyed) live.at.mask = null; live.ghost?.destroy(); live.mask?.destroy(); live.ghost = null; live.mask = null; };
      const endLive = (key: number, live: Live) => { live.gone = true; endAnim(live); endPour(live); lives.delete(key); };
      const startAnim = (live: Live) => {
        live.asked = true;
        const found = giftAnim(live.gift);
        if (!found || animsBusy >= (giftFx.current.wide ? 8 : 5)) return;
        animsBusy += 1; // the place is taken while the file loads
        const asked = performance.now();
        void infoOf(`/custom/anim/${found[0]}.webp`).then((info) => {
          if (dead || live.gone || !info || performance.now() - asked > 2500) { animsBusy -= 1; return; }
          // Its own address for every play: the same file shown twice would share one clock and start in the middle.
          const blob = URL.createObjectURL(new Blob([info.buf], { type: "image/webp" }));
          const img = new Image(); img.alt = ""; img.draggable = false;
          img.style.cssText = "position:absolute;left:0;top:0;width:200px;height:200px;max-width:none;object-fit:contain;transform-origin:0 0;will-change:transform;visibility:hidden";
          live.anim = { img, blob, t0: 0, ms: info.ms };
          img.onload = () => { if (live.anim?.img === img) { live.anim.t0 = performance.now(); dirtyUntil = Math.max(dirtyUntil, live.anim.t0 + 50); } };
          img.onerror = () => endAnim(live);
          animHost.appendChild(img);
          img.src = blob;
        });
      };
      // Called for every gift drawn this frame: in the air, then on the photo (the same key).
      const follow = (key: number, s: Sprite, now: number, flight?: CanvasFlight) => {
        let live = lives.get(key);
        if (!live) {
          if (!flight?.gift || !giftFx.current.on || giftFx.current.lite) return;
          const end = fxEnd(flight.gift);
          if (!end && !trailOf(flight.gift) && !giftAnim(flight.gift)) return;
          live = { gift: flight.gift, t0: flight.t0, ms: flight.ms, landed: 0, end, seen: now, lastDot: now, anim: null, asked: false, gone: false, at: null, flying: true, ghost: null, mask: null };
          lives.set(key, live);
          startAnim(live);
        }
        if (!flight && !live.landed) live.landed = now;
        live.at = s; live.flying = Boolean(flight); live.seen = now;
      };
      type Trail = { s: Sprite; born: number; life: number; size: number; spin: number; rise: number };
      const trails: Trail[] = [];
      const dots: Sprite[] = [];
      const TRAIL_COLORS = [0xFFD84D, 0xB98BFF, 0x7FE3FF, 0xFFFFFF, 0xFF9AD5];
      const list: Dot[] = [];
      const drawGiftFx = (now: number, unit: number) => {
        if (!giftFx.current.on || giftFx.current.lite) for (const [key, live] of lives) endLive(key, live);
        let used = 0, flyers = 0;
        for (const live of lives.values()) if (live.flying && trailOf(live.gift)) flyers += 1;
        for (const [key, live] of lives) {
          const s = live.at;
          const shown = live.seen === now && s && !s.destroyed;
          const t = live.landed ? LAND + (now - live.landed) / 1000 : clamp01((now - live.t0) / live.ms) * LAND;
          const playing = live.anim && live.anim.t0 > 0 ? now - live.anim.t0 : -1;
          if (live.anim && playing >= live.anim.ms - 30) endAnim(live); // before the file starts again from its first frame
          if (now - live.seen > 3000 || (live.landed && t > live.end && !live.anim)) { endLive(key, live); continue; }
          if (!shown) { if (live.anim) live.anim.img.style.visibility = "hidden"; if (live.ghost) live.ghost.visible = false; continue; }
          const alpha = s.alpha, dw = s.width, dh = s.height, rot = s.rotation, side = Math.max(dw, dh);
          const ox = (0.5 - s.anchor.x) * dw, oy = (0.5 - s.anchor.y) * dh, cos = Math.cos(rot), sin = Math.sin(rot);
          const cx = s.x + ox * cos - oy * sin, cy = s.y + ox * sin + oy * cos;
          const fit = giftAnim(live.gift);
          if (live.anim && playing >= 0 && fit) {
            const [, k, ax, ay] = fit;
            const size = (side * k) / 200, mx = ax * side, my = ay * side;
            const left = live.anim.ms - playing; // the last 0.18 s: melts into the still picture
            live.anim.img.style.transform = `translate(${(cx + mx * cos - my * sin).toFixed(2)}px,${(cy + mx * sin + my * cos).toFixed(2)}px) rotate(${rot.toFixed(4)}rad) scale(${size.toFixed(4)}) translate(-100px,-100px)`;
            live.anim.img.style.opacity = String(alpha * Math.min(1, left / 180));
            live.anim.img.style.visibility = "visible";
            s.alpha = left < 180 ? alpha : 0;
          } else {
            const pose = poseAt(live.gift, t);
            if (pose) { s.y += pose.dy * dh; s.scale.set(s.scale.x * pose.sx, s.scale.y * pose.sy); s.rotation += pose.rot; }
          }
          // The glass fills up: the picture is cut above the liquid's level, a pale copy of it stands behind as the empty glass.
          const pour = live.flying ? pourOf(live.gift) : null;
          if (pour && t < pour.to) {
            if (!live.ghost || !live.mask) { live.ghost = new PIXI.Sprite(s.texture); live.mask = new PIXI.Graphics(); trailLayer.addChild(live.ghost, live.mask); }
            const g = live.ghost, m = live.mask, tw = s.texture.width, th = s.texture.height, [l, top, r, b] = pour.box;
            const p = clamp01((t - pour.from) / (pour.to - pour.from)), level = b - (b - top) * p * p * (3 - 2 * p);
            g.visible = true; g.texture = s.texture; g.anchor.copyFrom(s.anchor); g.alpha = 0.32 * alpha;
            for (const c of [g, m]) { c.position.copyFrom(s.position); c.scale.copyFrom(s.scale); c.rotation = s.rotation; }
            const px = -s.anchor.x * tw, py = -s.anchor.y * th;
            m.clear().rect(px, py, tw, top * th).rect(px, py + level * th, tw, (1 - level) * th).fill(0xFFFFFF);
            if (l > 0.02) m.rect(px, py + top * th, l * tw, (level - top) * th).fill(0xFFFFFF);
            if (r < 0.98) m.rect(px + r * tw, py + top * th, (1 - r) * tw, (level - top) * th).fill(0xFFFFFF);
            s.mask = m;
          } else if (live.ghost) endPour(live);
          // Trail: little stars (or flames) left where the gift has just been.
          const kind = live.flying ? trailOf(live.gift) : null;
          if (kind) {
            const every = 40 * Math.max(1, flyers / 3), most = giftFx.current.wide ? 420 : 180;
            if (now - live.lastDot > 200) live.lastDot = now - every;
            while (now - live.lastDot >= every) {
              live.lastDot += every;
              if (trails.length >= most) continue;
              const star = new PIXI.Sprite(lookTex(kind === "fire" ? "flame" : "wand"));
              const a = Math.random() * Math.PI * 2, far = Math.random() * 1.8 * unit;
              star.anchor.set(0.5); star.position.set(cx + Math.cos(a) * far, cy + Math.sin(a) * far);
              star.blendMode = kind === "fire" ? "add" : "normal"; star.rotation = Math.random() * 3;
              if (kind === "magic") star.tint = TRAIL_COLORS[Math.floor(Math.random() * TRAIL_COLORS.length)];
              trailLayer.addChild(star);
              trails.push({ s: star, born: now, life: kind === "fire" ? 1000 + Math.random() * 250 : 1500 + Math.random() * 700, size: 5 * (0.7 + Math.random() * 0.6), spin: kind === "fire" ? 0 : 2.4, rise: kind === "fire" ? 3 : 0 });
            }
          }
          list.length = 0;
          dotsAt(live.gift, t, list);
          for (const d of list) {
            let dot = dots[used];
            if (!dot) { dot = new PIXI.Sprite(); dot.anchor.set(0.5); dotLayer.addChild(dot); dots.push(dot); }
            used += 1;
            dot.visible = true; dot.texture = lookTex(d.look);
            dot.position.set(cx + (d.x - 0.5) * dw, cy + (d.y - 0.5) * dh);
            dot.scale.set((d.size * dh) / 64); dot.rotation = d.rot; dot.alpha = clamp01(d.alpha) * alpha;
            dot.blendMode = d.look === "glow" || d.look === "spark" || d.look === "star" ? "add" : "normal";
          }
        }
        for (let n = used; n < dots.length; n++) dots[n].visible = false;
        for (let n = trails.length - 1; n >= 0; n--) {
          const item = trails[n], p = (now - item.born) / item.life;
          if (p >= 1 || !giftFx.current.on || giftFx.current.lite) { item.s.destroy(); trails.splice(n, 1); continue; }
          item.s.scale.set((item.size * unit * (1 - p)) / 64);
          item.s.rotation += item.spin / 60;
          item.s.y -= (item.rise * unit) / 60;
        }
        return lives.size > 0 || trails.length > 0;
      };

      const drawFlights = (now: number, unit: number) => {
        const list = flights.current;
        const seen = new Set<number>();
        snowShadows.clear();
        snowHits.clear();
        while (snowBursts.length && now - snowBursts[0].t0 > SNOW_BURST_MS) snowBursts.shift();
        for (const item of list) {
          const tex = texture(item.url);
          if (!tex) continue;
          const raw = clamp01((now - item.t0) / item.ms);
          const p = flightEase(raw);
          const [sx, sy] = seatAt(item.from, unit);
          const [rx, ry] = seatAt(item.to, unit);
          const ex = rx + item.tx * unit, ey = ry + item.ty * unit;
          let size = item.base * unit * (item.steady ? 1 : scaleAt(raw, item.end)); // corner gifts: one size the whole way
          let x = sx + (ex - sx) * p, y = sy + (ey - sy) * p;
          if (item.snow) {
            // Thrown by hand: it first goes up from the thrower, then bends over and comes down onto the target from above and the side
            // (a curve through a point straight above the thrower, a little higher than both). Bigger when high, its shadow follows it.
            const lift = Math.max(6 * unit, Math.hypot(ex - sx, ey - sy) * 0.22);
            const cx = sx, cy = Math.min(sy, ey) - lift;
            // Along the curve faster at the start (the ball leaves the photo at once, no hanging over it), still moving when it lands.
            const u = p + 0.6 * p * (1 - p);
            const q = 1 - u;
            x = q * q * sx + 2 * q * u * cx + u * u * ex;
            y = q * q * sy + 2 * q * u * cy + u * u * ey;
            const high = Math.sin(Math.PI * p);
            size = item.base * unit * (0.75 + 0.55 * high + (item.end - 0.75) * p * p);
            const shadow = item.base * unit * (0.5 - 0.2 * high);
            snowShadows.ellipse(x + size * 0.1, y + size * (0.45 + 0.5 * high), shadow, shadow * 0.32).fill({ color: 0x000000, alpha: 0.3 - 0.16 * high });
            if (raw >= 0.97 && !snowDone.has(item.key)) {
              snowDone.add(item.key);
              if (snowDone.size > 500) snowDone.clear();
              snowBursts.push({ x: ex, y: ey, t0: now, r: item.base * unit * 0.9, crumbs: Array.from({ length: 12 }, (_, i) => [(i / 12) * Math.PI * 2 + Math.random() * 0.4, 0.8 + Math.random() * 0.7, 1.2 + Math.random() * 2.2] as [number, number, number]) });
            }
          }
          const ratio = tex.width / tex.height;
          const dw = ratio >= 1 ? size : size * ratio, dh = ratio >= 1 ? size / ratio : size;
          const s = sprite(flightSprites as Map<string | number, import("pixi.js").Sprite>, item.key, flightLayer, tex);
          seen.add(item.key);
          s.anchor.set(0.5);
          s.position.set(x, y);
          s.width = dw; s.height = dh; s.alpha = 1;
          s.rotation = ((item.spin ? (item.snow ? 360 * snowSpin(now - item.t0, item.ms) : 360 * raw) : item.fixed ? item.rot : item.rot * p) * Math.PI) / 180;
          follow(item.key, s, now, item);
        }
        sweep(flightSprites as Map<string | number, import("pixi.js").Sprite>, seen);
        for (const b of snowBursts) {
          const t = (now - b.t0) / SNOW_BURST_MS;
          const r = b.r * (0.6 + 1.1 * t);
          snowHits.circle(b.x, b.y, r).fill({ color: 0xEAF4FF, alpha: 0.45 * (1 - t) });
          snowHits.circle(b.x, b.y, r * 0.55).fill({ color: 0xFFFFFF, alpha: 0.8 * (1 - t) });
          for (const [angle, reach, size] of b.crumbs) {
            const d = b.r * reach * (1 - (1 - t) ** 2);
            snowHits.circle(b.x + Math.cos(angle) * d, b.y + Math.sin(angle) * d + b.r * 0.5 * t * t, size * (1 - 0.5 * t)).fill({ color: 0xFFFFFF, alpha: 1 - t });
          }
        }
        return list.length > 0 || snowBursts.length > 0;
      };

      // Returns true while the gifts on the photos still move (so the next frame must be drawn too).
      const drawSeats = (now: number, unit: number, force: boolean) => {
        const d = seatData.current;
        const wall = Date.now();
        if (d.version !== lastVersion) { lastVersion = d.version; busyUntil = Math.max(busyUntil, now + 1300); }
        let any = false;
        for (const id of d.ids) if (d.piles[id]?.length || d.spots[id]?.length) { any = true; break; }
        if (!any) { if (drewSeats) { sweep(seatSprites as Map<string | number, import("pixi.js").Sprite>, new Set()); drewSeats = false; return true; } return false; }
        const young = (at: number, ms: number) => wall - at < ms;
        let animating = now < busyUntil || force || seatsMoving || lives.size > 0;
        if (!animating) {
          for (const id of d.ids) {
            for (const p of d.piles[id] ?? []) if (young(p.at, 400) || wall - p.at > d.pileMs - 3200) { animating = true; break; }
            if (animating) break;
            for (const s of d.spots[id] ?? []) if ((s.t && young(s.t, 800)) || (s.leaveAt && wall > s.leaveAt - 50 && wall < s.leaveAt + 1000)) { animating = true; break; }
            if (animating) break;
          }
        }
        if (!animating && drewSeats) return false;
        drewSeats = true;
        const seen = new Set<string>();
        let z = 0;
        d.ids.forEach((id, index) => {
          const piles = d.piles[id] ?? [], spots = d.spots[id] ?? [];
          if (!piles.length && !spots.length) return;
          // The photo box as it is on the screen this very frame (fallback: worked out from the seat numbers).
          const box = seatBox.get(id);
          const [cx, cy] = box ? [box.x, box.y] : seatAt(index, unit);
          const side = box ? box.side : d.box * unit;
          const left = cx - side / 2, top = cy - side / 2;
          const put = (key: string, gift: string, x: number, y: number, size: number, rot: number, alpha: number, scale: number, corner: "l" | "r" | null, liveKey: number) => {
            const url = d.url(gift);
            if (!url) return;
            const tex = texture(url);
            if (!tex) return;
            const box = (size / 100) * side;
            const ratio = tex.width / tex.height;
            const dw = ratio >= 1 ? box : box * ratio, dh = ratio >= 1 ? box / ratio : box;
            const bx = left + (x / 100) * side, by = top + (y / 100) * side;
            const s = sprite(seatSprites as Map<string | number, import("pixi.js").Sprite>, key, seatLayer, tex);
            seen.add(key);
            // pivot: the middle of the box, or its bottom corner for the gifts that grow out of a corner
            if (corner === "l") { s.anchor.set(0, 1); s.position.set(bx, by + box); }
            else if (corner === "r") { s.anchor.set(1, 1); s.position.set(bx + box, by + box); }
            else { s.anchor.set(0.5); s.position.set(bx + box / 2, by + box / 2); }
            s.scale.set((dw / tex.width) * scale, (dh / tex.height) * scale);
            s.rotation = (rot * Math.PI) / 180;
            s.alpha = alpha;
            s.zIndex = z++;
            follow(liveKey, s, now);
          };
          for (const p of piles) {
            const age = wall - p.at;
            const scale = age < 350 ? 1.12 - 0.12 * Math.min(1, age / 350) : 1;
            const fade = age > d.pileMs - 3000 ? Math.max(0, 1 - (age - (d.pileMs - 3000)) / 2000) : 1;
            if (fade <= 0) continue;
            put(`${id}:p${p.key}`, p.gift, p.x, p.y, p.s, p.r, fade, scale, null, p.key);
          }
          // random gifts first, so the corner gifts (hats, drinks...) always stay on top of them
          for (const s of [...spots.filter((x) => x.kind === "rand"), ...spots.filter((x) => x.kind !== "rand")]) {
            if (s.kind === "behind") continue;
            const age = s.t ? wall - s.t : 9999;
            const corner = s.x + s.s / 2 < 45 ? "l" : "r";
            const rot = s.kind === "hatL" ? -45 : s.kind === "hatR" ? 45 : s.r ?? 0;
            const grow = s.kind === "balloon" ? (age < 700 ? 0.6 + 0.6 * (age / 700) : 1.2) : age < 350 ? 1.12 - 0.12 * (age / 350) : 1;
            // a gift pushed out by a new one: still there for 5 s, then it fades (0.9 s)
            const leave = s.leaveAt ? (wall < s.leaveAt ? 1 : Math.max(0, 1 - (wall - s.leaveAt) / 900)) : 1;
            if (leave <= 0) continue;
            put(`${id}:s${s.key}`, s.gift, s.x, s.y, s.s, rot, leave, grow, s.kind === "corner" || s.kind === "balloon" ? corner : null, s.key);
          }
        });
        sweep(seatSprites as Map<string | number, import("pixi.js").Sprite>, seen);
        return true;
      };

      // Fireworks (as in Fireworks.tsx) and heart bursts (as in HeartBurst) painted with Graphics / sprites.
      const drawFx = (now: number, unit: number) => {
        const f = fx.current;
        const at = (to: number) => { const seat = f.seats[to] ?? [50, 50]; return [(seat[0] / 100) * w, (seat[1] / 100) * h] as const; };
        const liveShows = new Set<number>();
        for (const item of f.shows) {
          liveShows.add(item.key);
          let show = shows.get(item.key);
          const count = [0, 2, 3, 4, 5][Math.max(1, Math.min(4, item.level))];
          if (!show) { show = { t0: now, g: new PIXI.Graphics(), end: (count - 1) * 400 + 470 + 1300 }; shows.set(item.key, show); fxLayer.addChild(show.g); }
          const g = show.g;
          g.clear();
          const [ox, oy] = at(item.to);
          const t = now - show.t0;
          for (let n = 0; n < count; n++) {
            const r = (k: number) => rand(item.key * 31 + n * 7 + k);
            const bx = (r(1) - 0.5) * 40 * unit, by = (-14 - r(2) * 22) * unit;
            const delay = n * 280 + r(3) * 120;
            const color = hex(FW_COLORS[Math.floor(r(4) * FW_COLORS.length)]);
            const second = hex(FW_COLORS[Math.floor(r(5) * FW_COLORS.length)]);
            const size = 14 + r(6) * 7;
            const rp = (t - delay) / 480;
            if (rp >= 0 && rp <= 1) {
              const e = rocketEase(rp);
              g.circle(ox + bx * e, oy + by * e, 0.7 * unit).fill({ color: 0xFFFFFF, alpha: rp > 0.92 ? 1 - (rp - 0.92) / 0.08 : 1 });
            }
            const fp = (t - delay - 470) / 500;
            if (fp >= 0 && fp <= 1) {
              const rad = 4.5 * unit * (0.2 + 2.4 * fp);
              g.circle(ox + bx, oy + by, rad).fill({ color, alpha: 0.5 * (1 - fp) });
              g.circle(ox + bx, oy + by, rad * 0.45).fill({ color: 0xFFFFFF, alpha: 0.8 * (1 - fp) });
            }
            const sp = (t - delay - 470) / 1300;
            if (sp >= 0 && sp <= 1) {
              const e = sparkEase(sp);
              const alpha = sp < 0.65 ? 1 : 1 - (sp - 0.65) / 0.35;
              const rad = 0.85 * unit * (1.2 - 0.9 * sp);
              for (let k = 0; k < 12; k++) {
                const angle = (k / 12) * Math.PI * 2;
                const reach = size * (k % 3 === 0 ? 0.55 : k % 2 ? 0.8 : 1);
                const sx = ox + bx + Math.cos(angle) * reach * unit * e;
                const sy = oy + by + (Math.sin(angle) * reach + 3) * unit * e;
                g.circle(sx, sy, rad).fill({ color: k % 3 ? color : second, alpha });
                g.circle(sx, sy, rad * 0.4).fill({ color: 0xFFFFFF, alpha });
              }
            }
          }
        }
        for (const [key, show] of shows) if (!liveShows.has(key) || now - show.t0 > show.end + 100) { if (!liveShows.has(key)) { show.g.destroy(); shows.delete(key); } else show.g.clear(); }

        const liveBursts = new Set<number>();
        for (const item of f.bursts) {
          liveBursts.add(item.key);
          let b = bursts.get(item.key);
          if (!b) {
            const c = new PIXI.Container();
            const hearts = HEART_SPREAD.map(() => { const s = new PIXI.Sprite(heartTex); s.anchor.set(0.5); c.addChild(s); return s; });
            const plus = new PIXI.Container();
            const label = new PIXI.Text({ text: `+${item.amount ?? 1}`, style: { fontFamily: "Arial", fontWeight: "900", fontSize: 40, fill: 0xFFFFFF, dropShadow: { color: 0x000000, alpha: 0.6, blur: 3, distance: 2, angle: Math.PI / 2 } } });
            label.anchor.set(1, 0.5);
            const mini = new PIXI.Sprite(heartTex); mini.anchor.set(0, 0.5); mini.position.set(4, 2);
            plus.addChild(label, mini);
            c.addChild(plus);
            fxLayer.addChild(c);
            b = { t0: now, c, hearts, plus };
            bursts.set(item.key, b);
          }
          const [ox, oy] = at(item.to);
          b.c.position.set(ox, oy);
          const t = now - b.t0;
          b.hearts.forEach((s, n) => {
            const p = clamp01((t - n * 60) / 1300);
            const e = easeOut(p);
            const [dx, dy] = HEART_SPREAD[n];
            s.position.set(dx * unit * e, dy * unit * e);
            s.scale.set(0.3 + 0.8 * e);
            s.alpha = p <= 0 ? 0 : p < 0.2 ? p / 0.2 : 1 - (p - 0.2) / 0.8;
          });
          const q = clamp01(t / 1600);
          const lift = q < 0.2 ? -2 * (q / 0.2) : -2 - 6 * ((q - 0.2) / 0.8);
          const grow = q < 0.2 ? 0.5 + 0.65 * (q / 0.2) : 1.15 - 0.15 * ((q - 0.2) / 0.8);
          b.plus.position.set(0, lift * unit);
          b.plus.scale.set((grow * 4.6 * unit) / 40);
          b.plus.alpha = q < 0.2 ? q / 0.2 : q < 0.75 ? 1 : 1 - (q - 0.75) / 0.25;
        }
        for (const [key, b] of bursts) if (!liveBursts.has(key)) { b.c.destroy({ children: true }); bursts.delete(key); }
        const showerOn = drawShower(now, unit);
        const boostOn = drawBoost(now, unit);
        return f.shows.length > 0 || f.bursts.length > 0 || shows.size > 0 || bursts.size > 0 || showerOn || boostOn;
      };

      // Emoji pictures (🔥 💥 🌸 …) are drawn once into a texture and reused.
      const emojiTex = new Map<string, import("pixi.js").Texture>();
      const emoji = (ch: string) => {
        let tex = emojiTex.get(ch);
        if (!tex) {
          const text = new PIXI.Text({ text: ch, style: { fontSize: 64, fontFamily: "Apple Color Emoji, Segoe UI Emoji, Noto Color Emoji, sans-serif" } });
          tex = app.renderer.generateTexture({ target: text, resolution: 1 });
          text.destroy();
          emojiTex.set(ch, tex);
        }
        return tex;
      };
      const sized = (s: import("pixi.js").Sprite, size: number) => { const k = size / Math.max(s.texture.width, s.texture.height || 1); s.scale.set(k); return k; };

      // The whole-table shower (TableShower): 36 things fall over 10 s, swaying, turning.
      let shower: { key: number; t0: number; c: import("pixi.js").Container; items: { s: import("pixi.js").Sprite; x: number; sway: number; dur: number; delay: number; size: number }[] } | null = null;
      const drawShower = (now: number, unit: number) => {
        const want = fx.current.shower;
        if (!want) { if (shower) { shower.c.destroy({ children: true }); shower = null; } return false; }
        if (!shower || shower.key !== want.key) {
          shower?.c.destroy({ children: true });
          const c = new PIXI.Container();
          const seed = want.key % 1000;
          const items = Array.from({ length: 36 }, (_, n) => {
            const r = (k: number) => { const x = Math.sin((seed + n * 13 + k) * 9301.7) * 43758.5; return x - Math.floor(x); };
            const s = new PIXI.Sprite(emoji(want.emoji[n % want.emoji.length] ?? "✨"));
            s.anchor.set(0.5); s.alpha = 0;
            c.addChild(s);
            return { s, x: r(1), sway: (r(2) - 0.5) * 16, dur: (3.5 + r(3) * 3) * 1000, delay: r(4) * (SHOWER_SECONDS - 4) * 1000, size: 3.5 + r(5) * 3 };
          });
          fxLayer.addChild(c);
          shower = { key: want.key, t0: now, c, items };
        }
        const t = now - shower.t0;
        let alive = false;
        for (const it of shower.items) {
          const p = (t - it.delay) / it.dur;
          if (p < 0 || p > 1) { it.s.alpha = 0; if (p < 0) alive = true; continue; }
          alive = true;
          sized(it.s, it.size * unit);
          const sway = p < 0.5 ? it.sway * (p / 0.5) : it.sway * (1 - (p - 0.5) / 0.5);
          it.s.position.set(it.x * w + sway * unit, -8 * unit + 112 * unit * p + (it.size * unit) / 2);
          it.s.rotation = (320 * p * Math.PI) / 180;
          it.s.alpha = p < 0.08 ? p / 0.08 : p < 0.9 ? 1 : 1 - (p - 0.9) / 0.1;
        }
        return alive;
      };

      // The booster over the pair in the middle (BoostFx): burning lips with flames, or a slap with a bang.
      let boost: { key: number; t0: number; c: import("pixi.js").Container; parts: import("pixi.js").Sprite[]; kind: string; fromLeft: boolean } | null = null;
      const drawBoost = (now: number, unit: number) => {
        const want = fx.current.boost;
        if (!want) { if (boost) { boost.c.destroy({ children: true }); boost = null; } return false; }
        const picUrl = want.kind === "kiss_fire" ? "/custom/ui/kiss_fire.webp" : "/custom/ui/refuse_slap.webp";
        const pic = texture(picUrl);
        if (!boost || boost.key !== want.key) {
          boost?.c.destroy({ children: true });
          const c = new PIXI.Container();
          const parts: import("pixi.js").Sprite[] = [];
          if (want.kind === "kiss_fire") for (let n = 0; n < 10; n++) { const s = new PIXI.Sprite(emoji("🔥")); s.anchor.set(0.5); s.alpha = 0; c.addChild(s); parts.push(s); }
          else { const s = new PIXI.Sprite(emoji("💥")); s.anchor.set(0.5); s.alpha = 0; c.addChild(s); parts.push(s); }
          const main = new PIXI.Sprite(); main.anchor.set(0.5); main.alpha = 0; c.addChild(main); parts.push(main);
          fxLayer.addChild(c);
          boost = { key: want.key, t0: now, c, parts, kind: want.kind, fromLeft: want.fromLeft };
        }
        const cx = ((fx.current.cx ?? 50) / 100) * w, cy = ((fx.current.cy ?? 50) / 100) * h;
        const t = now - boost.t0;
        const main = boost.parts[boost.parts.length - 1];
        if (pic && main.texture !== pic) main.texture = pic;
        if (boost.kind === "kiss_fire") {
          for (let n = 0; n < 10; n++) {
            const s = boost.parts[n];
            const p = clamp01((t - n * 90) / 1400);
            const e = easeOut(p);
            sized(s, 6 * unit * (0.6 + 0.7 * e));
            const fxo = ((n * 37) % 9) - 4;
            s.position.set(cx + (n - 4.5) * 2.6 * unit + 3 * unit + fxo * unit * e, cy + 2 * unit + 3 * unit - 16 * unit * e);
            s.alpha = p <= 0 ? 0 : p < 0.2 ? p / 0.2 : 1 - (p - 0.2) / 0.8;
          }
          const p = clamp01(t / 2400);
          if (pic) sized(main, 24 * unit * kf(p, [[0, 0.2], [0.2, 1.25], [0.35, 1], [1, 1.1]]));
          main.position.set(cx, cy);
          main.alpha = pic ? kf(p, [[0, 0], [0.2, 1], [0.8, 1], [1, 0]]) : 0;
          return t < 2600;
        }
        const bang = boost.parts[0];
        const pb = clamp01(t / 1600);
        sized(bang, 16 * unit * kf(pb, [[0, 0], [0.4, 0], [0.5, 1.4], [1, 1.8]]));
        bang.position.set(cx, cy);
        bang.alpha = kf(pb, [[0, 0], [0.4, 0], [0.5, 1], [1, 0]]);
        const p = clamp01(t / 2200);
        const size = 22 * unit;
        const startX = cx + (boost.fromLeft ? -1.8 : 0.8) * size + size / 2;
        const slide = kf(p, [[0, 0], [0.45, 1], [1, 1]]);
        if (pic) sized(main, size * kf(p, [[0, 0.8], [0.45, 1.3], [0.55, 1.15], [1, 1.1]]));
        main.position.set(startX + (cx - startX) * slide, cy);
        main.rotation = (kf(p, [[0, boost.fromLeft ? -40 : 40], [0.45, 0], [0.55, -8], [1, 0]]) * Math.PI) / 180;
        main.alpha = pic ? kf(p, [[0, 0], [0.15, 1], [0.85, 1], [1, 0]]) : 0;
        return t < 2400;
      };

      let resized = true;
      const onResize = () => { resized = true; };
      app.renderer.on("resize", onResize);
      let hadFlights = false, hadFx = false;
      const frame = () => {
        raf = requestAnimationFrame(frame);
        fit();
        w = app.screen.width; h = app.screen.height;
        if (!w || !h) return;
        const now = performance.now();
        const unit = Math.min(w, h) / 100;
        const force = resized || now < dirtyUntil;
        // Read the photo boxes only while there is something to place on them (gifts on photos or in the air).
        const sd = seatData.current;
        if (flights.current.length || sd.ids.some((id) => sd.piles[id]?.length || sd.spots[id]?.length)) measure(now);
        const flying = drawFlights(now, unit);
        const seatsMoved = drawSeats(now, unit, force);
        const giftsAlive = drawGiftFx(now, unit); // after both: it moves the sprites that were just placed
        const effects = drawFx(now, unit) || giftsAlive;
        // Draw only when something changed or moves; a still table renders nothing.
        if (force || flying || hadFlights || seatsMoved || effects || hadFx) app.render();
        hadFlights = flying; hadFx = effects; resized = false;
      };
      // Pixi's "resizeTo" follows only the browser window. The game box can change size without that (full screen, the chat,
      // the video player, the small window becoming big): then the old-size picture was stretched and the photos/gifts slid
      // off their frames. Follow the box itself and resize at once.
      const fit = () => {
        const cw = node.clientWidth, ch = node.clientHeight;
        if (dead || !cw || !ch || (Math.round(app.screen.width) === cw && Math.round(app.screen.height) === ch)) return;
        app.renderer.resize(cw, ch);
        view.style.width = "100%"; view.style.height = "100%";
      };
      const watch = new ResizeObserver(fit);
      watch.observe(node);
      fit();
      raf = requestAnimationFrame(frame);
      stop = () => {
        watch.disconnect();
        cancelAnimationFrame(raf);
        app.renderer.off("resize", onResize);
        for (const t of textures.values()) t?.destroy(true);
        for (const [key, live] of lives) endLive(key, live);
        for (const t of looks.values()) t.destroy(true);
        heartTex.destroy(true);
        for (const t of emojiTex.values()) t.destroy(true);
        app.destroy(true, { children: true });
      };
    })();
    return () => { dead = true; stop(); };
  }, [flights, geometry, seatData, fx, giftFx]);
  return <div ref={host} aria-hidden="true" className="pointer-events-none absolute inset-0 z-40" />;
}
