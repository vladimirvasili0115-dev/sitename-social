"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useTranslation } from "@/i18n/useTranslation";
// Georgian next to the Azerbaijani text: L(az, ka) gives the Georgian one when the site is in Georgian, otherwise the Azerbaijani one as before.
const useKa = () => { const { locale } = useTranslation(); return (az: string, ka: string) => (locale === "ka" ? ka : az); };
// Georgian names of the video gifts (the Azerbaijani "name" stays for every other language).
const KA_NAMES: Record<string, string> = { qirmiziejdaha: "წითელი დრაკონი", ildirimqurd: "ელვის მგელი", ulduzseyaheti: "ვარსკვლავური მოგზაურობა", sirena: "სირენა", gulkaretasi: "ვარდების ეტლი", qaranliqhokmdar: "ბნელი მბრძანებელი", senbebir: "მხიარული ჯიქი", aslanailesi: "ლომის ოჯახი", qizilbuynuz: "ოქროს რქები", ulduzyagisi: "ვარსკვლავთცვენა", astronavt: "ასტრონავტი", senkaktus: "მხიარული კაქტუსი", reqqaspisik: "მოცეკვავე კატა", aslandovsan: "ლომი და კურდღელი", ucanaslan: "მფრინავი ლომი", ayunikornu: "მთვარის მარტორქა", kosmikbalina: "კოსმოსური ვეშაპი", feniks: "ფენიქსი", periler: "ფერიები", ildirimqartali: "ელვის არწივი", surprizqutu: "სიურპრიზ ყუთი", kicikdost: "პატარა მეგობარი", buludpisik: "ღრუბელა კატა", qarbebiri: "თოვლის ჯიქი", arfaperisi: "არფის ფერია", kosmikgul: "კოსმოსური ვარდი", goybalina: "ცისფერი ვეშაპი", alovejdaha: "ცეცხლოვანი დრაკონი", melekdoyusu: "ანგელოზების ბრძოლა", kralayi: "მეფე დათვი", kralaslan: "მეფე ლომი", pegas: "პეგასი", melek: "ანგელოზი", gepard: "გეპარდი", agmaral: "თეთრი ირემი", qarsahzadesi: "თოვლის პრინცესა", denizkral: "ზღვის მეფე", demirlord: "რკინის ლორდი", sehneesqi: "სცენის სიყვარული", tenhaqurd: "მარტოხელა მგელი", qarapalto: "შავი პალტო" };
// The name shown for a video gift: Georgian on the Georgian site, otherwise the Azerbaijani "name".
export const videoGiftName = (kind: string, locale: string, name: string) => (locale === "ka" ? KA_NAMES[kind] ?? name : name);

// Premium video gifts "Arkana" (paket-HO) and "Kral Aslan" (paket-HR), "King Aslan" (paket-HS) and nine more (paket-HT): the animation is a short video shown only over the table chat (like a TikTok gift), never on the table.
// It covers the whole chat, plays once with sound and closes by itself; when the browser refuses sound without a tap it plays muted with a sound button.
export const ARKANA_PRICE = 1000;
export const ARKANA_VIDEO = "/bottle2/video/arkana.mp4";
export const ARKANA_THUMB = "/bottle2/gifts/g_arkana.webp";

