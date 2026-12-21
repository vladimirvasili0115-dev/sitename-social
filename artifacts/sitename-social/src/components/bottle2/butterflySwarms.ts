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

// Wings of the animation market (paket-RY): butterfly wings (bm_*) and stained-glass wings (bw_*) open behind the photo on entrance.
// Each one is an effect of its own, 3000 crystals for 7 days; the effect name is the WingsV2 scene name.
export type Wing = { key: string; group: "butterfly" | "glass" | "feather" | "shower" | "wolf" | "angel" | "classic" | "flag" | "flagfeather" | "skull" | "crown"; emoji: string; name: Record<string, string>; tint: [string, string]; whole?: boolean };
const n = (az: string, en: string, ru: string, tr: string, ka: string) => ({ az, en, ru, tr, ka });
const bm = (i: string, emoji: string, name: Record<string, string>, tint: [string, string]): Wing => ({ key: `bm_${i}`, group: "butterfly", emoji, name, tint });
const bw = (i: string, name: Record<string, string>, tint: [string, string]): Wing => ({ key: `bw_${i}`, group: "glass", emoji: "🦋", name, tint });
// paket-SC: the name is the whole name; drawn whole (no gap) at 55% of the zip size. "lw_*" are the classic wings of legacy-wings.js.
const whole = (key: string, group: Wing["group"], emoji: string, name: Record<string, string>, tint: [string, string]): Wing => ({ key, group, emoji, name, tint, whole: true });
const wf = (i: string, name: Record<string, string>, tint: [string, string]): Wing => ({ key: `wf_${i}`, group: "wolf", emoji: "🐺", name, tint });
const fl = (i: string, emoji: string, name: Record<string, string>, tint: [string, string]): Wing => ({ key: `fl_${i}`, group: "shower", emoji, name, tint });
const ag = (i: string, emoji: string, name: Record<string, string>, tint: [string, string]): Wing => ({ key: `ag_${i}`, group: "feather", emoji, name, tint });

