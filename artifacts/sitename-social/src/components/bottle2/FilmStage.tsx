"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { bottleFilmCreate, bottleFilmCtl, bottleFilmJoin, bottleFilmList, bottleFilmPut, bottleFilmSolo, bottleFilmSwapAnswer, type BottleFilm, type BottleFilmRow } from "@/lib/bottle2Sync";

// Film table (paket-SN): a dark cinema hall instead of the bottle. A big YouTube screen between red curtains (only the owner
// controls it, everybody sees the same second), and two sofas of six seats below; ‹ › scroll the hall so everybody can see who is
// sitting there. A player can buy a single armchair (100 hearts, this visit only). Whoever talks gets a green rim, and the film
// gets quieter while somebody talks.

type Seat = { id: string; name: string; avatar: string; me?: boolean; empty?: boolean };

const WORDS = {
  az: { hall: "Film masası", locked: "Şifrəli", voice: "Səsli", none: "Sahib hələ film qoymayıb", noneOwner: "YouTube linkini yaz və «Qoy» düyməsinə bas", put: "Qoy", link: "YouTube linki", bad: "YouTube linki tanınmadı", ducked: "Film səsi azaldıldı", talks: "danışır", youTalk: "sən danışırsan", seated: "Masada", people: "nəfər", empty: "Boş yer", left: "Sol divan", right: "Sağ divan", chair: "Kreslo", solo: "Tək kreslo", soloSure: "100 ❤ ilə al", soloHas: "Kreslodasan", hearts: "Ürək çatmır (100 ❤ lazımdır)", ask: "sizinlə yer dəyişmək istəyir. Razılaşsanız yerləriniz dəyişəcək.", askTitle: "Yer dəyişmə sorğusu", yes: "Razıyam", no: "Yox", sent: "Yer dəyişmə sorğusu göndərildi, cavab gözlənilir", over: "Film masasının vaxtı bitib", sound: "Səsi açmaq üçün ekrana toxun", swap: "Yer dəyiş", soloNo: "Kresloda oturanla yer dəyişmək olmaz" },
  ka: { hall: "კინო მაგიდა", locked: "პაროლით", voice: "ხმოვანი", none: "მფლობელს ჯერ ფილმი არ ჩაურთავს", noneOwner: "ჩასვი YouTube-ის ბმული და დააჭირე «ჩართვა»-ს", put: "ჩართვა", link: "YouTube-ის ბმული", bad: "YouTube-ის ბმული ვერ ამოვიცანით", ducked: "ფილმის ხმა დაწეულია", talks: "ლაპარაკობს", youTalk: "შენ ლაპარაკობ", seated: "მაგიდასთან", people: "კაცი", empty: "თავისუფალი", left: "მარცხენა დივანი", right: "მარჯვენა დივანი", chair: "სავარძელი", solo: "ცალკე სავარძელი", soloSure: "იყიდე 100 ❤-ად", soloHas: "სავარძელში ზიხარ", hearts: "გული არ გყოფნის (საჭიროა 100 ❤)", ask: "გთავაზობს ადგილების გაცვლას. თუ დათანხმდები, ადგილებს გაცვლით.", askTitle: "ადგილის გაცვლის მოთხოვნა", yes: "ვეთანხმები", no: "არა", sent: "ადგილის გაცვლის მოთხოვნა გაიგზავნა, ველოდებით პასუხს", over: "კინო მაგიდის ვადა ამოიწურა", sound: "ხმის ჩასართავად შეეხე ეკრანს", swap: "ადგილის გაცვლა", soloNo: "სავარძელში მჯდომთან ადგილს ვერ გაცვლი" },
  ru: { hall: "Кинозал", locked: "С паролем", voice: "Голос", none: "Владелец ещё не включил фильм", noneOwner: "Вставь ссылку YouTube и нажми «Вкл»", put: "Вкл", link: "Ссылка YouTube", bad: "Ссылка YouTube не распознана", ducked: "Звук фильма приглушён", talks: "говорит", youTalk: "ты говоришь", seated: "За столом", people: "чел.", empty: "Свободно", left: "Левый диван", right: "Правый диван", chair: "Кресло", solo: "Отдельное кресло", soloSure: "Купить за 100 ❤", soloHas: "Ты в кресле", hearts: "Не хватает сердец (нужно 100 ❤)", ask: "хочет поменяться с тобой местами. Если согласишься, места поменяются.", askTitle: "Обмен местами", yes: "Согласен", no: "Нет", sent: "Запрос на обмен отправлен, ждём ответа", over: "Срок кинозала закончился", sound: "Нажми на экран, чтобы включить звук", swap: "Поменяться", soloNo: "С тем, кто в кресле, меняться нельзя" },
  en: { hall: "Film table", locked: "Password", voice: "Voice", none: "The owner has not started a film yet", noneOwner: "Paste a YouTube link and press “Play”", put: "Play", link: "YouTube link", bad: "Not a YouTube link", ducked: "Film volume lowered", talks: "is talking", youTalk: "you are talking", seated: "At the table", people: "people", empty: "Free seat", left: "Left sofa", right: "Right sofa", chair: "Armchair", solo: "Single armchair", soloSure: "Buy for 100 ❤", soloHas: "You are in an armchair", hearts: "Not enough hearts (100 ❤ needed)", ask: "wants to swap seats with you. If you agree, your seats swap.", askTitle: "Seat swap request", yes: "Agree", no: "No", sent: "Seat swap request sent, waiting for an answer", over: "This film table has expired", sound: "Tap the screen for sound", swap: "Swap seats", soloNo: "No swaps with a player in an armchair" },
};
export type FilmWords = (typeof WORDS)["az"];
export const filmWords = (locale: string): FilmWords => (locale === "az" || locale === "tr" ? WORDS.az : locale === "ka" ? WORDS.ka : locale === "ru" ? WORDS.ru : WORDS.en);

