"use client";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { BFLIES_PRICE, ButterflyEffect, WingsStill, preloadButterflies } from "./ButterflyEffect";
import { WoodTable } from "./BottleArt";
import { SWARMS, WINGS, swarmName, swarmScene, wingName, type Wing } from "./butterflySwarms";
import { bottleBuyEffect, bottleEffectsInfo, bottleMuteEffect, bottleSetEffect, type BottleFxInfo } from "@/lib/bottle2Sync";

// Animation market of Bottle V2 (paket-IK): the "Enigma" and "Daisy rain" entrance effects, a week each for 3000 crystals.
export const ENIGMA_PRICE = 3000;
export const DAISY_PRICE = 3000;
type Words = {
  title: string; balance: string; exchange: string; rate: string; buy: string; extend: string; preview: string; active: string; left: string;
  item: string; blurb: string; week: string; needHearts: string; needCrystals: string; offline: string; done: string; bought: string; days: string; hours: string; label: string;
  daisyItem: string; daisyBlurb: string;
  bfItem: string; bfBlurb: string;
  swarmTitle: string; swarmBlurb: string;
  wingTitle: string; glassTitle: string; featherTitle: string; wingBlurb: string;
  showerTitle: string; showerBlurb: string;
  wolfTitle: string; wolfBlurb: string;
  angelTitle: string; classicTitle: string; flagTitle: string; flagFeatherTitle: string; skullTitle: string; crownTitle: string;
  pick: string; activated: string;
  off: string; on: string; isOff: string; turnedOff: string; turnedOn: string;
  special: string; again: string;
};
const words: Record<string, Words> = {
  az: { title: "Animasiya marketi", balance: "Balansın", exchange: "Ürəyi kristala dəyiş", rate: "1 💎 = {n} ❤️", buy: "Al", extend: "7 gün də uzat", preview: "Önizləmə", active: "Aktivdir", left: "qalıb", item: "ENİGMA", blurb: "Masaya oturanda şəklinin üstündə 3–4 saniyəlik qorxulu giriş effekti oynayır. Bütün masa görür.", week: "7 gün", needHearts: "Ürək çatmır", needCrystals: "Kristal çatmır", offline: "Animasiya marketi yalnız onlayn oyunda işləyir.", done: "Dəyişdirildi", bought: "Effekt aktivdir!", days: "gün", hours: "saat", label: "ENİGMA GƏLDİ", daisyItem: "Çobanyastığı yağışı", daisyBlurb: "Masaya girəndə şəklinin üstünə çobanyastığı gülləri tökülür.", wingTitle: "🦋 Kəpənək qanadları", glassTitle: "🔮 Vitraj qanadlar", featherTitle: "🪶 Lələk qanadları", angelTitle: "👼 Mələk və xüsusi qanadlar", classicTitle: "🪽 Klassik qanadlar", flagTitle: "🏳️ Bayraq qanadları", flagFeatherTitle: "🏳️ Bayraq lələk qanadları", skullTitle: "💀 Alovlu kəllələr", crownTitle: "👑 Tac qanadları", wolfTitle: "🐺 Canavarlar", wolfBlurb: "Masaya girəndə şəklinin üstündə qanadlı canavar peyda olur. Bütün masa görür.", showerTitle: "💐 Çiçək, ürək və brilyant", showerBlurb: "Masaya girəndə yuxarıdan düşür və şəklinin alt çərçivəsində dayanır. Bütün masa görür.", wingBlurb: "Masaya girəndə şəklinin arxasında qanadlar açılır, sonra yığılır. Bütün masa görür.", swarmTitle: "🦋 Kəpənək sürüləri", swarmBlurb: "Masaya girəndə şəklinin ətrafında 6 saniyə kəpənəklər uçur — hər birinin öz rəngi və uçuş forması var. Bütün masa görür.", bfItem: "Çəhrayı kəpənəklər", bfBlurb: "Masaya girəndə şəklinin ətrafında 6 saniyə çəhrayı kəpənəklər uçur. Bütün masa görür.", pick: "Aktiv et", activated: "Aktiv edildi", off: "Söndür", on: "Yandır", isOff: "Söndürülüb", turnedOff: "Animasiya söndürüldü: masaya girəndə oynamayacaq", turnedOn: "Animasiya yandırıldı", special: "✨ Xüsusi", again: "↻ Yenidən" },
  ka: { title: "ანიმაციების მარკეტი", balance: "შენი ბალანსი", exchange: "გული გადაცვალე კრისტალში", rate: "1 💎 = {n} ❤️", buy: "ყიდვა", extend: "კიდევ 7 დღით გაგრძელება", preview: "წინასწარი ნახვა", active: "აქტიურია", left: "დარჩა", item: "ENIGMA", blurb: "მაგიდასთან დაჯდომისას შენს ფოტოზე 3–4 წამიანი შემზარავი შესვლის ეფექტი ჩაირთვება. მთელი მაგიდა ხედავს.", week: "7 დღე", needHearts: "გული არ გყოფნის", needCrystals: "კრისტალი არ გყოფნის", offline: "ანიმაციების მარკეტი მხოლოდ ონლაინ თამაშში მუშაობს.", done: "გადაცვლილია", bought: "ეფექტი აქტიურია!", days: "დღე", hours: "სთ", label: "ENIGMA მოვიდა", daisyItem: "გვირილების წვიმა", daisyBlurb: "მაგიდასთან შესვლისას შენს ფოტოზე გვირილები ცვივა.", wingTitle: "🦋 პეპლის ფრთები", glassTitle: "🔮 ვიტრაჟის ფრთები", featherTitle: "🪶 ბუმბულის ფრთები", angelTitle: "👼 ანგელოზის და განსაკუთრებული ფრთები", classicTitle: "🪽 კლასიკური ფრთები", flagTitle: "🏳️ დროშის ფრთები", flagFeatherTitle: "🏳️ დროშის ბუმბულის ფრთები", skullTitle: "💀 ცეცხლოვანი თავის ქალები", crownTitle: "👑 გვირგვინის ფრთები", wolfTitle: "🐺 მგლები", wolfBlurb: "მაგიდასთან შესვლისას შენს ფოტოზე ფრთოსანი მგელი ჩნდება.", showerTitle: "💐 ყვავილები, გულები და ბრილიანტები", showerBlurb: "მაგიდასთან შესვლისას ზემოდან ცვივა და შენი ფოტოს ქვედა ჩარჩოზე ჩერდება.", wingBlurb: "მაგიდასთან შესვლისას შენი ფოტოს უკან ფრთები იშლება.", swarmTitle: "🦋 პეპლების გუნდები", swarmBlurb: "მაგიდასთან შესვლისას შენი ფოტოს გარშემო 6 წამი პეპლები დაფრინავენ — თითოეულს თავისი ფერი და ფორმა აქვს.", bfItem: "ვარდისფერი პეპლები", bfBlurb: "მაგიდასთან შესვლისას შენი ფოტოს გარშემო 6 წამი ვარდისფერი პეპლები დაფრინავენ.", pick: "გააქტიურება", activated: "გააქტიურებულია", off: "გამორთვა", on: "ჩართვა", isOff: "გამორთულია", turnedOff: "ანიმაცია გამორთულია: მაგიდასთან შესვლისას არ ჩაირთვება", turnedOn: "ანიმაცია ჩართულია", special: "✨ განსაკუთრებული", again: "↻ თავიდან" },
  tr: { title: "Animasyon market", balance: "Bakiyen", exchange: "Kalbi kristale çevir", rate: "1 💎 = {n} ❤️", buy: "Satın al", extend: "7 gün daha uzat", preview: "Önizleme", active: "Aktif", left: "kaldı", item: "ENİGMA", blurb: "Masaya oturduğunda fotoğrafının üstünde 3–4 saniyelik ürpertici giriş efekti oynar. Tüm masa görür.", week: "7 gün", needHearts: "Kalp yetmiyor", needCrystals: "Kristal yetmiyor", offline: "Bonus market yalnızca çevrimiçi oyunda çalışır.", done: "Çevrildi", bought: "Efekt aktif!", days: "gün", hours: "saat", label: "ENİGMA GELDİ", daisyItem: "Papatya yağmuru", daisyBlurb: "Masaya girince fotoğrafının üstüne papatyalar düşer.", wingTitle: "🦋 Kelebek kanatları", glassTitle: "🔮 Vitray kanatlar", featherTitle: "🪶 Tüy kanatlar", angelTitle: "👼 Melek ve özel kanatlar", classicTitle: "🪽 Klasik kanatlar", flagTitle: "🏳️ Bayrak kanatları", flagFeatherTitle: "🏳️ Bayrak tüy kanatları", skullTitle: "💀 Alevli kafatasları", crownTitle: "👑 Taç kanatları", wolfTitle: "🐺 Kurtlar", wolfBlurb: "Masaya girince fotoğrafının üstünde kanatlı bir kurt belirir. Tüm masa görür.", showerTitle: "💐 Çiçek, kalp ve pırlanta", showerBlurb: "Masaya girince yukarıdan düşer ve fotoğrafının alt çerçevesinde durur. Tüm masa görür.", wingBlurb: "Masaya girince fotoğrafının arkasında kanatlar açılır, sonra kapanır. Tüm masa görür.", swarmTitle: "🦋 Kelebek sürüleri", swarmBlurb: "Masaya girince fotoğrafının etrafında 6 saniye kelebekler uçar — her birinin kendi rengi ve uçuş şekli var. Tüm masa görür.", bfItem: "Pembe kelebekler", bfBlurb: "Masaya girince fotoğrafının etrafında 6 saniye pembe kelebekler uçar. Tüm masa görür.", pick: "Aktif et", activated: "Aktif edildi", off: "Kapat", on: "Aç", isOff: "Kapalı", turnedOff: "Animasyon kapatıldı: masaya girince oynamayacak", turnedOn: "Animasyon açıldı", special: "✨ Özel", again: "↻ Tekrar" },
  ru: { title: "Маркет анимаций", balance: "Твой баланс", exchange: "Обменять сердца на кристаллы", rate: "1 💎 = {n} ❤️", buy: "Купить", extend: "Продлить на 7 дней", preview: "Предпросмотр", active: "Активен", left: "осталось", item: "ЭНИГМА", blurb: "Когда ты садишься за стол, над твоим фото на 3–4 секунды играет жуткий эффект появления. Видит весь стол.", week: "7 дней", needHearts: "Не хватает сердец", needCrystals: "Не хватает кристаллов", offline: "Бонус-маркет работает только в онлайн-игре.", done: "Обменяно", bought: "Эффект активен!", days: "дн.", hours: "ч.", label: "ЭНИГМА ПРИШЁЛ", daisyItem: "Дождь из ромашек", daisyBlurb: "При входе за стол на фото падают ромашки.", wingTitle: "🦋 Крылья бабочек", glassTitle: "🔮 Витражные крылья", featherTitle: "🪶 Перьевые крылья", angelTitle: "👼 Ангельские и особые крылья", classicTitle: "🪽 Классические крылья", flagTitle: "🏳️ Крылья-флаги", flagFeatherTitle: "🏳️ Перьевые крылья-флаги", skullTitle: "💀 Огненные черепа", crownTitle: "👑 Крылья с короной", wolfTitle: "🐺 Волки", wolfBlurb: "При входе за стол на фото появляется крылатый волк. Видит весь стол.", showerTitle: "💐 Цветы, сердца и бриллианты", showerBlurb: "При входе за стол падают сверху и остаются на нижней рамке фото. Видит весь стол.", wingBlurb: "При входе за стол за фото раскрываются крылья, потом складываются. Видит весь стол.", swarmTitle: "🦋 Стаи бабочек", swarmBlurb: "При входе за стол вокруг фото 6 секунд летают бабочки — у каждой стаи свой цвет и форма полёта. Видит весь стол.", bfItem: "Розовые бабочки", bfBlurb: "При входе за стол вокруг фото 6 секунд летают розовые бабочки. Видит весь стол.", pick: "Включить", activated: "Включено", off: "Выключить", on: "Включить", isOff: "Выключено", turnedOff: "Анимация выключена: при входе за стол не играет", turnedOn: "Анимация включена", special: "✨ Особые", again: "↻ Ещё раз" },
  en: { title: "Animation market", balance: "Your balance", exchange: "Exchange hearts for crystals", rate: "1 💎 = {n} ❤️", buy: "Buy", extend: "Extend by 7 days", preview: "Preview", active: "Active", left: "left", item: "ENIGMA", blurb: "When you sit down at the table, a 3–4 second spooky entrance effect plays over your photo. The whole table sees it.", week: "7 days", needHearts: "Not enough hearts", needCrystals: "Not enough crystals", offline: "The bonus market only works in the online game.", done: "Exchanged", bought: "Effect is active!", days: "d", hours: "h", label: "ENIGMA HAS ARRIVED", daisyItem: "Daisy rain", daisyBlurb: "Daisies fall onto your photo when you sit at a table.", wingTitle: "🦋 Butterfly wings", glassTitle: "🔮 Stained-glass wings", featherTitle: "🪶 Feather wings", angelTitle: "👼 Angel and special wings", classicTitle: "🪽 Classic wings", flagTitle: "🏳️ Flag wings", flagFeatherTitle: "🏳️ Flag feather wings", skullTitle: "💀 Flaming skulls", crownTitle: "👑 Crown wings", wolfTitle: "🐺 Wolves", wolfBlurb: "A winged wolf appears over your photo when you sit at a table. The whole table sees it.", showerTitle: "💐 Flowers, hearts and brilliants", showerBlurb: "They fall from above when you sit at a table and stay on the bottom edge of your photo frame. The whole table sees it.", wingBlurb: "Wings open behind your photo when you sit at a table, then fold. The whole table sees it.", swarmTitle: "🦋 Butterfly swarms", swarmBlurb: "Butterflies fly around your photo for 6 seconds when you sit at a table — each swarm has its own colour and flight shape. The whole table sees it.", bfItem: "Pink butterflies", bfBlurb: "Pink butterflies fly around your photo for 6 seconds when you sit at a table. The whole table sees it.", pick: "Set active", activated: "Activated", off: "Turn off", on: "Turn on", isOff: "Off", turnedOff: "Animation turned off: it will not play when you sit down", turnedOn: "Animation turned on", special: "✨ Special", again: "↻ Again" },
};
const wordsFor = (locale: string) => words[locale] ?? words.en;
export const marketLabel = (locale: string) => wordsFor(locale).title;
export const enigmaLabel = (locale: string) => wordsFor(locale).label;

