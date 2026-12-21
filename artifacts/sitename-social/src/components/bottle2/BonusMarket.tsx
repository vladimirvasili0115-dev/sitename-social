"use client";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { BFLIES_PRICE, preloadButterflies } from "./ButterflyEffect";
import { SWARMS, WINGS, swarmName, wingName } from "./butterflySwarms";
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
};
const words: Record<string, Words> = {
  az: { title: "Animasiya marketi", balance: "Balansın", exchange: "Ürəyi kristala dəyiş", rate: "1 💎 = {n} ❤️", buy: "Al", extend: "7 gün də uzat", preview: "Önizləmə", active: "Aktivdir", left: "qalıb", item: "ENİGMA", blurb: "Masaya oturanda şəklinin üstündə 3–4 saniyəlik qorxulu giriş effekti oynayır. Bütün masa görür.", week: "7 gün", needHearts: "Ürək çatmır", needCrystals: "Kristal çatmır", offline: "Animasiya marketi yalnız onlayn oyunda işləyir.", done: "Dəyişdirildi", bought: "Effekt aktivdir!", days: "gün", hours: "saat", label: "ENİGMA GƏLDİ", daisyItem: "Çobanyastığı yağışı", daisyBlurb: "Masaya girəndə şəklinin üstünə çobanyastığı gülləri tökülür.", wingTitle: "🦋 Kəpənək qanadları", glassTitle: "🔮 Vitraj qanadlar", featherTitle: "🪶 Lələk qanadları", angelTitle: "👼 Mələk və xüsusi qanadlar", classicTitle: "🪽 Klassik qanadlar", flagTitle: "🏳️ Bayraq qanadları", flagFeatherTitle: "🏳️ Bayraq lələk qanadları", skullTitle: "💀 Alovlu kəllələr", crownTitle: "👑 Tac qanadları", wolfTitle: "🐺 Canavarlar", wolfBlurb: "Masaya girəndə şəklinin üstündə qanadlı canavar peyda olur. Bütün masa görür.", showerTitle: "💐 Çiçək, ürək və brilyant", showerBlurb: "Masaya girəndə yuxarıdan düşür və şəklinin alt çərçivəsində dayanır. Bütün masa görür.", wingBlurb: "Masaya girəndə şəklinin arxasında qanadlar açılır, sonra yığılır. Bütün masa görür.", swarmTitle: "🦋 Kəpənək sürüləri", swarmBlurb: "Masaya girəndə şəklinin ətrafında 6 saniyə kəpənəklər uçur — hər birinin öz rəngi və uçuş forması var. Bütün masa görür.", bfItem: "Çəhrayı kəpənəklər", bfBlurb: "Masaya girəndə şəklinin ətrafında 6 saniyə çəhrayı kəpənəklər uçur. Bütün masa görür.", pick: "Aktiv et", activated: "Aktiv edildi", off: "Söndür", on: "Yandır", isOff: "Söndürülüb", turnedOff: "Animasiya söndürüldü: masaya girəndə oynamayacaq", turnedOn: "Animasiya yandırıldı" },
  ka: { title: "ანიმაციების მარკეტი", balance: "შენი ბალანსი", exchange: "გული გადაცვალე კრისტალში", rate: "1 💎 = {n} ❤️", buy: "ყიდვა", extend: "კიდევ 7 დღით გაგრძელება", preview: "წინასწარი ნახვა", active: "აქტიურია", left: "დარჩა", item: "ENIGMA", blurb: "მაგიდასთან დაჯდომისას შენს ფოტოზე 3–4 წამიანი შემზარავი შესვლის ეფექტი ჩაირთვება. მთელი მაგიდა ხედავს.", week: "7 დღე", needHearts: "გული არ გყოფნის", needCrystals: "კრისტალი არ გყოფნის", offline: "ანიმაციების მარკეტი მხოლოდ ონლაინ თამაშში მუშაობს.", done: "გადაცვლილია", bought: "ეფექტი აქტიურია!", days: "დღე", hours: "სთ", label: "ENIGMA მოვიდა", daisyItem: "გვირილების წვიმა", daisyBlurb: "მაგიდასთან შესვლისას შენს ფოტოზე გვირილები ცვივა.", wingTitle: "🦋 პეპლის ფრთები", glassTitle: "🔮 ვიტრაჟის ფრთები", featherTitle: "🪶 ბუმბულის ფრთები", angelTitle: "👼 ანგელოზის და განსაკუთრებული ფრთები", classicTitle: "🪽 კლასიკური ფრთები", flagTitle: "🏳️ დროშის ფრთები", flagFeatherTitle: "🏳️ დროშის ბუმბულის ფრთები", skullTitle: "💀 ცეცხლოვანი თავის ქალები", crownTitle: "👑 გვირგვინის ფრთები", wolfTitle: "🐺 მგლები", wolfBlurb: "მაგიდასთან შესვლისას შენს ფოტოზე ფრთოსანი მგელი ჩნდება.", showerTitle: "💐 ყვავილები, გულები და ბრილიანტები", showerBlurb: "მაგიდასთან შესვლისას ზემოდან ცვივა და შენი ფოტოს ქვედა ჩარჩოზე ჩერდება.", wingBlurb: "მაგიდასთან შესვლისას შენი ფოტოს უკან ფრთები იშლება.", swarmTitle: "🦋 პეპლების გუნდები", swarmBlurb: "მაგიდასთან შესვლისას შენი ფოტოს გარშემო 6 წამი პეპლები დაფრინავენ — თითოეულს თავისი ფერი და ფორმა აქვს.", bfItem: "ვარდისფერი პეპლები", bfBlurb: "მაგიდასთან შესვლისას შენი ფოტოს გარშემო 6 წამი ვარდისფერი პეპლები დაფრინავენ.", pick: "გააქტიურება", activated: "გააქტიურებულია", off: "გამორთვა", on: "ჩართვა", isOff: "გამორთულია", turnedOff: "ანიმაცია გამორთულია: მაგიდასთან შესვლისას არ ჩაირთვება", turnedOn: "ანიმაცია ჩართულია" },
  tr: { title: "Animasyon market", balance: "Bakiyen", exchange: "Kalbi kristale çevir", rate: "1 💎 = {n} ❤️", buy: "Satın al", extend: "7 gün daha uzat", preview: "Önizleme", active: "Aktif", left: "kaldı", item: "ENİGMA", blurb: "Masaya oturduğunda fotoğrafının üstünde 3–4 saniyelik ürpertici giriş efekti oynar. Tüm masa görür.", week: "7 gün", needHearts: "Kalp yetmiyor", needCrystals: "Kristal yetmiyor", offline: "Bonus market yalnızca çevrimiçi oyunda çalışır.", done: "Çevrildi", bought: "Efekt aktif!", days: "gün", hours: "saat", label: "ENİGMA GELDİ", daisyItem: "Papatya yağmuru", daisyBlurb: "Masaya girince fotoğrafının üstüne papatyalar düşer.", wingTitle: "🦋 Kelebek kanatları", glassTitle: "🔮 Vitray kanatlar", featherTitle: "🪶 Tüy kanatlar", angelTitle: "👼 Melek ve özel kanatlar", classicTitle: "🪽 Klasik kanatlar", flagTitle: "🏳️ Bayrak kanatları", flagFeatherTitle: "🏳️ Bayrak tüy kanatları", skullTitle: "💀 Alevli kafatasları", crownTitle: "👑 Taç kanatları", wolfTitle: "🐺 Kurtlar", wolfBlurb: "Masaya girince fotoğrafının üstünde kanatlı bir kurt belirir. Tüm masa görür.", showerTitle: "💐 Çiçek, kalp ve pırlanta", showerBlurb: "Masaya girince yukarıdan düşer ve fotoğrafının alt çerçevesinde durur. Tüm masa görür.", wingBlurb: "Masaya girince fotoğrafının arkasında kanatlar açılır, sonra kapanır. Tüm masa görür.", swarmTitle: "🦋 Kelebek sürüleri", swarmBlurb: "Masaya girince fotoğrafının etrafında 6 saniye kelebekler uçar — her birinin kendi rengi ve uçuş şekli var. Tüm masa görür.", bfItem: "Pembe kelebekler", bfBlurb: "Masaya girince fotoğrafının etrafında 6 saniye pembe kelebekler uçar. Tüm masa görür.", pick: "Aktif et", activated: "Aktif edildi", off: "Kapat", on: "Aç", isOff: "Kapalı", turnedOff: "Animasyon kapatıldı: masaya girince oynamayacak", turnedOn: "Animasyon açıldı" },
  ru: { title: "Маркет анимаций", balance: "Твой баланс", exchange: "Обменять сердца на кристаллы", rate: "1 💎 = {n} ❤️", buy: "Купить", extend: "Продлить на 7 дней", preview: "Предпросмотр", active: "Активен", left: "осталось", item: "ЭНИГМА", blurb: "Когда ты садишься за стол, над твоим фото на 3–4 секунды играет жуткий эффект появления. Видит весь стол.", week: "7 дней", needHearts: "Не хватает сердец", needCrystals: "Не хватает кристаллов", offline: "Бонус-маркет работает только в онлайн-игре.", done: "Обменяно", bought: "Эффект активен!", days: "дн.", hours: "ч.", label: "ЭНИГМА ПРИШЁЛ", daisyItem: "Дождь из ромашек", daisyBlurb: "При входе за стол на фото падают ромашки.", wingTitle: "🦋 Крылья бабочек", glassTitle: "🔮 Витражные крылья", featherTitle: "🪶 Перьевые крылья", angelTitle: "👼 Ангельские и особые крылья", classicTitle: "🪽 Классические крылья", flagTitle: "🏳️ Крылья-флаги", flagFeatherTitle: "🏳️ Перьевые крылья-флаги", skullTitle: "💀 Огненные черепа", crownTitle: "👑 Крылья с короной", wolfTitle: "🐺 Волки", wolfBlurb: "При входе за стол на фото появляется крылатый волк. Видит весь стол.", showerTitle: "💐 Цветы, сердца и бриллианты", showerBlurb: "При входе за стол падают сверху и остаются на нижней рамке фото. Видит весь стол.", wingBlurb: "При входе за стол за фото раскрываются крылья, потом складываются. Видит весь стол.", swarmTitle: "🦋 Стаи бабочек", swarmBlurb: "При входе за стол вокруг фото 6 секунд летают бабочки — у каждой стаи свой цвет и форма полёта. Видит весь стол.", bfItem: "Розовые бабочки", bfBlurb: "При входе за стол вокруг фото 6 секунд летают розовые бабочки. Видит весь стол.", pick: "Включить", activated: "Включено", off: "Выключить", on: "Включить", isOff: "Выключено", turnedOff: "Анимация выключена: при входе за стол не играет", turnedOn: "Анимация включена" },
  en: { title: "Animation market", balance: "Your balance", exchange: "Exchange hearts for crystals", rate: "1 💎 = {n} ❤️", buy: "Buy", extend: "Extend by 7 days", preview: "Preview", active: "Active", left: "left", item: "ENIGMA", blurb: "When you sit down at the table, a 3–4 second spooky entrance effect plays over your photo. The whole table sees it.", week: "7 days", needHearts: "Not enough hearts", needCrystals: "Not enough crystals", offline: "The bonus market only works in the online game.", done: "Exchanged", bought: "Effect is active!", days: "d", hours: "h", label: "ENIGMA HAS ARRIVED", daisyItem: "Daisy rain", daisyBlurb: "Daisies fall onto your photo when you sit at a table.", wingTitle: "🦋 Butterfly wings", glassTitle: "🔮 Stained-glass wings", featherTitle: "🪶 Feather wings", angelTitle: "👼 Angel and special wings", classicTitle: "🪽 Classic wings", flagTitle: "🏳️ Flag wings", flagFeatherTitle: "🏳️ Flag feather wings", skullTitle: "💀 Flaming skulls", crownTitle: "👑 Crown wings", wolfTitle: "🐺 Wolves", wolfBlurb: "A winged wolf appears over your photo when you sit at a table. The whole table sees it.", showerTitle: "💐 Flowers, hearts and brilliants", showerBlurb: "They fall from above when you sit at a table and stay on the bottom edge of your photo frame. The whole table sees it.", wingBlurb: "Wings open behind your photo when you sit at a table, then fold. The whole table sees it.", swarmTitle: "🦋 Butterfly swarms", swarmBlurb: "Butterflies fly around your photo for 6 seconds when you sit at a table — each swarm has its own colour and flight shape. The whole table sees it.", bfItem: "Pink butterflies", bfBlurb: "Pink butterflies fly around your photo for 6 seconds when you sit at a table. The whole table sees it.", pick: "Set active", activated: "Activated", off: "Turn off", on: "Turn on", isOff: "Off", turnedOff: "Animation turned off: it will not play when you sit down", turnedOn: "Animation turned on" },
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

export function BonusMarket({ locale, online, hearts, onHearts, onPreview }: { locale: string; online: boolean; hearts: number; onHearts: (hearts: number) => void; onPreview: (effect: string) => void }) {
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
  const activeEffect = playing.find((item) => item.chosen)?.effect ?? (playing.length ? [...playing].sort((a, b) => new Date(b.expires_at).getTime() - new Date(a.expires_at).getTime())[0].effect : null);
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

  // One butterfly swarm (paket-RX) or wings (paket-RY) of the market: the same buttons as the cards above, coloured after it.
  const fxCard = (fx: string, emoji: string, title: string, tint: [string, string]) => {
    const owned = info?.effects.find((item) => item.effect === fx);
    const rest = owned ? left(owned.expires_at, w) : null;
    return (
      <div key={fx} className="relative mt-2 overflow-hidden rounded-2xl p-3 text-white shadow-[0_0_12px_rgba(0,0,0,0.25)]" style={{ background: `radial-gradient(circle at 30% 20%, ${tint[0]} 0%, ${tint[1]} 100%)` }}>
        <p className="relative text-base font-black leading-tight">{emoji} {title}</p>
        <p className="relative mt-1 text-sm font-bold text-white/85">💎 {BFLIES_PRICE.toLocaleString()} · {w.week}</p>
        {rest ? (
          <div className="relative mt-1 flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#86EFAC]">✓ {w.active}: {rest} {w.left}</span>
            <span className="flex shrink-0 items-center gap-1">
              {isMuted(fx)
                ? <span className="rounded-full bg-[#4B5563] px-2 py-0.5 text-[10px] font-black text-[#E5E7EB]">○ {w.isOff}</span>
                : activeEffect === fx
                  ? <span className="rounded-full bg-[#16a34a] px-2 py-0.5 text-[10px] font-black text-white">● {w.active}</span>
                  : <button type="button" disabled={busy} onClick={() => void activate(fx)} className="rounded-full border border-white/60 px-2 py-0.5 text-[10px] font-bold text-white">{w.pick}</button>}
              <button type="button" disabled={busy} aria-pressed={isMuted(fx)} onClick={() => void mute(fx, !isMuted(fx))} className={`rounded-full px-2 py-0.5 text-[10px] font-black ${isMuted(fx) ? "bg-[#16a34a] text-white" : "border border-[#FCA5A5] text-[#FECACA]"}`}>{isMuted(fx) ? `⏻ ${w.on}` : `⏻ ${w.off}`}</button>
            </span>
          </div>
        ) : null}
        <div className="relative mt-2 flex gap-2">
          <button type="button" onClick={() => onPreview(fx)} className="flex-1 rounded-xl border border-white/60 bg-transparent py-1.5 text-sm font-bold text-white">▶ {w.preview}</button>
          <button type="button" disabled={busy} onClick={() => void buy(fx, BFLIES_PRICE)} className={`flex-1 rounded-xl py-1.5 text-sm font-black ${crystals >= BFLIES_PRICE ? "bg-white text-[#1F2937]" : "bg-[#4B5563] text-[#D1D5DB]"}`}>{rest ? w.extend : w.buy}</button>
        </div>
      </div>
    );
  };
  return (
    <div className="max-h-[74cqmin] overflow-y-auto text-[#1F2937]">
      <div className="mb-3 flex items-center justify-between rounded-xl bg-[#F3E8FF] px-3 py-2 text-sm font-bold">
        <span>{w.balance}</span>
        <span className="tabular-nums">💎 {crystals.toLocaleString()}</span>
      </div>
      <div className="relative overflow-hidden rounded-2xl bg-[radial-gradient(circle_at_30%_20%,#4c1d95_0%,#1e0b3a_55%,#07010f_100%)] p-3 text-white shadow-[0_0_24px_rgba(168,85,247,0.55)]">
        <span aria-hidden="true" className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-[#a855f7] opacity-40 blur-2xl" />
        <p className="relative text-lg font-black tracking-[0.12em] [text-shadow:-1px_0_#ff2bd6,1px_0_#22d3ee,0_0_10px_#a855f7]">{w.item}</p>
        <p className="relative mt-1 text-xs leading-snug text-[#E9D5FF]">{w.blurb}</p>
        <p className="relative mt-2 text-sm font-bold text-[#F0ABFC]">💎 {ENIGMA_PRICE.toLocaleString()} · {w.week}</p>
        {remaining ? (
          <div className="relative mt-1 flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#86EFAC]">✓ {w.active}: {remaining} {w.left}</span>
            <span className="flex shrink-0 items-center gap-1">
              {isMuted("enigma")
                ? <span className="rounded-full bg-[#4B5563] px-2 py-0.5 text-[10px] font-black text-[#E5E7EB]">○ {w.isOff}</span>
                : activeEffect === "enigma"
                  ? <span className="rounded-full bg-[#16a34a] px-2 py-0.5 text-[10px] font-black text-white">● {w.active}</span>
                  : <button type="button" disabled={busy} onClick={() => void activate("enigma")} className="rounded-full border border-[#C084FC] px-2 py-0.5 text-[10px] font-bold text-[#E9D5FF]">{w.pick}</button>}
              <button type="button" disabled={busy} aria-pressed={isMuted("enigma")} onClick={() => void mute("enigma", !isMuted("enigma"))} className={`rounded-full px-2 py-0.5 text-[10px] font-black ${isMuted("enigma") ? "bg-[#16a34a] text-white" : "border border-[#FCA5A5] text-[#FECACA]"}`}>{isMuted("enigma") ? `⏻ ${w.on}` : `⏻ ${w.off}`}</button>
            </span>
          </div>
        ) : null}
        <div className="relative mt-2 flex gap-2">
          <button type="button" onClick={() => onPreview("enigma")} className="flex-1 rounded-xl border border-[#C084FC] bg-transparent py-2 text-sm font-bold text-[#E9D5FF]">▶ {w.preview}</button>
          <button type="button" disabled={busy} onClick={() => void buy("enigma", ENIGMA_PRICE)} className={`flex-1 rounded-xl py-2 text-sm font-black ${crystals >= ENIGMA_PRICE ? "bg-[linear-gradient(180deg,#d946ef,#7c3aed)] text-white" : "bg-[#4B5563] text-[#D1D5DB]"}`}>{remaining ? w.extend : w.buy}</button>
        </div>
      </div>
      <div className="relative mt-3 overflow-hidden rounded-2xl bg-[radial-gradient(circle_at_30%_20%,#166534_0%,#14532d_55%,#052e16_100%)] p-3 text-white shadow-[0_0_18px_rgba(134,239,172,0.4)]">
        <span aria-hidden="true" className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-[#86efac] opacity-30 blur-2xl" />
        <p className="relative text-lg font-black tracking-[0.06em]">🌼 {w.daisyItem}</p>
        <p className="relative mt-1 text-xs leading-snug text-[#DCFCE7]">{w.daisyBlurb}</p>
        <p className="relative mt-2 text-sm font-bold text-[#BBF7D0]">💎 {DAISY_PRICE.toLocaleString()} · {w.week}</p>
        {remainingDaisy ? (
          <div className="relative mt-1 flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#86EFAC]">✓ {w.active}: {remainingDaisy} {w.left}</span>
            <span className="flex shrink-0 items-center gap-1">
              {isMuted("daisy")
                ? <span className="rounded-full bg-[#4B5563] px-2 py-0.5 text-[10px] font-black text-[#E5E7EB]">○ {w.isOff}</span>
                : activeEffect === "daisy"
                  ? <span className="rounded-full bg-[#16a34a] px-2 py-0.5 text-[10px] font-black text-white">● {w.active}</span>
                  : <button type="button" disabled={busy} onClick={() => void activate("daisy")} className="rounded-full border border-[#86EFAC] px-2 py-0.5 text-[10px] font-bold text-[#DCFCE7]">{w.pick}</button>}
              <button type="button" disabled={busy} aria-pressed={isMuted("daisy")} onClick={() => void mute("daisy", !isMuted("daisy"))} className={`rounded-full px-2 py-0.5 text-[10px] font-black ${isMuted("daisy") ? "bg-[#16a34a] text-white" : "border border-[#FCA5A5] text-[#FECACA]"}`}>{isMuted("daisy") ? `⏻ ${w.on}` : `⏻ ${w.off}`}</button>
            </span>
          </div>
        ) : null}
        <div className="relative mt-2 flex gap-2">
          <button type="button" onClick={() => onPreview("daisy")} className="flex-1 rounded-xl border border-[#86EFAC] bg-transparent py-2 text-sm font-bold text-[#DCFCE7]">▶ {w.preview}</button>
          <button type="button" disabled={busy} onClick={() => void buy("daisy", DAISY_PRICE)} className={`flex-1 rounded-xl py-2 text-sm font-black ${crystals >= DAISY_PRICE ? "bg-[linear-gradient(180deg,#22c55e,#15803d)] text-white" : "bg-[#4B5563] text-[#D1D5DB]"}`}>{remainingDaisy ? w.extend : w.buy}</button>
        </div>
      </div>
      <div className="relative mt-3 overflow-hidden rounded-2xl bg-[radial-gradient(circle_at_30%_20%,#9d174d_0%,#831843_55%,#3b0322_100%)] p-3 text-white shadow-[0_0_18px_rgba(249,168,212,0.45)]">
        <span aria-hidden="true" className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-[#f9a8d4] opacity-30 blur-2xl" />
        <p className="relative text-lg font-black tracking-[0.06em]">🦋 {w.bfItem}</p>
        <p className="relative mt-1 text-xs leading-snug text-[#FCE7F3]">{w.bfBlurb}</p>
        <p className="relative mt-2 text-sm font-bold text-[#FBCFE8]">💎 {BFLIES_PRICE.toLocaleString()} · {w.week}</p>
        {remainingBf ? (
          <div className="relative mt-1 flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#86EFAC]">✓ {w.active}: {remainingBf} {w.left}</span>
            <span className="flex shrink-0 items-center gap-1">
              {isMuted("bflies")
                ? <span className="rounded-full bg-[#4B5563] px-2 py-0.5 text-[10px] font-black text-[#E5E7EB]">○ {w.isOff}</span>
                : activeEffect === "bflies"
                  ? <span className="rounded-full bg-[#16a34a] px-2 py-0.5 text-[10px] font-black text-white">● {w.active}</span>
                  : <button type="button" disabled={busy} onClick={() => void activate("bflies")} className="rounded-full border border-[#F9A8D4] px-2 py-0.5 text-[10px] font-bold text-[#FCE7F3]">{w.pick}</button>}
              <button type="button" disabled={busy} aria-pressed={isMuted("bflies")} onClick={() => void mute("bflies", !isMuted("bflies"))} className={`rounded-full px-2 py-0.5 text-[10px] font-black ${isMuted("bflies") ? "bg-[#16a34a] text-white" : "border border-[#FCA5A5] text-[#FECACA]"}`}>{isMuted("bflies") ? `⏻ ${w.on}` : `⏻ ${w.off}`}</button>
            </span>
          </div>
        ) : null}
        <div className="relative mt-2 flex gap-2">
          <button type="button" onClick={() => onPreview("bflies")} className="flex-1 rounded-xl border border-[#F9A8D4] bg-transparent py-2 text-sm font-bold text-[#FCE7F3]">▶ {w.preview}</button>
          <button type="button" disabled={busy} onClick={() => void buy("bflies", BFLIES_PRICE)} className={`flex-1 rounded-xl py-2 text-sm font-black ${crystals >= BFLIES_PRICE ? "bg-[linear-gradient(180deg,#ec4899,#be185d)] text-white" : "bg-[#4B5563] text-[#D1D5DB]"}`}>{remainingBf ? w.extend : w.buy}</button>
        </div>
      </div>
      <div className="mt-4 rounded-xl bg-[#FCE7F3] px-3 py-2">
        <p className="text-sm font-black text-[#9D174D]">{w.swarmTitle}</p>
        <p className="mt-0.5 text-xs leading-snug text-[#831843]">{w.swarmBlurb}</p>
      </div>
      {SWARMS.map((swarm) => fxCard(swarm.key, swarm.emoji, swarmName(swarm, locale), swarm.tint))}
      <div className="mt-4 rounded-xl bg-[#FCE7F3] px-3 py-2">
        <p className="text-sm font-black text-[#9D174D]">{w.wingTitle}</p>
        <p className="mt-0.5 text-xs leading-snug text-[#831843]">{w.wingBlurb}</p>
      </div>
      {WINGS.filter((wing) => wing.group === "butterfly").map((wing) => fxCard(wing.key, wing.emoji, wingName(wing, locale), wing.tint))}
      <div className="mt-4 rounded-xl bg-[#FCE7F3] px-3 py-2">
        <p className="text-sm font-black text-[#9D174D]">{w.glassTitle}</p>
        <p className="mt-0.5 text-xs leading-snug text-[#831843]">{w.wingBlurb}</p>
      </div>
      {WINGS.filter((wing) => wing.group === "glass").map((wing) => fxCard(wing.key, wing.emoji, wingName(wing, locale), wing.tint))}
      <div className="mt-4 rounded-xl bg-[#FCE7F3] px-3 py-2">
        <p className="text-sm font-black text-[#9D174D]">{w.featherTitle}</p>
        <p className="mt-0.5 text-xs leading-snug text-[#831843]">{w.wingBlurb}</p>
      </div>
      {WINGS.filter((wing) => wing.group === "feather").map((wing) => fxCard(wing.key, wing.emoji, wingName(wing, locale), wing.tint))}
      <div className="mt-4 rounded-xl bg-[#FCE7F3] px-3 py-2">
        <p className="text-sm font-black text-[#9D174D]">{w.showerTitle}</p>
        <p className="mt-0.5 text-xs leading-snug text-[#831843]">{w.showerBlurb}</p>
      </div>
      {WINGS.filter((wing) => wing.group === "shower").map((wing) => fxCard(wing.key, wing.emoji, wingName(wing, locale), wing.tint))}
      <div className="mt-4 rounded-xl bg-[#FCE7F3] px-3 py-2">
        <p className="text-sm font-black text-[#9D174D]">{w.wolfTitle}</p>
        <p className="mt-0.5 text-xs leading-snug text-[#831843]">{w.wolfBlurb}</p>
      </div>
      {WINGS.filter((wing) => wing.group === "wolf").map((wing) => fxCard(wing.key, wing.emoji, wingName(wing, locale), wing.tint))}
      <div className="mt-4 rounded-xl bg-[#FCE7F3] px-3 py-2">
        <p className="text-sm font-black text-[#9D174D]">{w.angelTitle}</p>
        <p className="mt-0.5 text-xs leading-snug text-[#831843]">{w.wingBlurb}</p>
      </div>
      {WINGS.filter((wing) => wing.group === "angel").map((wing) => fxCard(wing.key, wing.emoji, wingName(wing, locale), wing.tint))}
      <div className="mt-4 rounded-xl bg-[#FCE7F3] px-3 py-2">
        <p className="text-sm font-black text-[#9D174D]">{w.classicTitle}</p>
        <p className="mt-0.5 text-xs leading-snug text-[#831843]">{w.wingBlurb}</p>
      </div>
      {WINGS.filter((wing) => wing.group === "classic").map((wing) => fxCard(wing.key, wing.emoji, wingName(wing, locale), wing.tint))}
      <div className="mt-4 rounded-xl bg-[#FCE7F3] px-3 py-2">
        <p className="text-sm font-black text-[#9D174D]">{w.flagTitle}</p>
        <p className="mt-0.5 text-xs leading-snug text-[#831843]">{w.wingBlurb}</p>
      </div>
      {WINGS.filter((wing) => wing.group === "flag").map((wing) => fxCard(wing.key, wing.emoji, wingName(wing, locale), wing.tint))}
      <div className="mt-4 rounded-xl bg-[#FCE7F3] px-3 py-2">
        <p className="text-sm font-black text-[#9D174D]">{w.flagFeatherTitle}</p>
        <p className="mt-0.5 text-xs leading-snug text-[#831843]">{w.wingBlurb}</p>
      </div>
      {WINGS.filter((wing) => wing.group === "flagfeather").map((wing) => fxCard(wing.key, wing.emoji, wingName(wing, locale), wing.tint))}
      <div className="mt-4 rounded-xl bg-[#FCE7F3] px-3 py-2">
        <p className="text-sm font-black text-[#9D174D]">{w.skullTitle}</p>
        <p className="mt-0.5 text-xs leading-snug text-[#831843]">{w.wingBlurb}</p>
      </div>
      {WINGS.filter((wing) => wing.group === "skull").map((wing) => fxCard(wing.key, wing.emoji, wingName(wing, locale), wing.tint))}
      <div className="mt-4 rounded-xl bg-[#FCE7F3] px-3 py-2">
        <p className="text-sm font-black text-[#9D174D]">{w.crownTitle}</p>
        <p className="mt-0.5 text-xs leading-snug text-[#831843]">{w.wingBlurb}</p>
      </div>
      {WINGS.filter((wing) => wing.group === "crown").map((wing) => fxCard(wing.key, wing.emoji, wingName(wing, locale), wing.tint))}
      {note ? <p role="status" className="sticky bottom-0 mt-2 rounded-lg bg-[#F3E8FF] p-2 text-center text-xs font-bold text-[#6D28D9]">{note}</p> : null}
    </div>
  );
}
