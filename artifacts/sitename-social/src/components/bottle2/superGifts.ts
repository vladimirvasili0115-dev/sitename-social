// Butulka v2: "Super" gifts (5000 ❤ each). Each one plays a full-screen animation (SuperGiftFx) with the owner's own pictures
// on every screen at the table, with its own synthesized sound. Ids are "s:<name>"; prices must match bottle2_gift_prices (paket-PK).
export const SUPER_PRICE = 5000;

export type Bg = "none" | "gold" | "space" | "fire" | "storm" | "sea" | "meadow" | "love" | "jungle" | "sunset";
export type Move = "float" | "spinIn" | "rise" | "fly" | "flyBack" | "drop" | "hop" | "grow" | "swim" | "hover";
export type Emit = { glyph?: string[]; kind: "spark" | "glyph" | "petal" | "bubble" | "ember" | "dust" | "star"; colors?: string[]; from: "bottom" | "top" | "hero" | "everywhere" | "sides"; rate: number; size: [number, number]; speed: [number, number]; gravity?: number; life?: [number, number]; until?: number };
export type Scene = {
  bg: Bg;
  hero: string; // the main picture (an emoji, drawn big with a glow)
  image?: { src: string; w: number; h: number; crop: [number, number, number, number]; avatar?: { x: number; y: number; r: number } }; // a picture instead of the emoji (crop = x, y, w, h of the part shown on the gift tile; avatar = circle in picture pixels where the receiver's photo goes)
  fallback?: string; // when the device cannot draw `hero` as one picture
  move: Move;
  size?: number; // hero size as a part of the short screen side (default 0.42)
  second?: { glyph: string; move: Move; size?: number; delay?: number };
  glow: string; // glow and light-ray colour
  rays?: boolean;
  rings?: number[]; // moments (0–1) when a shock ring goes out from the hero
  shake?: number[]; // moments when the screen shakes
  lightning?: number; // bolts per second
  cracks?: number; // moment when the ground cracks
  beam?: boolean; // a light cone under the hero (UFO)
  wheel?: boolean; // turning golden rings around the hero (time wheel)
  pulse?: boolean; // the hero beats like a heart
  emit: Emit[];
  sound: string[]; // our synth sounds, in order
};

const GOLD = ["#FFE27A", "#FFC83D", "#FFF4C2", "#FFB020"];
const FIRE = ["#FFDD55", "#FF9A1F", "#FF5A1F", "#E8261A"];
const LOVE = ["#FF5C93", "#FF8FB8", "#FFC2D9", "#FF2D6F"];
const BLUE = ["#9FE8FF", "#5BC8FF", "#FFFFFF", "#3D8BFF"];
const COSMIC = ["#FFFFFF", "#C9B6FF", "#9F7BFF", "#7FE0FF"];

export const SUPER_GIFTS: { id: string; az: string; en: string; scene: Scene }[] = [
  { id: "s:moonmosque", az: "Hilal və Məscid", en: "Crescent Mosque", scene: { bg: "none", hero: "🌙", image: { src: "/gifts/super/moonmosque.webp", w: 720, h: 1280, crop: [20, 410, 640, 610] }, move: "rise", glow: "#FFD24D", rings: [0.36],
    emit: [{ kind: "star", colors: COSMIC.concat(GOLD), from: "everywhere", rate: 22, size: [2, 5], speed: [0, 12], life: [0.6, 1.4] }, { kind: "glyph", glyph: ["✨", "⭐"], from: "everywhere", rate: 5, size: [16, 30], speed: [0, 20], life: [1, 1.8] }],
    sound: ["chime", "sparkle", "fanfare"] } },
  { id: "s:moonbunny", az: "Ay Dovşanı", en: "Moon Bunny", scene: { bg: "none", hero: "🐰", image: { src: "/gifts/super/moonbunny.webp", w: 750, h: 1334, crop: [0, 340, 640, 740] }, move: "float", glow: "#FFE27A",
    emit: [{ kind: "glyph", glyph: ["⭐", "✨", "🌟"], from: "top", rate: 7, size: [14, 28], speed: [30, 80], gravity: 20, life: [2.5, 3.5] }, { kind: "star", colors: ["#FFFFFF", "#FFF4C2", "#D9CCFF"], from: "everywhere", rate: 16, size: [1.5, 4], speed: [0, 10], life: [0.6, 1.4] }],
    sound: ["boing", "sparkle", "chime"] } },
  { id: "s:carousel", az: "Karusel", en: "Carousel", scene: { bg: "none", hero: "🎠", image: { src: "/gifts/super/carousel.webp", w: 750, h: 1334, crop: [24, 368, 700, 830] }, move: "spinIn", glow: "#FF9FD0", rings: [0.3],
    emit: [{ kind: "glyph", glyph: ["💖", "⭐", "💜", "✨"], from: "hero", rate: 9, size: [16, 30], speed: [60, 180], gravity: 40, life: [1.4, 2.2] }, { kind: "spark", colors: ["#FF9FD0", "#FFE27A", "#C9B6FF"], from: "hero", rate: 30, size: [2, 5], speed: [80, 260], life: [0.7, 1.4] }],
    sound: ["piano", "chime", "sparkle"] } },
  { id: "s:wingrocket", az: "Qanadlı Raket", en: "Winged Rocket", scene: { bg: "none", hero: "🚀", image: { src: "/gifts/super/wingrocket.webp", w: 750, h: 1334, crop: [0, 190, 750, 980], avatar: { x: 375, y: 425, r: 101 } }, move: "rise", glow: "#FFD24D", rings: [0.32],
    emit: [{ kind: "spark", colors: ["#9FE8FF", "#5BC8FF", "#FFFFFF"], from: "bottom", rate: 26, size: [2, 5], speed: [120, 280], life: [0.8, 1.6] }, { kind: "glyph", glyph: ["💎", "✨", "⭐"], from: "everywhere", rate: 6, size: [16, 30], speed: [0, 30], life: [1, 1.8] }, { kind: "star", colors: GOLD, from: "everywhere", rate: 14, size: [2, 4], speed: [0, 10], life: [0.6, 1.4] }],
    sound: ["fanfare", "sparkle", "chime"] } },
];

export const SUPER_BY_ID = new Map(SUPER_GIFTS.map((gift) => [gift.id, gift]));
export const SUPER_LIST: [string, number][] = SUPER_GIFTS.map((gift) => [gift.id, SUPER_PRICE]);
export const isSuper = (id: string) => SUPER_BY_ID.has(id);
