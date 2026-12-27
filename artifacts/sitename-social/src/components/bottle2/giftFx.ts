// Butulka v2: what a gift does while it flies and after it lands on a photo: the trail behind it, smoke / steam / sparkles over it,
// small movements, and a glass that fills up. Only numbers and drawing recipes here; PixiLayer.tsx paints them.
// Time t is in seconds of the gift's own clock: 0 = leaves the sender, LAND = lands on the photo.
import { GIFT_ANIM } from "./giftAnimMap";

export const LAND = 5;
export const giftAnim = (gift: string) => GIFT_ANIM[gift] ?? null;

// --- the trail behind a flying gift ---
const MAGIC = /^(crown[1-4]|icecrown|vipcrown|comet\d*|salute\d*|p1_firework|p2_rocket|p\d+_\w*crown\w*|p6_crown_(queen|shah)|p11_(sheikh|pirates|shahrazad|diadem)|p99_piratehat|p101_ladyhat|p102_fedora|p113_blatcap|p118_btiara|p123_chat|p128_mberet|p133_rmask|p160_cpapaq|p163_gcap|p30[0-3]_\w+|p331_wearmuff|p337_wmask)$/;
const NO_TRAIL = /^(p71_blackcrown|p11_piratecrown)$/;
export function trailOf(gift: string): "magic" | "fire" | null {
  const name = gift.slice(2);
  if (!/^[cz]:/.test(gift) || NO_TRAIL.test(name)) return null;
  return /^pepper\d*$/.test(name) ? "fire" : MAGIC.test(name) ? "magic" : null;
}