// Arkana, Kral Aslan and King Aslan have their own server functions; the rest go through bottle2_gift_video (paket-HT), which keeps the prices on the server.
export const VIDEO_GIFTS = {
  arkana: { name: "Arkana", price: ARKANA_PRICE, video: ARKANA_VIDEO, thumb: ARKANA_THUMB, color: "#7C3AED", light: "#C4B5FD" },
  kralaslan: { name: "Kral Aslan", price: 2500, video: "/bottle2/video/kralaslan.mp4", thumb: "/bottle2/gifts/g_kralaslan.webp", color: "#B45309", light: "#FCD34D" },
  kingaslan: { name: "King Aslan", price: 3000, video: "/bottle2/video/kingaslan.mp4", thumb: "/bottle2/gifts/g_kingaslan.webp", color: "#B91C1C", light: "#FCA5A5" },
  surprizqutu: { name: "Sürpriz Qutu", price: 100, video: "/bottle2/video/surprizqutu.mp4", thumb: "/bottle2/gifts/g_surprizqutu.webp", color: "#DB2777", light: "#F9A8D4", contain: true },
  kicikdost: { name: "Kiçik Dost", price: 200, video: "/bottle2/video/kicikdost.mp4", thumb: "/bottle2/gifts/g_kicikdost.webp", color: "#DC2626", light: "#FCA5A5" },
  buludpisik: { name: "Bulud Pişik", price: 300, video: "/bottle2/video/buludpisik.mp4", thumb: "/bottle2/gifts/g_buludpisik.webp", color: "#2563EB", light: "#93C5FD", contain: true },
  qarbebiri: { name: "Qar Bəbiri", price: 500, video: "/bottle2/video/qarbebiri.mp4", thumb: "/bottle2/gifts/g_qarbebiri.webp", color: "#0891B2", light: "#A5F3FC" },
  arfaperisi: { name: "Arfa Pərisi", price: 800, video: "/bottle2/video/arfaperisi.mp4", thumb: "/bottle2/gifts/g_arfaperisi.webp", color: "#1D4ED8", light: "#BFDBFE" },
  kosmikgul: { name: "Kosmik Gül", price: 1500, video: "/bottle2/video/kosmikgul.mp4", thumb: "/bottle2/gifts/g_kosmikgul.webp", color: "#C2410C", light: "#FDBA74" },
  goybalina: { name: "Göy Balina", price: 2000, video: "/bottle2/video/goybalina.mp4", thumb: "/bottle2/gifts/g_goybalina.webp", color: "#1E40AF", light: "#93C5FD" },
  pegas: { name: "Pegas", price: 4000, video: "/bottle2/video/pegas.mp4", thumb: "/bottle2/gifts/g_pegas.webp", color: "#BE123C", light: "#FDA4AF" },
  alovejdaha: { name: "Alov Əjdaha", price: 5000, video: "/bottle2/video/alovejdaha.mp4", thumb: "/bottle2/gifts/g_alovejdaha.webp", color: "#B91C1C", light: "#FCA5A5" },
  melekdoyusu: { name: "Mələk Döyüşü", price: 1800, video: "/bottle2/video/melekdoyusu.mp4", thumb: "/bottle2/gifts/g_melekdoyusu.webp", color: "#4338CA", light: "#C7D2FE" },
  kralayi: { name: "Kral Ayı", price: 1600, video: "/bottle2/video/kralayi2.mp4", thumb: "/bottle2/gifts/g_kralayi.webp", color: "#B45309", light: "#FDE68A" },
  // Mələk (600): a wide video, shown whole a little above the middle under a pink cloudy sky (sky: true).
  melek: { name: "Mələk", price: 600, video: "/bottle2/video/melek.mp4", thumb: "/bottle2/gifts/g_melek.webp", color: "#DB2777", light: "#FBCFE8", sky: true },
  // Gepard (999): a wide video of a cheetah running through a forest.
  gepard: { name: "Gepard", price: 999, video: "/bottle2/video/gepard.mp4", thumb: "/bottle2/gifts/g_gepard.webp", color: "#B45309", light: "#FCD34D" },
  // Ağ Maral (888): a white stag with golden antlers, portrait video (from second 10 of the source, 15 s).
  agmaral: { name: "Ağ Maral", price: 888, video: "/bottle2/video/agmaral.mp4", thumb: "/bottle2/gifts/g_agmaral.webp", color: "#047857", light: "#A7F3D0" },
  // Qar Şahzadəsi (1200): a snow princess with a white fox in an ice kingdom, portrait video (first 16 s of the source).
  qarsahzadesi: { name: "Qar Şahzadəsi", price: 1200, video: "/bottle2/video/qarsahzadesi.mp4", thumb: "/bottle2/gifts/g_qarsahzadesi.webp", color: "#1D4ED8", light: "#BFDBFE" },
  // Dəniz Kralı (4000): a sea king with a trident under the water, wide video.
  denizkral: { name: "Dəniz Kralı", price: 4000, video: "/bottle2/video/denizkral.mp4", thumb: "/bottle2/gifts/g_denizkral.webp", color: "#0E7490", light: "#A5F3FC" },
  // King (8000): a masked king in a white veil, square video. HOBO (8000): a man in a hat in the dark.
  king: { name: "King", price: 8000, video: "/bottle2/video/king.mp4", thumb: "/bottle2/gifts/g_king.webp", color: "#374151", light: "#E5E7EB" },
  hobo: { name: "HOBO", price: 8000, video: "/bottle2/video/hobo.mp4", thumb: "/bottle2/gifts/g_hobo.webp", color: "#92400E", light: "#FCD34D" },
  // Neon Drift (7000): a black sports car drifting in smoke under neon lights, wide video.
  neondrift: { name: "Neon Drift", price: 7000, video: "/bottle2/video/neondrift.mp4", thumb: "/bottle2/gifts/g_neondrift.webp", color: "#7C3AED", light: "#C4B5FD" },
  // Esref Tek (6000): a black-and-white series edit, wide video (the black bars of the source are cut off).
  esreftek: { name: "Esref Tek", price: 6000, video: "/bottle2/video/esreftek.mp4", thumb: "/bottle2/gifts/g_esreftek.webp", color: "#1F2937", light: "#D1D5DB" },
  // Boss (3333): men in suits meeting round a big table in a dark room, portrait video.
  boss: { name: "Boss", price: 3333, video: "/bottle2/video/boss.mp4", thumb: "/bottle2/gifts/g_boss.webp", color: "#78350F", light: "#FDE68A" },
  // Joker (2000): a film edit of the Joker, square video.
  joker: { name: "Joker", price: 2000, video: "/bottle2/video/joker.mp4", thumb: "/bottle2/gifts/g_joker.webp", color: "#15803D", light: "#BBF7D0" },
  demirlord: { name: "Dəmir Lord", price: 1111, video: "/bottle2/video/demirlord.mp4", thumb: "/bottle2/gifts/g_demirlord.webp", color: "#334155", light: "#CBD5E1" },
  // Fourteen more (paket-TO), cheap to dear by the length of the video.
  senbebir: { name: "Şən Bəbir", price: 375, video: "/bottle2/video/senbebir.mp4", thumb: "/bottle2/gifts/g_senbebir.webp", color: "#15803D", light: "#BBF7D0" },
  aslanailesi: { name: "Aslan Ailəsi", price: 525, video: "/bottle2/video/aslanailesi.mp4", thumb: "/bottle2/gifts/g_aslanailesi.webp", color: "#B45309", light: "#FDE68A" },
  qizilbuynuz: { name: "Qızıl Buynuz", price: 675, video: "/bottle2/video/qizilbuynuz.mp4", thumb: "/bottle2/gifts/g_qizilbuynuz.webp", color: "#A16207", light: "#FDE68A" },
  ulduzyagisi: { name: "Ulduz Yağışı", price: 825, video: "/bottle2/video/ulduzyagisi.mp4", thumb: "/bottle2/gifts/g_ulduzyagisi.webp", color: "#1D4ED8", light: "#BFDBFE" },
  astronavt: { name: "Astronavt", price: 1050, video: "/bottle2/video/astronavt.mp4", thumb: "/bottle2/gifts/g_astronavt.webp", color: "#7E22CE", light: "#E9D5FF" },
  senkaktus: { name: "Şən Kaktus", price: 1125, video: "/bottle2/video/senkaktus.mp4", thumb: "/bottle2/gifts/g_senkaktus.webp", color: "#15803D", light: "#BBF7D0" },
  reqqaspisik: { name: "Rəqqas Pişik", price: 1275, video: "/bottle2/video/reqqaspisik.mp4", thumb: "/bottle2/gifts/g_reqqaspisik.webp", color: "#C2410C", light: "#FDBA74" },
  aslandovsan: { name: "Aslan və Dovşan", price: 1350, video: "/bottle2/video/aslandovsan.mp4", thumb: "/bottle2/gifts/g_aslandovsan.webp", color: "#BE185D", light: "#FBCFE8" },
  ucanaslan: { name: "Uçan Aslan", price: 1425, video: "/bottle2/video/ucanaslan.mp4", thumb: "/bottle2/gifts/g_ucanaslan.webp", color: "#6D28D9", light: "#DDD6FE" },
  ayunikornu: { name: "Ay Unikornu", price: 1950, video: "/bottle2/video/ayunikornu.mp4", thumb: "/bottle2/gifts/g_ayunikornu.webp", color: "#1E40AF", light: "#DBEAFE" },
  kosmikbalina: { name: "Kosmik Balina", price: 2100, video: "/bottle2/video/kosmikbalina.mp4", thumb: "/bottle2/gifts/g_kosmikbalina.webp", color: "#0E7490", light: "#A5F3FC" },
  feniks: { name: "Feniks", price: 2550, video: "/bottle2/video/feniks.mp4", thumb: "/bottle2/gifts/g_feniks.webp", color: "#C2410C", light: "#FDBA74" },
  periler: { name: "Pərilər", price: 2850, video: "/bottle2/video/periler.mp4", thumb: "/bottle2/gifts/g_periler.webp", color: "#1D4ED8", light: "#BFDBFE" },
  ildirimqartali: { name: "İldırım Qartalı", price: 3300, video: "/bottle2/video/ildirimqartali.mp4", thumb: "/bottle2/gifts/g_ildirimqartali.webp", color: "#4338CA", light: "#C7D2FE" },
  // Six long ones, cut and sped up 1.3x with the sound at its own speed (paket-TP).
  qirmiziejdaha: { name: "Qırmızı Əjdaha", price: 4200, video: "/bottle2/video/qirmiziejdaha.mp4", thumb: "/bottle2/gifts/g_qirmiziejdaha.webp", color: "#B91C1C", light: "#FECACA" },
  ildirimqurd: { name: "İldırım Qurd", price: 6750, video: "/bottle2/video/ildirimqurd.mp4", thumb: "/bottle2/gifts/g_ildirimqurd.webp", color: "#A16207", light: "#FDE68A" },
  ulduzseyaheti: { name: "Ulduz Səyahəti", price: 8250, video: "/bottle2/video/ulduzseyaheti.mp4", thumb: "/bottle2/gifts/g_ulduzseyaheti.webp", color: "#6D28D9", light: "#DDD6FE" },
  sirena: { name: "Sirena", price: 8500, video: "/bottle2/video/sirena.mp4", thumb: "/bottle2/gifts/g_sirena.webp", color: "#0369A1", light: "#BAE6FD" },
  gulkaretasi: { name: "Gül Karetası", price: 8500, video: "/bottle2/video/gulkaretasi.mp4", thumb: "/bottle2/gifts/g_gulkaretasi.webp", color: "#BE185D", light: "#FBCFE8" },
  qaranliqhokmdar: { name: "Qaranlıq Hökmdar", price: 9750, video: "/bottle2/video/qaranliqhokmdar.mp4", thumb: "/bottle2/gifts/g_qaranliqhokmdar.webp", color: "#7F1D1D", light: "#FECACA" },
  // Three more for 500 (paket-TR): a singer on a stage, a lone wolf (its sound 5 dB quieter), a man in a black coat.
  sehneesqi: { name: "Səhnə Eşqi", price: 500, video: "/bottle2/video/sehneesqi.mp4", thumb: "/bottle2/gifts/g_sehneesqi.webp", color: "#0F766E", light: "#99F6E4" },
  tenhaqurd: { name: "Tənha Qurd", price: 500, video: "/bottle2/video/tenhaqurd.mp4", thumb: "/bottle2/gifts/g_tenhaqurd.webp", color: "#374151", light: "#E5E7EB" },
  qarapalto: { name: "Qara Palto", price: 500, video: "/bottle2/video/qarapalto.mp4", thumb: "/bottle2/gifts/g_qarapalto.webp", color: "#1F2937", light: "#D1D5DB" },
} satisfies Record<string, { name: string; price: number; video: string; thumb: string; color: string; light: string; contain?: boolean; sky?: boolean }>;
export type VideoGiftKind = keyof typeof VIDEO_GIFTS;
// One crystal gift at a time per table (paket-SE): the next one waits until the video is over —
// the video length rounded up + 1 s, at most 15 s (paket-SF). The server has the same list (bottle2_video_secs) and refuses with "busy".
export const VIDEO_LOCK_SECONDS: Record<VideoGiftKind, number> = { arkana: 7, kralaslan: 11, kingaslan: 12, surprizqutu: 11, kicikdost: 15, buludpisik: 10, qarbebiri: 12, arfaperisi: 12, kosmikgul: 12, goybalina: 12, pegas: 12, alovejdaha: 15, melekdoyusu: 13, kralayi: 15, melek: 8, gepard: 9, agmaral: 15, qarsahzadesi: 15, denizkral: 13, king: 15, hobo: 15, neondrift: 14, esreftek: 15, boss: 14, joker: 15, demirlord: 12, senbebir: 8, aslanailesi: 8, qizilbuynuz: 9, ulduzyagisi: 10, astronavt: 10, senkaktus: 11, reqqaspisik: 12, aslandovsan: 12, ucanaslan: 12, ayunikornu: 13, kosmikbalina: 15, feniks: 15, periler: 15, ildirimqartali: 15, qirmiziejdaha: 15, ildirimqurd: 15, ulduzseyaheti: 15, sirena: 15, gulkaretasi: 15, qaranliqhokmdar: 15, sehneesqi: 15, tenhaqurd: 15, qarapalto: 15 };
// Premium tab order: the dearest first.
export const VIDEO_GIFT_KINDS = (Object.keys(VIDEO_GIFTS) as VideoGiftKind[]).sort((x, y) => VIDEO_GIFTS[y].price - VIDEO_GIFTS[x].price);
export const isVideoGift = (kind: string | null | undefined): kind is VideoGiftKind => !!kind && Object.prototype.hasOwnProperty.call(VIDEO_GIFTS, kind);

