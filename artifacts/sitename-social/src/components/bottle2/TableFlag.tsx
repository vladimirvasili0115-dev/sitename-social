"use client";

// VIP+ table flag (paket-TF): the owner picks a country flag in the Premium panel; it waves after the table number
// in the table list and next to "Masa N" at the top of the game. Flags are drawn here (3:2, viewBox 30x20), no image files.
// The wave: the flag is cut into thin vertical slices that rise and fall one after another (cheap CSS transforms only).

const star = (cx: number, cy: number, r: number, fill: string, points = 5, inner = 0.4, rot = -90) => {
  const pts: string[] = [];
  for (let i = 0; i < points * 2; i++) {
    const a = ((rot + (i * 180) / points) * Math.PI) / 180;
    const rr = i % 2 ? r * inner : r;
    pts.push(`${(cx + Math.cos(a) * rr).toFixed(2)},${(cy + Math.sin(a) * rr).toFixed(2)}`);
  }
  return `<polygon points="${pts.join(" ")}" fill="${fill}"/>`;
};
const h3 = (a: string, b: string, c: string) => `<rect width="30" height="20" fill="${b}"/><rect width="30" height="6.67" fill="${a}"/><rect y="13.33" width="30" height="6.67" fill="${c}"/>`;
const v3 = (a: string, b: string, c: string) => `<rect width="30" height="20" fill="${b}"/><rect width="10" height="20" fill="${a}"/><rect x="20" width="10" height="20" fill="${c}"/>`;
const crescent = (cx: number, cy: number, r: number, cut: number, shift: number, fill: string, bg: string) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"/><circle cx="${cx + shift}" cy="${cy}" r="${cut}" fill="${bg}"/>`;