export const WINGS: Wing[] = [
  bm("01", "🤍", n("Ağ inci", "White pearl", "Белая жемчужина", "Beyaz inci", "თეთრი მარგალიტი"), ["#94a3b8", "#1e293b"]),
  bm("02", "🖤", n("Qara gecə", "Black night", "Чёрная ночь", "Kara gece", "შავი ღამე"), ["#4b5563", "#030712"]),
  bm("03", "💚", n("Yaşıl zümrüd", "Green emerald", "Зелёный изумруд", "Yeşil zümrüt", "მწვანე ზურმუხტი"), ["#16a34a", "#052e16"]),
  bm("04", "🌈", n("Rəngarəng", "Colourful", "Разноцветные", "Rengarenk", "ფერადი"), ["#db2777", "#1e3a8a"]),
  bm("05", "❤️", n("Qırmızı alov", "Red flame", "Красное пламя", "Kırmızı alev", "წითელი ალი"), ["#dc2626", "#450a0a"]),
  bm("06", "💙", n("Mavi səma", "Blue sky", "Голубое небо", "Mavi gökyüzü", "ცისფერი ცა"), ["#2563eb", "#172554"]),
  bm("07", "💜", n("Bənövşəyi ametist", "Purple amethyst", "Фиолетовый аметист", "Mor ametist", "იისფერი ამეთვისტო"), ["#7e22ce", "#2e1065"]),
  bm("08", "🌸", n("Çəhrayı sakura", "Pink sakura", "Розовая сакура", "Pembe sakura", "ვარდისფერი საკურა"), ["#db2777", "#500724"]),
  bm("09", "💛", n("Qızılı günəş", "Golden sun", "Золотое солнце", "Altın güneş", "ოქროს მზე"), ["#ca8a04", "#422006"]),
  bm("10", "🩶", n("Gümüş ay", "Silver moon", "Серебряная луна", "Gümüş ay", "ვერცხლის მთვარე"), ["#64748b", "#0f172a"]),
  bm("11", "🧡", n("Narıncı monarx", "Orange monarch", "Оранжевый монарх", "Turuncu monark", "ნარინჯისფერი მონარქი"), ["#ea580c", "#431407"]),
  bm("12", "🍋", n("Sarı limon", "Lemon yellow", "Лимонные", "Limon sarısı", "ლიმონისფერი"), ["#ca8a04", "#3f3f05"]),
  bm("13", "🩵", n("Firuzəyi dəniz", "Turquoise sea", "Бирюзовое море", "Turkuaz deniz", "ფირუზისფერი ზღვა"), ["#0d9488", "#042f2e"]),
  bm("14", "✨", n("Qara-qızıl", "Black-gold", "Чёрно-золотые", "Siyah-altın", "შავ-ოქროსფერი"), ["#a16207", "#0c0a09"]),
  bm("15", "🤍", n("Ağ-qara", "White-black", "Бело-чёрные", "Beyaz-siyah", "თეთრ-შავი"), ["#6b7280", "#111827"]),
  bw("01", n("Mavi Morfo", "Blue Morpho", "Голубой морфо", "Mavi Morfo", "ცისფერი მორფო"), ["#2563eb", "#0c1a4b"]),
  bw("02", n("Çəhrayı Kristal", "Pink Crystal", "Розовый кристалл", "Pembe Kristal", "ვარდისფერი კრისტალი"), ["#ec4899", "#500724"]),
  bw("03", n("Zümrüd-Qızıl", "Emerald-Gold", "Изумрудно-золотые", "Zümrüt-Altın", "ზურმუხტ-ოქროსფერი"), ["#059669", "#3f2a05"]),
  bw("04", n("Monarx", "Monarch", "Монарх", "Monark", "მონარქი"), ["#ea580c", "#1c0a03"]),
  bw("05", n("Ay Işığı", "Moonlight", "Лунный свет", "Ay Işığı", "მთვარის შუქი"), ["#818cf8", "#111827"]),
  bw("06", n("Qırmızı Qızılgül", "Red Rose", "Красная роза", "Kırmızı Gül", "წითელი ვარდი"), ["#e11d48", "#4c0519"]),
  bw("07", n("Buz Qar", "Ice Snow", "Ледяной снег", "Buz Kar", "ყინულოვანი თოვლი"), ["#38bdf8", "#0c4a6e"]),
  bw("08", n("Kosmos", "Cosmos", "Космос", "Kozmos", "კოსმოსი"), ["#6d28d9", "#020617"]),
  bw("09", n("Opal İnci", "Opal Pearl", "Опаловая жемчужина", "Opal İnci", "ოპალის მარგალიტი"), ["#a5b4fc", "#312e81"]),
  bw("10", n("Qara Qızıl", "Black Gold", "Чёрное золото", "Kara Altın", "შავი ოქრო"), ["#a16207", "#0c0a09"]),
  bw("11", n("Dəniz İncisi", "Sea Pearl", "Морская жемчужина", "Deniz İncisi", "ზღვის მარგალიტი"), ["#14b8a6", "#083344"]),
  bw("12", n("Gün Batımı", "Sunset", "Закат", "Gün Batımı", "მზის ჩასვლა"), ["#f97316", "#4c0519"]),
  bw("13", n("Göy Qurşağı", "Rainbow", "Радуга", "Gökkuşağı", "ცისარტყელა"), ["#db2777", "#1e3a8a"]),
  bw("14", n("Sapfir-Gümüş", "Sapphire-Silver", "Сапфирово-серебряные", "Safir-Gümüş", "საფირონ-ვერცხლისფერი"), ["#1d4ed8", "#334155"]),
  bw("15", n("Çəhrayı Krujeva", "Pink Lace", "Розовое кружево", "Pembe Dantel", "ვარდისფერი მაქმანი"), ["#f472b6", "#500724"]),
  bw("16", n("Yeşim Qotaz", "Jade Tassel", "Нефритовая кисть", "Yeşim Püskül", "ნეფრიტის ფოჩი"), ["#10b981", "#022c22"]),
  // paket-SC (the Armenian feather wings are left out on purpose)
  whole("sw_gold", "angel", "👼", n("Qızılı mələk qanadı", "Golden angel wings", "Золотые крылья ангела", "Altın melek kanatları", "ოქროს ანგელოზის ფრთები"), ["#ca8a04", "#3f2a05"]),
  whole("sw_silver", "angel", "🤍", n("Gümüş mələk qanadı", "Silver angel wings", "Серебряные крылья ангела", "Gümüş melek kanatları", "ვერცხლის ანგელოზის ფრთები"), ["#64748b", "#0f172a"]),
  whole("sw_diamond", "angel", "💎", n("Almaz qanad", "Diamond wings", "Алмазные крылья", "Elmas kanatlar", "ალმასის ფრთები"), ["#38bdf8", "#0c4a6e"]),
  whole("sw_redfire", "angel", "🔥", n("Qırmızı alov qanadı", "Red fire wings", "Крылья красного пламени", "Kırmızı alev kanatları", "წითელი ალის ფრთები"), ["#dc2626", "#450a0a"]),
  whole("sw_blueice", "angel", "🧊", n("Mavi buz qanadı", "Blue ice wings", "Крылья синего льда", "Mavi buz kanatları", "ლურჯი ყინულის ფრთები"), ["#0ea5e9", "#082f49"]),
  whole("sw_purple", "angel", "🔮", n("Bənövşəyi sehrli qanad", "Purple magic wings", "Фиолетовые волшебные крылья", "Mor sihirli kanatlar", "იისფერი ჯადოსნური ფრთები"), ["#7e22ce", "#2e1065"]),
  whole("sw_blackking", "angel", "🖤", n("Qara kral qanadı", "Black king wings", "Крылья чёрного короля", "Kara kral kanatları", "შავი მეფის ფრთები"), ["#4b5563", "#030712"]),
  whole("sw_rainbow", "angel", "🌈", n("Göy qurşağı qanadı", "Rainbow wings", "Радужные крылья", "Gökkuşağı kanatları", "ცისარტყელას ფრთები"), ["#db2777", "#1e3a8a"]),
  whole("sw_crystal", "angel", "✨", n("Kristal qanad", "Crystal wings", "Хрустальные крылья", "Kristal kanatlar", "კრისტალის ფრთები"), ["#a5b4fc", "#312e81"]),
  whole("sw_legend", "angel", "👑", n("Əfsanəvi VIP qanad", "Legendary VIP wings", "Легендарные VIP-крылья", "Efsanevi VIP kanatlar", "ლეგენდარული VIP ფრთები"), ["#f59e0b", "#3b0764"]),
  whole("lw_fire", "classic", "🔥", n("Alovlu qara qanad", "Flaming black wings", "Пылающие чёрные крылья", "Alevli siyah kanatlar", "ცეცხლოვანი შავი ფრთები"), ["#ea580c", "#0c0a09"]),
  whole("lw_red", "classic", "🌹", n("Qırmızı qızılgül qanadı", "Red rose wings", "Крылья красной розы", "Kırmızı gül kanatları", "წითელი ვარდის ფრთები"), ["#dc2626", "#450a0a"]),
  whole("lw_pink", "classic", "💗", n("Çəhrayı ürək qanadı", "Pink heart wings", "Крылья розового сердца", "Pembe kalp kanatları", "ვარდისფერი გულის ფრთები"), ["#ec4899", "#500724"]),
  whole("lw_green", "classic", "🍀", n("Yaşıl yonca qanadı", "Green clover wings", "Крылья зелёного клевера", "Yeşil yonca kanatları", "მწვანე სამყურას ფრთები"), ["#16a34a", "#052e16"]),
  whole("lw_blue", "classic", "❄️", n("Göy qar qanadı", "Blue snow wings", "Крылья голубого снега", "Mavi kar kanatları", "ლურჯი თოვლის ფრთები"), ["#2563eb", "#172554"]),
  whole("lw_white", "classic", "🕊️", n("Ağ mələk qanadı", "White angel wings", "Крылья белого ангела", "Beyaz melek kanatları", "თეთრი ანგელოზის ფრთები"), ["#94a3b8", "#1e293b"]),
  whole("lw_fairy", "classic", "🧚", n("Peri qanadı", "Fairy wings", "Крылья феи", "Peri kanatları", "ფერიის ფრთები"), ["#c084fc", "#1e3a8a"]),
  whole("lw_jet", "classic", "🖤", n("Zil qara qanad", "Jet black wings", "Угольно-чёрные крылья", "Simsiyah kanatlar", "ნახშირისფერი შავი ფრთები"), ["#374151", "#000000"]),
  whole("fg_az", "flag", "🇦🇿", n("Azərbaycan bayraq qanadı", "Azerbaijan flag wings", "Крылья-флаг: Азербайджан", "Azerbaycan bayrak kanatları", "აზერბაიჯანი — დროშის ფრთები"), ["#0ea5e9", "#14532d"]),
  whole("fg_ge", "flag", "🇬🇪", n("Gürcüstan bayraq qanadı", "Georgia flag wings", "Крылья-флаг: Грузия", "Gürcistan bayrak kanatları", "საქართველო — დროშის ფრთები"), ["#dc2626", "#1f2937"]),
  whole("fg_tj", "flag", "🇹🇯", n("Tacikistan bayraq qanadı", "Tajikistan flag wings", "Крылья-флаг: Таджикистан", "Tacikistan bayrak kanatları", "ტაჯიკეთი — დროშის ფრთები"), ["#dc2626", "#14532d"]),
  whole("fg_uz", "flag", "🇺🇿", n("Özbəkistan bayraq qanadı", "Uzbekistan flag wings", "Крылья-флаг: Узбекистан", "Özbekistan bayrak kanatları", "უზბეკეთი — დროშის ფრთები"), ["#0891b2", "#14532d"]),
  whole("fg_ru", "flag", "🇷🇺", n("Rusiya bayraq qanadı", "Russia flag wings", "Крылья-флаг: Россия", "Rusya bayrak kanatları", "რუსეთი — დროშის ფრთები"), ["#2563eb", "#7f1d1d"]),
  whole("fg_tr", "flag", "🇹🇷", n("Türkiyə bayraq qanadı", "Türkiye flag wings", "Крылья-флаг: Турция", "Türkiye bayrak kanatları", "თურქეთი — დროშის ფრთები"), ["#dc2626", "#450a0a"]),
  whole("fg_il", "flag", "🇮🇱", n("İsrail bayraq qanadı", "Israel flag wings", "Крылья-флаг: Израиль", "İsrail bayrak kanatları", "ისრაელი — დროშის ფრთები"), ["#2563eb", "#172554"]),
  whole("fg_it", "flag", "🇮🇹", n("İtaliya bayraq qanadı", "Italy flag wings", "Крылья-флаг: Италия", "İtalya bayrak kanatları", "იტალია — დროშის ფრთები"), ["#16a34a", "#7f1d1d"]),
  whole("fg_ua", "flag", "🇺🇦", n("Ukrayna bayraq qanadı", "Ukraine flag wings", "Крылья-флаг: Украина", "Ukrayna bayrak kanatları", "უკრაინა — დროშის ფრთები"), ["#2563eb", "#a16207"]),
  whole("fg_kz", "flag", "🇰🇿", n("Qazaxıstan bayraq qanadı", "Kazakhstan flag wings", "Крылья-флаг: Казахстан", "Kazakistan bayrak kanatları", "ყაზახეთი — დროშის ფრთები"), ["#06b6d4", "#0c4a6e"]),
  whole("fg_de", "flag", "🇩🇪", n("Almaniya bayraq qanadı", "Germany flag wings", "Крылья-флаг: Германия", "Almanya bayrak kanatları", "გერმანია — დროშის ფრთები"), ["#b91c1c", "#0c0a09"]),
  whole("fg_il_ge", "flag", "🇮🇱🇬🇪", n("İsrail + Gürcüstan bayraq qanadı", "Israel + Georgia flag wings", "Крылья-флаг: Израиль + Грузия", "İsrail + Gürcistan bayrak kanatları", "ისრაელი + საქართველო — დროშის ფრთები"), ["#2563eb", "#172554"]),
  whole("fg_it_ge", "flag", "🇮🇹🇬🇪", n("İtaliya + Gürcüstan bayraq qanadı", "Italy + Georgia flag wings", "Крылья-флаг: Италия + Грузия", "İtalya + Gürcistan bayrak kanatları", "იტალია + საქართველო — დროშის ფრთები"), ["#16a34a", "#7f1d1d"]),
  whole("fn_tr", "flagfeather", "🇹🇷", n("Türkiyə lələk qanadı", "Türkiye feather wings", "Перьевые крылья: Турция", "Türkiye tüy kanatları", "თურქეთი — ბუმბულის ფრთები"), ["#dc2626", "#450a0a"]),
  whole("fn_az", "flagfeather", "🇦🇿", n("Azərbaycan lələk qanadı", "Azerbaijan feather wings", "Перьевые крылья: Азербайджан", "Azerbaycan tüy kanatları", "აზერბაიჯანი — ბუმბულის ფრთები"), ["#0ea5e9", "#14532d"]),
  whole("fn_ru", "flagfeather", "🇷🇺", n("Rusiya lələk qanadı", "Russia feather wings", "Перьевые крылья: Россия", "Rusya tüy kanatları", "რუსეთი — ბუმბულის ფრთები"), ["#2563eb", "#7f1d1d"]),
  whole("fn_ge", "flagfeather", "🇬🇪", n("Gürcüstan lələk qanadı", "Georgia feather wings", "Перьевые крылья: Грузия", "Gürcistan tüy kanatları", "საქართველო — ბუმბულის ფრთები"), ["#dc2626", "#1f2937"]),
  whole("fn_tj", "flagfeather", "🇹🇯", n("Tacikistan lələk qanadı", "Tajikistan feather wings", "Перьевые крылья: Таджикистан", "Tacikistan tüy kanatları", "ტაჯიკეთი — ბუმბულის ფრთები"), ["#dc2626", "#14532d"]),
  whole("fn_uz", "flagfeather", "🇺🇿", n("Özbəkistan lələk qanadı", "Uzbekistan feather wings", "Перьевые крылья: Узбекистан", "Özbekistan tüy kanatları", "უზბეკეთი — ბუმბულის ფრთები"), ["#0891b2", "#14532d"]),
  whole("fn_kz", "flagfeather", "🇰🇿", n("Qazaxıstan lələk qanadı", "Kazakhstan feather wings", "Перьевые крылья: Казахстан", "Kazakistan tüy kanatları", "ყაზახეთი — ბუმბულის ფრთები"), ["#06b6d4", "#0c4a6e"]),
  whole("fn_gr", "flagfeather", "🇬🇷", n("Yunanıstan lələk qanadı", "Greece feather wings", "Перьевые крылья: Греция", "Yunanistan tüy kanatları", "საბერძნეთი — ბუმბულის ფრთები"), ["#2563eb", "#172554"]),
  whole("fn_ua", "flagfeather", "🇺🇦", n("Ukrayna lələk qanadı", "Ukraine feather wings", "Перьевые крылья: Украина", "Ukrayna tüy kanatları", "უკრაინა — ბუმბულის ფრთები"), ["#2563eb", "#a16207"]),
  whole("fn_by", "flagfeather", "🇧🇾", n("Belarus lələk qanadı", "Belarus feather wings", "Перьевые крылья: Беларусь", "Belarus tüy kanatları", "ბელარუსი — ბუმბულის ფრთები"), ["#dc2626", "#14532d"]),
  whole("fn_it", "flagfeather", "🇮🇹", n("İtaliya lələk qanadı", "Italy feather wings", "Перьевые крылья: Италия", "İtalya tüy kanatları", "იტალია — ბუმბულის ფრთები"), ["#16a34a", "#7f1d1d"]),
  whole("fn_il", "flagfeather", "🇮🇱", n("İsrail lələk qanadı", "Israel feather wings", "Перьевые крылья: Израиль", "İsrail tüy kanatları", "ისრაელი — ბუმბულის ფრთები"), ["#2563eb", "#172554"]),
  whole("sk_black", "skull", "💀", n("Qara alovlu kəllə", "Black flaming skull", "Чёрный огненный череп", "Siyah alevli kafatası", "შავი ცეცხლოვანი თავის ქალა"), ["#4b5563", "#030712"]),
  whole("sk_white", "skull", "💀", n("Ağ alovlu kəllə", "White flaming skull", "Белый огненный череп", "Beyaz alevli kafatası", "თეთრი ცეცხლოვანი თავის ქალა"), ["#94a3b8", "#1e293b"]),
  whole("sk_yellow", "skull", "💀", n("Sarı alovlu kəllə", "Yellow flaming skull", "Жёлтый огненный череп", "Sarı alevli kafatası", "ყვითელი ცეცხლოვანი თავის ქალა"), ["#ca8a04", "#422006"]),
  whole("sk_red", "skull", "💀", n("Qırmızı alovlu kəllə", "Red flaming skull", "Красный огненный череп", "Kırmızı alevli kafatası", "წითელი ცეცხლოვანი თავის ქალა"), ["#dc2626", "#450a0a"]),
  whole("sk_blue", "skull", "💀", n("Mavi alovlu kəllə", "Blue flaming skull", "Синий огненный череп", "Mavi alevli kafatası", "ლურჯი ცეცხლოვანი თავის ქალა"), ["#2563eb", "#172554"]),
  whole("sk_green", "skull", "💀", n("Yaşıl alovlu kəllə", "Green flaming skull", "Зелёный огненный череп", "Yeşil alevli kafatası", "მწვანე ცეცხლოვანი თავის ქალა"), ["#16a34a", "#052e16"]),
  whole("sk_purple", "skull", "💀", n("Bənövşəyi alovlu kəllə", "Purple flaming skull", "Фиолетовый огненный череп", "Mor alevli kafatası", "იისფერი ცეცხლოვანი თავის ქალა"), ["#7e22ce", "#2e1065"]),
  whole("sk_orange", "skull", "💀", n("Narıncı alovlu kəllə", "Orange flaming skull", "Оранжевый огненный череп", "Turuncu alevli kafatası", "ნარინჯისფერი ცეცხლოვანი თავის ქალა"), ["#ea580c", "#431407"]),
  whole("sk_pink", "skull", "💀", n("Çəhrayı alovlu kəllə", "Pink flaming skull", "Розовый огненный череп", "Pembe alevli kafatası", "ვარდისფერი ცეცხლოვანი თავის ქალა"), ["#db2777", "#500724"]),
  whole("sk_gold", "skull", "💀", n("Qızılı alovlu kəllə", "Golden flaming skull", "Золотой огненный череп", "Altın alevli kafatası", "ოქროსფერი ცეცხლოვანი თავის ქალა"), ["#ca8a04", "#3f2a05"]),
  whole("sk_silver", "skull", "💀", n("Gümüşü alovlu kəllə", "Silver flaming skull", "Серебряный огненный череп", "Gümüş alevli kafatası", "ვერცხლისფერი ცეცხლოვანი თავის ქალა"), ["#64748b", "#0f172a"]),
  whole("sk_teal", "skull", "💀", n("Firuzəyi alovlu kəllə", "Teal flaming skull", "Бирюзовый огненный череп", "Turkuaz alevli kafatası", "ფირუზისფერი ცეცხლოვანი თავის ქალა"), ["#0d9488", "#042f2e"]),
  whole("sk_navy", "skull", "💀", n("Lacivərd alovlu kəllə", "Navy flaming skull", "Тёмно-синий огненный череп", "Lacivert alevli kafatası", "მუქი ლურჯი ცეცხლოვანი თავის ქალა"), ["#1e3a8a", "#0b1029"]),
  whole("sk_bronze", "skull", "💀", n("Bürünc alovlu kəllə", "Bronze flaming skull", "Бронзовый огненный череп", "Bronz alevli kafatası", "ბრინჯაოსფერი ცეცხლოვანი თავის ქალა"), ["#b45309", "#292524"]),
  whole("sk_blood", "skull", "💀", n("Al-qan alovlu kəllə", "Blood-red flaming skull", "Кроваво-красный огненный череп", "Kan kırmızısı alevli kafatası", "სისხლისფერი ცეცხლოვანი თავის ქალა"), ["#991b1b", "#1c0505"]),
  whole("bw_18", "glass", "🦋", n("Kəhrəba qanadı", "Amber wings", "Янтарь — крылья", "Kehribar kanatları", "ქარვა — ფრთები"), ["#d97706", "#3f2a05"]),
  whole("bw_19", "glass", "🦋", n("Sakura qanadı", "Sakura wings", "Сакура — крылья", "Sakura kanatları", "საკურა — ფრთები"), ["#f472b6", "#500724"]),
  whole("bw_20", "glass", "🦋", n("Neon Firuzə qanadı", "Neon Turquoise wings", "Неоновая бирюза — крылья", "Neon Turkuaz kanatları", "ნეონის ფირუზი — ფრთები"), ["#14b8a6", "#083344"]),
  whole("cw_01", "crown", "👑", n("Qızılı-ağ tac qanadı", "Gold-white crown wings", "Крылья с короной: золото-белые", "Altın-beyaz taç kanatları", "ოქრო-თეთრი გვირგვინის ფრთები"), ["#ca8a04", "#1e293b"]),
  whole("cw_02", "crown", "👑", n("Mavi-gümüş tac qanadı", "Blue-silver crown wings", "Крылья с короной: сине-серебряные", "Mavi-gümüş taç kanatları", "ლურჯ-ვერცხლისფერი გვირგვინის ფრთები"), ["#2563eb", "#334155"]),
  whole("cw_03", "crown", "👑", n("Alov tac qanadı", "Flame crown wings", "Крылья с короной: огненные", "Alev taç kanatları", "ალის გვირგვინის ფრთები"), ["#dc2626", "#450a0a"]),
  whole("cw_04", "crown", "👑", n("Zümrüd tac qanadı", "Emerald crown wings", "Крылья с короной: изумрудные", "Zümrüt taç kanatları", "ზურმუხტის გვირგვინის ფრთები"), ["#059669", "#022c22"]),
  whole("cw_05", "crown", "👑", n("Ametist tac qanadı", "Amethyst crown wings", "Крылья с короной: аметистовые", "Ametist taç kanatları", "ამეთვისტოს გვირგვინის ფრთები"), ["#9333ea", "#2e1065"]),
  whole("cw_06", "crown", "👑", n("Qara-qızılı tac qanadı", "Black-gold crown wings", "Крылья с короной: чёрно-золотые", "Siyah-altın taç kanatları", "შავ-ოქროსფერი გვირგვინის ფრთები"), ["#a16207", "#0c0a09"]),
  whole("cw_07", "crown", "👑", n("Çəhrayı tac qanadı", "Pink crown wings", "Крылья с короной: розовые", "Pembe taç kanatları", "ვარდისფერი გვირგვინის ფრთები"), ["#ec4899", "#500724"]),
  whole("cw_08", "crown", "👑", n("Firuzəyi tac qanadı", "Turquoise crown wings", "Крылья с короной: бирюзовые", "Turkuaz taç kanatları", "ფირუზისფერი გვირგვინის ფრთები"), ["#0d9488", "#042f2e"]),
  whole("cw_09", "crown", "👑", n("Gecə ulduzu tac qanadı", "Night star crown wings", "Крылья с короной: «ночная звезда»", "Gece yıldızı taç kanatları", "ღამის ვარსკვლავის გვირგვინის ფრთები"), ["#4338ca", "#020617"]),
  whole("cw_10", "crown", "👑", n("Göy qurşağı tac qanadı", "Rainbow crown wings", "Крылья с короной: радужные", "Gökkuşağı taç kanatları", "ცისარტყელას გვირგვინის ფრთები"), ["#db2777", "#1e3a8a"]),
  // Wolves (paket-SB): drawn at 45% of the zip size, whole (no gap between the halves); 10.8 s, cut at 9.5 s.
  wf("01", n("Lava kölgəsi", "Lava shadow", "Лавовая тень", "Lav gölgesi", "ლავის ჩრდილი"), ["#ea580c", "#1c0a03"]),
  wf("02", n("Buz", "Ice", "Ледяной", "Buz", "ყინულის"), ["#38bdf8", "#0c4a6e"]),
  wf("03", n("İldırım", "Lightning", "Молниевый", "Yıldırım", "ელვის"), ["#3b82f6", "#0b1029"]),
  wf("04", n("Zümrüd kristal", "Emerald crystal", "Изумрудный кристалл", "Zümrüt kristal", "ზურმუხტის კრისტალი"), ["#059669", "#022c22"]),
  wf("05", n("Kosmos", "Cosmos", "Космический", "Kozmos", "კოსმოსის"), ["#7c3aed", "#020617"]),
  wf("06", n("Od", "Fire", "Огненный", "Ateş", "ცეცხლის"), ["#dc2626", "#450a0a"]),
  wf("07", n("Səhra küləyi", "Desert wind", "Ветер пустыни", "Çöl rüzgârı", "უდაბნოს ქარის"), ["#d97706", "#3f2a05"]),
  wf("08", n("Obsidian qızıl", "Obsidian gold", "Обсидиан-золото", "Obsidyen altın", "ობსიდიან-ოქროს"), ["#a16207", "#0c0a09"]),
  wf("09", n("Ay opalı", "Moon opal", "Лунный опал", "Ay opali", "მთვარის ოპალის"), ["#a5b4fc", "#312e81"]),
  wf("10", n("Okean", "Ocean", "Океанский", "Okyanus", "ოკეანის"), ["#0284c7", "#082f49"]),
  wf("11", n("Çəhrayı kvars", "Rose quartz", "Розовый кварц", "Pembe kuvars", "ვარდისფერი კვარცის"), ["#f472b6", "#500724"]),
  wf("12", n("Mexanik", "Mechanical", "Механический", "Mekanik", "მექანიკური"), ["#64748b", "#0f172a"]),
  wf("13", n("Payız", "Autumn", "Осенний", "Sonbahar", "შემოდგომის"), ["#c2410c", "#3f1d07"]),
  wf("14", n("Tufan buludu", "Storm cloud", "Грозовая туча", "Fırtına bulutu", "ქარიშხლის ღრუბლის"), ["#475569", "#020617"]),
  wf("15", n("Sapfir cəngavər", "Sapphire knight", "Сапфировый рыцарь", "Safir şövalye", "საფირონის რაინდი"), ["#1d4ed8", "#172554"]),
  wf("16", n("Ruh", "Spirit", "Призрачный", "Ruh", "სულის"), ["#67e8f9", "#164e63"]),
  wf("17", n("Meşə", "Forest", "Лесной", "Orman", "ტყის"), ["#15803d", "#052e16"]),
  wf("18", n("Mavi alov kral", "Blue flame king", "Король синего пламени", "Mavi alev kral", "ლურჯი ალის მეფე"), ["#2563eb", "#0b1029"]),
  wf("19", n("Maqma kəhrəba", "Magma amber", "Магма-янтарь", "Magma kehribar", "მაგმა-ქარვის"), ["#f59e0b", "#450a0a"]),
  wf("20", n("Tutulma", "Eclipse", "Затмение", "Tutulma", "დაბნელების"), ["#6b21a8", "#000000"]),
  // Flowers, hearts and brilliants (paket-SA): they fall and stay on the bottom edge of the photo frame; cut at 9 s.
  fl("redrose", "🌹", n("Qırmızı qızılgül ləçəkləri", "Red rose petals", "Лепестки красной розы", "Kırmızı gül yaprakları", "წითელი ვარდის ფურცლები"), ["#dc2626", "#450a0a"]),
  fl("pinkrose", "🌸", n("Çəhrayı qızılgül ləçəkləri", "Pink rose petals", "Лепестки розовой розы", "Pembe gül yaprakları", "ვარდისფერი ვარდის ფურცლები"), ["#ec4899", "#500724"]),
  fl("whiterose", "🤍", n("Ağ qızılgül ləçəkləri", "White rose petals", "Лепестки белой розы", "Beyaz gül yaprakları", "თეთრი ვარდის ფურცლები"), ["#94a3b8", "#1e293b"]),
  fl("goldrose", "✨", n("Qızılı ləçəklər", "Golden petals", "Золотые лепестки", "Altın yapraklar", "ოქროსფერი ფურცლები"), ["#ca8a04", "#3f2a05"]),
  fl("daisy", "🌼", n("Ağ papatyalar", "White daisies", "Белые ромашки", "Beyaz papatyalar", "თეთრი გვირილები"), ["#a3a3a3", "#262626"]),
  fl("pinkdaisy", "🌷", n("Çəhrayı papatyalar", "Pink daisies", "Розовые ромашки", "Pembe papatyalar", "ვარდისფერი გვირილები"), ["#f472b6", "#500724"]),
  fl("lildaisy", "💜", n("Bənövşəyi papatyalar", "Purple daisies", "Фиолетовые ромашки", "Mor papatyalar", "იისფერი გვირილები"), ["#9333ea", "#2e1065"]),
  fl("rbwdaisy", "🌈", n("Rəngarəng papatyalar", "Colourful daisies", "Разноцветные ромашки", "Rengarenk papatyalar", "ფერადი გვირილები"), ["#db2777", "#1e3a8a"]),
  fl("redheart", "❤️", n("Qırmızı ürəklər", "Red hearts", "Красные сердца", "Kırmızı kalpler", "წითელი გულები"), ["#e11d48", "#4c0519"]),
  fl("pinkheart", "💗", n("Çəhrayı ürəklər", "Pink hearts", "Розовые сердца", "Pembe kalpler", "ვარდისფერი გულები"), ["#ec4899", "#500724"]),
  fl("goldheart", "💛", n("Qızılı ürəklər", "Golden hearts", "Золотые сердца", "Altın kalpler", "ოქროსფერი გულები"), ["#ca8a04", "#422006"]),
  fl("purpheart", "💜", n("Bənövşəyi ürəklər", "Purple hearts", "Фиолетовые сердца", "Mor kalpler", "იისფერი გულები"), ["#7e22ce", "#2e1065"]),
  fl("heartrose", "💝", n("Ürəklər və qızılgüllər", "Hearts and roses", "Сердца и розы", "Kalpler ve güller", "გულები და ვარდები"), ["#be123c", "#4c0519"]),
  fl("daisyhrt", "🌼", n("Papatya və ürəklər", "Daisies and hearts", "Ромашки и сердца", "Papatya ve kalpler", "გვირილები და გულები"), ["#f472b6", "#3f2a05"]),
  fl("mix", "💐", n("Rəngarəng çiçək və ürəklər", "Colourful flowers and hearts", "Разноцветные цветы и сердца", "Rengarenk çiçek ve kalpler", "ფერადი ყვავილები და გულები"), ["#d946ef", "#1e3a8a"]),
  fl("diamond", "💎", n("Brilyant və almazlar", "Brilliants and diamonds", "Бриллианты и алмазы", "Pırlanta ve elmaslar", "ბრილიანტები და ალმასები"), ["#38bdf8", "#0c4a6e"]),
  fl("gems", "💠", n("Rəngli brilyantlar", "Coloured brilliants", "Цветные бриллианты", "Renkli pırlantalar", "ფერადი ბრილიანტები"), ["#8b5cf6", "#1e1b4b"]),
  fl("gemheart", "💍", n("Brilyant, ürək və qızılgüllər", "Brilliants, hearts and roses", "Бриллианты, сердца и розы", "Pırlanta, kalp ve güller", "ბრილიანტები, გულები და ვარდები"), ["#db2777", "#0c4a6e"]),
  // Feather wings (paket-RZ): their animation is 12 s long, it is cut at 9 s on the table.
  ag("01", "❤️", n("Qırmızı", "Red", "Красные", "Kırmızı", "წითელი"), ["#dc2626", "#450a0a"]),
  ag("02", "🤍", n("Ağ", "White", "Белые", "Beyaz", "თეთრი"), ["#94a3b8", "#1e293b"]),
  ag("03", "🖤", n("Qara", "Black", "Чёрные", "Siyah", "შავი"), ["#4b5563", "#030712"]),
  ag("04", "💛", n("Sarı", "Yellow", "Жёлтые", "Sarı", "ყვითელი"), ["#ca8a04", "#422006"]),
  ag("05", "💚", n("Yaşıl", "Green", "Зелёные", "Yeşil", "მწვანე"), ["#16a34a", "#052e16"]),
  ag("06", "💙", n("Mavi", "Blue", "Синие", "Mavi", "ლურჯი"), ["#2563eb", "#172554"]),
  ag("07", "💜", n("Bənövşəyi", "Purple", "Фиолетовые", "Mor", "იისფერი"), ["#7e22ce", "#2e1065"]),
  ag("08", "🩷", n("Çəhrayı", "Pink", "Розовые", "Pembe", "ვარდისფერი"), ["#db2777", "#500724"]),
  ag("09", "🧡", n("Narıncı", "Orange", "Оранжевые", "Turuncu", "ნარინჯისფერი"), ["#ea580c", "#431407"]),
  ag("10", "✨", n("Qızılı", "Golden", "Золотые", "Altın", "ოქროსფერი"), ["#ca8a04", "#3f2a05"]),
  ag("11", "🩶", n("Gümüşü", "Silver", "Серебряные", "Gümüş", "ვერცხლისფერი"), ["#64748b", "#0f172a"]),
  ag("12", "🩵", n("Firuzəyi", "Turquoise", "Бирюзовые", "Turkuaz", "ფირუზისფერი"), ["#0d9488", "#042f2e"]),
  ag("13", "🍷", n("Bordo", "Burgundy", "Бордовые", "Bordo", "ბორდოსფერი"), ["#9f1239", "#2a0510"]),
  ag("14", "🌌", n("Lacivərd", "Navy", "Тёмно-синие", "Lacivert", "მუქი ლურჯი"), ["#1e3a8a", "#0b1029"]),
  ag("15", "💎", n("Zümrüd", "Emerald", "Изумрудные", "Zümrüt", "ზურმუხტისფერი"), ["#059669", "#022c22"]),
  bw("17", n("Ametist Vitraj", "Amethyst Stained Glass", "Аметистовый витраж", "Ametist Vitray", "ამეთვისტოს ვიტრაჟი"), ["#9333ea", "#2e1065"]),
];

