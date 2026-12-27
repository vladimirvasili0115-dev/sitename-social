import { memo, type CSSProperties } from "react";

// Winter: snowflakes falling slowly over the table's background (V1 and V2), behind the photos, the bottle and the buttons.
// Every flake is its own tiny element moved by CSS. NOT one big canvas: redrawing a table-sized canvas filled the screen with
// coloured noise on a Redmi 12 (its graphics chip). For the same reason only "transform" is animated, no fading layers.
const BRANCHES = [0, 60, 120, 180, 240, 300].map((turn) => `<path d="M24 24V4M18 7l6 6 6-6M19 15l5 4 5-4" transform="rotate(${turn} 24 24)"/>`).join("");
const flake = (alpha: number) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48"><g fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" opacity="${alpha}">${BRANCHES}</g></svg>`)}")`;
// [left %, size px, seconds for one fall, already fallen (part), drift px, turn deg, opacity]. The first 9 are for the phone, all 14 for the wide table.
const FLAKES = ([
  [6, 18, 13, 0.1, 14, 120, 0.95], [18, 13, 16, 0.62, -12, -160, 0.7], [31, 21, 12, 0.36, 18, 90, 1], [43, 14, 17, 0.84, 10, 200, 0.75], [55, 19, 14, 0.2, -16, -110, 0.95],
  [66, 12, 18, 0.5, 12, 170, 0.65], [77, 20, 12.5, 0.74, -10, 100, 1], [88, 15, 15, 0.3, -18, -140, 0.8], [94, 17, 13.5, 0.93, -14, 150, 0.9],
  [12, 15, 15.5, 0.42, 16, -130, 0.8], [37, 12, 18.5, 0.05, -12, 180, 0.65], [49, 20, 12.8, 0.56, 14, -90, 1], [71, 14, 16.5, 0.12, 16, 140, 0.75], [83, 19, 14.5, 0.86, -12, -120, 0.9],
] as const).map(([left, size, time, fallen, drift, turn, alpha]) => ({
  left: `${left}%`, top: 0, width: size, height: size, backgroundImage: flake(alpha), backgroundSize: "100% 100%",
  animation: `snow-fall ${time}s linear ${(-time * fallen).toFixed(2)}s infinite`, "--d": `${drift}px`, "--r": `${turn}deg`,
}) as CSSProperties);
export const SnowFall = memo(function SnowFall({ wide }: { wide: boolean }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden [container-type:size] motion-reduce:hidden">
      <style>{"@keyframes snow-fall{from{transform:translate3d(0,-26px,0) rotate(0deg)}to{transform:translate3d(var(--d),calc(100cqh + 4px),0) rotate(var(--r))}}"}</style>
      {(wide ? FLAKES : FLAKES.slice(0, 9)).map((style, n) => <span key={n} className="absolute block" style={style} />)}
    </div>
  );
});