// A YouTube link (watch, youtu.be, shorts, live, embed) or a bare 11-character id.
export const youtubeId = (text: string) => {
  const raw = text.trim();
  if (/^[A-Za-z0-9_-]{11}$/.test(raw)) return raw;
  const found = raw.match(/(?:youtu\.be\/|[?&]v=|\/embed\/|\/shorts\/|\/live\/)([A-Za-z0-9_-]{11})/);
  return found ? found[1] : null;
};

const clock = (secs: number) => {
  const s = Math.max(0, Math.floor(secs));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}` : `${m}:${String(r).padStart(2, "0")}`;
};

export function FilmStage({ locale, film, filmAt, seats, meId, speaking, micOn, volume, touched, wide, onPick, onRefresh, onHearts }: {
  locale: string; film: BottleFilm; filmAt: number; seats: Seat[]; meId: string; speaking: string[]; micOn: boolean; volume: number; touched: boolean; wide: boolean;
  onPick: (index: number) => void; onRefresh: () => void; onHearts: (hearts: number) => void;
}) {
  const w = filmWords(locale);
  const owner = film.owner === meId;
  const live = useRef({ film, filmAt });
  live.current = { film, filmAt };
  const want = useCallback(() => { const { film: f, filmAt: at } = live.current; return f.paused ? f.pos : f.pos + (Date.now() - at) / 1000; }, []);
  const frameRef = useRef<HTMLIFrameElement | null>(null);
  const info = useRef({ cur: 0, dur: 0, state: -1 });
  const [shown, setShown] = useState({ cur: 0, dur: 0 });
  const talkers = useMemo(() => { const list = new Set(speaking); if (micOn) list.add(meId); return list; }, [speaking, micOn, meId]);
  const duck = talkers.size > 0;
  const firstTalker = seats.find((seat) => !seat.empty && talkers.has(seat.id));
  const call = useCallback((func: string, args: unknown[] = []) => frameRef.current?.contentWindow?.postMessage(JSON.stringify({ event: "command", func, args }), "*"), []);
  // The film starts muted (browsers allow autoplay only without sound) at the second everybody else is at.
  const startAt = useMemo(() => Math.floor(want()), [film.ref]); // eslint-disable-line react-hooks/exhaustive-deps
  const src = film.ref ? `https://www.youtube.com/embed/${film.ref}?autoplay=1&mute=1&playsinline=1&rel=0&iv_load_policy=3&controls=0&disablekb=1&modestbranding=1&enablejsapi=1&origin=${encodeURIComponent(typeof window !== "undefined" ? window.location.origin : "")}${startAt > 1 ? `&start=${startAt}` : ""}` : null;
  useEffect(() => {
    const hear = (event: MessageEvent) => {
      if (!frameRef.current || event.source !== frameRef.current.contentWindow) return;
      let data: { event?: string; info?: { currentTime?: number; duration?: number; playerState?: number } } | null = null;
      try { data = typeof event.data === "string" ? JSON.parse(event.data) : event.data; } catch { return; }
      const got = data?.event === "infoDelivery" || data?.event === "initialDelivery" ? data.info : null;
      if (!got) return;
      if (typeof got.currentTime === "number") info.current.cur = got.currentTime;
      if (typeof got.duration === "number" && got.duration > 0) info.current.dur = got.duration;
      if (typeof got.playerState === "number") info.current.state = got.playerState;
    };
    window.addEventListener("message", hear);
    return () => window.removeEventListener("message", hear);
  }, []);
  const sound = useCallback(() => {
    if (touched && volume > 0) { call("unMute"); call("setVolume", [duck ? Math.round(volume / 4) : volume]); } else call("mute");
  }, [touched, volume, duck, call]);
  useEffect(sound, [sound]);
  // Keep everybody on the same second: play/pause like the owner, jump back in when more than 3 seconds off.
  useEffect(() => {
    if (!film.ref) return undefined;
    const timer = window.setInterval(() => {
      const at = want();
      const { cur, state, dur } = info.current;
      if (live.current.film.paused) {
        if (state === 1 || state === 3) call("pauseVideo");
        if (Math.abs(cur - at) > 2) call("seekTo", [at, true]);
      } else if (!(dur > 0 && at >= dur - 1)) {
        if (state !== 1 && state !== 3) call("playVideo");
        if (Math.abs(cur - at) > 3) call("seekTo", [at, true]);
      }
      sound();
      setShown((prev) => (Math.floor(prev.cur) === Math.floor(cur) && prev.dur === dur ? prev : { cur, dur }));
    }, 1500);
    return () => window.clearInterval(timer);
  }, [film.ref, want, call, sound]);

  // Owner controls.
  const [link, setLink] = useState("");
  const [linkBad, setLinkBad] = useState(false);
  const [drag, setDrag] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const run = (job: Promise<unknown>) => { setBusy(true); void job.finally(() => { setBusy(false); onRefresh(); }); };
  const put = () => { const id = youtubeId(link); if (!id) { setLinkBad(true); return; } setLinkBad(false); setLink(""); run(bottleFilmPut(id, null)); };
  const seek = (secs: number) => run(bottleFilmCtl("seek", Math.max(0, secs)));

  // The hall: left sofa (seats 0-5), the armchairs, right sofa (seats 6-11).
  const solo = new Set(film.solo);
  const iAmSolo = solo.has(meId);
  const seatedCount = seats.filter((seat) => !seat.empty).length;
  const rail = useRef<HTMLDivElement | null>(null);
  const [ends, setEnds] = useState({ start: true, end: false });
  const measure = useCallback(() => { const node = rail.current; if (!node) return; setEnds({ start: node.scrollLeft < 4, end: node.scrollLeft + node.clientWidth >= node.scrollWidth - 4 }); }, []);
  useEffect(() => { measure(); }, [measure, seats, film.solo]);
  const slide = (dir: number) => rail.current?.scrollBy({ left: dir * rail.current.clientWidth * 0.8, behavior: "smooth" });
  const card = (seat: Seat, index: number) => {
    if (seat.empty) return (
      <span key={`e${index}`} className="flex w-[clamp(44px,12.5cqmin,80px)] shrink-0 flex-col items-center">
        <span className="flex aspect-square w-full items-center justify-center rounded-[14%] border-2 border-dashed border-white/25 text-[clamp(14px,3cqmin,20px)] text-white/40">＋</span>
        <span className="mt-0.5 w-full truncate text-center text-[clamp(8px,1.8cqmin,11px)] font-bold text-white/40">{w.empty}</span>
      </span>
    );
    const talking = talkers.has(seat.id);
    return (
      <button key={seat.id} type="button" onClick={(event) => { event.stopPropagation(); onPick(index); }} title={seat.name} className="relative flex w-[clamp(44px,12.5cqmin,80px)] shrink-0 flex-col items-center">
        <span className={cn("relative block aspect-square w-full overflow-hidden rounded-[14%] border-[3px] bg-[#2a1f3d] shadow-[0_4px_10px_rgba(0,0,0,0.45)] transition-[border-color,box-shadow]", talking ? "border-[#22C55E] shadow-[0_0_0_3px_rgba(34,197,94,0.45),0_0_16px_rgba(34,197,94,0.85)]" : "border-white")}>
          <img src={seat.avatar} alt="" draggable={false} className="h-full w-full object-cover" />
        </span>
        {talking ? <span aria-hidden="true" className="absolute -left-1.5 -top-1.5 flex h-[clamp(16px,3.4cqmin,22px)] w-[clamp(16px,3.4cqmin,22px)] items-center justify-center rounded-full bg-[#22C55E] text-[clamp(9px,1.9cqmin,12px)] motion-safe:animate-pulse">🔊</span> : null}
        {seat.id === film.owner ? <span aria-hidden="true" className="absolute -right-1.5 -top-2 text-[clamp(11px,2.4cqmin,15px)]">👑</span> : null}
        <span className="mt-0.5 w-full truncate text-center text-[clamp(8px,1.8cqmin,11px)] font-extrabold text-white [text-shadow:0_1px_3px_rgba(0,0,0,0.8)]">{seat.me ? `${seat.name}` : seat.name}</span>
      </button>
    );
  };
  const sofa = (from: number, label: string) => {
    const list = seats.slice(from, from + 6).map((seat, k) => ({ seat, index: from + k })).filter(({ seat }) => seat.empty || !solo.has(seat.id));
    return (
      <div className="relative flex shrink-0 items-end gap-[clamp(3px,0.9cqmin,6px)] px-[clamp(6px,1.8cqmin,12px)] pb-[clamp(8px,2cqmin,12px)]">
        <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[55%] rounded-[22px_22px_12px_12px] bg-[linear-gradient(180deg,#9F1239,#6B0F2A)] shadow-[0_8px_18px_rgba(0,0,0,0.5)]" />
        {list.map(({ seat, index }) => <span key={index} className="relative z-[1]">{card(seat, index)}</span>)}
        <span className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-full whitespace-nowrap text-[clamp(8px,1.7cqmin,10px)] font-extrabold text-[#FDA4AF]">{label}</span>
      </div>
    );
  };
  const chairs = seats.map((seat, index) => ({ seat, index })).filter(({ seat }) => !seat.empty && solo.has(seat.id));
  const [soloAsk, setSoloAsk] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const buySolo = () => {
    setSoloAsk(false);
    void bottleFilmSolo().then((result) => {
      if (typeof result?.hearts === "number") onHearts(result.hearts);
      else if (result?.error === "hearts") setNote(w.hearts);
      onRefresh();
    });
  };
  useEffect(() => { if (!note) return undefined; const timer = window.setTimeout(() => setNote(null), 3500); return () => window.clearTimeout(timer); }, [note]);
  const ask = film.asks[0];
  const answer = (yes: boolean) => { if (!ask) return; void bottleFilmSwapAnswer(ask.from, yes).then(() => onRefresh()); };
  const pos = drag ?? (film.ref ? (shown.cur || want()) : 0);
  const dur = shown.dur;

  return (
    <div className={cn("absolute z-[40] flex flex-col overflow-hidden bg-[radial-gradient(ellipse_at_50%_0%,#3B1F5E_0%,#160B26_60%,#07030D_100%)]", wide ? "inset-y-0 left-[13%] right-0" : "inset-x-0 bottom-0 top-[10%]")} onClick={(event) => event.stopPropagation()}>
      <div className="flex shrink-0 items-center gap-1.5 px-[2.4cqmin] pt-[1.4cqmin] text-[clamp(9px,2cqmin,12px)] font-extrabold text-white">
        <span className="rounded-full bg-black/45 px-2 py-0.5">🎬 {film.name || w.hall}</span>
        <span className="rounded-full bg-black/45 px-2 py-0.5">🔒 {w.locked}</span>
        <span className="rounded-full bg-black/45 px-2 py-0.5">🎙 {w.voice}</span>
      </div>
      {/* The screen between two red velvet curtains, a valance on top. */}
      <div className="relative mx-[1.4cqmin] mt-[1.2cqmin] shrink-0">
        <div className="relative mx-[7%] aspect-video max-h-[44cqh] overflow-hidden rounded-lg bg-black shadow-[0_0_50px_rgba(124,58,237,0.55)]">
          {src && film.active ? (
            <iframe key={film.ref} ref={frameRef} src={src} title={film.title || "YouTube"} allow="autoplay; encrypted-media; picture-in-picture" onLoad={() => { frameRef.current?.contentWindow?.postMessage(JSON.stringify({ event: "listening", id: 1, channel: "widget" }), "*"); sound(); }} className="pointer-events-none absolute inset-0 h-full w-full border-0" />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-[linear-gradient(135deg,#0F172A,#1E3A8A_45%,#7C3AED)] p-3 text-center text-[clamp(10px,2.4cqmin,14px)] font-bold text-white/90">{!film.active ? w.over : owner ? w.noneOwner : w.none}</div>
          )}
          {src && film.active && !touched ? <div className="pointer-events-none absolute inset-x-0 top-2 text-center"><span className="rounded-full bg-black/60 px-2 py-0.5 text-[clamp(9px,1.9cqmin,11px)] font-bold text-white">🔇 {w.sound}</span></div> : null}
          {duck && src ? <span className="absolute bottom-[14%] left-2 rounded-full bg-black/60 px-2 py-0.5 text-[clamp(8px,1.8cqmin,11px)] font-extrabold text-white">🔉 {w.ducked} — {firstTalker ? (firstTalker.id === meId ? w.youTalk : `${firstTalker.name} ${w.talks}`) : w.youTalk}</span> : null}
          {src ? <>
            <span className="absolute bottom-[5%] right-2 text-[clamp(8px,1.8cqmin,11px)] font-bold tabular-nums text-white [text-shadow:0_1px_2px_#000]">{clock(pos)}{dur > 0 ? ` / ${clock(dur)}` : ""}</span>
            <span className="absolute inset-x-2 bottom-[2%] h-1 rounded bg-white/30"><span className="absolute inset-y-0 left-0 rounded bg-[#EF4444]" style={{ width: dur > 0 ? `${Math.min(100, (pos / dur) * 100)}%` : "0%" }} /></span>
          </> : null}
        </div>
        <span aria-hidden="true" className="pointer-events-none absolute -top-[2px] bottom-[-4px] left-0 w-[9%] rounded-br-[40%] bg-[repeating-linear-gradient(90deg,#7F1D1D_0,#B91C1C_5px,#7F1D1D_10px)] shadow-[4px_0_12px_rgba(0,0,0,0.6)]" />
        <span aria-hidden="true" className="pointer-events-none absolute -top-[2px] bottom-[-4px] right-0 w-[9%] rounded-bl-[40%] bg-[repeating-linear-gradient(90deg,#7F1D1D_0,#B91C1C_5px,#7F1D1D_10px)] shadow-[-4px_0_12px_rgba(0,0,0,0.6)]" />
        <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 -top-[2px] h-[7%] rounded-b-[30%] bg-[linear-gradient(180deg,#991B1B,#7F1D1D)] shadow-[0_3px_8px_rgba(0,0,0,0.5)]" />
      </div>
      {owner && film.active ? (
        <div className="mx-[2.4cqmin] mt-[1.2cqmin] shrink-0 space-y-1">
          <form onSubmit={(event) => { event.preventDefault(); put(); }} className="flex items-center gap-1">
            <input value={link} onChange={(event) => { setLink(event.target.value); setLinkBad(false); }} placeholder={w.link} aria-label={w.link} className="h-[clamp(26px,5.4cqmin,34px)] min-w-0 flex-1 rounded-lg border-0 bg-white px-2 text-[clamp(10px,2.2cqmin,13px)] text-[#1F2937] outline-none" />
            <button type="submit" disabled={busy || !link.trim()} className="h-[clamp(26px,5.4cqmin,34px)] rounded-lg bg-[#7C3AED] px-2.5 text-[clamp(10px,2.2cqmin,13px)] font-black text-white disabled:opacity-50">{w.put}</button>
            {film.ref ? <>
              <button type="button" disabled={busy} onClick={() => seek(want() - 10)} aria-label="-10" className="h-[clamp(26px,5.4cqmin,34px)] rounded-lg bg-white/15 px-1.5 text-[clamp(10px,2.2cqmin,13px)] font-black text-white">⏪</button>
              <button type="button" disabled={busy} onClick={() => run(bottleFilmCtl(film.paused ? "play" : "pause"))} aria-label={film.paused ? "▶" : "⏸"} className="h-[clamp(26px,5.4cqmin,34px)] rounded-lg bg-white/15 px-2 text-[clamp(10px,2.2cqmin,13px)] font-black text-white">{film.paused ? "▶" : "⏸"}</button>
              <button type="button" disabled={busy} onClick={() => seek(want() + 10)} aria-label="+10" className="h-[clamp(26px,5.4cqmin,34px)] rounded-lg bg-white/15 px-1.5 text-[clamp(10px,2.2cqmin,13px)] font-black text-white">⏩</button>
            </> : null}
          </form>
          {linkBad ? <p className="text-[clamp(9px,2cqmin,12px)] font-bold text-[#FCA5A5]">{w.bad}</p> : null}
          {film.ref && dur > 0 ? <input type="range" min={0} max={Math.floor(dur)} value={Math.floor(pos)} onChange={(event) => setDrag(Number(event.target.value))} onPointerUp={() => { if (drag !== null) { seek(drag); setDrag(null); } }} onKeyUp={() => { if (drag !== null) { seek(drag); setDrag(null); } }} aria-label="⏱" className="h-3 w-full accent-[#EF4444]" /> : null}
        </div>
      ) : null}
      {/* The hall. */}
      <div className="relative mt-[1cqmin] min-h-0 flex-1">
        <div className="absolute left-1/2 top-[0.6cqmin] z-[3] flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap">
          <span className="rounded-full bg-black/40 px-2 py-0.5 text-[clamp(8px,1.8cqmin,11px)] font-extrabold text-[#E9D5FF]">{w.seated}: {seatedCount}/12 {w.people}</span>
          {film.active && seats.some((seat) => seat.me) && !iAmSolo ? (
            soloAsk
              ? <button type="button" onClick={buySolo} className="rounded-full bg-[#F59E0B] px-2 py-0.5 text-[clamp(8px,1.8cqmin,11px)] font-extrabold text-white">🛋 {w.soloSure}</button>
              : <button type="button" onClick={() => setSoloAsk(true)} className="rounded-full bg-white/15 px-2 py-0.5 text-[clamp(8px,1.8cqmin,11px)] font-extrabold text-white hover:bg-white/25">🛋 {w.solo} · 100 ❤</button>
          ) : iAmSolo ? <span className="rounded-full bg-[#F59E0B]/30 px-2 py-0.5 text-[clamp(8px,1.8cqmin,11px)] font-extrabold text-[#FDE68A]">🛋 {w.soloHas}</span> : null}
        </div>
        <button type="button" onClick={() => slide(-1)} disabled={ends.start} aria-label="‹" className="absolute left-1 top-1/2 z-[3] flex h-[clamp(26px,5.4cqmin,34px)] w-[clamp(26px,5.4cqmin,34px)] -translate-y-1/2 items-center justify-center rounded-full bg-white/20 text-[clamp(16px,3.4cqmin,22px)] font-black text-white disabled:opacity-25">‹</button>
        <button type="button" onClick={() => slide(1)} disabled={ends.end} aria-label="›" className="absolute right-1 top-1/2 z-[3] flex h-[clamp(26px,5.4cqmin,34px)] w-[clamp(26px,5.4cqmin,34px)] -translate-y-1/2 items-center justify-center rounded-full bg-white/20 text-[clamp(16px,3.4cqmin,22px)] font-black text-white disabled:opacity-25">›</button>
        <div ref={rail} onScroll={measure} className="absolute inset-y-0 left-[clamp(30px,6.4cqmin,40px)] right-[clamp(30px,6.4cqmin,40px)] flex items-end gap-[clamp(10px,3cqmin,22px)] overflow-x-auto pb-[clamp(14px,3cqmin,20px)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {sofa(0, w.left)}
          {chairs.map(({ seat, index }) => (
            <div key={seat.id} className="relative flex shrink-0 items-end px-[clamp(5px,1.4cqmin,9px)] pb-[clamp(8px,2cqmin,12px)]">
              <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[55%] rounded-[18px_18px_10px_10px] bg-[linear-gradient(180deg,#B45309,#78350F)] shadow-[0_8px_18px_rgba(0,0,0,0.5)]" />
              <span className="relative z-[1]">{card(seat, index)}</span>
              <span className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-full whitespace-nowrap text-[clamp(8px,1.7cqmin,10px)] font-extrabold text-[#FCD34D]">{w.chair}</span>
            </div>
          ))}
          {sofa(6, w.right)}
        </div>
      </div>
      {film.sent ? <p className="pointer-events-none absolute inset-x-0 bottom-[1cqmin] text-center"><span className="rounded-full bg-black/60 px-2 py-0.5 text-[clamp(8px,1.8cqmin,11px)] font-bold text-white">🔄 {w.sent}</span></p> : null}
      {note ? <p role="status" className="pointer-events-none absolute inset-x-0 top-1/2 text-center"><span className="rounded-xl bg-black/75 px-3 py-1.5 text-[clamp(10px,2.4cqmin,14px)] font-bold text-white">{note}</span></p> : null}
      {ask ? (
        <div role="alertdialog" aria-modal="true" aria-label={w.askTitle} className="absolute inset-0 z-[5] flex items-center justify-center bg-black/55 p-3">
          <div className="w-[min(320px,100%)] rounded-2xl bg-white p-4 text-center text-[#1F2937] shadow-xl">
            <p className="text-[15px] font-black">🔄 {w.askTitle}</p>
            <p className="mt-2 flex items-center justify-center gap-2 text-sm"><img src={ask.avatar || "/custom/profile/nophoto.svg"} alt="" className="h-9 w-9 rounded-lg object-cover" /><span><b>{ask.name ?? "?"}</b> {w.ask}</span></p>
            <div className="mt-3 flex gap-2">
              <button type="button" onClick={() => answer(true)} className="h-10 flex-1 rounded-xl bg-[linear-gradient(180deg,#22C55E,#15803D)] text-sm font-black text-white">{w.yes}</button>
              <button type="button" onClick={() => answer(false)} className="h-10 flex-1 rounded-xl bg-[#E5E7EB] text-sm font-black text-[#374151]">{w.no}</button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

// The "🎬 Film" tab of the table list: the film tables, a password box, and (VIP+) the create form.
export function FilmTablesTab({ locale, current, onEntered, onCrystals }: { locale: string; current: number | null | undefined; onEntered: () => void; onCrystals?: (crystals: number) => void }) {
  const az = locale === "az" || locale === "tr";
  const ru = locale === "ru";
  const ka = locale === "ka";
  const tx = (a: string, r: string, e: string, k?: string) => (az ? a : ka && k ? k : ru ? r : e);
  const [data, setData] = useState<{ plus: boolean; crystals: number; films: BottleFilmRow[] } | null>(null);
  const [askFor, setAskFor] = useState<BottleFilmRow | null>(null);
  const [pass, setPass] = useState("");
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ name: "", pass: "" });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const load = useCallback(() => { void bottleFilmList().then((value) => setData(value ?? { plus: false, crystals: 0, films: [] })); }, []);
  useEffect(load, [load]);
  const errors: Record<string, string> = {
    gone: tx("Bu film masası artıq yoxdur", "Этого кинозала больше нет", "This film table is gone", "ეს კინო მაგიდა აღარ არსებობს"),
    banned: tx("Bu masaya hələ girə bilməzsən", "Тебе пока нельзя за этот стол", "You cannot join this table yet", "ამ მაგიდასთან ჯერ ვერ შეხვალ"),
    password: tx("Şifrə yanlışdır", "Неверный пароль", "Wrong password", "პაროლი არასწორია"),
    full: tx("Masa doludur (12/12)", "Стол заполнен (12/12)", "The table is full (12/12)", "მაგიდა სავსეა (12/12)"),
    plus: tx("Film masasını yalnız VIP+ aça bilər", "Кинозал может открыть только VIP+", "Only VIP+ can open a film table", "კინო მაგიდის გახსნა მხოლოდ VIP+-ს შეუძლია"),
    name: tx("Masanın adı ən azı 2 hərf olmalıdır", "Название — минимум 2 буквы", "The name needs at least 2 letters", "სახელი მინიმუმ 2 ასო უნდა იყოს"),
    pass: tx("Şifrə yaz", "Введи пароль", "Enter a password", "ჩაწერე პაროლი"),
    has: tx("Sənin artıq film masan var", "У тебя уже есть кинозал", "You already have a film table", "შენ უკვე გაქვს კინო მაგიდა"),
    crystals: tx("Kristal çatmır (5 000 💎 lazımdır)", "Не хватает кристаллов (нужно 5 000 💎)", "Not enough crystals (5,000 💎 needed)", "კრისტალი არ გყოფნის (საჭიროა 5 000 💎)"),
  };
  const join = (room: BottleFilmRow, password: string) => {
    setBusy(true); setError(null);
    void bottleFilmJoin(room.id, password).then((result) => {
      setBusy(false);
      if (!result || result.error) { setError(errors[result?.error ?? "gone"] ?? errors.gone); return; }
      setAskFor(null); setPass(""); onEntered();
    });
  };
  const create = () => {
    setBusy(true); setError(null);
    void bottleFilmCreate(form.name.trim(), form.pass).then((result) => {
      setBusy(false);
      if (!result || result.error) { setError(errors[result?.error ?? "gone"] ?? errors.gone); return; }
      if (typeof result.crystals === "number") onCrystals?.(result.crystals);
      setForm({ name: "", pass: "" }); setCreating(false); onEntered();
    });
  };
  const box = "h-10 w-full rounded-lg border border-[#E5E7EB] bg-white px-2.5 text-sm text-[#1F2937] outline-none focus:border-[#7C3AED]";
  const days = (until: number | null) => (until ? Math.max(0, Math.ceil((until - Date.now()) / 86400000)) : 0);
  return (
    <div className="mt-2">
      {error ? <p role="alert" className="mb-2 rounded-lg bg-[#FEE2E2] p-2 text-center text-xs font-semibold text-[#991B1B]">{error}</p> : null}
      {data?.plus && !data.films.some((film) => film.mine) ? (
        creating ? (
          <form onSubmit={(event) => { event.preventDefault(); if (!busy) create(); }} className="mb-2 space-y-2 rounded-xl border border-[#DDD6FE] bg-[#F5F3FF] p-2.5">
            <p className="text-center text-sm font-black text-[#6D28D9]">🎬 {tx("Film masası yarat", "Открыть кинозал", "Open a film table", "კინო მაგიდის შექმნა")}</p>
            <p className="text-center text-[11px] text-[#6B7280]">{tx("VIP+ · 12 nəfərlik · şifrəli · səsli söhbət · 30 gün", "VIP+ · 12 мест · пароль · голосовой чат · 30 дней", "VIP+ · 12 seats · password · voice chat · 30 days", "VIP+ · 12 ადგილი · პაროლით · ხმოვანი ჩატი · 30 დღე")}</p>
            <input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} maxLength={30} placeholder={tx("Masanın adı", "Название", "Table name", "მაგიდის სახელი")} aria-label={tx("Masanın adı", "Название", "Table name", "მაგიდის სახელი")} className={box} />
            <input type="password" value={form.pass} onChange={(event) => setForm({ ...form, pass: event.target.value })} maxLength={30} placeholder={tx("Şifrə", "Пароль", "Password", "პაროლი")} aria-label={tx("Şifrə", "Пароль", "Password", "პაროლი")} className={box} />
            <ul className="list-disc pl-5 text-[11px] text-[#374151]">
              <li>{tx("YouTube videosunu yalnız sən idarə edirsən", "Видео YouTube управляешь только ты", "Only you control the YouTube video", "YouTube-ის ვიდეოს მხოლოდ შენ მართავ")}</li>
              <li>{tx("Butulka yoxdur: film, yazılı və səsli söhbət", "Без бутылочки: фильм, чат и голос", "No bottle: film, text and voice chat", "ბოთლის გარეშე: ფილმი, წერილობითი და ხმოვანი ჩატი")}</li>
              <li>{tx("Bütün hədiyyələr: adi və kristal", "Все подарки: обычные и кристальные", "All gifts: ordinary and crystal", "ყველა საჩუქარი: ჩვეულებრივი და კრისტალის")}</li>
              <li>{tx("Yer dəyişmək: iki nəfər arasında sorğu ilə", "Обмен местами — по запросу между двумя", "Seat swaps: by a request between two players", "ადგილის გაცვლა: მოთხოვნით ორ მოთამაშეს შორის")}</li>
            </ul>
            <button type="submit" disabled={busy} className="h-11 w-full rounded-xl bg-[linear-gradient(180deg,#A855F7,#6D28D9)] text-sm font-black text-white disabled:opacity-60">💎 5 000 — 30 {tx("gün", "дней", "days", "დღე")}</button>
            <p className="text-center text-[11px] text-[#6B7280]">{tx("Səndə", "У тебя", "You have", "შენ გაქვს")}: {(data.crystals ?? 0).toLocaleString("ru-RU")} 💎</p>
            <button type="button" onClick={() => setCreating(false)} className="h-8 w-full rounded-lg text-xs font-bold text-[#6B7280]">{tx("Bağla", "Закрыть", "Close", "დახურვა")}</button>
          </form>
        ) : (
          <button type="button" onClick={() => { setError(null); setCreating(true); }} className="mb-2 h-11 w-full rounded-xl bg-[linear-gradient(180deg,#A855F7,#6D28D9)] text-sm font-black text-white hover:brightness-110">🎬 {tx("Film masası yarat", "Открыть кинозал", "Open a film table", "კინო მაგიდის შექმნა")}</button>
        )
      ) : null}
      {askFor ? (
        <form onSubmit={(event) => { event.preventDefault(); if (pass && !busy) join(askFor, pass); }} className="mb-2 rounded-xl border border-[#F5C451] bg-[#FEF3C7] p-2.5 text-[#92400E]">
          <p className="text-xs font-semibold">🔒 {askFor.name}</p>
          <div className="mt-2 flex gap-2">
            <input type="password" value={pass} onChange={(event) => setPass(event.target.value)} maxLength={30} autoFocus aria-label={tx("Şifrə", "Пароль", "Password", "პაროლი")} className="h-9 min-w-0 flex-1 rounded-lg border border-[#E5E7EB] bg-white px-2 text-sm text-[#1F2937]" />
            <button type="submit" disabled={busy || !pass} className="h-9 rounded-lg bg-[#7C3AED] px-3 text-xs font-bold text-white disabled:opacity-50">{tx("Gir", "Войти", "Enter", "შესვლა")}</button>
          </div>
        </form>
      ) : null}
      {!data ? <p className="py-2 text-center text-xs text-[#6B7280]">…</p> : data.films.length === 0 ? <p className="py-3 text-center text-xs text-[#6B7280]">{tx("Hələ film masası yoxdur", "Кинозалов пока нет", "No film tables yet", "კინო მაგიდები ჯერ არ არის")}</p> : null}
      <ul>
        {(data?.films ?? []).map((film) => (
          <li key={film.id}><button type="button" disabled={busy || film.id === current} onClick={() => { setError(null); if (film.mine) join(film, ""); else { setPass(""); setAskFor(film); } }} className="flex min-h-12 w-full items-center gap-2.5 rounded-lg px-1 text-left hover:bg-black/5 disabled:opacity-50">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#1E1B4B] text-lg">🎬</span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-bold text-[#1F2937]">{film.name} {film.locked ? "🔒" : ""}</span>
              <span className="block truncate text-[11px] text-[#6B7280]">{film.owner?.name ?? ""}{film.mine ? ` · ${tx("sənin", "твой", "yours", "შენი")} · ${days(film.until)} ${tx("gün qalıb", "дн. осталось", "days left", "დღე დარჩა")}` : ""}{film.title ? ` · ${film.title}` : ""}</span>
            </span>
            <span className="shrink-0 text-xs font-bold tabular-nums text-[#6B7280]">{film.n}/12</span>
          </button></li>
        ))}
      </ul>
    </div>
  );
}
