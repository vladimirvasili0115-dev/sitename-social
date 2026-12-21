// Butterfly swarms of the animation market (paket-RX): each one is an entrance effect of its own, 3000 crystals for 7 days.
// The effect name is the WingsV2 scene name; "bflies" (paket-RW) is the pink swarm sold first and plays the "bf_pink" scene.
// Names follow the colour and the shape the swarm flies in: a ring, a heart, a whirl, a firework (burst) or a rain.
export type SwarmShape = "ring" | "heart" | "whirl" | "burst" | "rain";
export type Swarm = { key: string; emoji: string; colour: Record<string, string>; shape: SwarmShape; tint: [string, string] };

const c = (az: string, en: string, ru: string, tr: string, ka: string) => ({ az, en, ru, tr, ka });

export const SWARMS: Swarm[] = [
  { key: "sw_bfly", emoji: "🦋", colour: c("Rəngarəng", "Colourful", "Разноцветные", "Rengarenk", "ფერადი"), shape: "ring", tint: ["#7c3aed", "#1e1b4b"] },
  { key: "bf_red", emoji: "❤️", colour: c("Qırmızı", "Red", "Красные", "Kırmızı", "წითელი"), shape: "heart", tint: ["#dc2626", "#450a0a"] },
  { key: "bf_purple", emoji: "💜", colour: c("Bənövşəyi", "Purple", "Фиолетовые", "Mor", "იისფერი"), shape: "whirl", tint: ["#7e22ce", "#2e1065"] },
  { key: "bf_gold", emoji: "✨", colour: c("Qızılı", "Golden", "Золотые", "Altın", "ოქროსფერი"), shape: "burst", tint: ["#ca8a04", "#422006"] },
  { key: "bf_blue", emoji: "💙", colour: c("Mavi", "Blue", "Синие", "Mavi", "ლურჯი"), shape: "rain", tint: ["#2563eb", "#172554"] },
  { key: "bf_teal", emoji: "🩵", colour: c("Firuzəyi", "Turquoise", "Бирюзовые", "Turkuaz", "ფირუზისფერი"), shape: "whirl", tint: ["#0d9488", "#042f2e"] },
  { key: "bf_green", emoji: "💚", colour: c("Zümrüd", "Emerald", "Изумрудные", "Zümrüt", "ზურმუხტისფერი"), shape: "ring", tint: ["#059669", "#022c22"] },
  { key: "bf_silver", emoji: "🤍", colour: c("Gümüş", "Silver", "Серебряные", "Gümüş", "ვერცხლისფერი"), shape: "rain", tint: ["#64748b", "#0f172a"] },
  { key: "bf_rose", emoji: "🌹", colour: c("Rose-gold", "Rose-gold", "Розово-золотые", "Rose-gold", "ვარდისფერ-ოქროსფერი"), shape: "heart", tint: ["#e11d48", "#4c0519"] },
  { key: "bf_coral", emoji: "🧡", colour: c("Mərcan", "Coral", "Коралловые", "Mercan", "მარჯნისფერი"), shape: "burst", tint: ["#ea580c", "#431407"] },
  { key: "bf_lilac", emoji: "🪻", colour: c("Lila", "Lilac", "Сиреневые", "Leylak", "იასამნისფერი"), shape: "rain", tint: ["#a855f7", "#3b0764"] },
  { key: "bf_black", emoji: "🖤", colour: c("Qara-qızılı", "Black-gold", "Чёрно-золотые", "Siyah-altın", "შავ-ოქროსფერი"), shape: "whirl", tint: ["#a16207", "#0c0a09"] },
  { key: "bf_fuchsia", emoji: "💗", colour: c("Fuksiya", "Fuchsia", "Цвета фуксии", "Fuşya", "ფუქსიისფერი"), shape: "heart", tint: ["#c026d3", "#4a044e"] },
  { key: "bf_rainbow", emoji: "🌈", colour: c("Göy qurşağı", "Rainbow", "Радужные", "Gökkuşağı", "ცისარტყელისფერი"), shape: "burst", tint: ["#db2777", "#1e3a8a"] },
  { key: "bf_white", emoji: "🤍", colour: c("Ağ", "White", "Белые", "Beyaz", "თეთრი"), shape: "ring", tint: ["#94a3b8", "#1e293b"] },
];

const shapeWord: Record<string, Record<SwarmShape, string>> = {
  az: { ring: "kəpənək dairəsi", heart: "kəpənək ürəyi", whirl: "kəpənək burulğanı", burst: "kəpənək fişəngi", rain: "kəpənək yağışı" },
  en: { ring: "butterfly ring", heart: "butterfly heart", whirl: "butterfly whirl", burst: "butterfly firework", rain: "butterfly rain" },
  ru: { ring: "бабочки — кольцо", heart: "бабочки — сердце", whirl: "бабочки — вихрь", burst: "бабочки — салют", rain: "бабочки — дождь" },
  tr: { ring: "kelebek halkası", heart: "kelebek kalbi", whirl: "kelebek girdabı", burst: "kelebek havai fişeği", rain: "kelebek yağmuru" },
  ka: { ring: "პეპლების რკალი", heart: "პეპლების გული", whirl: "პეპლების გრიგალი", burst: "პეპლების ფეიერვერკი", rain: "პეპლების წვიმა" },
};

export const swarmName = (swarm: Swarm, locale: string) => {
  const lang = shapeWord[locale] ? locale : "en";
  return `${swarm.colour[lang] ?? swarm.colour.en} ${shapeWord[lang][swarm.shape]}`;
};

const SWARM_KEYS = new Set(SWARMS.map((swarm) => swarm.key));
// Is this effect name a butterfly swarm (the pink "bflies" included)?
export const isSwarmEffect = (effect: string | null | undefined): effect is string => effect === "bflies" || (!!effect && SWARM_KEYS.has(effect));
// The WingsV2 scene an effect name plays.
export const swarmScene = (effect: string) => (effect === "bflies" ? "bf_pink" : effect);
