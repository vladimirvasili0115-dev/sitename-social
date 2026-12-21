"use client";

import type { CSSProperties } from "react";
import { NAME_COLORS } from "./nameColors";

// VIP+ table look (paket-IB): the table owner picks one background and one name style (or colour) for everybody at the table.
// Each background / style opens at the owner's gifter level n*10 (bottle2_gifter, paket-HU). Only VIP+ tables have them.

export const PLUS_BGS: { id: number; name: string; ka: string; level: number }[] = [
  { id: 0, name: "Adi taxta", ka: "ჩვეულებრივი ხე", level: 0 },
  { id: 1, name: "Zümrüd meşə", ka: "ზურმუხტის ტყე", level: 10 },
  { id: 2, name: "Gecə səması", ka: "ღამის ცა", level: 20 },
  { id: 3, name: "Qızıl saray", ka: "ოქროს სასახლე", level: 30 },
  { id: 4, name: "Lava", ka: "ლავა", level: 40 },
  { id: 5, name: "Buz kristal", ka: "ყინულის კრისტალი", level: 50 },
  { id: 6, name: "VIP saray", ka: "VIP სასახლე", level: 60 },
];
export const plusBgSrc = (id: number) => `/bottle2/bgl/l${id}.svg`;

export const PLUS_STYLES: { id: number; name: string; ka: string; level: number }[] = [
  { id: 0, name: "Stil yoxdur", ka: "სტილის გარეშე", level: 0 },
  { id: 1, name: "Zümrüd axını", ka: "ზურმუხტის ნაკადი", level: 10 },
  { id: 2, name: "Glitch", ka: "Glitch", level: 20 },
  { id: 3, name: "Qızıl axın", ka: "ოქროს ნაკადი", level: 30 },
  { id: 4, name: "Qızılı parıltı", ka: "ოქროს ბზინვარება", level: 40 },
  { id: 5, name: "Əl yazısı qızılı", ka: "ოქროს ხელნაწერი", level: 50 },
];

const FONTS = "https://fonts.googleapis.com/css2?family=Cinzel:wght@700&family=Orbitron:wght@700&family=Great+Vibes&family=Kaushan+Script&display=swap";
const flow = (colors: string) =>
  `background-image:linear-gradient(90deg,var(--ps-g,${colors}))!important;background-size:200% auto!important;-webkit-background-clip:text!important;background-clip:text!important;color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important;animation:psFlow 2.5s linear infinite`;
// [font, size factor, rules]; the size is relative to the element's own font size (em), so the table and the lists both fit.
const RULES: Record<number, [string, number, string]> = {
  1: ["'Kaushan Script'", 1.05, flow("#BBF7D0,#059669,#ECFDF5,#047857")],
  2: ["Orbitron", 0.85, "color:var(--ps-c,#fff)!important;-webkit-text-fill-color:var(--ps-c,#fff)!important;background:none!important;animation:psGlitch 2.5s infinite"],
  3: ["Cinzel", 0.95, flow("#FDE68A,#D97706,#FFF7C2,#D97706,#FDE68A")],
  4: ["Cinzel", 0.95, `${flow("#FDE68A,#D97706,#FFF7C2,#D97706,#FDE68A")};filter:drop-shadow(0 0 0.35em var(--ps-c,#F59E0B))`],
  5: ["'Great Vibes'", 1.4, flow("#FEF3C7,#CA8A04,#FEF9C3,#A16207")],
};

// The style rules and the fonts; rendered once while a style is shown (on the table or in the owner's list).
export function PlusStyleCss() {
  const css = Object.entries(RULES).map(([id, [font, size, rules]]) => `[data-pstyle="${id}"]{font-family:${font},Arial,sans-serif!important;font-size:${size}em!important;font-weight:700!important;${rules}}`).join("\n");
  return (
    <>
      <link rel="stylesheet" href={FONTS} />
      <style>{`${css}
@keyframes psFlow{to{background-position:200% center}}
@keyframes psGlitch{0%,90%,100%{text-shadow:0 1px 2px rgba(0,0,0,.8)}92%{text-shadow:2px 0 #f0f,-2px 0 #0ff}95%{text-shadow:-2px 0 #f0f,2px 0 #0ff}}
@media (prefers-reduced-motion:reduce){[data-pstyle]{animation:none!important}}`}</style>
    </>
  );
}

// "Hamı üçün ad rəngi" together with a name style: the style keeps its font and movement but takes the chosen colour.
// A gradient colour gives its own stops; a plain colour flows between a light tint and itself. No colour: the style's own colours.
const tint = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16);
  const mix = (v: number) => Math.round(v + (255 - v) * k).toString(16).padStart(2, "0");
  return "#" + mix(n >> 16) + mix((n >> 8) & 255) + mix(n & 255);
};
export function plusStyleVars(ncolor: string | null | undefined): CSSProperties | undefined {
  const swatch = ncolor ? NAME_COLORS.find((item) => item.id === ncolor)?.swatch : undefined;
  const stops = swatch?.match(/#[0-9A-Fa-f]{6}/g) ?? [];
  if (!stops.length) return undefined;
  const main: string = stops[stops.length > 1 ? Math.floor(stops.length / 2) : 0] ?? stops[0];
  const g = stops.length > 1 ? [...stops, stops[0]].join(",") : ncolor === "white" ? "#FFFFFF,#D1D5DB,#FFFFFF,#E5E7EB" : [tint(main, 0.55), main, tint(main, 0.85), main].join(",");
  return { "--ps-g": g, "--ps-c": main } as CSSProperties;
}