// The cloud ring of the card: soft misty puffs on an oval round the video — [x %, y %, width % of the card].
const CARD_PUFFS: [number, number, number][] = (() => {
  const sizes = [16.5, 12.4, 14.9, 10.8, 14.1];
  const out: [number, number, number][] = [];
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2;
    const r = 50 + (i % 3) * 3;
    out.push([50 + Math.cos(a) * r, 50 + Math.sin(a) * r, sizes[i % 5] * 2.3]);
  }
  return out;
})();
// The cloud puffs painted once as soft gradients in one layer. They were 26 layers with a live blur(12px) each, plus a
// backdrop blur, redrawn on every video frame: phones froze while a crystal gift played. A wider fade stands in for the blur.
// ratio = card width / height, so every puff stays round.
function puffBackground(ratio: number) {
  return CARD_PUFFS.map(([x, y, s]) => {
    // the layer reaches 30% past each side of the card (1.6x its size), so puffs on the oval are not cut
    const rx = (s * 0.62) / 1.6, ry = rx * ratio, px = (x + 30) / 1.6, py = (y + 30) / 1.6;
    return `radial-gradient(ellipse ${rx.toFixed(2)}% ${ry.toFixed(2)}% at ${px.toFixed(2)}% ${py.toFixed(2)}%, rgba(255,255,255,0.43) 0%, rgba(255,246,248,0.3) 30%, rgba(253,232,238,0.14) 58%, rgba(253,232,238,0) 100%)`;
  }).join(", ");
}
// Room kept free under the card (the chat input) and over it (the game's top buttons), in px.
const INPUT_ROOM = 52;
const TOP_ROOM = 56;
// The card reaches a little past both sides of the chat, so its cloudy edges meet the screen edges.
const SIDE_BLEED = 20;
// Card height = video shape x this part of the chat width (the width itself is the whole chat).
const CARD_TALL = 0.77;

