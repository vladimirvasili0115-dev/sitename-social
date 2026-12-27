"use client";

import { memo, useEffect, useRef } from "react";

// Winter: snowflakes falling slowly over the table's background (V1 and V2), behind the photos, the bottle and the buttons.
// One small canvas drawn 30 times a second: measured about five times lighter for the page than moving every flake as its own element.
const BRANCHES = [0, 60, 120, 180, 240, 300].map((turn) => `<path d="M24 24V4M18 7l6 6 6-6M19 15l5 4 5-4" transform="rotate(${turn} 24 24)"/>`).join("");
const FLAKE = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48"><g fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">${BRANCHES}</g></svg>`)}`;
// [left (part of the width), size px, speed px a second, start (part of the way), sway px, turns a second, opacity]. The first 9 are for the phone, all 14 for the wide table.
const FLAKES: [number, number, number, number, number, number, number][] = [
  [0.07, 18, 48, 0.1, 9, 0.03, 0.95], [0.19, 13, 38, 0.62, 7, -0.04, 0.7], [0.32, 21, 52, 0.36, 10, 0.02, 1], [0.44, 14, 36, 0.84, 8, 0.05, 0.75], [0.56, 19, 46, 0.2, 9, -0.03, 0.95],
  [0.67, 12, 34, 0.5, 7, 0.04, 0.65], [0.78, 20, 50, 0.74, 10, 0.03, 1], [0.89, 15, 42, 0.3, 8, -0.04, 0.8], [0.96, 17, 47, 0.93, 9, 0.04, 0.9],
  [0.13, 15, 40, 0.42, 8, -0.03, 0.8], [0.38, 12, 33, 0.05, 7, 0.05, 0.65], [0.5, 20, 49, 0.56, 10, -0.02, 1], [0.72, 14, 39, 0.12, 8, 0.04, 0.75], [0.84, 19, 45, 0.86, 9, -0.03, 0.9],
];
export const SnowFall = memo(function SnowFall({ wide }: { wide: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current, ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const sharp = Math.min(1.5, window.devicePixelRatio || 1), flakes = wide ? FLAKES : FLAKES.slice(0, 9);
    let w = 0, h = 0, raf = 0, last = 0;
    const fit = () => { w = canvas.clientWidth; h = canvas.clientHeight; canvas.width = Math.round(w * sharp); canvas.height = Math.round(h * sharp); last = 0; };
    const watch = new ResizeObserver(fit);
    const pic = new Image();
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (now - last < 31 || !w || !h) return;
      last = now;
      const t = now / 1000;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      flakes.forEach(([left, size, speed, start, sway, turn, alpha], n) => {
        const way = h + 2 * size, y = ((start * way + speed * t) % way) - size, x = left * w + sway * Math.sin(t * 0.5 + n * 1.7), a = turn * t * 2 * Math.PI;
        const cos = Math.cos(a) * sharp, sin = Math.sin(a) * sharp;
        ctx.globalAlpha = alpha * Math.max(0, Math.min(1, (h - y) / (0.12 * h))); // melts near the bottom edge
        ctx.setTransform(cos, sin, -sin, cos, x * sharp, y * sharp);
        ctx.drawImage(pic, -size / 2, -size / 2, size, size);
      });
    };
    pic.onload = () => { raf = requestAnimationFrame(frame); };
    pic.src = FLAKE;
    fit();
    watch.observe(canvas);
    return () => { pic.onload = null; watch.disconnect(); cancelAnimationFrame(raf); };
  }, [wide]);
  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />;
});