const SVG: Record<string, string> = {
  az: `${h3("#00B5E2", "#EF3340", "#509E2F")}${crescent(14, 10, 3, 2.4, 0.8, "#fff", "#EF3340")}${star(17.6, 10, 1.3, "#fff", 8, 0.5)}`,
  tr: `<rect width="30" height="20" fill="#E30A17"/>${crescent(11, 10, 5, 4, 1.25, "#fff", "#E30A17")}${star(16.4, 10, 1.7, "#fff", 5, 0.4, 180)}`,
  ru: h3("#fff", "#0039A6", "#D52B1E"),
  ge: `<rect width="30" height="20" fill="#fff"/><rect x="13" width="4" height="20" fill="#FF0000"/><rect y="8" width="30" height="4" fill="#FF0000"/>${[[6.5, 4], [23.5, 4], [6.5, 16], [23.5, 16]].map(([x, y]) => `<rect x="${x - 1.6}" y="${y - 0.5}" width="3.2" height="1" fill="#FF0000"/><rect x="${x - 0.5}" y="${y - 1.6}" width="1" height="3.2" fill="#FF0000"/>`).join("")}`,
  ua: `<rect width="30" height="10" fill="#0057B7"/><rect y="10" width="30" height="10" fill="#FFD700"/>`,
  kz: `<rect width="30" height="20" fill="#00AFCA"/><rect x="1.6" width="1.6" height="20" fill="#FEC50C" opacity=".85"/><circle cx="15" cy="8.6" r="3.2" fill="#FEC50C"/>${star(15, 8.6, 4.6, "#FEC50C", 16, 0.75)}<path d="M9.5 14.2 Q15 11.6 20.5 14.2 Q15 13.4 9.5 14.2Z" fill="#FEC50C"/>`,
  uz: `<rect width="30" height="20" fill="#fff"/><rect width="30" height="6.4" fill="#0099B5"/><rect y="13.6" width="30" height="6.4" fill="#1EB53A"/><rect y="6.4" width="30" height=".5" fill="#CE1126"/><rect y="13.1" width="30" height=".5" fill="#CE1126"/>${crescent(4.6, 3.2, 2.2, 1.9, 0.7, "#fff", "#0099B5")}${[[8.6, 1.4], [10.6, 1.4], [12.6, 1.4], [8.6, 3.2], [10.6, 3.2], [12.6, 3.2], [10.6, 5], [12.6, 5]].map(([x, y]) => star(x, y, 0.65, "#fff")).join("")}`,
  by: `<rect width="30" height="20" fill="#C8313E"/><rect y="13.33" width="30" height="6.67" fill="#4AA657"/><rect width="3.2" height="20" fill="#fff"/>${[2, 6, 10, 14, 18].map((y) => `<path d="M1.6 ${y - 1.6} L3 ${y} L1.6 ${y + 1.6} L.2 ${y}Z" fill="#C8313E"/>`).join("")}`,
  de: h3("#000", "#DD0000", "#FFCE00"),
  fr: v3("#002395", "#fff", "#ED2939"),
  gb: `<rect width="30" height="20" fill="#012169"/><path d="M0 0L30 20M30 0L0 20" stroke="#fff" stroke-width="4"/><path d="M0 0L30 20M30 0L0 20" stroke="#C8102E" stroke-width="1.4"/><path d="M15 0V20M0 10H30" stroke="#fff" stroke-width="6"/><path d="M15 0V20M0 10H30" stroke="#C8102E" stroke-width="3.4"/>`,
  us: `<rect width="30" height="20" fill="#fff"/>${[0, 2, 4, 6, 8, 10, 12].map((i) => `<rect y="${(i * 20) / 13}" width="30" height="${20 / 13}" fill="#B22234"/>`).join("")}<rect width="12.5" height="${(7 * 20) / 13}" fill="#3C3B6E"/>${[0, 1, 2, 3].flatMap((r) => [0, 1, 2, 3, 4].map((c) => `<circle cx="${1.4 + c * 2.4 + (r % 2) * 1.2}" cy="${1.4 + r * 2.4}" r=".45" fill="#fff"/>`)).join("")}`,
  it: v3("#009246", "#fff", "#CE2B37"),
  es: `<rect width="30" height="20" fill="#AA151B"/><rect y="5" width="30" height="10" fill="#F1BF00"/><rect x="7" y="7.5" width="3" height="5" rx=".6" fill="#AA151B"/>`,
  nl: h3("#AE1C28", "#fff", "#21468B"),
  pl: `<rect width="30" height="10" fill="#fff"/><rect y="10" width="30" height="10" fill="#DC143C"/>`,
  ae: `${h3("#00732F", "#fff", "#000")}<rect width="7.5" height="20" fill="#FF0000"/>`,
  sa: `<rect width="30" height="20" fill="#006C35"/><path d="M8 7.2h14M9.5 9.2h11M8.5 7.2v2" stroke="#fff" stroke-width=".9" stroke-linecap="round"/><path d="M7.5 13h15l-1.5 1.2" stroke="#fff" stroke-width=".9" fill="none" stroke-linecap="round"/>`,
  ir: `${h3("#239F40", "#fff", "#DA0000")}<path d="M15 7.6 C13.4 8.6 13.4 11.4 15 12.4 C16.6 11.4 16.6 8.6 15 7.6Z M15 7.6V12.4" stroke="#DA0000" stroke-width=".6" fill="none"/>`,
  il: `<rect width="30" height="20" fill="#fff"/><rect y="2" width="30" height="2.6" fill="#0038B8"/><rect y="15.4" width="30" height="2.6" fill="#0038B8"/><path d="M15 6.6L18 11.8H12Z M15 13.4L12 8.2H18Z" fill="none" stroke="#0038B8" stroke-width=".75"/>`,
  ca: `<rect width="30" height="20" fill="#fff"/><rect width="7.5" height="20" fill="#D80621"/><rect x="22.5" width="7.5" height="20" fill="#D80621"/><path d="M15 4.5l1 2 1.4-.6-.4 3 1.6-1.4.4 1.2 1.6-.3-.6 1.8 1 .5-3 2.4.3 1.1-2.6-.4v2.2h-.4v-2.2l-2.6.4.3-1.1-3-2.4 1-.5-.6-1.8 1.6.3.4-1.2 1.6 1.4-.4-3 1.4.6z" fill="#D80621"/>`,
  cn: `<rect width="30" height="20" fill="#EE1C25"/>${star(5, 5, 3, "#FFFF00")}${[[10, 2], [12, 4], [12, 7], [10, 9]].map(([x, y]) => star(x, y, 1, "#FFFF00", 5, 0.4, -60)).join("")}`,
  jp: `<rect width="30" height="20" fill="#fff"/><circle cx="15" cy="10" r="6" fill="#BC002D"/>`,
  kr: `<rect width="30" height="20" fill="#fff"/><path d="M10.2 10a4.8 4.8 0 0 1 9.6 0a2.4 2.4 0 0 1-4.8 0a2.4 2.4 0 0 0-4.8 0Z" fill="#CD2E3A"/><path d="M10.2 10a4.8 4.8 0 0 0 9.6 0a2.4 2.4 0 0 0-4.8 0a2.4 2.4 0 0 1-4.8 0Z" fill="#0047A0"/>${[[5, 4.5, 35], [25, 4.5, -35], [5, 15.5, -35], [25, 15.5, 35]].map(([x, y, r]) => `<g transform="rotate(${r} ${x} ${y})">${[-1.3, 0, 1.3].map((d) => `<rect x="${x - 2}" y="${y + d - 0.4}" width="4" height=".8" fill="#000"/>`).join("")}</g>`).join("")}`,
  in: `${h3("#FF9933", "#fff", "#138808")}<circle cx="15" cy="10" r="2.6" fill="none" stroke="#000080" stroke-width=".5"/><circle cx="15" cy="10" r=".6" fill="#000080"/>`,
  br: `<rect width="30" height="20" fill="#009C3B"/><path d="M15 2.4L27.4 10L15 17.6L2.6 10Z" fill="#FFDF00"/><circle cx="15" cy="10" r="4.4" fill="#002776"/><path d="M10.8 9.2Q15 8 19.2 10.6" stroke="#fff" stroke-width=".7" fill="none"/>`,
  // Not offered as a table flag; used by the "Spin the Bottle Global" games tile.
  tj: `<rect width="30" height="20" fill="#fff"/><rect width="30" height="5.7" fill="#CC0000"/><rect y="14.3" width="30" height="5.7" fill="#006600"/><path d="M13.4 11.2h3.2l-.4-1.6-.8.7-.8-1.1-.8 1.1-.8-.7z" fill="#F8C300"/>${[[11.2, 9.6], [12, 8.2], [13.4, 7.4], [15, 7.1], [16.6, 7.4], [18, 8.2], [18.8, 9.6]].map(([x, y]) => star(x, y, 0.55, "#F8C300")).join("")}`,
  eg: `${h3("#CE1126", "#fff", "#000")}<path d="M15 7.8l1.6 1.2-.6 2.4h-2l-.6-2.4z" fill="#C09300"/>`,
};