// The card opens when enough of the video is here to play to the end without a stop, after this long at the latest.
const OPEN_WAIT_MS = 10000;
// A video closes early only when it stands completely still (no new frame, nothing new loaded) for this long.
const STALL_MS = 10000;
// ...and never holds the next gift in the queue longer than this.
const LIFE_MS = 90000;

// Every video gift plays in an oval card with wide, see-through cloud edges (no frame, no title, no ✕).
// The card is as wide as the chat; its bottom sits just above the chat input and a tall (portrait) video
// rises above the chat line, over the table. The chat stays usable around it; the video closes by itself.
export function ArkanaOverlay({ kind = "arkana", from, to, amount, onClose }: { kind?: VideoGiftKind; from: string; to: string; amount: number; onClose: () => void }) {
  const L = useKa();
  const gift: { name: string; video: string; thumb: string; light: string } = VIDEO_GIFTS[kind];
  const ref = useRef<HTMLVideoElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const [muted, setMuted] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [open, setOpen] = useState(false); // the card stays hidden while the video loads ahead
  // height / width of the video: most are portrait 360x640 until the file says otherwise
  const [shape, setShape] = useState(640 / 360);
  const [box, setBox] = useState<{ clipTop: number; left: number; width: number; top: number; height: number } | null>(null);
  const close = useRef(onClose);
  close.current = onClose;

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const born = performance.now();
    let gone = false, started = false;
    let last = born, moved = born, at = 0, had = 0;
    const end = () => { if (gone) return; gone = true; window.clearInterval(timer); setLeaving(true); window.setTimeout(() => close.current(), 350); };
    const start = () => {
      if (started || gone) return;
      started = true;
      moved = performance.now();
      setOpen(true);
      video.muted = false;
      video.play().catch(() => {
        if (gone) return;
        video.muted = true;
        setMuted(true);
        void video.play().catch(end);
      });
    };
    const loaded = () => (video.buffered.length ? video.buffered.end(video.buffered.length - 1) : 0);
    // Enough = the rest arrives, at the speed so far, before the video gets there. A browser that stops loading ahead by itself
    // (iPhone may wait for play) opens right away: waiting longer would bring nothing.
    const enough = (now: number) => {
      const length = video.duration, have = loaded();
      if (video.readyState < 1 || !Number.isFinite(length) || length <= 0) return false;
      if (have >= length - 0.3 || video.networkState === HTMLMediaElement.NETWORK_IDLE) return true;
      if (video.readyState < 3 || have < 1) return false;
      return (length - have) / (have / ((now - born) / 1000)) <= length * 0.9;
    };
    const tick = () => {
      const now = performance.now(), have = loaded();
      if (now - last > 3000) moved = now; // the page itself was asleep (another app, a locked phone)
      last = now;
      if (video.currentTime !== at || have !== had) { at = video.currentTime; had = have; moved = now; }
      if (now - moved > STALL_MS || now - born > LIFE_MS) return end();
      if (!started && (enough(now) || (now - born > OPEN_WAIT_MS && video.readyState >= 2))) start();
    };
    const timer = window.setInterval(tick, 150);
    const fit = () => { if (video.videoWidth > 0 && video.videoHeight > 0) setShape(video.videoHeight / video.videoWidth); };
    fit();
    video.addEventListener("ended", end);
    video.addEventListener("error", end);
    video.addEventListener("loadedmetadata", fit);
    return () => { gone = true; window.clearInterval(timer); video.removeEventListener("ended", end); video.removeEventListener("error", end); video.removeEventListener("loadedmetadata", fit); };
  }, []);

  // The video is not shown itself: each frame is painted on a canvas and its edges are faded there.
  // A CSS mask on the video made iPhone Safari stop updating its frames (the gift froze on one picture).
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const video = ref.current, canvas = canvasRef.current;
    const g = canvas?.getContext("2d");
    if (!video || !canvas || !g) return;
    let stop = false, raf = 0, waiting = false;
    const size = () => {
      const r = canvas.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.max(1, Math.round(r.width * d)), h = Math.max(1, Math.round(r.height * d));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    };
    const draw = () => {
      if (stop) return;
      size();
      const W = canvas.width, H = canvas.height, vw = video.videoWidth, vh = video.videoHeight;
      if (vw > 0 && vh > 0 && video.readyState >= 2) {
        const s = Math.max(W / vw, H / vh), dw = vw * s, dh = vh * s;
        g.globalCompositeOperation = "source-over";
        g.clearRect(0, 0, W, H);
        g.drawImage(video, (W - dw) / 2, (H - dh) / 2, dw, dh);
        // the same soft oval the CSS mask used: solid to 34%, 55% at 62%, gone at the edge
        g.globalCompositeOperation = "destination-in";
        g.save();
        g.translate(W / 2, H / 2);
        g.scale(W / 2, H / 2);
        const m = g.createRadialGradient(0, 0, 0, 0, 0, 1);
        m.addColorStop(0, "#000"); m.addColorStop(0.34, "#000"); m.addColorStop(0.62, "rgba(0,0,0,0.55)"); m.addColorStop(1, "rgba(0,0,0,0)");
        g.fillStyle = m;
        g.fillRect(-1, -1, 2, 2);
        g.restore();
        g.globalCompositeOperation = "source-over";
      }
      next();
    };
    // One loop only: a frame asked for already is not asked for again, so every video frame is painted once.
    // (The start, "loadeddata" and "play" each began a loop of their own: the same frame was painted up to three times.)
    const next = () => {
      if (stop || waiting) return;
      const v = video as HTMLVideoElement & { requestVideoFrameCallback?: (cb: () => void) => number };
      const go = () => { waiting = false; draw(); };
      if (typeof v.requestVideoFrameCallback === "function") { waiting = true; v.requestVideoFrameCallback(go); }
      else if (!video.paused) { waiting = true; raf = window.requestAnimationFrame(go); }
    };
    draw();
    const kick = () => draw();
    video.addEventListener("loadeddata", kick);
    video.addEventListener("play", next);
    return () => { stop = true; window.cancelAnimationFrame(raf); video.removeEventListener("loadeddata", kick); video.removeEventListener("play", next); };
  }, []);

  // Place the card: full chat width, bottom above the input, as tall as the video wants but never above the game's top buttons.
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const place = () => {
      const chat = root.getBoundingClientRect();
      const frame = root.closest('[aria-modal="true"]')?.getBoundingClientRect();
      const width = chat.width + SIDE_BLEED * 2;
      const bottom = chat.height - INPUT_ROOM;
      const room = bottom + (chat.top - (frame ? frame.top : 0)) - TOP_ROOM;
      // As tall as in the approved preview: the video shape on about 3/4 of the chat width (portrait ones rise over the lower table).
      const height = Math.max(120, Math.min(chat.width * CARD_TALL * shape, room));
      // The clip box runs from the top of the game window down to the bottom of the chat, as wide as the chat:
      // the cloud edges are cut there, so nothing sticks out of the game window (it would make the window scroll).
      const clipTop = frame ? frame.top - chat.top : 0;
      setBox({ clipTop, left: -SIDE_BLEED, width, top: bottom - height - clipTop, height });
    };
    place();
    const watch = new ResizeObserver(place);
    watch.observe(root);
    window.addEventListener("resize", place);
    return () => { watch.disconnect(); window.removeEventListener("resize", place); };
  }, [shape]);

  return (
    <div ref={rootRef} role="dialog" aria-label={gift.name} style={open ? undefined : { visibility: "hidden" }} className={`pointer-events-none absolute inset-0 z-[40] ${leaving ? "arkana-out" : open ? "arkana-in" : ""}`}>
      <style>{`
        .arkana-card { position: absolute; pointer-events: none; }
        .arkana-haze { position: absolute; inset: -16%; border-radius: 50%; background: radial-gradient(ellipse 55% 55% at 50% 50%, rgba(253,232,237,0.75) 0%, rgba(255,243,246,0.45) 70%, rgba(255,245,247,0) 100%);
          -webkit-mask-image: radial-gradient(ellipse 50% 50% at 50% 50%, #000 40%, transparent 100%); mask-image: radial-gradient(ellipse 50% 50% at 50% 50%, #000 40%, transparent 100%); }
        .arkana-card-video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
        .arkana-src { opacity: 0; }
        .arkana-puffs { position: absolute; inset: -30%; }
        .arkana-spark { position: absolute; width: 4px; height: 4px; border-radius: 50%; background: #FFF6C8; box-shadow: 0 0 6px 2px rgba(255,220,120,0.8); animation: arkanaTw 2.4s ease-in-out infinite; pointer-events: none; }
        @keyframes arkanaTw { 0%, 100% { opacity: .2; transform: scale(.6); } 50% { opacity: 1; transform: scale(1.2); } }
        @keyframes arkanaIn { from { opacity: 0; transform: scale(1.06); } to { opacity: 1; transform: scale(1); } }
        @keyframes arkanaOut { from { opacity: 1; transform: scale(1); } to { opacity: 0; transform: scale(0.96); } }
        .arkana-in { animation: arkanaIn .35s ease-out both; }
        .arkana-out { animation: arkanaOut .35s ease-in both; }
      `}</style>
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 overflow-hidden" style={box ? { top: box.clipTop } : { visibility: "hidden" }}>
      <div className="arkana-card" style={box ? { left: box.left, width: box.width, top: box.top, height: box.height } : undefined}>
        <div className="arkana-haze" />
        <video ref={ref} src={gift.video} poster={gift.thumb} playsInline preload="auto" className="arkana-card-video arkana-src" />
        <canvas ref={canvasRef} className="arkana-card-video" />
        {box ? <div className="arkana-puffs" style={{ background: puffBackground(box.width / box.height) }} /> : null}
        {[[6, 8, 0], [90, 12, 0.8], [10, 90, 1.4], [88, 88, 0.4]].map(([x, y, d], n) => <span key={n} className="arkana-spark" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${d}s` }} />)}
      </div>
      </div>
      {/* No title on screen (the chat row says who sent what); kept for screen readers only. */}
      <p className="sr-only">
        {L("az", "ka") === "ka" ? `${from} → ${to}: გაიგზავნა საჩუქარი ${KA_NAMES[kind] ?? gift.name}, ღირებულება ${amount} კრისტალი` : `${from} → ${to} adlı oyunçuya ${amount} Kristal dəyərində ${gift.name} hədiyyə göndərildi`}
      </p>
      {muted ? (
        <button type="button" aria-label={L("Səsi aç", "ხმის ჩართვა")} onClick={() => { const video = ref.current; if (video) { video.muted = false; setMuted(false); } }} className="pointer-events-auto absolute bottom-[60px] right-3 rounded-full bg-black/60 px-2.5 py-1 text-[16px] text-white">🔊</button>
      ) : null}
    </div>
  );
}