const wingWord: Record<string, Record<Wing["group"], string>> = {
  az: { butterfly: "kəpənək qanadı", glass: "qanadı", feather: "lələk qanadı", shower: "", wolf: "canavar", angel: "", classic: "", flag: "", flagfeather: "", skull: "", crown: "" },
  en: { butterfly: "butterfly wings", glass: "wings", feather: "feather wings", shower: "", wolf: "wolf", angel: "", classic: "", flag: "", flagfeather: "", skull: "", crown: "" },
  ru: { butterfly: "— крылья бабочки", glass: "— крылья", feather: "перьевые крылья", shower: "", wolf: "волк", angel: "", classic: "", flag: "", flagfeather: "", skull: "", crown: "" },
  tr: { butterfly: "kelebek kanatları", glass: "kanatları", feather: "tüy kanatlar", shower: "", wolf: "kurt", angel: "", classic: "", flag: "", flagfeather: "", skull: "", crown: "" },
  ka: { butterfly: "— პეპლის ფრთები", glass: "— ფრთები", feather: "ბუმბულის ფრთები", shower: "", wolf: "მგელი", angel: "", classic: "", flag: "", flagfeather: "", skull: "", crown: "" },
};
export const wingName = (wing: Wing, locale: string) => {
  const lang = wingWord[locale] ? locale : "en";
  return `${wing.name[lang] ?? wing.name.en} ${wing.whole ? "" : wingWord[lang][wing.group]}`.trim();
};
const WING_KEYS = new Set(WINGS.map((wing) => wing.key));
export const isWingEffect = (effect: string | null | undefined): effect is string => !!effect && WING_KEYS.has(effect);
// Any WingsV2 entrance effect (a swarm or wings).
export const isWingsFx = (effect: string | null | undefined): effect is string => isSwarmEffect(effect) || isWingEffect(effect);

// Wings drawn whole at 55% of the zip size (paket-SC); classic ones come from legacy-wings.js.
const WHOLE_KEYS = new Set(WINGS.filter((wing) => wing.whole).map((wing) => wing.key));
export const isWholeWing = (effect: string) => WHOLE_KEYS.has(effect);