// The entrance effect itself: dark smoke, flashes of lightning, rings of light and a glitching title, about 3.6 seconds, over a seat photo.
// Only the player's own name is shown (no "arrived" word). With no name, the first word of the old title ("ENİGMA") is shown.
export const arrivalLabel = (locale: string, name: string) => {
  const who = (name || "").trim().replace(/\s+/g, " ").slice(0, 20); // the whole game name (a name like "P ə b a h" is not cut to its first letter)
  return who || wordsFor(locale).label.split(" ")[0];
};

export const ENIGMA_VIDEO = "/bottle2/video/enigma-v2.mp4";
// The name in the middle is replaced by the Enigma video (6.4 s, square, with sound; cut before the "ENIGMA" title and the spoken name): it covers the photo and plays once.
// When the browser refuses sound without a tap it plays muted. It is taken away when the video ends (at the latest after 11 s).
export function EnigmaEffect({ label: _label }: { label: string }) {
  const [over, setOver] = useState(false);
  const [fade, setFade] = useState(false);
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = ref.current;
    let gone = false;
    const end = () => { if (gone) return; gone = true; setFade(true); window.setTimeout(() => setOver(true), 400); };
    const guard = window.setTimeout(end, 11000);
    if (video) {
      video.muted = false;
      video.play().catch(() => { video.muted = true; void video.play().catch(end); });
      video.addEventListener("ended", end);
    }
    return () => { gone = true; window.clearTimeout(guard); video?.removeEventListener("ended", end); };
  }, []);
  if (over) return null;
  const smoke = [
    { x: "-30%", y: "-26%", d: "0s", c: "rgba(76,29,149,0.9)" }, { x: "32%", y: "-22%", d: "0.15s", c: "rgba(15,5,30,0.95)" },
    { x: "-36%", y: "20%", d: "0.3s", c: "rgba(15,5,30,0.95)" }, { x: "34%", y: "26%", d: "0.1s", c: "rgba(109,40,217,0.85)" },
    { x: "0%", y: "-38%", d: "0.4s", c: "rgba(30,8,60,0.95)" }, { x: "0%", y: "34%", d: "0.25s", c: "rgba(88,28,135,0.9)" },
  ];
  // The dark layer, the flash and the rings sit exactly on the photo (inset-0); only the smoke has a bigger box around it.
  return (
    <span aria-hidden="true" className="pointer-events-none absolute inset-0 z-[8]">
      <span className="absolute inset-0 rounded-[14%] bg-[radial-gradient(circle,rgba(30,0,60,0.35)_0%,rgba(6,0,16,0.92)_100%)] animate-[enigma-dark_3.6s_ease-in-out_forwards] motion-reduce:hidden" />
      <span className="absolute -inset-[45%]">
        {smoke.map((blob, i) => (
          <span key={i} className="absolute left-[27%] top-[27%] h-[46%] w-[46%] rounded-full opacity-0 animate-[enigma-smoke_3.2s_ease-out_forwards] motion-reduce:hidden" style={{ background: `radial-gradient(circle, ${blob.c} 0%, transparent 72%)`, animationDelay: blob.d, "--sx": blob.x, "--sy": blob.y } as CSSProperties} />
        ))}
      </span>
      <span className="absolute inset-0 rounded-[14%] bg-[#e9d5ff] opacity-0 animate-[enigma-flash_3.6s_linear_forwards] motion-reduce:hidden" />
      <video ref={ref} src={ENIGMA_VIDEO} playsInline preload="auto" className={`absolute inset-0 h-full w-full rounded-[14%] object-cover transition-opacity duration-300 ${fade ? "opacity-0" : "opacity-100"}`} />
      <span className="absolute inset-0 rounded-[14%] border-[0.5cqmin] border-[#c084fc] opacity-0 shadow-[0_0_2.4cqmin_#a855f7] animate-[enigma-ring_1.5s_ease-out_0.2s_forwards] motion-reduce:hidden" />
      <span className="absolute inset-0 rounded-[14%] border-[0.4cqmin] border-[#f0abfc] opacity-0 shadow-[0_0_2cqmin_#e879f9] animate-[enigma-ring_1.5s_ease-out_0.75s_forwards] motion-reduce:hidden" />
    </span>
  );
}

