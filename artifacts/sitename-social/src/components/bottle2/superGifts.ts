// Butulka v2: "Super" gifts (5000 ❤ each). Each one plays a full-screen animation drawn with our own code (SuperGiftFx)
// on every screen at the table, with its own synthesized sound. Ids are "s:<name>"; prices must match bottle2_gift_prices (paket-PK).
export const SUPER_PRICE = 5000;

export type Bg = "gold" | "space" | "fire" | "storm" | "sea" | "meadow" | "love" | "jungle" | "sunset";
export type Move = "rise" | "fly" | "flyBack" | "drop" | "hop" | "grow" | "swim" | "hover";
export type Emit = { glyph?: string[]; kind: "spark" | "glyph" | "petal" | "bubble" | "ember" | "dust" | "star"; colors?: string[]; from: "bottom" | "top" | "hero" | "everywhere" | "sides"; rate: number; size: [number, number]; speed: [number, number]; gravity?: number; life?: [number, number]; until?: number };
export type Scene = {
  bg: Bg;
  hero: string; // the main picture (an emoji, drawn big with a glow)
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
  { id: "s:lion", az: "Şir", en: "Lion", scene: { bg: "gold", hero: "🦁", move: "rise", glow: "#FFC83D", rays: true, rings: [0.32, 0.5], shake: [0.32], pulse: false,
    emit: [{ kind: "spark", colors: GOLD, from: "hero", rate: 60, size: [2, 5], speed: [120, 380], life: [0.8, 1.6] }, { kind: "glyph", glyph: ["✨"], from: "everywhere", rate: 6, size: [18, 34], speed: [0, 20], life: [1, 1.8] }],
    sound: ["growl", "fanfare"] } },
  { id: "s:cosmicrose", az: "Kosmik Qızılgül", en: "Cosmic Rose", scene: { bg: "space", hero: "🌹", move: "grow", glow: "#FF4F7B", rays: true, rings: [0.4],
    emit: [{ kind: "petal", colors: ["#E8173F", "#FF4F6E", "#B80F33"], from: "hero", rate: 28, size: [8, 16], speed: [60, 220], gravity: 40, life: [1.4, 2.4] }, { kind: "star", colors: COSMIC, from: "everywhere", rate: 16, size: [1.5, 4], speed: [0, 10], life: [0.6, 1.4] }],
    sound: ["sparkle", "chime"] } },
  { id: "s:ufo", az: "Kosmik UFO", en: "Space UFO", scene: { bg: "space", hero: "🛸", move: "hover", glow: "#7FFFD4", beam: true, rings: [0.45],
    second: { glyph: "👽", move: "rise", size: 0.16, delay: 0.42 },
    emit: [{ kind: "star", colors: COSMIC, from: "everywhere", rate: 18, size: [1.5, 4], speed: [0, 10], life: [0.6, 1.4] }, { kind: "spark", colors: ["#7FFFD4", "#B6FFF0", "#FFFFFF"], from: "hero", rate: 20, size: [2, 4], speed: [40, 160], life: [0.6, 1.2] }],
    sound: ["sparkle", "boing", "chime"] } },
  { id: "s:guardian", az: "Qəyyum", en: "Guardian", scene: { bg: "gold", hero: "🛡️", move: "drop", glow: "#FFD24D", rays: true, rings: [0.34, 0.42], shake: [0.34],
    emit: [{ kind: "spark", colors: GOLD, from: "hero", rate: 50, size: [2, 5], speed: [100, 340], life: [0.8, 1.6] }, { kind: "glyph", glyph: ["✨", "⭐"], from: "everywhere", rate: 5, size: [16, 30], speed: [0, 20], life: [1, 1.8] }],
    sound: ["drum", "fanfare"] } },
  { id: "s:dragon", az: "Əjdaha Alovu", en: "Dragon Flame", scene: { bg: "fire", hero: "🐉", move: "fly", size: 0.5, glow: "#FF6A1F", shake: [0.45, 0.6],
    emit: [{ kind: "ember", colors: FIRE, from: "hero", rate: 90, size: [3, 9], speed: [80, 260], gravity: -60, life: [0.6, 1.3] }, { kind: "ember", colors: FIRE, from: "bottom", rate: 50, size: [4, 12], speed: [120, 320], gravity: -40, life: [0.8, 1.6] }],
    sound: ["growl", "fizz", "drum"] } },
  { id: "s:falcon", az: "İldırım Şahini", en: "Thunder Falcon", scene: { bg: "storm", hero: "🦅", move: "fly", size: 0.46, glow: "#5BC8FF", lightning: 2.2, shake: [0.3, 0.62],
    emit: [{ kind: "spark", colors: BLUE, from: "hero", rate: 70, size: [2, 5], speed: [60, 240], life: [0.5, 1.1] }],
    sound: ["buzz", "drum", "sparkle"] } },
  { id: "s:kangaroo", az: "Kenquru", en: "Kangaroo", scene: { bg: "sunset", hero: "🦘", move: "hop", size: 0.36, glow: "#FFB347",
    emit: [{ kind: "glyph", glyph: ["⭐", "✨"], from: "hero", rate: 14, size: [14, 26], speed: [10, 60], gravity: 30, life: [0.8, 1.4] }, { kind: "dust", colors: ["#E8C79A", "#D9A86C"], from: "hero", rate: 20, size: [4, 10], speed: [20, 80], life: [0.5, 1] }],
    sound: ["boing", "boing", "fanfare"] } },
  { id: "s:sword", az: "Fırtına Qılıncı", en: "Storm Sword", scene: { bg: "storm", hero: "🗡️", fallback: "⚔️", move: "drop", size: 0.5, glow: "#8FD3FF", lightning: 1.6, rings: [0.4, 0.48, 0.56], shake: [0.4], cracks: 0.4,
    emit: [{ kind: "spark", colors: BLUE, from: "hero", rate: 50, size: [2, 5], speed: [100, 360], life: [0.5, 1.1] }],
    sound: ["buzz", "drum", "clink"] } },
  { id: "s:loveair", az: "Havada Sevgi", en: "Love in the Air", scene: { bg: "love", hero: "💖", move: "grow", glow: "#FF5C93", pulse: true, rings: [0.35, 0.55, 0.75],
    emit: [{ kind: "glyph", glyph: ["🎈", "💕", "💗"], from: "bottom", rate: 9, size: [26, 48], speed: [90, 180], gravity: -10, life: [2.5, 3.5] }, { kind: "glyph", glyph: ["❤️", "💞"], from: "top", rate: 10, size: [16, 30], speed: [60, 140], gravity: 30, life: [2, 3] }],
    sound: ["heartbeat", "chime", "kiss"] } },
  { id: "s:lionfriend", az: "Balaca Şir və Dostu", en: "Little Lion & Friend", scene: { bg: "love", hero: "🦁", move: "rise", size: 0.32, glow: "#FFC2D9",
    second: { glyph: "🐰", move: "rise", size: 0.3, delay: 0.12 },
    emit: [{ kind: "glyph", glyph: ["💕", "💖", "✨"], from: "hero", rate: 10, size: [18, 32], speed: [30, 110], gravity: -20, life: [1.2, 2] }],
    sound: ["pop", "kiss", "chime"] } },
  { id: "s:cosmiccat", az: "Kosmik Pişik", en: "Cosmic Cat", scene: { bg: "space", hero: "🐱", move: "rise", glow: "#B07BFF", rays: true,
    second: { glyph: "🎁", move: "grow", size: 0.18, delay: 0.3 },
    emit: [{ kind: "glyph", glyph: ["💜", "💖"], from: "hero", rate: 8, size: [16, 30], speed: [30, 90], gravity: -20, life: [1.4, 2.2] }, { kind: "star", colors: COSMIC, from: "everywhere", rate: 18, size: [1.5, 4], speed: [0, 10], life: [0.6, 1.4] }],
    sound: ["cat", "sparkle"] } },
  { id: "s:kitten", az: "Çəmənlikdə Pişik Balası", en: "Meadow Kitten", scene: { bg: "meadow", hero: "🐈", move: "hop", size: 0.32, glow: "#FFF1A8",
    emit: [{ kind: "glyph", glyph: ["🌼", "🌸"], from: "top", rate: 9, size: [16, 28], speed: [30, 80], gravity: 20, life: [2.5, 3.5] }, { kind: "glyph", glyph: ["🦋"], from: "sides", rate: 2.5, size: [22, 34], speed: [60, 120], life: [2.5, 3.5] }],
    sound: ["cat", "bird", "chime"] } },
  { id: "s:phoenix", az: "Alov Feniksi", en: "Fire Phoenix", scene: { bg: "fire", hero: "🐦‍🔥", fallback: "🦅", move: "rise", size: 0.48, glow: "#FF8A1F", rays: true, rings: [0.4],
    emit: [{ kind: "ember", colors: FIRE, from: "hero", rate: 100, size: [3, 10], speed: [100, 320], gravity: -80, life: [0.6, 1.4] }, { kind: "ember", colors: FIRE, from: "bottom", rate: 40, size: [4, 12], speed: [120, 300], gravity: -40, life: [0.8, 1.6] }],
    sound: ["fizz", "fanfare"] } },
  { id: "s:timewheel", az: "Zaman Çarxı", en: "Time Wheel", scene: { bg: "gold", hero: "⏳", move: "grow", size: 0.3, glow: "#FFB020", wheel: true, rings: [0.5],
    emit: [{ kind: "spark", colors: FIRE.concat(GOLD), from: "hero", rate: 70, size: [2, 5], speed: [160, 420], life: [0.6, 1.2] }],
    sound: ["clink", "chime", "fanfare"] } },
  { id: "s:paradise", az: "Cənnət Quşu", en: "Bird of Paradise", scene: { bg: "sunset", hero: "🦚", move: "flyBack", size: 0.44, glow: "#7CFFB2",
    emit: [{ kind: "spark", colors: ["#FF5C93", "#FFD84D", "#5BD1FF", "#9BFF6B", "#C38BFF"], from: "hero", rate: 110, size: [3, 7], speed: [20, 90], life: [0.8, 1.6] }, { kind: "glyph", glyph: ["🌺", "🌸"], from: "top", rate: 5, size: [16, 26], speed: [30, 70], gravity: 20, life: [2.5, 3.5] }],
    sound: ["bird", "sparkle"] } },
  { id: "s:gorilla", az: "Nəhəng Qorilla", en: "Giant Gorilla", scene: { bg: "jungle", hero: "🦍", move: "drop", size: 0.5, glow: "#9BFF6B", pulse: true, rings: [0.3, 0.5, 0.62], shake: [0.3, 0.5, 0.62], cracks: 0.3,
    emit: [{ kind: "dust", colors: ["#9C8B70", "#7A6B55", "#BFAF92"], from: "bottom", rate: 40, size: [8, 22], speed: [40, 160], gravity: 30, life: [0.8, 1.6] }],
    sound: ["drum", "growl", "drum"] } },
  { id: "s:whales", az: "Balina Yağışı", en: "Whale Rain", scene: { bg: "sea", hero: "🐋", move: "swim", size: 0.5, glow: "#7FDBFF", rays: true,
    second: { glyph: "🐳", move: "flyBack", size: 0.26, delay: 0.25 },
    emit: [{ kind: "bubble", colors: ["#DFF6FF"], from: "bottom", rate: 26, size: [4, 14], speed: [60, 160], gravity: -20, life: [2, 3] }, { kind: "bubble", colors: ["#DFF6FF"], from: "hero", rate: 14, size: [3, 9], speed: [20, 70], gravity: -40, life: [1, 2] }],
    sound: ["fizz", "chime"] } },
];

export const SUPER_BY_ID = new Map(SUPER_GIFTS.map((gift) => [gift.id, gift]));
export const SUPER_LIST: [string, number][] = SUPER_GIFTS.map((gift) => [gift.id, SUPER_PRICE]);
export const isSuper = (id: string) => SUPER_BY_ID.has(id);