// Order in the picker (the server accepts exactly these codes).
export const TABLE_FLAGS = ["az", "tr", "ru", "ge", "ua", "kz", "uz", "by", "de", "fr", "gb", "us", "it", "es", "nl", "pl", "ae", "sa", "ir", "il", "ca", "cn", "jp", "kr", "in", "br", "eg"] as const;
export const isTableFlag = (code: string | null | undefined): code is (typeof TABLE_FLAGS)[number] => !!code && (TABLE_FLAGS as readonly string[]).includes(code);

const NAMES: Record<string, [string, string]> = {
  az: ["Azərbaycan", "აზერბაიჯანი"], tr: ["Türkiyə", "თურქეთი"], ru: ["Rusiya", "რუსეთი"], ge: ["Gürcüstan", "საქართველო"], ua: ["Ukrayna", "უკრაინა"],
  kz: ["Qazaxıstan", "ყაზახეთი"], uz: ["Özbəkistan", "უზბეკეთი"], by: ["Belarus", "ბელარუსი"], de: ["Almaniya", "გერმანია"], fr: ["Fransa", "საფრანგეთი"],
  gb: ["Böyük Britaniya", "დიდი ბრიტანეთი"], us: ["ABŞ", "აშშ"], it: ["İtaliya", "იტალია"], es: ["İspaniya", "ესპანეთი"], nl: ["Niderland", "ნიდერლანდები"],
  pl: ["Polşa", "პოლონეთი"], ae: ["BƏƏ", "არაბთა გაერთიანებული საამიროები"], sa: ["Səudiyyə Ərəbistanı", "საუდის არაბეთი"], ir: ["İran", "ირანი"], il: ["İsrail", "ისრაელი"],
  ca: ["Kanada", "კანადა"], cn: ["Çin", "ჩინეთი"], jp: ["Yaponiya", "იაპონია"], kr: ["Cənubi Koreya", "სამხრეთ კორეა"], in: ["Hindistan", "ინდოეთი"],
  br: ["Braziliya", "ბრაზილია"], eg: ["Misir", "ეგვიპტე"],
};
export const tableFlagName = (code: string, locale: string) => NAMES[code]?.[locale === "ka" ? 1 : 0] ?? code.toUpperCase();

