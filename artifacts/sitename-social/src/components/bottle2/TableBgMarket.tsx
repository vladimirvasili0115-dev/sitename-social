"use client";
import { useCallback, useEffect, useState, type CSSProperties } from "react";
import { WoodTable } from "./BottleArt";
import { bottleTableBgBuy, bottleTableBgInfo, bottleTableBgSet, type BottleTableBgInfo } from "@/lib/bottle2Sync";

// "Masa fonu" market (paket-TH): photo backgrounds bought with crystals for 30 days. Only a VIP+ player can buy them;
// the background shows on his own VIP+ table, for everybody there. The prices must stay the same as bottle2_tablebg_price on the server.
type Names = Record<string, string>;
// tool: the round buttons at the top in the colours of the picture [fill, hover, rim].
export const TABLE_BGS: { id: string; price: number; name: Names; tool: [string, string, string] }[] = [
  { id: "ulduz", price: 400, name: { az: "Ulduzlu gecə", tr: "Yıldızlı gece", ru: "Звёздная ночь", en: "Starry night", ka: "ვარსკვლავიანი ღამე" }, tool: ["#12203CD9", "#21386A", "#9DB8FF59"] },
  { id: "qalaktika", price: 400, name: { az: "Qalaktika", tr: "Galaksi", ru: "Галактика", en: "Galaxy", ka: "გალაქტიკა" }, tool: ["#241C18E0", "#46352B", "#FFE3BC59"] },
  { id: "yagis", price: 400, name: { az: "Yağışda rəqs", tr: "Yağmurda dans", ru: "Танец под дождём", en: "Dance in the rain", ka: "ცეკვა წვიმაში" }, tool: ["#380B0FE0", "#64151B", "#FF7B7B59"] },
  { id: "dagevi", price: 300, name: { az: "Dağ evi", tr: "Dağ evi", ru: "Домик в горах", en: "Mountain cabin", ka: "სახლი მთაში" }, tool: ["#17401FE0", "#266433", "#C2F5A859"] },
  { id: "portal", price: 300, name: { az: "Ay portalı", tr: "Ay portalı", ru: "Лунный портал", en: "Moon portal", ka: "მთვარის პორტალი" }, tool: ["#26343FE0", "#3D5262", "#CFE2EE59"] },
  { id: "seher", price: 300, name: { az: "Qırmızı şəhər", tr: "Kızıl şehir", ru: "Красный город", en: "Red city", ka: "წითელი ქალაქი" }, tool: ["#5A1228E0", "#8A1E3F", "#FF9DB466"] },
  { id: "masin", price: 250, name: { az: "Gecə görüşü", tr: "Gece buluşması", ru: "Ночная встреча", en: "Night date", ka: "ღამის შეხვედრა" }, tool: ["#0D3A36E0", "#17584F", "#F0A35A66"] },
  { id: "tulku", price: 250, name: { az: "Tülkü və dovşan", tr: "Tilki ve tavşan", ru: "Лис и крольчиха", en: "Fox and bunny", ka: "მელა და კურდღელი" }, tool: ["#6B3510E0", "#94501C", "#FFD08A66"] },
];
export const isTableBg = (id: unknown): id is string => typeof id === "string" && TABLE_BGS.some((item) => item.id === id);
export const tableBgVars = (id: string | null): CSSProperties | undefined => {
  const tool = TABLE_BGS.find((item) => item.id === id)?.tool;
  return tool ? ({ "--tool-bg": tool[0], "--tool-hover": tool[1], "--tool-rim": tool[2] } as CSSProperties) : undefined;
};
// ?v: a new address, so an old answer kept by the CDN is not used; raise it when a picture changes.
export const tableBgSrc = (id: string, wide: boolean) => `/bottle2/fon/${id}-${wide ? "pc" : "tel"}.webp?v=1224`;
export const tableBgThumb = (id: string) => `/bottle2/fon/${id}-kicik.webp?v=1224`;