// --- particles over the gift: [kind, from, to, x, y] (x, y = parts of the picture) ---
export type PartKind = "steam" | "smoke" | "bubbles" | "sparkle" | "sparks" | "hearts" | "mist" | "glow" | "flash";
type Part = [PartKind, number, number, number, number];
const CAN: Part[] = [["steam", 5.12, 8.6, 0.5, 0.01]]; // Red Bull: opens on the photo, about 3.5 s of steam from the top
const PARTS: Record<string, Part[]> = {
  redbull: CAN, redbullred: CAN, redbullyellow: CAN,
  astronaut: [["sparkle", 0.3, 4.5, 0.5, 0.3]],
  babycocktail: [["bubbles", 5, 6.9, 0.5, 0.25]],
  banana: [["sparkle", 5.3, 6.1, 0.5, 0.3]],
  bbq: [["smoke", 5, 9.5, 0.5, 0.18], ["sparks", 5.8, 6.5, 0.5, 0.2]],
  camera: [["flash", 5.73, 6.1, 0.52, 0.55]],
  candle: [["glow", 5, 7.7, 0.48, 0.08]],
  rzdtea: [["steam", 0.6, 3.67, 0.42, 0.08], ["steam", 5, 7.5, 0.42, 0.08]],
  samovar: [["steam", 5.3, 9.4, 0.5, 0.02]],
  smilecup: [["steam", 5, 6.83, 0.45, 0.05]],
  panda: [["hearts", 5.9, 7, 0.55, 0.1]],
  petcat: [["hearts", 5.2, 6.2, 0.55, 0.1]],
  peach: [["sparkle", 5.4, 6, 0.5, 0.3]],
  perfume: [["mist", 5.33, 6.27, 0.3, 0.2]],
  pirateswords: [["sparks", 5.2, 5.6, 0.5, 0.42], ["sparks", 6.5, 6.93, 0.5, 0.42]],
};
// The new pictures of the z: drinks: steam and bubbles only for them (the old c: ones have it inside their animation).
const Z_PARTS: Record<string, Part[]> = {
  healthdrink: [["steam", 5, 8.6, 0.42, 0.12]], tea: [["steam", 5, 7.6, 0.5, 0.15]], coffee: [["steam", 5, 7.6, 0.5, 0.18]],
  champagne: [["bubbles", 1.2, 6.2, 0.5, 0.45]], beer: [["bubbles", 1.2, 6.2, 0.4, 0.6]], mineralka: [["bubbles", 1, 6, 0.5, 0.6]], tarhun: [["bubbles", 0.4, 6, 0.5, 0.6]],
};
// --- small movements, used when no animation file is playing: [kind, from, to, amount, amount2] ---
type Move = ["bob" | "sway" | "hop" | "pulse" | "shake" | "float" | "wag" | "waddle" | "flap", number, number, number, number?];
const MOVES: Record<string, Move[]> = {
  astronaut: [["bob", 0.2, 4.7, 0.05], ["sway", 0.2, 1, 0.09]],
  babycocktail: [["hop", 5, 5.45, 0.12], ["pulse", 6.3, 6.9, 0.08]],
  baloon: [["float", 5.07, 7.27, 0.1, 0.26]],
  banana: [["pulse", 5.2, 5.5, 0.1], ["shake", 5.2, 5.9, 0.08]],
  bbq: [["hop", 5.8, 6.05, 0.06]],
  camera: [["pulse", 5.13, 5.33, 0.06], ["shake", 6.2, 6.67, 0.05]],
  candle: [["pulse", 5.2, 5.67, 0.05]],
  samovar: [["shake", 8.07, 9.2, 0.03]],
  smilecup: [["hop", 6.07, 6.67, 0.1]],
  panda: [["sway", 5.8, 7.2, 0.08], ["hop", 8.73, 9.27, 0.1]],
  peach: [["pulse", 5, 5.15, 0.06], ["hop", 5.4, 5.6, 0.08]],
  perfume: [["pulse", 5.33, 5.6, 0.07]],
  petcat: [["sway", 5.13, 6.2, 0.07], ["hop", 7.4, 8, 0.1]],
  petdog: [["hop", 5.07, 5.4, 0.1], ["wag", 5.4, 9.07, 0.05]],
  pinguin: [["waddle", 5, 7.2, 0.1]],
  pirateparrot: [["hop", 5.4, 5.6, 0.08], ["sway", 5.93, 6.1, 0.08], ["hop", 7.07, 7.33, 0.1], ["flap", 7.93, 9.13, 0.06]],
  pirateswords: [["shake", 5, 5.6, 0.08], ["shake", 6.33, 6.93, 0.1]],
};
const Z_MOVES: Record<string, Move[]> = { teddybear: [["sway", 5.21, 7.08, 0.07]] };
// --- a glass that fills up while it flies (z: drinks): the liquid's box [left, top, right, bottom] in the picture, and from / to ---
export type Pour = { box: [number, number, number, number]; from: number; to: number };
const POUR: Record<string, Pour> = {
  milk: { box: [0.008, 0.078, 0.992, 0.975], from: 0.42, to: 2.29 }, wine: { box: [0, 0.424, 0.996, 0.971], from: 0.62, to: 2.92 },
  whiskey: { box: [0.009, 0.304, 0.982, 0.804], from: 0.62, to: 1.88 }, champagne: { box: [0.152, 0.084, 0.848, 0.651], from: 0.42, to: 2.92 },
  martini: { box: [0.005, 0.148, 0.995, 0.524], from: 0.42, to: 3.12 }, juice: { box: [0.006, 0.201, 0.862, 0.982], from: 0.42, to: 2.29 },
  cherry: { box: [0, 0.223, 0.995, 0.904], from: 0.42, to: 2.5 }, beer: { box: [0.03, 0.05, 0.757, 0.951], from: 0.33, to: 3.33 },
  tea: { box: [0.162, 0.123, 0.883, 0.354], from: 0.25, to: 1.2 }, coffee: { box: [0.27, 0.211, 0.772, 0.432], from: 0.6, to: 2.6 },
  romcola: { box: [0, 0.183, 1, 0.971], from: 0.42, to: 3.29 }, mineralka: { box: [0.07, 0.132, 0.936, 0.922], from: 0.42, to: 3.33 },
  latte: { box: [0.023, 0.262, 0.683, 0.842], from: 0.21, to: 1.71 }, mojito: { box: [0.274, 0.271, 0.984, 0.973], from: 0.62, to: 2.5 },
  tarhun: { box: [0, 0.083, 1, 0.954], from: 0.1, to: 2.29 }, bluelagoon: { box: [0.289, 0.214, 0.821, 0.722], from: 0.42, to: 2.5 },
  sexonthebeach: { box: [0, 0.203, 0.76, 0.973], from: 0.21, to: 2.5 },
};
const nameOf = (gift: string) => gift.slice(2).replace(/^baloon\d$/, "baloon");
const known = (gift: string) => /^[cz]:/.test(gift);
export const pourOf = (gift: string): Pour | null => (gift.startsWith("z:") ? POUR[gift.slice(2)] ?? null : null);
export const partsFor = (gift: string): Part[] => (!known(gift) ? [] : PARTS[nameOf(gift)] ?? (gift.startsWith("z:") ? Z_PARTS[nameOf(gift)] : undefined) ?? []);
const movesFor = (gift: string): Move[] => (!known(gift) ? [] : MOVES[nameOf(gift)] ?? (gift.startsWith("z:") ? Z_MOVES[nameOf(gift)] : undefined) ?? []);
// The last moment (gift clock) at which something without an animation file still happens; 0 = a plain gift.
export function fxEnd(gift: string): number {
  return Math.max(0, pourOf(gift)?.to ?? 0, ...partsFor(gift).map((p) => p[2] + 2), ...movesFor(gift).map((m) => m[2]));
}