const urls = new Map<string, string>();
const flagUrl = (code: string) => {
  let url = urls.get(code);
  if (!url) {
    url = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 30 20" preserveAspectRatio="none">${SVG[code]}</svg>`)}")`;
    urls.set(code, url);
  }
  return url;
};

const SLICES = 10;
const CSS = `.tflag{position:relative;display:inline-flex;vertical-align:middle;overflow:visible}
.tflag>i{display:block;height:100%;flex:1 1 0;background-repeat:no-repeat;background-size:${SLICES * 100}% 100%;animation:tflagWave 1.6s ease-in-out infinite}
.tflag>i:first-child{border-radius:1px 0 0 1px}.tflag>i:last-child{border-radius:0 1px 1px 0}
.tflag::after{content:"";position:absolute;top:0;left:0;right:0;bottom:0;pointer-events:none;background:linear-gradient(90deg,rgba(255,255,255,.22),rgba(0,0,0,.12) 30%,rgba(255,255,255,.2) 55%,rgba(0,0,0,.14) 80%,rgba(255,255,255,.12));animation:tflagShade 1.6s ease-in-out infinite}
@keyframes tflagWave{0%,100%{transform:translateY(-6%)}50%{transform:translateY(6%)}}
@keyframes tflagShade{0%,100%{opacity:.6}50%{opacity:1}}
@media (prefers-reduced-motion: reduce){.tflag>i,.tflag::after{animation:none}}
.tflag-still>i,.tflag-still::after{animation:none}`;
export const TableFlagCss = () => <style>{CSS}</style>;

// A waving flag, `height` px tall (3:2). Put <TableFlagCss /> once somewhere above it.
export function TableFlag({ code, height = 14, still = false, className, title }: { code: string; height?: number; still?: boolean; className?: string; title?: string }) {
  if (!isTableFlag(code)) return null;
  const url = flagUrl(code);
  return (
    <span role="img" aria-label={title ?? code.toUpperCase()} title={title} className={`tflag ${still ? "tflag-still " : ""}${className ?? ""}`} style={{ width: Math.round(height * 1.5), height }}>
      {Array.from({ length: SLICES }, (_, i) => (
        <i key={i} style={{ backgroundImage: url, backgroundPosition: `${(i * 100) / (SLICES - 1)}% 0`, animationDelay: `${-i * 0.12}s` }} />
      ))}
    </span>
  );
}

// A still flag of any drawn country (also ones that are not table flags), as an <img>.
export function FlagArt({ code, className }: { code: string; className?: string }) {
  if (!Object.prototype.hasOwnProperty.call(SVG, code)) return null;
  const src = flagUrl(code).slice(5, -2);
  return <img src={src} alt="" draggable={false} className={className} />;
}