const words = {
  az: { title: "Masa fonu", blurb: "Yalnız VIP+ masa sahibləri üçün: aldığın fon öz VIP+ masanda görünür, masadakı hamı görür. Sadə masalar dəyişmir.", days: "30 gün", buy: "Al", extend: "30 gün də uzat", put: "Masaya qoy", off: "Söndür", on: "Masadadır", mine: "Səndə var", left: "gün qalıb", poor: "Kristal çatmır", offline: "Masa fonu yalnız onlayn oyunda alınır.", bought: "Alındı və masaya qoyuldu!", putDone: "Fon masaya qoyuldu", offDone: "Fon söndürüldü", fail: "Alınmadı, yenidən cəhd et", plus: "Fon almaq üçün əvvəl VIP+ masa al" },
  tr: { title: "Masa arka planı", blurb: "Yalnızca VIP+ masa sahipleri için: aldığın arka plan kendi VIP+ masanda görünür, masadaki herkes görür. Normal masalar değişmez.", days: "30 gün", buy: "Satın al", extend: "30 gün daha uzat", put: "Masaya koy", off: "Kapat", on: "Masada", mine: "Sende var", left: "gün kaldı", poor: "Kristal yetmiyor", offline: "Arka plan yalnızca çevrimiçi oyunda alınır.", bought: "Alındı ve masaya koyuldu!", putDone: "Arka plan masaya koyuldu", offDone: "Arka plan kapatıldı", fail: "Olmadı, tekrar dene", plus: "Arka plan almak için önce VIP+ masa al" },
  ru: { title: "Фон стола", blurb: "Только для владельцев VIP+ столов: купленный фон виден на твоём VIP+ столе всем, кто за ним. Обычные столы не меняются.", days: "30 дней", buy: "Купить", extend: "Продлить на 30 дней", put: "Поставить", off: "Выключить", on: "На столе", mine: "Есть у тебя", left: "дн. осталось", poor: "Не хватает кристаллов", offline: "Фон можно купить только в онлайн-игре.", bought: "Куплено и поставлено!", putDone: "Фон поставлен", offDone: "Фон выключен", fail: "Не получилось, попробуй ещё раз", plus: "Чтобы купить фон, сначала купи VIP+ стол" },
  en: { title: "Table background", blurb: "Only for VIP+ table owners: the background shows on your own VIP+ table, for everybody there. Ordinary tables do not change.", days: "30 days", buy: "Buy", extend: "Extend by 30 days", put: "Put on table", off: "Turn off", on: "On the table", mine: "Owned", left: "days left", poor: "Not enough crystals", offline: "Backgrounds can only be bought in the online game.", bought: "Bought and put on the table!", putDone: "Background is on", offDone: "Background is off", fail: "It did not work, try again", plus: "Buy a VIP+ table first to get a background" },
  ka: { title: "მაგიდის ფონი", blurb: "მხოლოდ VIP+ მაგიდის მფლობელებისთვის: ნაყიდი ფონი შენს VIP+ მაგიდაზე ჩანს და მას ყველა ხედავს. ჩვეულებრივი მაგიდები არ იცვლება.", days: "30 დღე", buy: "ყიდვა", extend: "30 დღით გაგრძელება", put: "მაგიდაზე დადება", off: "გამორთვა", on: "მაგიდაზეა", mine: "გაქვს", left: "დღე დარჩა", poor: "კრისტალები არ გყოფნის", offline: "ფონის ყიდვა მხოლოდ ონლაინ თამაშშია შესაძლებელი.", bought: "ნაყიდია და მაგიდაზეა!", putDone: "ფონი დაიდო", offDone: "ფონი გამოირთო", fail: "ვერ მოხერხდა, სცადე თავიდან", plus: "ფონის საყიდლად ჯერ VIP+ მაგიდა იყიდე" },
};
const wordsFor = (locale: string) => words[locale as keyof typeof words] ?? words.en;
export const tableBgLabel = (locale: string) => wordsFor(locale).title;