const envelope = (t: number, from: number, to: number) => { const p = (t - from) / (to - from); return p <= 0 || p >= 1 ? 0 : Math.min(1, p / 0.15, (1 - p) / 0.2); };
export type Pose = { dy: number; sx: number; sy: number; rot: number };
export function poseAt(gift: string, t: number): Pose | null {
  let out: Pose | null = null;
  for (const [kind, from, to, amount, amount2 = 0] of movesFor(gift)) {
    if (t <= from || t >= to) continue;
    out ??= { dy: 0, sx: 1, sy: 1, rot: 0 };
    const p = (t - from) / (to - from), age = t - from, soft = envelope(t, from, to);
    const arc = Math.sin(Math.PI * p), wave = (hz: number) => Math.sin(2 * Math.PI * hz * age) * soft;
    if (kind === "bob") out.dy -= amount * wave(0.83);
    else if (kind === "sway") out.rot += amount * wave(2);
    else if (kind === "hop") { out.dy -= amount * arc; out.sy *= 1 + 0.08 * arc; out.sx *= 1 - 0.05 * arc; }
    else if (kind === "pulse") { out.sx *= 1 + amount * arc; out.sy *= 1 + amount * arc; }
    else if (kind === "shake") out.rot += amount * wave(11);
    else if (kind === "float") { out.dy -= amount * arc; out.rot += amount2 * Math.sin(2 * Math.PI * p) * (1 - p); }
    else if (kind === "wag") out.rot += amount * wave(4);
    else if (kind === "waddle") { out.rot += amount * wave(2.5); out.dy -= 0.025 * Math.abs(wave(2.5)); }
    else if (kind === "flap") { out.sy *= 1 + amount * wave(6); out.sx *= 1 - 0.5 * amount * wave(6); }
  }
  return out;
}

// --- where every particle is at time t (worked out from t alone, so every screen draws the same) ---
export type Look = "puff" | "smoke" | "ring" | "star" | "spark" | "heart" | "mist" | "glow" | "wand" | "flame";
type Recipe = { every: number; life: number; vx: [number, number]; vy: [number, number]; from: number; to: number; look: Look; alpha: number; spread: number };
const RECIPES: Record<Exclude<PartKind, "glow" | "flash">, Recipe> = {
  steam: { every: 0.16, life: 1.5, vx: [-0.05, 0.05], vy: [-0.38, -0.28], from: 0.16, to: 0.46, look: "puff", alpha: 1, spread: 0.05 },
  smoke: { every: 0.2, life: 1.9, vx: [-0.06, 0.06], vy: [-0.3, -0.2], from: 0.2, to: 0.58, look: "smoke", alpha: 0.95, spread: 0.12 },
  bubbles: { every: 0.12, life: 1, vx: [-0.12, 0.12], vy: [-0.45, -0.25], from: 0.07, to: 0.12, look: "ring", alpha: 0.9, spread: 0.2 },
  sparkle: { every: 0.22, life: 0.7, vx: [0, 0], vy: [0, 0], from: 0.18, to: 0.34, look: "star", alpha: 1, spread: 0.45 },
  sparks: { every: 0.05, life: 0.5, vx: [-0.9, 0.9], vy: [-0.9, 0.1], from: 0.12, to: 0.05, look: "spark", alpha: 1, spread: 0.04 },
  hearts: { every: 0.25, life: 1.2, vx: [-0.12, 0.12], vy: [-0.4, -0.3], from: 0.17, to: 0.27, look: "heart", alpha: 0.95, spread: 0.15 },
  mist: { every: 0.06, life: 0.8, vx: [-0.6, -0.3], vy: [-0.35, -0.1], from: 0.1, to: 0.32, look: "mist", alpha: 0.7, spread: 0.03 },
};
const noise = (n: number) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
export type Dot = { look: Look; x: number; y: number; size: number; alpha: number; rot: number };
export function dotsAt(gift: string, t: number, out: Dot[]) {
  partsFor(gift).forEach(([kind, from, to, x, y], n) => {
    if (kind === "glow" || kind === "flash") {
      if (t <= from || t >= to) return;
      const p = (t - from) / (to - from);
      if (kind === "flash") out.push({ look: "glow", x, y, size: 0.5 + 1.3 * p, alpha: 0.95 * Math.sin(Math.PI * Math.min(1, 1.6 * p)), rot: 0 });
      else out.push({ look: "glow", x, y, size: 0.45 + 0.05 * Math.sin(13 * t), alpha: envelope(t, from, to) * (0.6 + 0.2 * Math.sin(17 * t)), rot: 0 });
      return;
    }
    const r = RECIPES[kind];
    if (t <= from || t >= to + r.life) return;
    const first = Math.max(0, Math.ceil((t - r.life - from) / r.every)), last = Math.floor((Math.min(t, to) - from) / r.every);
    for (let i = first; i <= last; i++) {
      const age = t - from - i * r.every, p = age / r.life;
      if (p < 0 || p > 1) continue;
      const rnd = (k: number) => noise(n * 1000 + i * 7 + k);
      const vx = r.vx[0] + (r.vx[1] - r.vx[0]) * rnd(1), vy = r.vy[0] + (r.vy[1] - r.vy[0]) * rnd(2);
      const curl = kind === "steam" || kind === "smoke" ? 0.03 * Math.sin(5 * age + i) : 0;
      out.push({
        look: r.look,
        x: x + (rnd(3) - 0.5) * r.spread * 2 + vx * age + curl,
        y: y + (rnd(4) - 0.5) * r.spread * (kind === "sparkle" ? 2 : 0.5) + vy * age + (kind === "sparks" ? 0.9 * age * age : 0),
        size: r.from + (r.to - r.from) * p,
        alpha: r.alpha * (kind === "sparkle" ? Math.sin(Math.PI * p) : Math.min(1, p / 0.15) * (1 - p)),
        rot: kind === "sparkle" ? 2 * p : kind === "hearts" ? (rnd(5) - 0.5) * 0.6 : 6 * rnd(5),
      });
    }
  });
}

