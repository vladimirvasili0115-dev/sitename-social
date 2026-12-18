// The flaming skull label: the owner's own picture (18.12.2026), cut out of its background into three layers
// (public/custom/profile/skull_*.png, 292 x 242; the ribbon stretched 42 px = 3 mm on the card, to the right, 18.12.2026):
//   skull_base   - the ribbon and the skull, the fire dimmed to embers and the eyes black;
//   skull_flames - only the fire: it burns all the time, flickering;
//   skull_eyes   - only the eye glow: every 3 seconds the eyes turn red and go black again.
// Placed so its ribbon covers the same box as the MOD emblem's ribbon (the 72 x 48 label box).
const CSS = `
.skl-fire{transform-origin:50% 62%;animation:skl-fire 1.4s ease-in-out infinite}
.skl-eyes{animation:skl-eyes 3s ease-in-out infinite;filter:drop-shadow(0 0 1.5px #ff1a00) drop-shadow(0 0 3px rgba(255,0,0,.7))}
@keyframes skl-fire{0%,100%{opacity:1;transform:scale(1,1)}25%{opacity:.93;transform:scale(1.01,1.04)}50%{opacity:1;transform:scale(.99,.98)}75%{opacity:.95;transform:scale(1.01,1.03)}}
@keyframes skl-eyes{0%{opacity:0}25%{opacity:1}55%{opacity:1}85%{opacity:0}100%{opacity:0}}
@media (prefers-reduced-motion:reduce){.skl-fire,.skl-eyes{animation:none}}
`;

// The only account that carries this label: @robot2_d68b.
export const SKULL_LABEL_ID = "d68bc84b-22b5-4bf3-a4e7-60b984e7855e";

const P = "/custom/profile/";
// the picture's ribbon starts 4 px from its left and 40 px from its top and is 241 px wide; the MOD ribbon is 63.8 px wide at (4.5, 2.2)
const K = 63.8 / 241;
const IMG: React.CSSProperties = { position: "absolute", left: 4.5 - 4 * K, top: 2.2 - 40 * K, width: 292 * K, height: 242 * K, maxWidth: "none", pointerEvents: "none" };

export function SkullLabel({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <span aria-hidden="true" className={className} style={style}>
      <style>{CSS}</style>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${P}skull_base.png`} alt="" draggable={false} style={IMG} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${P}skull_flames.png`} alt="" draggable={false} className="skl-fire" style={IMG} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${P}skull_eyes.png`} alt="" draggable={false} className="skl-eyes" style={IMG} />
    </span>
  );
}