export function TableBgMarket({ locale, online, onChange }: { locale: string; online: boolean; onChange: () => void }) {
  const w = wordsFor(locale);
  const [info, setInfo] = useState<BottleTableBgInfo | null>(null);
  const [pick, setPick] = useState(TABLE_BGS[0].id);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const load = useCallback(async () => { if (!online) return; const data = await bottleTableBgInfo(); if (data) setInfo(data); }, [online]);
  useEffect(() => { void load(); }, [load]);
  const nameOf = (item: (typeof TABLE_BGS)[number]) => item.name[locale] ?? item.name.en;
  const ownOf = (id: string) => info?.owned.find((row) => row.bg === id && new Date(row.expires_at).getTime() > Date.now());
  const picked = TABLE_BGS.find((item) => item.id === pick) ?? TABLE_BGS[0];
  const own = ownOf(picked.id);
  const crystals = info?.crystals ?? 0;
  const noPlus = online && info !== null && !info.plus;
  const run = async (job: () => Promise<{ ok?: boolean; error?: string } | null>, done: string) => {
    if (busy) return;
    if (!online) return setNote(w.offline);
    setBusy(true); setNote(null);
    const result = await job();
    await load();
    setBusy(false);
    setNote(result?.ok ? done : result?.error === "crystals" ? w.poor : result?.error === "plus" ? w.plus : w.fail);
    if (result?.ok) onChange();
  };
  const buy = () => { if (noPlus) return setNote(w.plus); if (online && info && crystals < picked.price) return setNote(w.poor); void run(() => bottleTableBgBuy(picked.id), w.bought); };
  return (
    <div className="flex min-h-0 flex-1 flex-col text-[#1F2937]">
      <div className="relative h-[clamp(130px,30cqmin,230px)] shrink-0 overflow-hidden rounded-xl">
        <WoodTable src={tableBgSrc(picked.id, true)} className="absolute inset-0" />
        <div className="absolute inset-x-2.5 top-2 flex items-center justify-between gap-2 text-[13px] font-black text-white [text-shadow:0_1px_3px_rgba(0,0,0,0.9)]">
          <span className="min-w-0 truncate">{nameOf(picked)}</span>
          <span className="shrink-0 tabular-nums">💎 {online && !info ? "…" : crystals.toLocaleString("ru-RU")}</span>
        </div>
      </div>
      <p className="my-2 shrink-0 text-[11px] leading-snug text-[#6B7280]">{w.blurb}{noPlus ? <b className="mt-0.5 block text-[#B45309]">🔒 {w.plus}</b> : null}</p>
      <ul className="grid min-h-0 flex-1 grid-cols-3 content-start gap-2 overflow-y-auto p-0.5 [scrollbar-width:thin]">
        {TABLE_BGS.map((item) => {
          const have = ownOf(item.id);
          return (
            <li key={item.id}>
              <button type="button" aria-pressed={item.id === picked.id} onClick={() => { setPick(item.id); setNote(null); }} className={`flex w-full flex-col overflow-hidden rounded-xl border-[3px] bg-[#111827] text-left text-white ${item.id === picked.id ? "border-[#FACC15]" : "border-transparent"}`}>
                <span className="relative block aspect-square w-full">
                  <img src={tableBgThumb(item.id)} alt="" loading="lazy" draggable={false} className="absolute inset-0 h-full w-full object-cover" />
                  {have ? <span className={`absolute left-1 top-1 rounded-full px-1.5 py-0.5 text-[10px] font-black text-white ${have.on ? "bg-[#16A34A]" : "bg-[#4B5563]"}`}>{have.on ? `● ${w.on}` : `✓ ${w.mine}`}</span> : null}
                </span>
                <span className="block w-full truncate px-1.5 pt-1 text-[11.5px] font-black">{nameOf(item)}</span>
                <span className="block px-1.5 pb-1.5 text-[11px] font-bold text-white/85">💎 {item.price}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <div className="mt-2 shrink-0 rounded-xl bg-[#FAF5FF] p-2">
        {own ? (
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#15803D]">✓ {w.mine}: {Math.max(1, Math.ceil((new Date(own.expires_at).getTime() - Date.now()) / 86400000))} {w.left}</span>
            <button type="button" disabled={busy} onClick={() => void run(() => bottleTableBgSet(own.on ? "" : picked.id), own.on ? w.offDone : w.putDone)} className={`rounded-full px-3 py-1 text-xs font-black ${own.on ? "border border-[#F87171] text-[#DC2626]" : "bg-[#16A34A] text-white"}`}>{own.on ? w.off : w.put}</button>
          </div>
        ) : null}
        <div className="flex items-center gap-2">
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-black">{nameOf(picked)}</span>
            <span className="text-xs font-bold text-[#6B7280]">💎 {picked.price} · {w.days}</span>
          </span>
          <button type="button" disabled={busy} onClick={buy} className={`shrink-0 rounded-xl px-5 py-2.5 text-sm font-black text-white ${!online || (!noPlus && crystals >= picked.price) ? "bg-[#7C3AED]" : "bg-[#9CA3AF]"}`}>{own ? w.extend : w.buy}</button>
        </div>
        {note ? <p role="status" className="mt-1.5 rounded-lg bg-[#F3E8FF] p-1.5 text-center text-xs font-bold text-[#6D28D9]">{note}</p> : null}
      </div>
    </div>
  );
}
