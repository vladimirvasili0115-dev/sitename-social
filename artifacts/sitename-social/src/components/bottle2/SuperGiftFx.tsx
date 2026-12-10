"use client";

// Butulka v2: the full-screen animation of a Super gift (5000 ❤), drawn on a canvas with our own code.
// Every screen at the table plays it; several in a row wait in a queue. Nothing here can be clicked (pointer-events: none).
import { useEffect, useRef } from "react";
import { SUPER_BY_ID, type Bg, type Emit, type Move, type Scene } from "./superGifts";

export type SuperShow = { key: number; gift: string; from: string; to: string; toAvatar?: string };

const LENGTH = 5600; // ms
const FONT = `"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji","EmojiOne Color",sans-serif`;
const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const ease = (t: number) => 1 - Math.pow(1 - clamp(t), 3);
const back = (t: number) => { t = clamp(t); const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };

// One emoji drawn once into a small canvas, then copied (fast, even for hundreds of particles).
const glyphCache = new Map<string, HTMLCanvasElement>();
function glyph(text: string): HTMLCanvasElement {
  const hit = glyphCache.get(text);
  if (hit) return hit;
  const size = 160;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  ctx.font = `${size * 0.78}px ${FONT}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, size / 2, size * 0.54);
  glyphCache.set(text, canvas);
  return canvas;
}
// Is a joined emoji (like the phoenix) drawn as one picture on this device?
function drawsAsOne(text: string) {
  try {
    const ctx = document.createElement("canvas").getContext("2d")!;
    ctx.font = `40px ${FONT}`;
    const one = ctx.measureText("🐦").width;
    return ctx.measureText(text).width < one * 1.5;
  } catch { return false; }
}

type Particle = { x: number; y: number; vx: number; vy: number; g: number; life: number; age: number; size: number; color: string; kind: Emit["kind"]; text?: string; spin: number; rot: number };

const BACKGROUNDS: Record<Bg, [string, string, string]> = {
  none: ["#120A24", "#1E1236", "#000000"],
  gold: ["#2A1600", "#5A3300", "#120800"],
  space: ["#0B0730", "#2A0E5C", "#03020F"],
  fire: ["#3A0800", "#7A1E00", "#120200"],
  storm: ["#0A1426", "#1E2E4A", "#03060D"],
  sea: ["#00344F", "#00628A", "#001522"],
  meadow: ["#7FD6FF", "#C9F1FF", "#2E8B3A"],
  love: ["#4A0A2A", "#8A1E52", "#1A0410"],
  jungle: ["#0B2410", "#1F4A22", "#040C05"],
  sunset: ["#3A1A5C", "#FF7A59", "#2A0F3A"],
};

// Where the hero is at time t (0–1 of the whole show), in screen pixels, and its scale / turn.
function heroAt(move: Move, t: number, w: number, h: number, phase = 0): { x: number; y: number; s: number; r: number } {
  const cx = w / 2, cy = h * 0.48;
  switch (move) {
    case "float": { const k = back(t / 0.28); return { x: cx, y: cy + Math.sin(t * 8) * h * 0.015 + (1 - ease(t / 0.28)) * h * 0.15, s: Math.max(0.01, k), r: Math.sin(t * 6) * 0.03 }; }
    case "spinIn": { const k = back(t / 0.3); return { x: cx, y: cy, s: Math.max(0.01, k), r: (1 - ease(t / 0.3)) * -0.6 + Math.sin(t * 7) * 0.025 }; }
    case "rise": { const k = back(t / 0.3); return { x: cx + phase * w * 0.22, y: h * 1.2 + (cy - h * 1.2) * k, s: 0.6 + 0.4 * ease(t / 0.3), r: 0 }; }
    case "drop": { const k = t < 0.34 ? Math.pow(t / 0.34, 2) : 1; return { x: cx, y: -h * 0.3 + (cy + h * 0.3) * k, s: 1, r: 0 }; }
    case "grow": { const k = back(t / 0.32); return { x: cx + phase * w * 0.2, y: cy + phase * h * 0.12, s: Math.max(0.01, k), r: (1 - ease(t / 0.32)) * -0.8 }; }
    case "fly": { const k = t * 1.08 - 0.04; return { x: -w * 0.35 + (w * 1.7) * k, y: cy + Math.sin(t * 9) * h * 0.06 - h * 0.05, s: 1, r: Math.cos(t * 9) * 0.08 }; }
    case "flyBack": { const k = t * 1.1 - 0.05; return { x: w * 1.35 - (w * 1.7) * k, y: cy - h * 0.08 + Math.sin(t * 7) * h * 0.07, s: 1, r: -Math.cos(t * 7) * 0.08 }; }
    case "swim": { const k = t; return { x: w * 1.4 - (w * 1.8) * k, y: cy + Math.sin(t * 5) * h * 0.05, s: 1, r: Math.sin(t * 5) * 0.06 }; }
    case "hop": { const k = t * 1.05; const hop = Math.abs(Math.sin(k * Math.PI * 4)); return { x: -w * 0.25 + w * 1.5 * k, y: h * 0.68 - hop * h * 0.28, s: 1, r: (hop - 0.5) * 0.2 }; }
    case "hover": { const k = ease(t / 0.3); return { x: w * 1.2 + (cx - w * 1.2) * k, y: -h * 0.2 + (h * 0.34 + h * 0.2) * k + Math.sin(t * 14) * h * 0.012, s: 1, r: Math.sin(t * 10) * 0.05 * k }; }
  }
}

function play(canvas: HTMLCanvasElement, scene: Scene, title: string, from: string, to: string, toAvatar: string | undefined, done: () => void) {
  const ctx = canvas.getContext("2d");
  if (!ctx) { done(); return () => {}; }
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  let w = 0, h = 0;
  const fit = () => { w = canvas.clientWidth; h = canvas.clientHeight; canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
  fit();
  const small = Math.min(w, h);
  const heroText = scene.fallback && !drawsAsOne(scene.hero) ? scene.fallback : scene.hero;
  const lite = small < 500; // phones: fewer particles
  const pic = scene.image ? new Image() : null; // the owner's picture (instead of the emoji)
  if (pic && scene.image) { pic.decoding = "async"; pic.src = scene.image.src; }
  const face = scene.image?.avatar && toAvatar ? new Image() : null; // the receiver's photo, inside the picture's circle
  if (face && toAvatar) { face.decoding = "async"; face.src = toAvatar; }
  const stars = Array.from({ length: lite ? 70 : 140 }, () => ({ x: Math.random(), y: Math.random(), r: rnd(0.4, 1.8), p: Math.random() * 6 }));
  const parts: Particle[] = [];
  const carry = new Map<Emit, number>();
  let bolt: { pts: [number, number][]; at: number } | null = null;
  const start = performance.now();
  let last = start, frame = 0, ended = false;

  const spawn = (e: Emit, hx: number, hy: number) => {
    let x = 0, y = 0, angle = rnd(0, Math.PI * 2);
    const speed = rnd(e.speed[0], e.speed[1]) * (small / 700 + 0.4);
    if (e.from === "hero") { x = hx + rnd(-0.12, 0.12) * small; y = hy + rnd(-0.12, 0.12) * small; }
    else if (e.from === "bottom") { x = rnd(0, w); y = h + 20; angle = -Math.PI / 2 + rnd(-0.35, 0.35); }
    else if (e.from === "top") { x = rnd(0, w); y = -20; angle = Math.PI / 2 + rnd(-0.4, 0.4); }
    else if (e.from === "sides") { const left = Math.random() < 0.5; x = left ? -20 : w + 20; y = rnd(h * 0.2, h * 0.8); angle = (left ? 0 : Math.PI) + rnd(-0.3, 0.3); }
    else { x = rnd(0, w); y = rnd(0, h); }
    const life = e.life ? rnd(e.life[0], e.life[1]) : 1.4;
    parts.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, g: (e.gravity ?? 0) * (small / 700 + 0.4), life, age: 0, size: rnd(e.size[0], e.size[1]) * (small / 700 + 0.5),
      color: e.colors ? pick(e.colors) : "#FFFFFF", kind: e.kind, text: e.glyph ? pick(e.glyph) : undefined, spin: rnd(-3, 3), rot: rnd(0, 6) });
  };

  const drawBolt = (alpha: number) => {
    if (!bolt) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = "#E8F7FF";
    ctx.shadowColor = "#7FD0FF";
    ctx.shadowBlur = 24;
    ctx.lineWidth = 3;
    ctx.beginPath();
    bolt.pts.forEach(([x, y], n) => (n ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.stroke();
    ctx.restore();
  };

  const tick = (now: number) => {
    if (ended) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const ms = now - start;
    const t = ms / LENGTH;
    if (t >= 1) { ended = true; ctx.clearRect(0, 0, w, h); done(); return; }
    const fade = Math.min(clamp(t / 0.07), clamp((1 - t) / 0.1));
    // screen shake
    let sx = 0, sy = 0;
    for (const at of scene.shake ?? []) { const d = t - at; if (d >= 0 && d < 0.08) { const k = (1 - d / 0.08) * small * 0.025; sx += rnd(-k, k); sy += rnd(-k, k); } }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.translate(sx, sy);

    // background
    const [c1, c2, c3] = BACKGROUNDS[scene.bg];
    ctx.globalAlpha = (scene.bg === "none" ? 0.55 : 0.82) * fade;
    const grad = ctx.createRadialGradient(w / 2, h * 0.45, small * 0.05, w / 2, h * 0.5, Math.max(w, h) * 0.75);
    grad.addColorStop(0, c2);
    grad.addColorStop(0.55, c1);
    grad.addColorStop(1, c3);
    ctx.fillStyle = grad;
    ctx.fillRect(-20, -20, w + 40, h + 40);
    if (scene.bg === "space" || scene.bg === "storm" || scene.bg === "sea") {
      for (const star of stars) { ctx.globalAlpha = fade * (scene.bg === "sea" ? 0.25 : 0.4 + 0.6 * Math.abs(Math.sin(ms / 500 + star.p))); ctx.fillStyle = "#FFFFFF"; ctx.beginPath(); ctx.arc(star.x * w, star.y * h, star.r, 0, 7); ctx.fill(); }
    }
    if (scene.bg === "meadow" || scene.bg === "sunset" || scene.bg === "jungle") {
      ctx.globalAlpha = 0.9 * fade;
      ctx.fillStyle = scene.bg === "meadow" ? "#3FA34D" : scene.bg === "jungle" ? "#0E3513" : "#3B1F4A";
      ctx.beginPath(); ctx.moveTo(-20, h); ctx.quadraticCurveTo(w * 0.3, h * 0.72, w * 0.6, h * 0.8); ctx.quadraticCurveTo(w * 0.85, h * 0.86, w + 20, h * 0.76); ctx.lineTo(w + 20, h + 20); ctx.lineTo(-20, h + 20); ctx.fill();
    }
    if (scene.bg === "sea") {
      ctx.globalCompositeOperation = "lighter";
      for (let n = 0; n < 6; n++) { const x = w * (n / 5) + Math.sin(ms / 1400 + n) * w * 0.05; ctx.globalAlpha = 0.07 * fade; ctx.fillStyle = "#BFEFFF"; ctx.beginPath(); ctx.moveTo(x - w * 0.03, 0); ctx.lineTo(x + w * 0.03, 0); ctx.lineTo(x + w * 0.12, h); ctx.lineTo(x - w * 0.02, h); ctx.fill(); }
      ctx.globalCompositeOperation = "source-over";
    }

    // lightning
    if (scene.lightning) {
      if (!bolt || ms - bolt.at > 260) {
        if (Math.random() < scene.lightning * dt) {
          const pts: [number, number][] = []; let x = rnd(w * 0.1, w * 0.9), y = -10;
          while (y < h * rnd(0.5, 0.9)) { pts.push([x, y]); x += rnd(-40, 40); y += rnd(25, 60); }
          bolt = { pts, at: ms };
        }
      }
      if (bolt && ms - bolt.at < 260) { const k = 1 - (ms - bolt.at) / 260; ctx.globalAlpha = 0.25 * k * fade; ctx.fillStyle = "#CFE9FF"; ctx.fillRect(-20, -20, w + 40, h + 40); drawBolt(k * fade); }
    }

    const hero = heroAt(scene.move, t, w, h, scene.second ? -1 : 0);
    const heroSize = small * (scene.size ?? 0.42) * hero.s * (scene.pulse ? 1 + 0.07 * Math.max(0, Math.sin(ms / 140)) : 1);

    // light rays behind the hero
    if (scene.rays) {
      ctx.save(); ctx.translate(hero.x, hero.y); ctx.rotate(ms / 2600);
      ctx.globalCompositeOperation = "lighter";
      for (let n = 0; n < 14; n++) { ctx.rotate((Math.PI * 2) / 14); ctx.globalAlpha = 0.12 * fade; ctx.fillStyle = scene.glow; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-small * 0.07, -Math.max(w, h)); ctx.lineTo(small * 0.07, -Math.max(w, h)); ctx.fill(); }
      ctx.restore();
    }
    // UFO light cone
    if (scene.beam && t > 0.3) {
      const k = clamp((t - 0.3) / 0.1) * fade;
      const cone = ctx.createLinearGradient(0, hero.y, 0, h);
      cone.addColorStop(0, "rgba(127,255,212,0.55)"); cone.addColorStop(1, "rgba(127,255,212,0.02)");
      ctx.globalAlpha = k; ctx.fillStyle = cone;
      ctx.beginPath(); ctx.moveTo(hero.x - heroSize * 0.18, hero.y + heroSize * 0.15); ctx.lineTo(hero.x + heroSize * 0.18, hero.y + heroSize * 0.15); ctx.lineTo(hero.x + heroSize * 0.75, h); ctx.lineTo(hero.x - heroSize * 0.75, h); ctx.fill();
    }
    // turning golden time rings
    if (scene.wheel) {
      ctx.save(); ctx.translate(hero.x, hero.y); ctx.globalAlpha = fade * clamp(t / 0.25);
      ctx.strokeStyle = scene.glow; ctx.shadowColor = scene.glow; ctx.shadowBlur = 18;
      [0.36, 0.5, 0.64].forEach((radius, n) => {
        ctx.save(); ctx.rotate((n % 2 ? -1 : 1) * ms / (900 + n * 500));
        ctx.lineWidth = 3 + n; ctx.setLineDash([small * 0.03, small * 0.018 * (n + 1)]);
        ctx.beginPath(); ctx.arc(0, 0, small * radius, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      });
      ctx.restore();
    }
    // shock rings
    ctx.globalCompositeOperation = "lighter";
    for (const at of scene.rings ?? []) {
      const d = (t - at) / 0.22;
      if (d <= 0 || d >= 1) continue;
      ctx.globalAlpha = (1 - d) * 0.8 * fade; ctx.strokeStyle = scene.glow; ctx.lineWidth = 3 + 10 * (1 - d);
      ctx.beginPath(); ctx.arc(hero.x, hero.y, small * (0.15 + d * 0.8), 0, Math.PI * 2); ctx.stroke();
    }
    ctx.globalCompositeOperation = "source-over";
    // cracks in the ground
    if (scene.cracks !== undefined && t > scene.cracks) {
      const k = clamp((t - scene.cracks) / 0.1) * fade;
      ctx.globalAlpha = k * 0.85; ctx.strokeStyle = "#1A0F05"; ctx.lineWidth = 4; ctx.lineCap = "round";
      for (let n = 0; n < 7; n++) {
        let x = w / 2, y = h * 0.86; const a = -Math.PI + (n / 6) * Math.PI;
        ctx.beginPath(); ctx.moveTo(x, y);
        for (let s = 0; s < 5; s++) { x += Math.cos(a) * small * 0.06 + Math.sin(n * 7 + s * 3) * small * 0.02; y += Math.sin(a) * small * 0.015 + Math.cos(n * 5 + s) * small * 0.012 + small * 0.01; ctx.lineTo(x, y); }
        ctx.stroke();
      }
    }

    // the picture: drawn before the particles, so stars and hearts fly over it
    if (pic && scene.image && pic.complete && pic.naturalWidth) {
      const k = Math.min((w * 0.96) / scene.image.w, (h * 0.96) / scene.image.h) * hero.s;
      const iw = scene.image.w * k, ih = scene.image.h * k;
      ctx.save(); ctx.globalAlpha = fade; ctx.translate(hero.x, hero.y); ctx.rotate(hero.r);
      ctx.drawImage(pic, -iw / 2, -ih / 2, iw, ih);
      const spot = scene.image.avatar;
      if (spot && face && face.complete && face.naturalWidth) {
        const cx = (spot.x - scene.image.w / 2) * k, cy = (spot.y - scene.image.h / 2) * k, r = spot.r * k;
        const side = Math.min(face.naturalWidth, face.naturalHeight); // cover: the middle square of the photo
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
        ctx.drawImage(face, (face.naturalWidth - side) / 2, (face.naturalHeight - side) / 2, side, side, cx - r, cy - r, r * 2, r * 2);
      }
      ctx.restore();
    }

    // particles
    for (const e of scene.emit) {
      if (t > (e.until ?? 0.86)) continue;
      let due = (carry.get(e) ?? 0) + e.rate * (lite ? 0.6 : 1) * dt;
      while (due >= 1) { spawn(e, hero.x, hero.y); due -= 1; }
      carry.set(e, due);
    }
    for (let n = parts.length - 1; n >= 0; n--) {
      const p = parts[n];
      p.age += dt;
      if (p.age >= p.life) { parts.splice(n, 1); continue; }
      p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.spin * dt;
      if (p.kind === "petal") p.vx += Math.sin(ms / 300 + n) * 20 * dt;
      const life = 1 - p.age / p.life;
      const a = Math.min(1, life * 2.5, p.age * 6) * fade;
      ctx.globalAlpha = a;
      if (p.kind === "glyph" && p.text) { const s = p.size * 1.4; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(Math.sin(p.rot) * 0.3); ctx.drawImage(glyph(p.text), -s / 2, -s / 2, s, s); ctx.restore(); continue; }
      if (p.kind === "petal") { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.color; ctx.beginPath(); ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); continue; }
      if (p.kind === "bubble") { ctx.strokeStyle = p.color; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(p.x + Math.sin(ms / 250 + n) * 3, p.y, p.size, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = a * 0.6; ctx.fillStyle = "#FFFFFF"; ctx.beginPath(); ctx.arc(p.x - p.size * 0.3, p.y - p.size * 0.3, p.size * 0.25, 0, 7); ctx.fill(); continue; }
      if (p.kind === "dust") { ctx.fillStyle = p.color; ctx.globalAlpha = a * 0.5; ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (1.5 - life * 0.5), 0, 7); ctx.fill(); continue; }
      if (p.kind === "star") { ctx.fillStyle = p.color; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); const s = p.size * (0.5 + Math.sin(p.age * 8) * 0.5 + 0.5); ctx.fillRect(-s * 2, -0.6, s * 4, 1.2); ctx.fillRect(-0.6, -s * 2, 1.2, s * 4); ctx.restore(); continue; }
      // spark / ember: glowing dot
      ctx.globalCompositeOperation = "lighter";
      const r = p.size * (p.kind === "ember" ? 0.6 + life * 0.6 : 1);
      const dot = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * 2.2);
      dot.addColorStop(0, "#FFFFFF"); dot.addColorStop(0.3, p.color); dot.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = dot; ctx.beginPath(); ctx.arc(p.x, p.y, r * 2.2, 0, 7); ctx.fill();
      ctx.globalCompositeOperation = "source-over";
    }

    // the hero (and its friend) with a soft glow
    const drawHero = (text: string, x: number, y: number, size: number, rot: number, alpha: number) => {
      if (size < 2) return;
      ctx.save(); ctx.globalAlpha = alpha * fade; ctx.translate(x, y); ctx.rotate(rot);
      const halo = ctx.createRadialGradient(0, 0, size * 0.1, 0, 0, size * 0.85);
      halo.addColorStop(0, scene.glow); halo.addColorStop(1, "rgba(0,0,0,0)");
      ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.45 * alpha * fade; ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(0, 0, size * 0.85, 0, 7); ctx.fill();
      ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = alpha * fade;
      ctx.shadowColor = scene.glow; ctx.shadowBlur = size * 0.12;
      ctx.drawImage(glyph(text), -size / 2, -size / 2, size, size);
      ctx.restore();
    };
    const flip = scene.move === "fly" || scene.move === "hop"; // emoji animals look left: turn them when they go right
    if (scene.image) { /* the picture is already drawn */ }
    else if (flip) { ctx.save(); ctx.translate(hero.x, 0); ctx.scale(-1, 1); drawHero(heroText, 0, hero.y, heroSize, -hero.r, 1); ctx.restore(); }
    else drawHero(heroText, hero.x, hero.y, heroSize, scene.hero === "🗡️" ? hero.r - Math.PI * 0.25 : hero.r, 1);
    if (scene.second) {
      const lag = scene.second.delay ?? 0;
      const tt = clamp((t - lag) / (1 - lag));
      if (t > lag) {
        const p = heroAt(scene.second.move, tt, w, h, scene.move === "rise" || scene.move === "grow" ? 1 : 0);
        const y = scene.move === "hover" ? h * 0.72 + (1 - ease(tt / 0.3)) * h * 0.4 : p.y;
        drawHero(scene.second.glyph, p.x, y, small * (scene.second.size ?? 0.25) * p.s, p.r, 1);
      }
    }

    // the banner: "Sender → Receiver" and the gift name
    const b = ease((t - 0.08) / 0.12) * fade;
    if (b > 0.01) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const fs = Math.max(14, Math.min(26, small * 0.045));
      ctx.font = `800 ${fs * 1.25}px system-ui, sans-serif`;
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      const y = h * 0.1 + (1 - b) * -40;
      ctx.globalAlpha = b; ctx.shadowColor = scene.glow; ctx.shadowBlur = 18; ctx.fillStyle = "#FFFFFF";
      ctx.fillText(title, w / 2, y);
      ctx.shadowBlur = 6; ctx.font = `700 ${fs}px system-ui, sans-serif`; ctx.fillStyle = "#FFF2C7";
      const line = `${from} → ${to}`;
      ctx.fillText(line.length > 46 ? `${line.slice(0, 45)}…` : line, w / 2, y + fs * 1.6);
      ctx.shadowBlur = 0;
    }
    frame = requestAnimationFrame(tick);
  };
  frame = requestAnimationFrame(tick);
  const onResize = () => fit();
  window.addEventListener("resize", onResize);
  return () => { ended = true; cancelAnimationFrame(frame); window.removeEventListener("resize", onResize); };
}

// Plays the first show of the queue; `onDone` removes it so the next one starts.
export function SuperGiftFx({ show, title, onDone, onStart }: { show: SuperShow | null; title: string; onDone: (key: number) => void; onStart?: (gift: string) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;
  const startRef = useRef(onStart);
  startRef.current = onStart;
  useEffect(() => {
    if (!show || !ref.current) return;
    const item = SUPER_BY_ID.get(show.gift);
    if (!item) { doneRef.current(show.key); return; }
    startRef.current?.(show.gift);
    return play(ref.current, item.scene, title, show.from, show.to, show.toAvatar, () => doneRef.current(show.key));
  }, [show, title]);
  if (!show) return null;
  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[90] h-full w-full" />;
}