// "Daisy rain" entrance effect: real daisy pictures (flower7) fall abundantly over the whole width of the photo and pile up along the lower part (left, centre and right). The frame clips them, so nothing spills below the bottom edge. About 4 s, like Enigma.
const DAISY_FLOWERS = (() => {
  const out: { x: number; yr: number; y0: number; size: number; spin: number; delay: string }[] = [];
  let i = 0;
  const col = (center: number) => {
    for (let r = 0; r < 4; r++) {
      const size = 18 + ((i * 7) % 10);
      out.push({
        x: center - size / 2,            // centred on "center" so columns are evenly spread across the width
        yr: 54 + r * 9 + ((i * 5) % 4),  // lower band; frame clips anything past the bottom
        y0: -30 - ((i * 17) % 34),
        size,
        spin: (i % 2 ? 1 : -1) * (150 + ((i * 40) % 210)),
        delay: ((i * 0.09) % 1.6).toFixed(2),
      });
      i++;
    }
  };
  for (const center of [6, 18, 30, 42, 54, 66, 78, 92]) col(center);  // full width: left, centre, right all fill
  return out;
})();
export function DaisyEffect() {
  const [over, setOver] = useState(false);
  useEffect(() => { const timer = window.setTimeout(() => setOver(true), 4200); return () => window.clearTimeout(timer); }, []);
  if (over) return null;
  return (
    <span aria-hidden="true" className="pointer-events-none absolute inset-0 z-[8] overflow-hidden rounded-[14%] animate-[daisy-clear_4.2s_linear_forwards] motion-reduce:hidden">
      {DAISY_FLOWERS.map((fl, i) => (
        <img key={i} src="/custom/gifts/flower7.webp" alt="" draggable={false}
          className="absolute opacity-0 drop-shadow-[0_0.3cqmin_0.4cqmin_rgba(0,0,0,0.3)] motion-reduce:hidden"
          style={{ left: `${fl.x}%`, width: `${fl.size}%`, ["--y0" as string]: `${fl.y0}%`, ["--yr" as string]: `${fl.yr}%`, ["--spin" as string]: `${fl.spin}deg`, animation: `daisy-drop 1.25s ${fl.delay}s cubic-bezier(0.35,0.7,0.6,1) forwards` } as CSSProperties} />
      ))}
    </span>
  );
}

