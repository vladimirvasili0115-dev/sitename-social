// Butulka v2 gift catalog. The prices here must stay the same as bottle2_gift_prices in the SQL (paket-PA);
// the server charges its own price, this list only draws the shop.
export type Gift2Tab = "standard" | "premium" | "new";
export type Gift2 = { id: string; emoji: string; price: number; tab: Gift2Tab };

const list: [string, number, Gift2Tab][] = [
  // Standard: small everyday gifts, 1–9 hearts
  ["🌹", 1, "standard"], ["🌷", 1, "standard"], ["🌸", 1, "standard"], ["🌼", 1, "standard"], ["🍀", 1, "standard"],
  ["🍓", 1, "standard"], ["🍒", 1, "standard"], ["🍎", 1, "standard"], ["🍋", 1, "standard"], ["🍭", 1, "standard"],
  ["🍬", 1, "standard"], ["☕", 1, "standard"], ["🍵", 1, "standard"], ["💋", 1, "standard"], ["💌", 1, "standard"],
  ["⭐", 1, "standard"], ["🔥", 1, "standard"], ["🎵", 1, "standard"], ["🎀", 1, "standard"], ["🍫", 2, "standard"],
  ["🍦", 2, "standard"], ["🧁", 2, "standard"], ["🍷", 2, "standard"], ["🍸", 2, "standard"], ["🍹", 2, "standard"],
  ["🍺", 2, "standard"], ["🎁", 2, "standard"], ["🎉", 2, "standard"], ["💖", 2, "standard"], ["🦋", 2, "standard"],
  ["🍰", 3, "standard"], ["🥂", 3, "standard"], ["💐", 3, "standard"], ["🧸", 3, "standard"], ["🎸", 3, "standard"],
  ["🍾", 5, "standard"], ["🎂", 5, "standard"], ["👑", 9, "standard"], ["💍", 9, "standard"],
  // Standard, added in stage 2 (paket-PB): 80 standard gifts in all
  ["🌺", 1, "standard"], ["🌙", 1, "standard"], ["🍅", 1, "standard"], ["🍔", 1, "standard"], ["🍟", 1, "standard"],
  ["🍧", 1, "standard"], ["🍨", 1, "standard"], ["🍮", 1, "standard"], ["🍶", 1, "standard"], ["🧋", 1, "standard"],
  ["🧃", 1, "standard"], ["🥤", 1, "standard"], ["🎊", 1, "standard"], ["🎲", 1, "standard"], ["🎯", 1, "standard"],
  ["🃏", 1, "standard"], ["🕶", 1, "standard"], ["👠", 1, "standard"], ["👒", 1, "standard"], ["🧣", 1, "standard"],
  ["😘", 1, "standard"], ["😍", 1, "standard"], ["🥰", 1, "standard"], ["🤩", 1, "standard"], ["😎", 1, "standard"],
  ["🐸", 1, "standard"], ["🍯", 2, "standard"], ["🥃", 2, "standard"], ["💕", 2, "standard"], ["💘", 2, "standard"],
  ["💝", 2, "standard"], ["💞", 2, "standard"], ["💙", 2, "standard"], ["💚", 2, "standard"], ["💛", 2, "standard"],
  ["💜", 2, "standard"], ["🖤", 2, "standard"], ["🧡", 2, "standard"], ["🎤", 3, "standard"], ["🎧", 3, "standard"],
  ["🎮", 3, "standard"],
  // Premium: big gifts, 20–3000 hearts (43 in all)
  ["🐰", 20, "premium"], ["🦄", 20, "premium"], ["🐼", 30, "premium"], ["🐻", 30, "premium"], ["🐯", 50, "premium"],
  ["🦊", 50, "premium"], ["🐱", 50, "premium"], ["🐧", 50, "premium"], ["🦁", 100, "premium"], ["🦢", 100, "premium"],
  ["🦚", 200, "premium"], ["🦉", 200, "premium"], ["🐎", 250, "premium"], ["🦌", 250, "premium"], ["🚗", 400, "premium"],
  ["🚙", 400, "premium"], ["🏍", 500, "premium"], ["🚜", 500, "premium"], ["🛸", 700, "premium"], ["🎠", 700, "premium"],
  ["🎡", 800, "premium"], ["🎪", 800, "premium"], ["🚁", 900, "premium"], ["✈", 900, "premium"], ["🏰", 1200, "premium"],
  ["🗼", 1200, "premium"], ["🏠", 1400, "premium"], ["🛍", 1400, "premium"], ["💎", 1500, "premium"], ["💰", 1500, "premium"],
  ["🪙", 1600, "premium"], ["🧞", 1600, "premium"], ["👸", 1800, "premium"], ["🤴", 1800, "premium"], ["🗿", 2000, "premium"],
  ["🧜", 2000, "premium"], ["🧝", 2200, "premium"], ["🧙", 2200, "premium"], ["🐍", 2400, "premium"], ["🌌", 2500, "premium"],
  ["🌠", 2700, "premium"], ["🏆", 3000, "premium"], ["🎖", 3000, "premium"],
  // New: the latest gifts, 2–3 hearts
  ["🪭", 2, "new"], ["🩷", 2, "new"], ["🩵", 2, "new"], ["🪁", 2, "new"], ["🫖", 3, "new"], ["🪇", 3, "new"], ["🧿", 3, "new"], ["🦜", 3, "new"],
];

// The id is the emoji's code points (the same as its picture's file name in /public/gifts).
export const giftId = (emoji: string) => Array.from(emoji).map((char) => char.codePointAt(0)!.toString(16)).filter((hex) => hex !== "fe0f").join("-");
export const giftSrc = (id: string) => `/gifts/${id}.webp`;
export const GIFTS2: Gift2[] = list.map(([emoji, price, tab]) => ({ id: giftId(emoji), emoji, price, tab }));
export const giftById = (id: string) => GIFTS2.find((gift) => gift.id === id) ?? null;
