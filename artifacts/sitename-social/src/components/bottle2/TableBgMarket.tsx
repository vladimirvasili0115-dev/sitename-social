"use client";
import { useCallback, useEffect, useState, type CSSProperties } from "react";
import { WoodTable } from "./BottleArt";
import { bottleTableBgBuy, bottleTableBgInfo, bottleTableBgPut, bottleTableBgSet, type BottleTableBgInfo } from "@/lib/bottle2Sync";

// "Masa fonu" market (paket-TH): photo backgrounds bought with crystals for 30 days. Only a VIP+ player can buy them;
// the background shows on his own VIP+ table, for everybody there. The prices must stay the same as bottle2_tablebg_price on the server.
type Names = Record<string, string>;
// tool: the round buttons at the top in the colours of the picture [fill, hover, rim].
export const TABLE_BGS: { id: string; price: number; name: Names; tool: [string, string, string] }[] = [
  { id: "ulduz", price: 400, name: { az: "Ulduzlu gecə", tr: "Yıldızlı gece", ru: "Звёздная ночь", en: "Starry night", ka: "ვარსკვლავიანი ღამე" }, tool: ["#12203CD9", "#21386A", "#9DB8FF59"] },
  { id: "qalaktika", price: 400, name: { az: "Qalaktika", tr: "Galaksi", ru: "Галактика", en: "Galaxy", ka: "გალაქტიკა" }, tool: ["#241C18E0", "#46352B", "#FFE3BC59"] },
  { id: "yagis", price: 400, name: { az: "Yağışda rəqs", tr: "Yağmurda dans", ru: "Танец под дождём", en: "Dance in the rain", ka: "ცეკვა წვიმაში" }, tool: ["#380B0FE0", "#64151B", "#FF7B7B59"] },
  { id: "burc", price: 400, name: { az: "Bürclər", tr: "Burçlar", ru: "Знаки зодиака", en: "Zodiac", ka: "ზოდიაქო" }, tool: ["#1B1826E0", "#3A3042", "#E9B45A66"] },
  { id: "gunes", price: 400, name: { az: "Günəş və Ay", tr: "Güneş ve Ay", ru: "Солнце и Луна", en: "Sun and Moon", ka: "მზე და მთვარე" }, tool: ["#111C30E0", "#22375A", "#F0B94066"] },
  { id: "eller", price: 400, name: { az: "Əbədi sevgi", tr: "Sonsuz aşk", ru: "Вечная любовь", en: "Eternal love", ka: "მარადიული სიყვარული" }, tool: ["#3A2214E0", "#663C1E", "#FFC46066"] },
  { id: "azadliq", price: 400, name: { az: "Azadlıq heykəli", tr: "Özgürlük Heykeli", ru: "Статуя Свободы", en: "Statue of Liberty", ka: "თავისუფლების ქანდაკება" }, tool: ["#3A1420E0", "#6B2230", "#FF9A5C66"] },
  { id: "dagevi", price: 300, name: { az: "Dağ evi", tr: "Dağ evi", ru: "Домик в горах", en: "Mountain cabin", ka: "სახლი მთაში" }, tool: ["#17401FE0", "#266433", "#C2F5A859"] },
  { id: "portal", price: 300, name: { az: "Ay portalı", tr: "Ay portalı", ru: "Лунный портал", en: "Moon portal", ka: "მთვარის პორტალი" }, tool: ["#26343FE0", "#3D5262", "#CFE2EE59"] },
  { id: "meclis", price: 300, name: { az: "Gizli məclis", tr: "Gizli meclis", ru: "Тайный совет", en: "Secret council", ka: "საიდუმლო საბჭო" }, tool: ["#12262BE0", "#1F424A", "#9FD3D659"] },
  { id: "seher", price: 300, name: { az: "Qırmızı şəhər", tr: "Kızıl şehir", ru: "Красный город", en: "Red city", ka: "წითელი ქალაქი" }, tool: ["#5A1228E0", "#8A1E3F", "#FF9DB466"] },
  { id: "laqun", price: 300, name: { az: "Gizli laqun", tr: "Gizli lagün", ru: "Тайная лагуна", en: "Hidden lagoon", ka: "ფარული ლაგუნა" }, tool: ["#0D4A52E0", "#13707A", "#B9FBF466"] },
  { id: "magara", price: 300, name: { az: "Dəniz mağarası", tr: "Deniz mağarası", ru: "Морская пещера", en: "Sea cave", ka: "ზღვის გამოქვაბული" }, tool: ["#4A2C16E0", "#744824", "#7DE6F066"] },
  { id: "benovse", price: 300, name: { az: "Bənövşəyi bağ", tr: "Mor bahçe", ru: "Сиреневый сад", en: "Purple garden", ka: "იისფერი ბაღი" }, tool: ["#3E1457E0", "#642089", "#E7A6FF66"] },
  { id: "qis", price: 300, name: { az: "Qış nağılı", tr: "Kış masalı", ru: "Зимняя сказка", en: "Winter tale", ka: "ზამთრის ზღაპარი" }, tool: ["#23354CE0", "#385473", "#FFD99066"] },
  { id: "bruklin", price: 300, name: { az: "Bruklin körpüsü", tr: "Brooklyn Köprüsü", ru: "Бруклинский мост", en: "Brooklyn Bridge", ka: "ბრუკლინის ხიდი" }, tool: ["#15171CE0", "#30333B", "#F2CF7A66"] },
  { id: "los", price: 300, name: { az: "Los-Anceles gecəsi", tr: "Los Angeles gecesi", ru: "Ночной Лос-Анджелес", en: "Los Angeles night", ka: "ლოს-ანჯელესის ღამე" }, tool: ["#231F1EE0", "#433B37", "#FFD9A066"] },
  { id: "masin", price: 250, name: { az: "Gecə görüşü", tr: "Gece buluşması", ru: "Ночная встреча", en: "Night date", ka: "ღამის შეხვედრა" }, tool: ["#0D3A36E0", "#17584F", "#F0A35A66"] },
  { id: "tulku", price: 250, name: { az: "Tülkü və dovşan", tr: "Tilki ve tavşan", ru: "Лис и крольчиха", en: "Fox and bunny", ka: "მელა და კურდღელი" }, tool: ["#6B3510E0", "#94501C", "#FFD08A66"] },
  { id: "cimerlik", price: 250, name: { az: "Günəşli çimərlik", tr: "Güneşli plaj", ru: "Солнечный пляж", en: "Sunny beach", ka: "მზიანი სანაპირო" }, tool: ["#0C3F6BE0", "#125D9B", "#FFE9A866"] },
  { id: "yellencek", price: 250, name: { az: "Çiçəkli yelləncək", tr: "Çiçekli salıncak", ru: "Качели в цветах", en: "Blossom swing", ka: "საქანელა ყვავილებში" }, tool: ["#5C0F38E0", "#8C1A57", "#FF9FCB66"] },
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
  az: { title: "Masa fonu", blurb: "Hər kəs ala bilər: aldığın fonu oturduğun istənilən Premium masaya qoyursan, masadakı hamı görür. Sadə masalar və film otağı dəyişmir. Alınmış fonu yenidən qoymaq 50 kristaldır.", days: "30 gün", buy: "Al", extend: "30 gün də uzat", put: "Masaya qoy", off: "Söndür", on: "Masadadır", mine: "Səndə var", left: "gün qalıb", poor: "Kristal çatmır", offline: "Masa fonu yalnız onlayn oyunda alınır.", bought: "Alındı və masaya qoyuldu!", putDone: "Fon masaya qoyuldu", offDone: "Fon söndürüldü", fail: "Alınmadı, yenidən cəhd et", where: "Fon qoymaq üçün Premium masada otur", later: "Alındı! Premium masada oturanda «Masaya qoy» düyməsinə bas", other: "Bu fonu yalnız onu qoyan və ya masa sahibi söndürə bilər" },
  tr: { title: "Masa arka planı", blurb: "Herkes alabilir: aldığın arka planı oturduğun herhangi bir Premium masaya koyarsın, masadaki herkes görür. Normal masalar ve film odası değişmez. Alınmış arka planı yeniden koymak 50 kristaldir.", days: "30 gün", buy: "Satın al", extend: "30 gün daha uzat", put: "Masaya koy", off: "Kapat", on: "Masada", mine: "Sende var", left: "gün kaldı", poor: "Kristal yetmiyor", offline: "Arka plan yalnızca çevrimiçi oyunda alınır.", bought: "Alındı ve masaya koyuldu!", putDone: "Arka plan masaya koyuldu", offDone: "Arka plan kapatıldı", fail: "Olmadı, tekrar dene", where: "Arka plan koymak için bir Premium masaya otur", later: "Alındı! Premium masaya oturunca «Masaya koy» düğmesine bas", other: "Bu arka planı yalnızca koyan kişi veya masa sahibi kapatabilir" },
  ru: { title: "Фон стола", blurb: "Купить может каждый: ставь фон на любой Premium стол, за которым сидишь, его видят все за столом. Обычные столы и кинозал не меняются. Поставить купленный фон снова стоит 50 кристаллов.", days: "30 дней", buy: "Купить", extend: "Продлить на 30 дней", put: "Поставить", off: "Выключить", on: "На столе", mine: "Есть у тебя", left: "дн. осталось", poor: "Не хватает кристаллов", offline: "Фон можно купить только в онлайн-игре.", bought: "Куплено и поставлено!", putDone: "Фон поставлен", offDone: "Фон выключен", fail: "Не получилось, попробуй ещё раз", where: "Чтобы поставить фон, сядь за Premium стол", later: "Куплено! Сядь за Premium стол и нажми «Поставить»", other: "Выключить этот фон может только тот, кто его поставил, или владелец стола" },
  en: { title: "Table background", blurb: "Anybody can buy one: put it on any Premium table you sit at, everybody there sees it. Ordinary tables and the film room do not change. Putting an owned background on again costs 50 crystals.", days: "30 days", buy: "Buy", extend: "Extend by 30 days", put: "Put on table", off: "Turn off", on: "On the table", mine: "Owned", left: "days left", poor: "Not enough crystals", offline: "Backgrounds can only be bought in the online game.", bought: "Bought and put on the table!", putDone: "Background is on", offDone: "Background is off", fail: "It did not work, try again", where: "Sit at a Premium table to put a background", later: "Bought! Sit at a Premium table and press “Put on table”", other: "Only the player who put this background or the table owner can turn it off" },
  ka: { title: "მაგიდის ფონი", blurb: "ყიდვა ყველას შეუძლია: დადე ფონი ნებისმიერ Premium მაგიდაზე, სადაც ზიხარ, მას ყველა ხედავს. ჩვეულებრივი მაგიდები და კინოდარბაზი არ იცვლება. ნაყიდი ფონის ხელახლა დადება 50 კრისტალი ღირს.", days: "30 დღე", buy: "ყიდვა", extend: "30 დღით გაგრძელება", put: "მაგიდაზე დადება", off: "გამორთვა", on: "მაგიდაზეა", mine: "გაქვს", left: "დღე დარჩა", poor: "კრისტალები არ გყოფნის", offline: "ფონის ყიდვა მხოლოდ ონლაინ თამაშშია შესაძლებელი.", bought: "ნაყიდია და მაგიდაზეა!", putDone: "ფონი დაიდო", offDone: "ფონი გამოირთო", fail: "ვერ მოხერხდა, სცადე თავიდან", where: "ფონის დასადებად დაჯექი Premium მაგიდასთან", later: "ნაყიდია! დაჯექი Premium მაგიდასთან და დააჭირე „მაგიდაზე დადება“", other: "ამ ფონს მხოლოდ მისი დამდები ან მაგიდის მფლობელი გამორთავს" },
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
  const away = online && info !== null && !info.premium; // not at a Premium table now: buying works, putting waits
  const shownHere = info?.now === picked.id;
  const canOff = shownHere && Boolean(info?.can_off);
  const putCost = own?.free ? 0 : info?.put_price ?? 50;
  const run = async (job: () => Promise<{ ok?: boolean; put?: boolean; error?: string } | null>, done: string) => {
    if (busy) return;
    if (!online) return setNote(w.offline);
    setBusy(true); setNote(null);
    const result = await job();
    await load();
    setBusy(false);
    setNote(result?.ok ? (result.put === false ? w.later : done) : result?.error === "crystals" ? w.poor : result?.error === "where" ? w.where : result?.error === "other" ? w.other : w.fail);
    if (result?.ok) onChange();
  };
  const buy = () => { if (online && info && crystals < picked.price) return setNote(w.poor); void run(() => bottleTableBgBuy(picked.id), w.bought); };
  return (
    <div className="flex min-h-0 flex-1 flex-col text-[#1F2937]">
      <div className="relative h-[clamp(130px,30cqmin,230px)] shrink-0 overflow-hidden rounded-xl">
        <WoodTable src={tableBgSrc(picked.id, true)} className="absolute inset-0" />
        <div className="absolute inset-x-2.5 top-2 flex items-center justify-between gap-2 text-[13px] font-black text-white [text-shadow:0_1px_3px_rgba(0,0,0,0.9)]">
          <span className="min-w-0 truncate">{nameOf(picked)}</span>
          <span className="shrink-0 tabular-nums">💎 {online && !info ? "…" : crystals.toLocaleString("ru-RU")}</span>
        </div>
      </div>
      <p className="my-2 shrink-0 text-[11px] leading-snug text-[#6B7280]">{w.blurb}{away ? <b className="mt-0.5 block text-[#B45309]">👑 {w.where}</b> : null}</p>
      <ul className="grid min-h-0 flex-1 grid-cols-3 content-start gap-2 overflow-y-auto p-0.5 [scrollbar-width:thin]">
        {TABLE_BGS.map((item) => {
          const have = ownOf(item.id);
          const here = info?.now === item.id; // on this table now, whoever put it
          return (
            <li key={item.id}>
              <button type="button" aria-pressed={item.id === picked.id} onClick={() => { setPick(item.id); setNote(null); }} className={`flex w-full flex-col overflow-hidden rounded-xl border-[3px] bg-[#111827] text-left text-white ${item.id === picked.id ? "border-[#FACC15]" : "border-transparent"}`}>
                <span className="relative block aspect-square w-full">
                  <img src={tableBgThumb(item.id)} alt="" loading="lazy" draggable={false} className="absolute inset-0 h-full w-full object-cover" />
                  {have || here ? <span className={`absolute left-1 top-1 rounded-full px-1.5 py-0.5 text-[10px] font-black text-white ${here ? "bg-[#16A34A]" : "bg-[#4B5563]"}`}>{here ? `● ${w.on}` : `✓ ${w.mine}`}</span> : null}
                </span>
                <span className="block w-full truncate px-1.5 pt-1 text-[11.5px] font-black">{nameOf(item)}</span>
                <span className="block px-1.5 pb-1.5 text-[11px] font-bold text-white/85">💎 {item.price}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <div className="mt-2 shrink-0 rounded-xl bg-[#FAF5FF] p-2">
        {own || canOff ? (
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#15803D]">{own ? <>✓ {w.mine}: {Math.max(1, Math.ceil((new Date(own.expires_at).getTime() - Date.now()) / 86400000))} {w.left}</> : <>● {w.on}</>}</span>
            {shownHere && !canOff ? <span className="text-xs font-black text-[#15803D]">● {w.on}</span> : <button type="button" disabled={busy} onClick={() => { if (away) return setNote(w.where); if (canOff) return void run(() => bottleTableBgSet(""), w.offDone); if (crystals < putCost) return setNote(w.poor); void run(() => bottleTableBgPut(picked.id), w.putDone); }} className={`rounded-full px-3 py-1 text-xs font-black ${canOff ? "border border-[#F87171] text-[#DC2626]" : away ? "bg-[#9CA3AF] text-white" : "bg-[#16A34A] text-white"}`}>{canOff ? w.off : putCost ? `${w.put} · 💎 ${putCost}` : w.put}</button>}
          </div>
        ) : null}
        <div className="flex items-center gap-2">
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-black">{nameOf(picked)}</span>
            <span className="text-xs font-bold text-[#6B7280]">💎 {picked.price} · {w.days}</span>
          </span>
          <button type="button" disabled={busy} onClick={buy} className={`shrink-0 rounded-xl px-5 py-2.5 text-sm font-black text-white ${!online || crystals >= picked.price ? "bg-[#7C3AED]" : "bg-[#9CA3AF]"}`}>{own ? w.extend : w.buy}</button>
        </div>
        {note ? <p role="status" className="mt-1.5 rounded-lg bg-[#F3E8FF] p-1.5 text-center text-xs font-bold text-[#6D28D9]">{note}</p> : null}
      </div>
    </div>
  );
}