const left = (iso: string, w: Words) => {
  const ms = new Date(iso).getTime() - Date.now();
  if (!(ms > 0)) return null;
  const d = Math.floor(ms / 86400000), h = Math.floor((ms % 86400000) / 3600000);
  return d > 0 ? `${d} ${w.days} ${h} ${w.hours}` : `${Math.max(1, h)} ${w.hours}`;
};

export function BonusMarket({ locale, online, hearts, onHearts, avatar, name }: { locale: string; online: boolean; hearts: number; onHearts: (hearts: number) => void; avatar?: string; name?: string }) {
  const w = wordsFor(locale);
  const [info, setInfo] = useState<BottleFxInfo | null>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const load = useCallback(() => { if (online) void bottleEffectsInfo().then((data) => { if (data) setInfo(data); }); }, [online]);
  useEffect(load, [load]);
  const crystals = info?.crystals ?? 0;
  const mine = info?.effects.find((item) => item.effect === "enigma");
  const remaining = mine ? left(mine.expires_at, w) : null;
  useEffect(preloadButterflies, []);
  const mineDaisy = info?.effects.find((item) => item.effect === "daisy");
  const remainingDaisy = mineDaisy ? left(mineDaisy.expires_at, w) : null;
  const mineBf = info?.effects.find((item) => item.effect === "bflies");
  const remainingBf = mineBf ? left(mineBf.expires_at, w) : null;
  // Which owned effect is active on entrance: the one the player picked, else the one lasting longest.
  const owned = info?.effects ?? [];
  // Turned-off ones play for nobody (paket-RK), so they are left out here the same way the server leaves them out.
  const playing = owned.filter((item) => !item.muted);
  // the same as the server (paket-SK, bottle2_effect_of): the last one bought / activated / turned on; an older server without chosen_at: the chosen one, else the longest
  const stamp = (item: (typeof playing)[number]) => (item.chosen_at ? new Date(item.chosen_at).getTime() : item.chosen ? 1 : 0);
  const activeEffect = playing.length ? [...playing].sort((a, b) => stamp(b) - stamp(a) || new Date(b.expires_at).getTime() - new Date(a.expires_at).getTime())[0].effect : null;
  const isMuted = (effect: string) => Boolean(owned.find((item) => item.effect === effect)?.muted);
  const buy = async (effect: string, price: number) => {
    if (busy) return;
    if (!online) return setNote(w.offline);
    if (crystals < price) return setNote(w.needCrystals);
    setBusy(true); setNote(null);
    const result = await bottleBuyEffect(effect);
    setBusy(false);
    if (result?.error === "crystals") return setNote(w.needCrystals);
    if (result && result.expires_at) { setNote(w.bought); load(); }
  };
  const activate = async (effect: string) => {
    if (busy) return;
    setBusy(true); setNote(null);
    const result = await bottleSetEffect(effect);
    setBusy(false);
    if (result?.ok) { setNote(w.activated); load(); }
  };
  const mute = async (effect: string, muted: boolean) => {
    if (busy) return;
    setBusy(true); setNote(null);
    const result = await bottleMuteEffect(effect, muted);
    setBusy(false);
    if (result?.ok) { setNote(muted ? w.turnedOff : w.turnedOn); load(); }
  };

  // The market (design A): your own seat card on top plays the picked animation over and over, the same size as at the table;
  // below are the sections and their cards, at the bottom the picked one's price, state and the Buy button.
  type Item = { fx: string; emoji: string; title: string; tint: [string, string]; price: number };
  const wingItem = (wing: Wing): Item => ({ fx: wing.key, emoji: wing.emoji, title: wingName(wing, locale), tint: wing.tint, price: BFLIES_PRICE });
  const group = (name: Wing["group"]) => WINGS.filter((wing) => wing.group === name).map(wingItem);
  const sections: { title: string; blurb: string; items: Item[] }[] = [
    { title: w.special, blurb: w.blurb, items: [
      { fx: "enigma", emoji: "🌀", title: w.item, tint: ["#4c1d95", "#07010f"], price: ENIGMA_PRICE },
      { fx: "daisy", emoji: "🌼", title: w.daisyItem, tint: ["#166534", "#052e16"], price: DAISY_PRICE },
      { fx: "bflies", emoji: "🦋", title: w.bfItem, tint: ["#9d174d", "#3b0322"], price: BFLIES_PRICE },
    ] },
    { title: w.swarmTitle, blurb: w.swarmBlurb, items: SWARMS.map((swarm) => ({ fx: swarm.key, emoji: swarm.emoji, title: swarmName(swarm, locale), tint: swarm.tint, price: BFLIES_PRICE })) },
    { title: w.wingTitle, blurb: w.wingBlurb, items: group("butterfly") },
    { title: w.glassTitle, blurb: w.wingBlurb, items: group("glass") },
    { title: w.featherTitle, blurb: w.wingBlurb, items: group("feather") },
    { title: w.showerTitle, blurb: w.showerBlurb, items: group("shower") },
    { title: w.wolfTitle, blurb: w.wolfBlurb, items: group("wolf") },
    { title: w.angelTitle, blurb: w.wingBlurb, items: group("angel") },
    { title: w.classicTitle, blurb: w.wingBlurb, items: group("classic") },
    { title: w.flagTitle, blurb: w.wingBlurb, items: group("flag") },
    { title: w.flagFeatherTitle, blurb: w.wingBlurb, items: group("flagfeather") },
    { title: w.skullTitle, blurb: w.wingBlurb, items: group("skull") },
    { title: w.crownTitle, blurb: w.wingBlurb, items: group("crown") },
  ];
  const [tab, setTab] = useState(0);
  const [pickedFx, setPickedFx] = useState("enigma");
  const [play, setPlay] = useState(1);
  const section = sections[tab] ?? sections[0];
  const picked = sections.flatMap((item) => item.items).find((item) => item.fx === pickedFx) ?? section.items[0];
  // plays again and again: each kind for as long as it lasts on the table, then a short pause
  const playMs = pickedFx === "enigma" ? 8400 : pickedFx === "daisy" ? 5200 : pickedFx === "bflies" || pickedFx.startsWith("bf_") || pickedFx === "sw_bfly" ? 7000 : 10800;
  useEffect(() => { const timer = window.setTimeout(() => setPlay((value) => value + 1), playMs); return () => window.clearTimeout(timer); }, [play, playMs]);
  const choose = (fx: string) => { setPickedFx(fx); setPlay((value) => value + 1); };
  const tabRow = useRef<HTMLDivElement>(null);
  const goTab = (index: number) => {
    const next = Math.max(0, Math.min(sections.length - 1, index));
    setTab(next);
    choose(sections[next].items[0].fx);
    tabRow.current?.querySelector<HTMLElement>(`[data-tab="${next}"]`)?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
  };
  const pickedOwn = info?.effects.find((item) => item.effect === picked.fx);
  const pickedRest = pickedOwn ? left(pickedOwn.expires_at, w) : null;
  return (
    <div className="flex min-h-0 flex-1 flex-col text-[#1F2937]">
      {/* your seat card: the photo is 60 % of the box, as at the table, so the animation has the size it has there */}
      <div className="relative isolate h-[clamp(200px,38cqmin,290px)] shrink-0 overflow-hidden rounded-xl">
        {/* the wooden table of the game (the same picture, drawn the same way as at the table) */}
        <WoodTable src="/bottle/table8s.jpg" className="pointer-events-none absolute inset-0 -z-10 h-full w-full" />
        <div className="absolute inset-x-2 top-1.5 z-20 flex items-center justify-between gap-2 text-[12px] font-black text-white [text-shadow:0_1px_3px_rgba(0,0,0,0.7)]">
          <span className="min-w-0 truncate">{picked.emoji} {picked.title}</span>
          <span className="shrink-0 tabular-nums">💎 {crystals.toLocaleString()}</span>
        </div>
        <div className="absolute left-1/2 top-1/2 isolate h-[clamp(88px,16cqmin,118px)] w-[clamp(88px,16cqmin,118px)] -translate-x-1/2 -translate-y-[58%]">
          {/* the seat card: the photo fills it, the wings stay under it */}
          <img src={avatar || "/custom/profile/nophoto.svg"} alt="" className="absolute inset-0 h-full w-full rounded-[14%] bg-surface-2 object-cover shadow-[0_4px_10px_rgba(0,0,0,0.4)]" />
          {picked.fx === "enigma" ? <EnigmaEffect key={play} label={arrivalLabel(locale, name ?? "")} /> : picked.fx === "daisy" ? <DaisyEffect key={play} /> : <ButterflyEffect key={`${picked.fx}-${play}`} scene={swarmScene(picked.fx)} />}
          {name ? <span className="absolute inset-x-[-30%] top-[103%] z-20 truncate text-center text-[12px] font-black text-white [text-shadow:0_1px_3px_rgba(0,0,0,0.7)]">{name}</span> : null}
        </div>
        <button type="button" onClick={() => setPlay((value) => value + 1)} className="absolute bottom-1.5 right-2 z-20 rounded-full bg-black/45 px-2.5 py-1 text-[11px] font-black text-white">{w.again}</button>
      </div>
      {/* the sections: ‹ › go to the one before / after (on a computer the row cannot be swiped) */}
      <div className="mt-2 flex shrink-0 items-center gap-1">
        <button type="button" aria-label="‹" disabled={tab === 0} onClick={() => goTab(tab - 1)} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F3F4F6] text-lg font-black leading-none text-[#7C3AED] disabled:opacity-35">‹</button>
      <div ref={tabRow} className="flex min-w-0 flex-1 gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none]">
        {sections.map((item, index) => <button key={item.title} type="button" data-tab={index} onClick={() => goTab(index)} className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-black ${index === tab ? "bg-[#7C3AED] text-white" : "bg-[#F3F4F6] text-[#6B7280]"}`}>{item.title}</button>)}
      </div>
        <button type="button" aria-label="›" disabled={tab === sections.length - 1} onClick={() => goTab(tab + 1)} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F3F4F6] text-lg font-black leading-none text-[#7C3AED] disabled:opacity-35">›</button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        <p className="mb-1.5 text-[11px] leading-snug text-[#6B7280]">{section.blurb}</p>
        <div className="grid grid-cols-2 gap-2">
          {section.items.map((item) => {
            const own = info?.effects.find((row) => row.effect === item.fx);
            return (
              <button key={item.fx} type="button" aria-pressed={item.fx === picked.fx} onClick={() => choose(item.fx)} className={`relative rounded-2xl border-[3px] p-2 text-left text-white shadow-[0_0_10px_rgba(0,0,0,0.2)] ${item.fx === picked.fx ? "border-[#FACC15]" : "border-transparent"}`} style={{ background: `radial-gradient(circle at 30% 20%, ${item.tint[0]} 0%, ${item.tint[1]} 100%)` }}>
                {/* a still frame of the effect round the player's own photo (the box is a seat: the photo is its middle 60 %) */}
                <span aria-hidden="true" className="relative -mx-0.5 -mt-0.5 mb-1.5 block h-[96px] overflow-hidden rounded-[10px] bg-black/25">
                  <span className="absolute left-1/2 top-1/2 isolate h-[68px] w-[68px] -translate-x-1/2 -translate-y-1/2">
                    <img src={avatar || "/custom/profile/nophoto.svg"} alt="" loading="lazy" className="absolute inset-[20%] h-[60%] w-[60%] rounded-[14%] object-cover shadow-[0_2px_6px_rgba(0,0,0,0.45)]" />
                    {item.fx === "enigma" ? <span className="absolute inset-[12%] z-[8] rounded-[18%] bg-[radial-gradient(circle,transparent_45%,rgba(124,58,237,0.75)_70%,transparent_78%)] shadow-[0_0_18px_6px_rgba(168,85,247,0.7)]" />
                      : item.fx === "daisy" ? <span className="absolute inset-x-[-40%] bottom-[8%] z-[8] flex justify-center gap-0.5 text-[15px] leading-none">🌼<span className="-mt-2">🌼</span>🌼<span className="-mt-1">🌼</span>🌼</span>
                      : <WingsStill scene={swarmScene(item.fx)} />}
                  </span>
                  <span className="absolute left-1.5 top-1 text-sm leading-none">{item.emoji}</span>
                </span>
                <span className="mt-1 block min-h-[2.4em] text-[12.5px] font-black leading-tight">{item.title}</span>
                <span className="mt-0.5 block text-[11px] font-bold text-white/85">{own ? <span className="text-[#86EFAC]">✓ {w.active}</span> : <>💎 {item.price.toLocaleString()} · {w.week}</>}</span>
              </button>
            );
          })}
        </div>
      </div>
      <div className="mt-2 shrink-0 rounded-xl bg-[#FAF5FF] p-2">
        {pickedRest ? (
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#15803D]">✓ {w.active}: {pickedRest} {w.left}</span>
            <span className="flex shrink-0 items-center gap-1">
              {isMuted(picked.fx)
                ? <span className="rounded-full bg-[#4B5563] px-2 py-0.5 text-[10px] font-black text-[#E5E7EB]">○ {w.isOff}</span>
                : activeEffect === picked.fx
                  ? <span className="rounded-full bg-[#16a34a] px-2 py-0.5 text-[10px] font-black text-white">● {w.active}</span>
                  : <button type="button" disabled={busy} onClick={() => void activate(picked.fx)} className="rounded-full border border-[#7C3AED] px-2 py-0.5 text-[10px] font-bold text-[#7C3AED]">{w.pick}</button>}
              <button type="button" disabled={busy} aria-pressed={isMuted(picked.fx)} onClick={() => void mute(picked.fx, !isMuted(picked.fx))} className={`rounded-full px-2 py-0.5 text-[10px] font-black ${isMuted(picked.fx) ? "bg-[#16a34a] text-white" : "border border-[#F87171] text-[#DC2626]"}`}>{isMuted(picked.fx) ? `⏻ ${w.on}` : `⏻ ${w.off}`}</button>
            </span>
          </div>
        ) : null}
        <div className="flex items-center gap-2">
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-black">{picked.emoji} {picked.title}</span>
            <span className="text-xs font-bold text-[#6B7280]">💎 {picked.price.toLocaleString()} · {w.week}</span>
          </span>
          <button type="button" disabled={busy} onClick={() => void buy(picked.fx, picked.price)} className={`shrink-0 rounded-xl px-5 py-2.5 text-sm font-black ${crystals >= picked.price ? "bg-[#7C3AED] text-white" : "bg-[#9CA3AF] text-white"}`}>{pickedRest ? w.extend : w.buy}</button>
        </div>
        {note ? <p role="status" className="mt-1.5 rounded-lg bg-[#F3E8FF] p-1.5 text-center text-xs font-bold text-[#6D28D9]">{note}</p> : null}
      </div>
    </div>
  );
}