// --- the particle pictures, drawn once ---
const RINGS: Partial<Record<Look, [number, string][]>> = {
  puff: [[0, "rgba(255,255,255,1)"], [0.55, "rgba(255,255,255,.5)"], [1, "rgba(255,255,255,0)"]],
  smoke: [[0, "rgba(205,205,210,.95)"], [0.6, "rgba(160,160,168,.45)"], [1, "rgba(120,120,125,0)"]],
  ring: [[0, "rgba(255,255,255,0)"], [0.6, "rgba(255,255,255,.18)"], [0.82, "rgba(255,255,255,.95)"], [1, "rgba(255,255,255,0)"]],
  glow: [[0, "rgba(255,255,235,1)"], [0.25, "rgba(255,230,150,.75)"], [1, "rgba(255,190,60,0)"]],
  spark: [[0, "rgba(255,255,220,1)"], [0.35, "rgba(255,190,60,.95)"], [1, "rgba(255,120,0,0)"]],
  mist: [[0, "rgba(255,190,230,.85)"], [0.6, "rgba(255,160,215,.3)"], [1, "rgba(255,150,210,0)"]],
  flame: [[0, "rgba(255,250,200,1)"], [0.3, "rgba(255,196,60,.95)"], [0.65, "rgba(255,96,16,.6)"], [1, "rgba(210,30,0,0)"]],
  star: [[0, "rgba(255,255,220,.9)"], [0.3, "rgba(255,230,120,.35)"], [1, "rgba(255,220,100,0)"]],
  wand: [[0, "rgba(255,255,255,.55)"], [0.4, "rgba(255,255,255,.18)"], [1, "rgba(255,255,255,0)"]],
};
export function drawLook(look: Look): HTMLCanvasElement {
  const size = 64, mid = size / 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const rings = RINGS[look];
  if (rings) {
    const fill = ctx.createRadialGradient(mid, mid, 0, mid, mid, mid);
    for (const [at, color] of rings) fill.addColorStop(at, color);
    ctx.fillStyle = fill;
    ctx.fillRect(0, 0, size, size);
  }
  if (look === "star" || look === "wand") {
    ctx.fillStyle = look === "star" ? "#fffbe0" : "#ffffff"; // the wand star is white: every trail star gets its own colour (tint)
    ctx.beginPath();
    for (let n = 0; n < 8; n++) { const far = (n % 2 ? 0.1 : 0.47) * size, a = (n * Math.PI) / 4 - Math.PI / 2; ctx.lineTo(mid + Math.cos(a) * far, mid + Math.sin(a) * far); }
    ctx.closePath();
    ctx.fill();
  }
  if (look === "heart") {
    ctx.fillStyle = "#ff4f86";
    ctx.beginPath();
    ctx.moveTo(mid, 56); ctx.bezierCurveTo(1, 32, 9, 5, mid, 19); ctx.bezierCurveTo(55, 5, 63, 32, mid, 56);
    ctx.fill();
  }
  return canvas;
}
