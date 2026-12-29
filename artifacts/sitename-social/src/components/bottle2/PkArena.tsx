"use client";
import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useMafiaVoice } from "@/components/mafia/useMafiaVoice";
import { usePkVoice, usePkVoiceServer } from "./usePkVoice";
import { pkCall, pkCreate, pkGift, pkInvite, pkLeave, pkList, pkMic, pkPeople, pkQueue, pkRematch, pkSay, pkSync, pkTester, pkTop, pkVote, type PkData, type PkFighter, type PkGift, type PkMode, type PkPerson, type PkRow, type PkSay, type PkTopRow, type PkWho } from "@/lib/bottle2Pk";
import { supabase } from "@/lib/supabase";
import { VIDEO_GIFTS, VIDEO_GIFT_KINDS, isVideoGift, type VideoGiftKind } from "./ArkanaVideo";
import { cartoonAvatar } from "./avatarArt";
import "./pk.css";

// PK tables (paket-TX, paket-TY): two sides, premium (crystal) gifts are the points, the bottle turns towards the leader.
// This file only shows what bottle2_pk_sync says; points, time, winner and shares are counted by the database.
const f = (n: number) => Math.round(n).toLocaleString("ru-RU").replace(/\u00a0|\u202f/g, " ");
const short = (n: number) => (n > 9999 ? `${(n / 1000).toFixed(1)}k` : f(n));
const GEM_PATHS = '<path fill="#8B3FE8" d="M22 6H78L96 30 50 84 4 30Z"/><path fill="#D8B4FE" d="M22 6H50L36 30Z"/><path fill="#C4B5FD" d="M50 6H78L64 30Z"/><path fill="#5B21B6" d="M4 30H36L50 84Z"/><path fill="#6D28D9" d="M64 30H96L50 84Z"/><path fill="none" stroke="#F6C445" stroke-width="6" stroke-linejoin="round" d="M22 6H78L96 30 50 84 4 30Z"/>';
const Gem = () => <svg className="gem" viewBox="0 0 100 88" aria-hidden="true" dangerouslySetInnerHTML={{ __html: GEM_PATHS }} />;
const seedOf = (id: string) => { let n = 0; for (const c of id) n = (n * 31 + c.charCodeAt(0)) % 997; return n; };
const Ava = ({ who, className = "" }: { who: { id: string; avatar: string | null }; className?: string }) => (
  <img className={`ava ${className}`} src={who.avatar || cartoonAvatar(seedOf(who.id), seedOf(who.id) % 2 === 1)} alt="" decoding="async" />
);
const MODES: { key: PkMode; name: string; about: string }[] = [
  { key: "duel", name: "1 × 1", about: "İki oyunçu üz-üzə, qalan hamı dəstəkçi." },
  { key: "team", name: "3 × 3 komanda", about: "Hər tərəfdə 3 nəfər. Xal komandaya yığılır, kristal kimə atılıbsa, ona düşür." },
  { key: "king", name: "Kral masası", about: "Qalib masada qalır, növbədəki rəqib onu taxtdan salmağa çalışır." },
];
const HATS = [{ key: "jester", name: "Təlxək papağı", src: "/bottle2/gifts/g_p237_clown_v2.webp" }, { key: "rasta", name: "Rasta papağı", src: "/bottle2/gifts/g_rasta_v2.webp" }, { key: "colander", name: "Süzgəc", src: "/bottle2/gifts/g_colander.webp" }, { key: "horseheadhat", name: "At başı", src: "/bottle2/gifts/g_horseheadhat1.webp" }];
const hatSrc = (key?: string | null) => HATS.find((hat) => hat.key === key)?.src;
const crownSrc = (who: { female?: boolean | null }) => (who.female ? "/bottle2/gifts/g_p256_crown2.webp" : "/bottle2/gifts/g_p258_crown4.webp");
const LINK = /https?:|www\.|[\p{L}\d]\.(com|az|net|org|ru|me|io|tv|info|xyz|link|site|online)([^\p{L}\d]|$)/iu; // the database refuses the same
const TRAY = [...VIDEO_GIFT_KINDS].reverse(); // cheap to dear
const BOOST_MS = 20000;
const boostStart = (data: PkData, side: number) => (data.starts ?? 0) + ((data.ends ?? 0) - (data.starts ?? 0)) * (side === data.boost ? 0.35 : 0.65);
const clockText = (ms: number) => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`; };

const SOUND_KEY = "bottle2-pk-sound";
let soundOn = true;
const sound = (name: string, volume = 0.45) => { if (!soundOn) return; const audio = new Audio(`/bottle2/sfx/${name}.mp3`); audio.volume = volume; void audio.play().catch(() => undefined); };

const Mic = ({ on }: { on: boolean }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.3" strokeLinecap="round" aria-hidden="true"><rect x="9" y="2.5" width="6" height="11" rx="3" fill="#fff" /><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7" />{on ? null : <path d="M3.5 3.5l17 17" stroke="#FF6A5E" strokeWidth="3" />}</svg>
);
const Seg = <T extends string | number>({ items, value, onPick, disabled, label }: { items: { key: T; name: string }[]; value: T; onPick: (key: T) => void; disabled?: boolean; label: string }) => (
  <div className="seg" role="group" aria-label={label}>{items.map((item) => <button type="button" key={item.key} disabled={disabled} aria-pressed={item.key === value} onClick={() => onPick(item.key)}>{item.name}</button>)}</div>
);

// ---------------------------------------------------------------- the window
export function PkArena({ start, side, all, owner, muted, home, hidden, onRoom, onEnter, onClose }: { onRoom?: (pk: string) => void; start: string | null; side?: 0 | 1; all: boolean; owner: boolean; muted: boolean; home: number | null; hidden?: (id: string) => boolean; onEnter: () => void; onClose: () => void }) {
  const [view, setView] = useState<"tables" | "lobby" | "rating">("tables");
  const [pk, setPk] = useState<string | null>(start);
  const [note, setNote] = useState<string | null>(null);
  const [homeTable] = useState(home); // my ordinary table when PK opened: "Bu masada" keeps meaning it after I left the seat
  const inside = Boolean(pk);
  useEffect(() => { if (inside) onEnter(); }, [inside, onEnter]);
  useEffect(() => { if (pk) onRoom?.(pk); }, [pk, onRoom]);
  useEffect(() => { try { soundOn = window.localStorage.getItem(SOUND_KEY) !== "0"; } catch { /* private window */ } }, []);
  useEffect(() => { if (!note) return; const timer = window.setTimeout(() => setNote(null), 3500); return () => window.clearTimeout(timer); }, [note]);
  const back = useCallback((text?: string) => { setPk(null); setView("tables"); if (text) setNote(text); }, []);
  return (
    <div className="pkx" role="dialog" aria-modal="true" aria-label="PK masaları">
      {pk ? <Room key={pk} pk={pk} side={pk === start ? side : undefined} all={all} muted={muted} home={homeTable} hidden={hidden} onPk={setPk} onBack={back} onNote={setNote} /> : (
        <>
          <Head title={view === "lobby" ? "Rəqibini çağır" : view === "rating" ? "PK reytinqi" : "PK masaları"} onBack={view === "tables" ? undefined : () => setView("tables")} onClose={onClose} />
          {view === "tables" ? <Tables owner={owner && !all} onOpen={setPk} onNew={() => setView("lobby")} onRating={() => setView("rating")} onNote={setNote} />
            : view === "rating" ? <Rating /> : <Lobby data={null} all={all} hidden={hidden} home={homeTable} onPk={setPk} onNote={setNote} refresh={() => undefined} />}
        </>
      )}
      {note ? <p className="note" role="status">{note}</p> : null}
    </div>
  );
}
const Head = ({ title, onBack, onClose }: { title: string; onBack?: () => void; onClose: () => void }) => (
  <header className="head">
    {onBack ? <button type="button" className="ico" onClick={onBack} aria-label="Geri"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" /></svg></button> : null}
    <h1>{title}</h1>
    <button type="button" className="ico" onClick={onClose} aria-label="Bağla"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" /></svg></button>
  </header>
);

// ---------------------------------------------------------------- live tables
function Tables({ owner, onOpen, onNew, onRating, onNote }: { owner: boolean; onOpen: (pk: string) => void; onNew: () => void; onRating: () => void; onNote: (text: string) => void }) {
  const [rows, setRows] = useState<PkRow[] | null>(null);
  const [skew, setSkew] = useState(0);
  const [, tick] = useState(0);
  useEffect(() => {
    let live = true;
    const load = () => void pkList().then((list) => { if (!live) return; if (list) { setRows(list); if (list[0]) setSkew(list[0].now - Date.now()); } else setRows((old) => old ?? []); });
    load();
    const poll = window.setInterval(load, 4000);
    const second = window.setInterval(() => tick((n) => n + 1), 1000);
    return () => { live = false; window.clearInterval(poll); window.clearInterval(second); };
  }, []);
  return (
    <div className="page">
      <p className="sub">Canlı döyüşə toxun: dinlə, tərəf seç, premium hədiyyə ilə dəstək ol. PK masasına girəndə adi masadan çıxırsan, PK-nı bağlayanda qayıdırsan.</p>
      <div className="two"><button type="button" className="main" onClick={onNew}>PK masası yarat</button><button type="button" className="main alt" onClick={onRating}>Reytinq</button></div>
      {rows === null ? <p className="empty">Yüklənir…</p> : rows.length === 0 ? <p className="empty">Hazırda döyüş yoxdur. İlk masanı sən yarat.</p> : (
        <div className="cards">{rows.map((row) => {
          const [a, b] = row.sides; const sum = a.points + b.points; const cut = sum ? Math.max(24, Math.min(76, (a.points / sum) * 100)) : 50;
          const left = a.who?.[0]; const right = b.who?.[0];
          return (
            <button type="button" key={row.id} className="card" onClick={() => onOpen(row.id)} style={{ "--mid": cut, "--turn": `${(50 - cut) * 2.6}deg` } as CSSProperties}>
              <span className="half r" /><span className="half b" /><span className="seam" />
              {left ? <Ava who={left} className="c1" /> : null}{right ? <Ava who={right} className="c2" /> : null}
              <span className="pill">{row.status === "live" ? <><span className="live" />{clockText((row.ends ?? 0) - Date.now() - skew)}</> : "Rəqib gözləyir"}</span>
              <span className="pill e">{MODES.find((mode) => mode.key === row.mode)?.name} · {row.views} izləyici</span>
              <img className="mb" src="/bottle2/pk/bottle.webp" alt="" />
              <span className="n nl">{left?.name ?? ""}{(a.who?.length ?? 0) > 1 ? ` +${a.who!.length - 1}` : ""}</span><span className="n nr">{right?.name ?? "Boş yer"}{(b.who?.length ?? 0) > 1 ? ` +${b.who!.length - 1}` : ""}</span>
              {row.status === "live" ? <><span className="sc num sl">{short(a.points)}</span><span className="sc num sr">{short(b.points)}</span></> : null}
            </button>
          );
        })}</div>
      )}
      {owner ? <Testers onNote={onNote} /> : null}
    </div>
  );
}
// Owner only: who else may see PK during the trial.
function Testers({ onNote }: { onNote: (text: string) => void }) {
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const go = async (on: boolean) => {
    if (!name.trim() || busy) return;
    setBusy(true);
    const result = await pkTester(name, on);
    setBusy(false);
    if (result?.ok) { onNote(on ? `${result.who?.name} PK-nı görəcək (oyunu yeniləməlidir)` : `${result.who?.name} artıq PK-nı görmür`); setName(""); } else onNote(result?.error === "none" ? "Belə istifadəçi adı tapılmadı" : "Alınmadı, bir az sonra yenidən yoxla");
  };
  return (
    <form className="testers" onSubmit={(event) => { event.preventDefault(); void go(true); }}>
      <h3>Sınaqçılar</h3><p className="sub">PK-nı yalnız sən və buraya əlavə etdiklərin görür. Bunu yalnız sən görürsən.</p>
      <div className="line"><input value={name} onChange={(event) => setName(event.target.value)} placeholder="@istifadəçi adı" aria-label="Sınaqçının istifadəçi adı" autoCapitalize="none" autoComplete="off" /><button type="submit" className="inv" disabled={busy || !name.trim()}>Əlavə et</button><button type="button" className="inv dark" disabled={busy || !name.trim()} onClick={() => void go(false)}>Çıxar</button></div>
    </form>
  );
}

// ---------------------------------------------------------------- creating a table and inviting
function Lobby({ data, all, hidden, home, onPk, onNote, refresh }: { data: PkData | null; all: boolean; hidden?: (id: string) => boolean; home: number | null; onPk: (pk: string) => void; onNote: (text: string) => void; refresh: () => void }) {
  const [mode, setMode] = useState<PkMode>(data?.mode ?? "duel");
  const [mins, setMins] = useState(data?.mins ?? 5);
  const [tab, setTab] = useState<"all" | "friend" | "same">("all");
  const [people, setPeople] = useState<PkPerson[] | null>(null);
  const [side, setSide] = useState<0 | 1>(1);
  const [busy, setBusy] = useState(false);
  const kind = data?.mode ?? mode;
  const host = !data || data.host === data.me;
  const inPk = !data || data.fighters.some((item) => item.id === data.me && item.state === "in");
  useEffect(() => {
    if (!host) return;
    let live = true;
    const load = () => void pkPeople().then((list) => { if (live && list) setPeople(list); });
    load();
    const timer = window.setInterval(load, 4000);
    return () => { live = false; window.clearInterval(timer); };
  }, [host]);
  const open = async () => {
    if (data) return data.id;
    const made = await pkCreate(mode, mins);
    return made?.pk ?? null;
  };
  const invite = async (who: PkPerson) => {
    if (busy) return;
    setBusy(true);
    const pk = await open();
    const result = pk ? await pkInvite(pk, who.id, kind === "team" ? side : 1) : null;
    setBusy(false);
    if (!result?.ok) onNote(result?.error === "busy" ? `${who.name} başqa PK-dadır` : result?.error === "off" ? `${who.name} indi oyunda deyil` : result?.error === "full" ? "Bu tərəf doludur" : "Dəvət getmədi, yenidən yoxla");
    if (pk && !data) onPk(pk); else refresh();
  };
  const here = (who: PkPerson) => who.same || (home !== null && who.table === home);
  const near = (people ?? []).filter((who) => who.on && !hidden?.(who.id));
  const free = near.filter((who) => !who.busy);
  const shown = near.filter((who) => (tab === "all" || (tab === "friend" ? who.friend : here(who))));
  const slots = kind === "team" ? 3 : 1;
  const need = data ? slots * 2 - data.fighters.filter((item) => item.state === "in").length : 0;
  return (
    <div className="page">
      {data ? (
        <>
          <div className="slots">{([0, 1] as const).map((sd) => (
            <div key={sd} className={sd ? "b" : "r"}>{Array.from({ length: slots }, (_, i) => {
              const who = data.fighters.filter((item) => item.side === sd)[i];
              return <div key={who?.id ?? i} className={`slot ${who?.state === "in" ? "" : "wait"}`}>{who ? <Ava who={who} /> : <span className="ava q num">?</span>}<b>{who?.name ?? "Boş yer"}</b><small>{!who ? "Gözləyir" : who.state === "in" ? (who.id === data.host ? (kind === "king" ? "Kral" : "Masanı açan") : "Hazırdır") : `Cavab gözlənilir, ${who.left}`}</small></div>;
            })}</div>
          ))}</div>
          <p className="sub mid">{kind === "king" ? "İlk rəqib qoşulan kimi döyüş başlayır." : `Döyüş üçün ${need} nəfər də lazımdır.`}</p>
          {kind === "king" && !inPk ? <button type="button" className="main" onClick={() => void pkQueue(data.id, true).then((result) => { if (!result?.ok) onNote("Qoşulmaq alınmadı"); refresh(); })}>Krala meydan oxu</button> : null}
        </>
      ) : (
        <>
          <h3>Döyüş növü</h3><Seg label="Döyüş növü" items={MODES} value={mode} onPick={setMode} /><p className="sub">{MODES.find((item) => item.key === mode)?.about}</p>
          <h3>Müddət</h3><Seg label="Müddət" items={[3, 5, 10].map((n) => ({ key: n, name: `${n} dəq` }))} value={mins} onPick={setMins} />
        </>
      )}
      {host ? (
        <>
          {kind === "team" ? <><h3>Hansı tərəfə çağırırsan?</h3><Seg label="Tərəf" items={[{ key: 0, name: "Mənim komandam" }, { key: 1, name: "Rəqib komanda" }]} value={side} onPick={(value) => setSide(value as 0 | 1)} /></> : null}
          <h3>Kimi çağırırsan?</h3>
          <Seg label="Oyunçular" items={[{ key: "all", name: "Oyunda" }, { key: "friend", name: "Dostlar" }, { key: "same", name: "Bu masada" }]} value={tab} onPick={setTab} />
          <div>{people === null ? <p className="empty">Yüklənir…</p> : shown.length === 0 ? <p className="empty">Burada hazırda heç kim yoxdur.{all ? "" : " Sınaq vaxtı yalnız sınaqçılar görünür."}</p> : shown.map((who) => {
            const sent = data?.fighters.find((item) => item.id === who.id);
            return <div className="row" key={who.id}><span className="on1"><Ava who={who} /></span><div className="t"><b>{who.name}</b><span>{who.busy ? "PK döyüşündədir" : here(who) ? "Bu masadadır" : who.table ? `Masa ${who.table}` : "Oyundadır"} · {who.wins} qələbə</span></div>
              <button type="button" className={`inv ${sent?.state === "in" ? "ok" : ""}`} disabled={busy || who.busy || Boolean(sent)} onClick={() => void invite(who)}>{sent?.state === "in" ? "Qəbul etdi" : sent ? `Gözləyir ${sent.left}` : who.busy ? "Məşğuldur" : "Dəvət et"}</button></div>;
          })}</div>
          {free.length > 1 && !data?.fighters.some((item) => item.state === "invited") ? <button type="button" className="main" disabled={busy} onClick={() => void invite(free[Math.floor(Math.random() * free.length)])}>Təsadüfi rəqib tap</button> : null}
          {!data && mode === "king" ? <button type="button" className="main alt" disabled={busy} onClick={() => { setBusy(true); void open().then((pk) => { setBusy(false); if (pk) onPk(pk); else onNote("Masa açılmadı, yenidən yoxla"); }); }}>Dəvətsiz aç, rəqib özü gəlsin</button> : null}
        </>
      ) : null}
    </div>
  );
}

// ---------------------------------------------------------------- one table: asks the server, keeps the voices
function Room({ pk, side, all, muted: gameMuted, home, hidden, onPk, onBack, onNote }: { pk: string; side?: 0 | 1; all: boolean; muted: boolean; home: number | null; hidden?: (id: string) => boolean; onPk: (pk: string) => void; onBack: (text?: string) => void; onNote: (text: string) => void }) {
  const [data, setData] = useState<PkData | null>(null);
  const muted = data ? data.banned : gameMuted; // muted in the game by the owner / a moderator; the mute of one table stays at that table
  const [feed, setFeed] = useState<PkLine[]>([]);
  const lastSay = useRef(0);
  const hide = useRef(hidden); hide.current = hidden;
  const [fresh, setFresh] = useState<PkGift[]>([]); // gifts of the last answer that must be played (none on the first answer)
  const [result, setResult] = useState(false);
  const [asking, setAsking] = useState(false);
  const skew = useRef(0);
  const after = useRef(-1);
  const pull = useRef<() => void>(() => undefined);
  useEffect(() => {
    let live = true; let timer = 0; let busy = false; let again = false; let fails = 0;
    const run = async () => {
      window.clearTimeout(timer);
      if (busy) { again = true; return; }
      busy = true;
      const got = await pkSync(pk, Math.max(0, after.current), lastSay.current);
      busy = false;
      if (!live) return;
      if (!got) { fails += 1; if (fails > 8) { onBack("Əlaqə kəsildi, masaya qayıtmaq üçün yenidən aç."); return; } timer = window.setTimeout(run, 1500); return; }
      fails = 0;
      skew.current = got.now - Date.now();
      const news = got.gifts.filter((gift) => gift.id > after.current);
      const first = after.current < 0;
      after.current = Math.max(after.current, 0, ...news.map((gift) => gift.id));
      setData(got);
      const says = (got.chat ?? []).filter((line) => line.id > lastSay.current);
      lastSay.current = Math.max(lastSay.current, ...says.map((line) => line.id));
      const seen = says.filter((line) => line.from === got.me || !hide.current?.(line.from)); // people I blocked in the game stay hidden here too
      if (news.length || seen.length) setFeed((old) => addLines(old, news, seen));
      if (news.length && !first) setFresh(news);
      timer = window.setTimeout(run, again ? 50 : got.status === "live" ? 1000 : 2000);
      again = false;
    };
    pull.current = () => void run();
    void run();
    return () => { live = false; window.clearTimeout(timer); };
  }, [pk, onBack]);
  const refresh = useCallback(() => pull.current(), []);

  const status = data?.status;
  useEffect(() => { if (status === "off") onBack("Masa bağlandı."); }, [status, onBack]);
  const wasLive = useRef(false);
  useEffect(() => {
    if (status === "live") wasLive.current = true;
    if (status !== "done") return;
    const timer = window.setTimeout(() => setResult(true), wasLive.current ? 2600 : 0);
    return () => window.clearTimeout(timer);
  }, [status]);
  // King table: everybody moves on to the next fight.
  const next = data?.next ?? null;
  useEffect(() => { if (!next || !result) return; const timer = window.setTimeout(() => onPk(next), 7000); return () => window.clearTimeout(timer); }, [next, result, onPk]);

  const mine = data?.fighters.find((item) => item.id === data.me && item.state === "in");
  const fighterIds = useMemo(() => new Set((data?.fighters ?? []).filter((item) => item.state === "in").map((item) => item.id)), [data?.fighters]);
  const speaks = useRef(new Set<string>());
  speaks.current = new Set((data?.fighters ?? []).filter((item) => item.state === "in" && item.mic).map((item) => item.id));
  const [ice, setIce] = useState<RTCIceServer[] | null | undefined>(undefined);
  useEffect(() => {
    let live = true;
    if (!supabase) { setIce(null); return; }
    void supabase.functions.invoke("turn-credentials", { method: "POST" }).then(({ data: got }) => { if (live) setIce(Array.isArray(got?.iceServers) ? (got.iceServers as RTCIceServer[]) : null); }).catch(() => { if (live) setIce(null); });
    return () => { live = false; };
  }, []);
  const fighting = Boolean(mine);
  // The voice server carries the voices; only where it is not set up the old direct connections are used. Never both.
  const server = usePkVoiceServer();
  const talkTime = (status === "live" || status === "done") && ice !== undefined;
  const served = usePkVoice({ active: talkTime && server === true, pk, myId: data?.me ?? "", canSend: fighting && !muted, voices: data?.voices ?? NO_VOICES, hear: (id) => speaks.current.has(id), ice });
  const direct = useMafiaVoice({
    active: talkTime && server === false, roomKey: `pk-${pk}`, myId: data?.me ?? "", canSend: fighting && !muted, ice,
    hear: (id) => speaks.current.has(id), link: (id) => fighting || fighterIds.has(id), // listeners connect to the fighters only, not to each other
  });
  const voice = server === false ? direct : served;
  const { micOn, release } = voice;
  const [calling, setCalling] = useState(false);
  const micSaid = mine?.mic;
  useEffect(() => { if (micSaid !== undefined && micSaid !== (micOn && !muted)) void pkMic(pk, micOn && !muted); }, [pk, micOn, micSaid, muted]);
  useEffect(() => { if (data && !fighting) release(); }, [data, fighting, release]);
  useEffect(() => { if (voice.error) onNote("Mikrofona icazə verilmədi. Brauzerin ayarından icazə ver."); }, [voice.error, onNote]);

  const leave = () => { if (status === "live" && mine) { setAsking(true); return; } void pkLeave(pk).then(() => onBack()); };
  const title = status === "lobby" ? (data?.mode === "king" ? "Kral masası" : "Rəqibini çağır") : "Döyüşün nəticəsi";
  let body: ReactNode;
  if (!data) body = <p className="empty big">Masa açılır…</p>;
  else if (status === "lobby") body = <Lobby data={data} all={all} hidden={hidden} home={home} onPk={onPk} onNote={onNote} refresh={refresh} />;
  else if (status === "done" && result) body = <Result data={data} onPk={onPk} onNote={onNote} refresh={refresh} />;
  else if (status === "live" || status === "done") body = <Fight data={data} startSide={side} onCall={() => setCalling(true)} skew={skew} feed={feed} fresh={fresh} mine={mine ?? null} speaking={voice.speaking} micOn={micOn && !muted} micCan={voice.supported && !muted} onMic={() => void voice.toggle()} refresh={refresh} onLeave={leave} onNote={onNote} />;
  return (
    <>
      {data && (status === "lobby" || result) ? <Head title={title} onClose={leave} /> : null}
      {body}
      {data && status === "lobby" && mine ? <button type="button" className="main callbtn" onClick={() => setCalling(true)}>Dəstəkçi çağır</button> : null}
      {calling && data && mine && (status === "lobby" || status === "live") ? <CallSheet data={data} home={home} hidden={hidden} onNote={onNote} refresh={refresh} onClose={() => setCalling(false)} /> : null}
      {asking ? <div className="ask" role="alertdialog" aria-label="Döyüşdən çıxmaq"><div><h2>Döyüşdən çıxırsan?</h2><p>{data?.mode === "team" ? "Xalın komandada qalır, sən isə bu döyüşə qayıda bilməyəcəksən." : "Çıxsan, uduzmuş sayılırsan və sənə atılan hədiyyələrin 30%-ni alırsan."}</p><div className="two"><button type="button" className="main" onClick={() => setAsking(false)}>Qalıram</button><button type="button" className="main alt" onClick={() => { setAsking(false); void pkLeave(pk).then(refresh); }}>Çıx</button></div></div></div> : null}
    </>
  );
}

const NO_VOICES: Record<string, number> = {};
// ---------------------------------------------------------------- calling supporters to my side
const CALL_MAX = 10;
const CALL_STATE = { new: "Gözləyir", yes: "Gəldi", no: "Gəlmir", late: "Cavab yoxdur" } as const;
function CallSheet({ data, home, hidden, onNote, refresh, onClose }: { data: PkData; home: number | null; hidden?: (id: string) => boolean; onNote: (text: string) => void; refresh: () => void; onClose: () => void }) {
  const [people, setPeople] = useState<PkPerson[] | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let live = true;
    const load = () => void pkPeople().then((list) => { if (live && list) setPeople(list); });
    load();
    const timer = window.setInterval(load, 6000);
    return () => { live = false; window.clearInterval(timer); };
  }, []);
  const left = CALL_MAX - Object.keys(data.calls ?? {}).length;
  const shown = (people ?? []).filter((who) => !hidden?.(who.id) && !data.fighters.some((item) => item.id === who.id));
  const ring = async (who: PkPerson) => {
    if (busy) return;
    setBusy(true);
    const result = await pkCall(data.id, who.id);
    setBusy(false);
    if (result?.ok) { refresh(); return; }
    onNote(result?.error === "twice" ? `${who.name} bu döyüşə artıq çağırılıb` : result?.error === "limit" ? `Bir döyüşə ən çox ${CALL_MAX} nəfər çağırmaq olur` : result?.error === "here" ? `${who.name} artıq buradadır` : result?.error === "busy" ? `${who.name} başqa PK-dadır` : result?.error === "off" ? `${who.name} indi oyunda deyil` : result?.error === "over" ? "Döyüş bitdi" : "Dəvət getmədi, yenidən yoxla");
  };
  return (
    <div className="ask callsheet" role="dialog" aria-modal="true" aria-label="Dəstəkçi çağır" onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}><div>
      <div className="chead"><h2>Dəstəkçi çağır</h2><button type="button" className="ico" onClick={onClose} aria-label="Bağla"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" /></svg></button></div>
      <p>Gələn birbaşa sənin tərəfinə düşür. {left > 0 ? `Daha ${left} nəfər çağıra bilərsən.` : "Bu döyüş üçün limit dolub."}</p>
      <div className="clist">{people === null ? <p className="empty">Yüklənir…</p> : shown.length === 0 ? <p className="empty">Hazırda çağırmağa heç kim yoxdur.</p> : shown.map((who) => {
        const sent = data.calls?.[who.id];
        return <div className="row" key={who.id}><span className="on1"><Ava who={who} /></span><div className="t"><b>{who.name}</b><span>{[who.friend ? "Dost" : "", who.busy ? "PK döyüşündədir" : who.same || (home !== null && who.table === home) ? "Bu masadadır" : who.table ? `Masa ${who.table}` : "Oyundadır"].filter(Boolean).join(" · ")}</span></div>
          <button type="button" className={`inv ${sent === "yes" ? "ok" : ""}`} disabled={busy || who.busy || Boolean(sent) || left <= 0} onClick={() => void ring(who)}>{sent ? CALL_STATE[sent] : who.busy ? "Məşğuldur" : "Çağır"}</button></div>;
      })}</div>
    </div></div>
  );
}

// ---------------------------------------------------------------- the two chats
// One chat per side: what people write there and the gifts of that side. The same gift again from the same person is one row with a count.
type PkLine = { key: string; side: 0 | 1; gift?: PkGift; n?: number; say?: PkSay };
function addLines(old: PkLine[], gifts: PkGift[], says: PkSay[]): PkLine[] {
  const list = [...old];
  for (const gift of gifts) {
    const at = list.map((line) => line.side).lastIndexOf(gift.side);
    const last = at < 0 ? null : list[at];
    if (last?.gift && last.gift.from === gift.from && last.gift.gift === gift.gift && last.gift.to === gift.to) list[at] = { ...last, n: (last.n ?? 1) + 1 };
    else list.push({ key: `g${gift.id}`, side: gift.side, gift, n: 1 });
  }
  for (const say of says) list.push({ key: `s${say.id}`, side: say.side, say });
  return ([0, 1] as const).flatMap((sd) => list.filter((line) => line.side === sd).slice(-40));
}
const SideChat = memo(function SideChat({ lines, side, me, on, label, toName }: { lines: PkLine[]; side: 0 | 1; me: string; on: boolean; label: string; toName: ((id: string) => string) | null }) {
  const box = useRef<HTMLDivElement>(null);
  const low = useRef(true); // reading older rows: a new one does not pull the chat down
  const last = lines[lines.length - 1];
  const mine = last?.say?.from === me ? last.key : "";
  useLayoutEffect(() => { if (box.current && (low.current || mine)) box.current.scrollTop = box.current.scrollHeight; }, [lines, mine]);
  return (
    <div className={`chat ${side ? "bs" : "rs"} ${on ? "sel" : ""}`} ref={box} role="log" aria-label={label} tabIndex={0} onScroll={(event) => { const el = event.currentTarget; low.current = el.scrollHeight - el.scrollTop - el.clientHeight < 40; }}>
      {lines.map(({ key, gift, n, say }) => say
        ? <div key={key} className={`m ${say.from === me ? "mine" : ""}`}>{say.fighter ? <u className={side ? "b" : "r"}>Döyüşçü</u> : null}<b className={say.fighter ? (side ? "b" : "r") : ""}>{say.from === me ? "Sən" : say.name}:</b> {say.text}</div>
        : gift && isVideoGift(gift.gift) ? <div key={key}><b className={side ? "b" : "r"}>{gift.name}</b><img src={VIDEO_GIFTS[gift.gift].thumb} alt="" /><span>{toName ? `${toName(gift.to)}: ` : ""}{VIDEO_GIFTS[gift.gift].name}</span>{(n ?? 1) > 1 ? <i>×{n}</i> : null}</div> : null)}
    </div>
  );
});
function SayBox({ to, muted, onSend }: { to: string; muted: boolean; onSend: (text: string) => Promise<string | null> }) {
  const [text, setText] = useState("");
  const [wait, setWait] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const go = async () => {
    const line = text.trim();
    if (!line || wait || muted) return;
    setWait(true);
    const left = await onSend(line); // the text to keep in the box when it was refused
    setText((now) => (now.trim() === line ? left ?? "" : now));
    timer.current = window.setTimeout(() => setWait(false), left === null ? 2000 : 600);
  };
  return (
    <form className="say" onSubmit={(event) => { event.preventDefault(); void go(); }}>
      <input value={text} onChange={(event) => setText(event.target.value)} maxLength={150} disabled={muted} placeholder={muted ? "Yazışman bağlanıb" : to} aria-label={to} autoComplete="off" enterKeyHint="send" />
      <button type="submit" disabled={!text.trim() || wait || muted} aria-label="Göndər"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4l17 8-17 8 3-8z" fill="#4A2600" /></svg></button>
    </form>
  );
}

// ---------------------------------------------------------------- the fight
type Film = { id: number; gift: PkGift };
function Fight({ data, startSide, onCall, skew, feed, fresh, mine, speaking, micOn, micCan, onMic, refresh, onLeave, onNote }: { data: PkData; startSide?: 0 | 1; onCall: () => void; skew: { current: number }; feed: PkLine[]; fresh: PkGift[]; mine: PkFighter | null; speaking: string[]; micOn: boolean; micCan: boolean; onMic: () => void; refresh: () => void; onLeave: () => void; onNote: (text: string) => void }) {
  const [, tick] = useState(0);
  useEffect(() => { const timer = window.setInterval(() => tick((n) => n + 1), 250); return () => window.clearInterval(timer); }, []);
  const now = Date.now() + skew.current;
  const intro = data.status === "live" && now < (data.starts ?? 0);
  const over = data.status === "done" || now >= (data.ends ?? 0);
  const sides = useMemo(() => ([0, 1] as const).map((sd) => data.fighters.filter((item) => item.side === sd)), [data.fighters]);
  const real: [number, number] = [sides[0].reduce((sum, item) => sum + item.points, 0), sides[1].reduce((sum, item) => sum + item.points, 0)];
  const [a, b] = real;
  const sum = a + b;
  const cut = sum ? Math.max(20, Math.min(80, 50 + ((a - b) / Math.max(sum, 9000)) * 42)) : 50;
  const lead = a === b ? -1 : a > b ? 0 : 1;
  const turn = lead < 0 ? 0 : (lead ? 1 : -1) * (28 + Math.min(62, Math.abs(cut - 50) * 2.4));
  const boost = [0, 1].map((sd) => !intro && !over && now >= boostStart(data, sd) && now < boostStart(data, sd) + BOOST_MS);
  const left = (data.ends ?? 0) - now;
  const sideName = (sd: number) => (data.mode === "team" ? (sd ? "Göy komanda" : "Qırmızı komanda") : sides[sd][0]?.name ?? "");

  const [call, setCall] = useState<{ text: string; small?: string; key: number } | null>(null);
  const shout = useCallback((text: string, small?: string) => setCall({ text, small, key: Date.now() }), []);
  useEffect(() => { if (!call) return; const timer = window.setTimeout(() => setCall(null), 2000); return () => window.clearTimeout(timer); }, [call]);
  const moments = useRef({ intro, lead, boost0: false, boost1: false, last: false, over: data.status === "done", beat: 0 });
  useEffect(() => {
    const seen = moments.current;
    if (seen.intro && !intro) { shout("Döyüş başladı!", "Şüşənin ağzı öndə olanı göstərir"); sound("bell"); }
    seen.intro = intro;
    if (!over && lead >= 0 && lead !== seen.lead) { if (seen.lead >= 0) shout(`${sideName(lead)} önə keçdi!`); seen.lead = lead; }
    if (boost[0] !== seen.boost0) { seen.boost0 = boost[0]; if (boost[0]) { shout(`${sideName(0)}: ×2 vaxtı`, "20 saniyə hər kristal ikiqat xal verir"); sound("sparkling1"); } }
    if (boost[1] !== seen.boost1) { seen.boost1 = boost[1]; if (boost[1]) { shout(`${sideName(1)}: ×2 vaxtı`, "20 saniyə hər kristal ikiqat xal verir"); sound("sparkling1"); } }
    const second = Math.ceil(left / 1000);
    if (!intro && !over && second <= 10 && second > 0) { if (!seen.last) { seen.last = true; shout("Son 10 saniyə!", "İndi atılan hər hədiyyə həlledicidir"); } if (seen.beat !== second) { seen.beat = second; sound("heartbeat"); } }
    if (data.status === "done" && !seen.over) { seen.over = true; if (data.winner === null) shout("Heç-heçə!"); else { shout(`${sideName(data.winner)} qalib gəldi!`); burst(data.winner, 40, 190); } sound("fanfare1"); }
  });
  useEffect(() => { if (intro) sound("mg_rocket_bang"); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ---- flying cards, +N and sparks are drawn outside React
  const arena = useRef<HTMLDivElement>(null);
  const fx = useRef<HTMLDivElement>(null);
  const caps = useRef(new Map<string, HTMLElement>());
  const colors = (sd: number) => ["#FFD34D", "#E9D5FF", sd ? "#8CCBFF" : "#FFB199"];
  function spark(x: number, y: number, color: string, reach: number) {
    const dot = document.createElement("span"); dot.className = "dot"; dot.style.cssText = `left:${x}px;top:${y}px;background:${color}`; fx.current?.append(dot);
    const angle = Math.random() * 6.28; const go = reach * (0.4 + Math.random() * 0.8);
    dot.animate([{ transform: "none", opacity: 1 }, { transform: `translate(${Math.cos(angle) * go}px,${Math.sin(angle) * go + 40}px) scale(.2)`, opacity: 0 }], { duration: 600 + Math.random() * 500, easing: "cubic-bezier(.1,.7,.4,1)" }).onfinish = () => dot.remove();
  }
  function burst(sd: number, count: number, reach: number) { const box = arena.current; if (!box) return; for (let i = 0; i < count; i++) spark(box.clientWidth * (sd ? 0.81 : 0.19), box.clientHeight * 0.43, colors(sd)[i % 3], reach); }
  const [films, setFilms] = useState<[Film | null, Film | null]>([null, null]);
  const queues = useRef<[Film[], Film[]]>([[], []]);
  const nextFilm = useCallback((sd: 0 | 1) => { const item = queues.current[sd].shift() ?? null; setFilms((old) => (sd ? [old[0], item] : [item, old[1]])); if (item && item.gift.amount >= 1500) sound("mg_rocket_bang"); }, []);
  const [combo, setCombo] = useState<[({ gift: PkGift; n: number; at: number }) | null, ({ gift: PkGift; n: number; at: number }) | null]>([null, null]);
  const filmsNow = useRef(films); filmsNow.current = films;
  function throwGift(gift: PkGift) {
    const box = arena.current; const art = isVideoGift(gift.gift) ? VIDEO_GIFTS[gift.gift] : null;
    if (!box || !fx.current || !art) return;
    const sd = gift.side; const W = box.clientWidth; const H = box.clientHeight;
    const target = caps.current.get(gift.to); const frame = box.getBoundingClientRect(); const spot = target?.getBoundingClientRect();
    const tx = spot ? spot.left - frame.left + spot.width / 2 : W * (sd ? 0.815 : 0.185); const ty = spot ? spot.top - frame.top + spot.height / 2 : H * 0.43;
    const land = () => {
      if (!fx.current) return;
      if (target) { target.classList.remove("hit"); void target.offsetWidth; target.classList.add("hit"); }
      sound("punch2");
      const plus = document.createElement("span"); plus.className = "plus num"; plus.innerHTML = `+${f(gift.points)} <svg class="gem" viewBox="0 0 100 88">${GEM_PATHS}</svg>`;
      plus.style.left = `${tx + (Math.random() - 0.5) * W * 0.1}px`; plus.style.top = `${ty - 50}px`; if (gift.amount >= 1000) plus.style.fontSize = "44px";
      fx.current.append(plus);
      plus.animate([{ transform: "translate(-50%,0) scale(.4)", opacity: 0 }, { transform: "translate(-50%,-18px) scale(1.15)", opacity: 1, offset: 0.25 }, { transform: "translate(-50%,-70px) scale(1)", opacity: 0 }], { duration: 1050, easing: "ease-out" }).onfinish = () => plus.remove();
      const count = gift.amount >= 1000 ? 30 : 12; for (let i = 0; i < count; i++) spark(tx, ty, colors(sd)[i % 3], gift.amount >= 1000 ? 210 : 90);
      const line = queues.current[sd]; const playing = filmsNow.current[sd];
      const same = (item: Film | null) => Boolean(item && item.gift.gift === gift.gift && item.gift.from === gift.from);
      if (same(playing) || line.some(same)) return;
      line.push({ id: gift.id, gift }); line.sort((x, y) => y.gift.amount - x.gift.amount); line.length = Math.min(line.length, 3);
      if (!playing) nextFilm(sd);
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.visibilityState !== "visible") { land(); return; }
    const card = document.createElement("img"); card.src = art.thumb; card.className = "fly"; card.alt = ""; fx.current.append(card);
    const w = card.offsetWidth || 50; const x0 = (sd ? 0.68 + Math.random() * 0.25 : 0.07 + Math.random() * 0.25) * W - w / 2; const y0 = H * 0.86; const x1 = tx - w / 2; const y1 = ty - w / 2; const mx = W / 2 - w / 2 + (sd ? 1 : -1) * W * 0.06; const my = H * 0.2;
    const frames: Keyframe[] = [];
    for (let i = 0; i <= 14; i++) { const t = i / 14; const q = 1 - t; frames.push({ transform: `translate(${q * q * x0 + 2 * q * t * mx + t * t * x1}px,${q * q * y0 + 2 * q * t * my + t * t * y1}px) rotate(${(sd ? 1 : -1) * 12 * Math.sin(t * 9)}deg) scale(${0.55 + 1.1 * Math.sin(Math.PI * t * 0.85)})` }); }
    card.animate(frames, { duration: 850, easing: "cubic-bezier(.4,.1,.7,1)", fill: "both" }).onfinish = () => { card.remove(); land(); };
  }
  useEffect(() => {
    if (!fresh.length) return;
    const timers = fresh.slice(-12).map((gift, i) => window.setTimeout(() => throwGift(gift), i * 160));
    setCombo((old) => {
      const out: typeof old = [old[0], old[1]];
      for (const gift of fresh) { const was = out[gift.side]; const same = was && was.gift.from === gift.from && was.gift.gift === gift.gift && Date.now() - was.at < 5000; out[gift.side] = { gift, n: same ? was.n + 1 : 1, at: Date.now() }; }
      return out;
    });
    return () => { if (!arena.current) timers.forEach(window.clearTimeout); };
  }, [fresh]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---- my gift
  const targets = data.fighters.filter((item) => item.state === "in");
  const [pick, setPick] = useState<string | null>(() => (startSide === undefined ? null : targets.find((item) => item.side === startSide)?.id ?? null)); // called by a fighter: their side
  const target = targets.find((item) => item.id === pick) ?? targets[0];
  const [mute, setMute] = useState(!soundOn);
  const send = useRef<(kind: VideoGiftKind) => void>(() => undefined);
  send.current = (kind) => {
    if (intro || over || !target) return;
    if (data.crystals < VIDEO_GIFTS[kind].price) { shout("Kristal çatmır", "Kristalı oyundakı mağazadan ala bilərsən"); return; }
    void pkGift(data.id, target.id, kind).then((result) => {
      if (result?.ok) { refresh(); if (result.pays === false) onNote("Eyni cihaz və ya şəbəkə: xal sayıldı, döyüşçüyə pay düşmür."); return; }
      if (result?.error === "crystals") shout("Kristal çatmır"); else if (result?.error === "over") shout("Vaxt bitdi"); else onNote("Hədiyyə getmədi, kristal çıxılmadı.");
    });
  };
  const sendGift = useCallback((kind: VideoGiftKind) => send.current(kind), []);
  const chats = useMemo(() => ([0, 1] as const).map((sd) => feed.filter((line) => line.side === sd)), [feed]);
  const chatSide: 0 | 1 = mine?.side ?? target?.side ?? 0;
  const names = useRef<Record<string, string>>({});
  for (const who of data.fighters) names.current[who.id] = who.name;
  const nameOf = useCallback((id: string) => names.current[id] ?? "?", []);
  const say = async (text: string): Promise<string | null> => {
    if (LINK.test(text)) { onNote("Sayt ünvanı yazmaq olmaz"); return text; }
    const result = await pkSay(data.id, chatSide, text);
    if (result?.ok) { refresh(); return null; }
    onNote(result?.error === "muted" ? "Oyunda yazışman bağlanıb" : result?.error === "link" ? "Sayt ünvanı yazmaq olmaz" : result?.error === "wait" ? "Bir az gözlə, sonra yaz" : result?.error === "over" ? "Döyüş bitdi" : "Mesaj getmədi, yenidən yoxla");
    return text;
  };
  const sayTo = mine ? (data.mode === "team" ? "Komandanın çatına yaz" : "Öz çatına yaz") : `${sideName(chatSide)} çatına yaz`;
  const queued = data.queue.some((who) => who.id === data.me);
  const talking = speaking.length > 0;
  return (
    <section className={`fight ${mine ? "isf" : ""} ${data.mode === "team" ? "team" : ""}`}>
      <div className="arena" ref={arena} style={{ "--cut": cut, "--mid": 50 + (cut - 50) * 0.42 } as CSSProperties}>
        <div className="half r" /><div className="half b" /><div className="seam" />
        <div className="top">
          <div className="toprow">
            <span className="pill"><span className="live" />{data.mode === "king" ? "Kral masası" : "PK canlı"}</span><span className="pill">{data.views} izləyici</span><span className="sp" />
            <button type="button" className="pill" aria-pressed={!mute} onClick={() => { soundOn = mute; setMute(!mute); try { window.localStorage.setItem(SOUND_KEY, mute ? "1" : "0"); } catch { /* private window */ } }}>Səs: {mute ? "yox" : "var"}</button>
            <button type="button" className="pill x" onClick={onLeave} aria-label="Masadan çıx"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" /></svg></button>
          </div>
          <div className="ropebox"><div className="rope"><div className="rr" /><div className="bb" /><span className="s l num"><Gem />{f(a)}</span><span className="s ri num">{f(b)}<Gem /></span></div>
            <div className={`clock num ${!intro && !over && left <= 10000 ? "hot" : ""}`}>{clockText(intro ? data.mins * 60000 : left)}{left > 10000 ? <small>qaldı</small> : null}</div></div>
        </div>
        {([0, 1] as const).map((sd) => films[sd] ? <FilmBox key={`${sd}-${films[sd]!.id}`} film={films[sd]!} side={sd} waiting={() => queues.current[sd].length > 0} quiet={mute} low={talking} onEnd={nextFilm} /> : null)}
        {([0, 1] as const).map((sd) => (
          <div key={sd} className={`squad ${sd ? "ri" : "l"} ${lead === sd ? "lead" : ""} ${films[sd] ? "mini" : ""} ${boost[sd] ? "boost" : ""}`}>
            {sides[sd].map((who) => <div key={who.id} className={`cap ${speaking.includes(who.id) ? "talk" : ""} ${who.state === "gone" ? "gone" : ""}`}>
              <div className="ph" ref={(node) => { if (node) caps.current.set(who.id, node); else caps.current.delete(who.id); }}>
                {data.mode === "team" ? null : <img className="crown" src={crownSrc(who)} alt="" />}{hatSrc(who.hat) ? <img className="hat" src={hatSrc(who.hat)} alt="" /> : null}<Ava who={who} /><span className="x2 num">×2</span>
                {who.id === data.me ? <button type="button" className={`mic ${micOn ? "" : "off"}`} onClick={onMic} disabled={!micCan} aria-label={micOn ? "Mikrofonu bağla" : "Mikrofonu aç"}><Mic on={micOn} /></button> : <span className={`mic ${who.mic ? "" : "off"}`} role="img" aria-label={who.mic ? "Mikrofonu açıqdır" : "Mikrofonu bağlıdır"}><Mic on={who.mic} /></span>}
              </div>
              <div className="nm">{who.name}</div>
              <span className="st">{who.state === "gone" ? "Çıxıb" : who.streak > 1 ? `${who.streak} ardıcıl qələbə` : `${who.wins} qələbə`}</span>
              <div className="share">Payı {lead === sd ? 50 : 30}%: <Gem /> {f(Math.floor(who.base * (lead === sd ? 0.5 : 0.3)))}</div>
            </div>)}
          </div>
        ))}
        <div className="bottle" style={{ "--turn": `${turn}deg` } as CSSProperties}><img src="/bottle2/pk/bottle.webp" alt="" /></div>
        {([0, 1] as const).map((sd) => { const item = combo[sd]; const on = Boolean(item && item.n > 1 && Date.now() - item.at < 3500); return <div key={sd} className={`combo ${sd ? "ri" : "l"} ${on ? "on" : ""}`}>{item ? <><Ava who={{ id: item.gift.from, avatar: item.gift.avatar }} /><span>{item.gift.name}</span><span className="num">×{item.n}</span></> : null}</div>; })}
        {([0, 1] as const).map((sd) => <div key={sd} className={`sup ${sd ? "ri" : "l"}`}>{(data.sup[sd] ?? []).map((who, i) => <div className="p" key={who.id} title={who.name}><Ava who={who} /><i>{i + 1}</i><b className="num">{short(who.sum)}</b></div>)}</div>)}
        {mine ? null : <div className="sides">{([0, 1] as const).map((sd) => <div key={sd}>{targets.filter((item) => item.side === sd).map((item) => <button type="button" key={item.id} className={sd ? "b" : "r"} aria-pressed={target?.id === item.id} onClick={() => setPick(item.id)}>{data.mode === "team" ? item.name : `${item.name} tərəfi`}</button>)}</div>)}</div>}
        <div className="fx" ref={fx} aria-hidden="true" />
        <div className={`call ${call ? "on" : ""}`} role="status">{call?.text}{call?.small ? <small>{call.small}</small> : null}</div>
      </div>
      <div className="dock">
        <div className="chats">{([0, 1] as const).map((sd) => <SideChat key={sd} side={sd} lines={chats[sd]} me={data.me} on={chatSide === sd} label={`${sideName(sd)} çatı`} toName={data.mode === "team" ? nameOf : null} />)}</div>
        {data.mode === "king" ? <div className="qline"><span>{data.queue.length ? `Növbə: ${data.queue.map((who) => who.name).join(", ")}` : "Növbədə rəqib yoxdur"}</span>{mine ? null : <button type="button" className="inv" onClick={() => void pkQueue(data.id, !queued).then(refresh)}>{queued ? "Növbədən çıx" : "Növbəyə yazıl"}</button>}</div> : null}
        {mine ? (
          <div className="fighter">
            <button type="button" className={`bigmic ${micOn ? "" : "off"}`} onClick={onMic} disabled={!micCan}><Mic on={micOn} />{micOn ? <>Mikrofon açıqdır<small>Masadakı hər kəs səni eşidir</small></> : <>Mikrofon bağlıdır<small>{micCan ? "Danışmaq üçün toxun" : "Səninlə bağlı susdurma var və ya brauzer dəstəkləmir"}</small></>}</button>
            <div className="fcol">{over ? null : <button type="button" className="callin" onClick={onCall}>Dəstəkçi çağır</button>}<div>Hazırkı payın<b className="num"><Gem /> {f(Math.floor(mine.base * (lead === mine.side ? 0.5 : 0.3)))}</b></div><div>Sənə atılan<b className="num"><Gem /> {f(mine.raw)}</b></div></div>
          </div>
        ) : (
          <>
            <Tray onSend={sendGift} off={intro || over} />
          </>
        )}
        <div className="wallet"><SayBox to={sayTo} muted={data.banned} onSend={say} />{mine ? null : <span aria-label="Balans"><b className="num"><Gem /> {f(data.crystals)}</b></span>}</div>
      </div>
      {intro ? (
        <div className="vs on">{([0, 1] as const).map((sd) => <div key={sd} className={`h ${sd ? "ri" : "l"}`}><div className="in">{sides[sd].slice(0, 3).map((who) => <Ava key={who.id} who={who} />)}<div className="tx"><h2>{sideName(sd)}</h2>{data.mode === "team" ? <p>{sides[sd].map((who) => who.name).join(", ")}</p> : <p>{sides[sd][0]?.wins ?? 0} qələbə</p>}</div></div></div>)}<div className="v num">VS</div></div>
      ) : null}
    </section>
  );
}

// The premium gifts, cheap to dear. From 1000 crystals a second tap confirms, so a slip of the finger costs nothing.
const Tray = memo(function Tray({ onSend, off }: { onSend: (kind: VideoGiftKind) => void; off: boolean }) {
  const [sure, setSure] = useState<VideoGiftKind | null>(null);
  useEffect(() => { if (!sure) return; const timer = window.setTimeout(() => setSure(null), 3000); return () => window.clearTimeout(timer); }, [sure]);
  return (
    <div className="tray">{TRAY.map((kind) => { const gift = VIDEO_GIFTS[kind]; const asks = sure === kind; return (
      <button type="button" key={kind} disabled={off} className={asks ? "sure" : ""} aria-label={`${gift.name}, ${gift.price} kristal${asks ? ", göndərmək üçün bir də toxun" : ""}`} onClick={() => { if (gift.price >= 1000 && !asks) { setSure(kind); return; } setSure(null); onSend(kind); }}>
        <img src={gift.thumb} alt="" loading="lazy" draggable={false} /><em>{asks ? "Bir də toxun" : gift.name}</em><span className="num"><Gem />{f(gift.price)}</span>
      </button>
    ); })}</div>
  );
});

function FilmBox({ film, side, waiting, quiet, low, onEnd }: { film: Film; side: 0 | 1; waiting: () => boolean; quiet: boolean; low: boolean; onEnd: (side: 0 | 1) => void }) {
  const ref = useRef<HTMLVideoElement>(null);
  const gift = VIDEO_GIFTS[film.gift.gift as VideoGiftKind];
  const wait = useRef(waiting); wait.current = waiting;
  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    let ended = false; const from = Date.now();
    const end = () => { if (ended) return; ended = true; onEnd(side); };
    video.volume = 0.45;
    void video.play().catch(() => { video.muted = true; void video.play().catch(end); });
    video.addEventListener("ended", end); video.addEventListener("error", end);
    const timer = window.setInterval(() => { const ran = Date.now() - from; if (ran > 16000 || (ran > 5000 && wait.current())) end(); }, 400); // others are waiting: 5 seconds each
    return () => { ended = true; window.clearInterval(timer); video.removeEventListener("ended", end); video.removeEventListener("error", end); video.pause(); };
  }, [side, onEnd]);
  useEffect(() => { if (ref.current) ref.current.volume = low ? 0.15 : 0.45; }, [low]); // quieter while somebody speaks
  const card = gift.price < 500 || "contain" in gift || "sky" in gift;
  return <div className={`film on ${side ? "ri" : "l"} ${card ? "sq" : ""}`}><video ref={ref} src={gift.video} playsInline muted={quiet} /><p>{film.gift.name} göndərdi:<br />{gift.name} <Gem /> {f(gift.price)}</p></div>;
}

// ---------------------------------------------------------------- result
function Result({ data, onPk, onNote, refresh }: { data: PkData; onPk: (pk: string) => void; onNote: (text: string) => void; refresh: () => void }) {
  const side = (sd: number) => data.fighters.filter((item) => item.side === sd);
  const points = (sd: number) => side(sd).reduce((sum, item) => sum + item.points, 0);
  const won = data.winner; const lost = won === null ? null : 1 - won;
  const best = [...side(won ?? 0)].sort((x, y) => y.points - x.points)[0];
  const sup = won === null ? [] : data.sup[won] ?? []; const podium = [sup[1], sup[0], sup[2]];
  const votes = Object.values(data.votes).reduce((sum, n) => sum + n, 0);
  const [sent, setSent] = useState<string | null>(data.myvote);
  const [open, setOpen] = useState(true);
  useEffect(() => { const timer = window.setTimeout(() => setOpen(false), Math.max(0, 58000 - (data.now - (data.done ?? data.now)))); return () => window.clearTimeout(timer); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const topHat = [...HATS].sort((x, y) => (data.votes[y.key] ?? 0) - (data.votes[x.key] ?? 0))[0];
  const loser = lost === null ? null : [...side(lost)].sort((x, y) => x.points - y.points)[0];
  const [busy, setBusy] = useState(false);
  const rival = data.fighters.find((item) => item.id !== data.me);
  const again = async () => {
    if (!rival || busy) return;
    setBusy(true);
    const made = await pkRematch(data.id);
    setBusy(false);
    if (!made?.pk) { onNote(made?.error === "over" ? "Revanşın vaxtı keçib" : made?.error === "busy" ? "Sən artıq başqa PK masasındasan" : "Revanş alınmadı, yenidən yoxla"); return; }
    if (!made.asked) onNote(`${rival.name} dəvəti ala bilmədi`);
    onPk(made.pk);
  };
  return (
    <section className="win">
      <div className="wtop"><div className="w">
        {won === null ? <div className="pair">{data.fighters.slice(0, 2).map((who) => <Ava key={who.id} who={who} />)}</div> : best ? <div className="big"><Ava who={best} /><img className="crn" src={crownSrc(best)} alt="" /></div> : null}
        <h2>{won === null ? "Heç-heçə" : data.mode === "team" ? `${won ? "Göy" : "Qırmızı"} komanda qalib gəldi` : `${best?.name} qalib gəldi`}</h2>
        <div className="score num"><span><Gem /> {f(points(won ?? 0))}</span><em>qarşı</em><span className="dim">{f(points(lost ?? 1))}</span></div>
      </div></div>
      <div className="page">
        {data.again && rival ? <button type="button" className="main again" disabled={busy} onClick={() => void again()}><small>{rival.name} revanş istəyir</small>Revanşı qəbul et</button> : null}
        {data.next ? <p className="sub mid">Kral masası davam edir, növbəti döyüşə keçirik…</p> : null}
        {sup.length ? <><h3>Qələbəni gətirən dəstəkçilər</h3><Podium items={podium.map((who) => (who ? { who, value: <><Gem /> {f(who.sum)}</> } : null))} /></> : null}
        <h3>Kristal bölgüsü</h3>
        <div className="split">{[...data.fighters].sort((x, y) => Number(y.side === won) - Number(x.side === won)).map((who) => { const pct = who.side === won ? 50 : 30; return (
          <div key={who.id} className={who.side ? "b" : "r"}><Ava who={who} /><div className="t"><b>{who.name}</b><span>{who.id === data.me ? "Sənə" : "Ona"} atılan: {f(who.raw)} · payı {pct}%</span>{who.base < who.raw ? <span>Eyni cihaz və ya şəbəkədən {f(who.raw - who.base)} paya sayılmadı</span> : null}<div className="barr"><i style={{ width: `${pct}%` }} /></div></div><strong className="num">+{f(who.paid)} <Gem /></strong></div>
        ); })}</div>
        {loser ? <>
          <h3>Uduzan nə taxsın?</h3>
          <div className="loser"><div className="f">{votes ? <img className="hat" src={topHat.src} alt="" /> : null}<Ava who={loser} /></div><p className="sub">{open ? "Səs ver. Ən çox səs alan papaq 5 dəqiqə PK masalarında uduzanın başında qalır." : votes ? `Seçildi: ${topHat.name}.` : "Heç kim səs vermədi."}</p></div>
          <div className="jz">{HATS.map((hat) => { const pct = votes ? Math.round(((data.votes[hat.key] ?? 0) / votes) * 100) : 0; return <button type="button" key={hat.key} disabled={!open} aria-pressed={sent === hat.key} onClick={() => { setSent(hat.key); void pkVote(data.id, hat.key).then(refresh); }}><img src={hat.src} alt="" />{hat.name}<br /><span className="num">{pct}%</span><i style={{ width: `${pct}%` }} /></button>; })}</div>
        </> : null}
        {data.mode === "duel" && !data.again && data.fighters.some((item) => item.id === data.me) ? <button type="button" className="main" disabled={busy} onClick={() => void again()}>Revanş istə</button> : null}
      </div>
    </section>
  );
}
const Podium = ({ items }: { items: ({ who: PkWho; value: ReactNode } | null)[] }) => (
  <div className="pod">{items.map((item, i) => item ? <div key={item.who.id}><Ava who={item.who} /><b>{item.who.name}</b><span className="num">{item.value}</span></div> : <div key={i} className="none" />)}</div>
);

// ---------------------------------------------------------------- rating
function Rating() {
  const [kind, setKind] = useState<"got" | "sent" | "streak">("got");
  const [period, setPeriod] = useState<"day" | "week" | "month">("week");
  const [data, setData] = useState<{ list: PkTopRow[]; me: PkTopRow | null } | null>(null);
  useEffect(() => { let live = true; setData(null); void pkTop(kind, period).then((got) => { if (live) setData(got ?? { list: [], me: null }); }); return () => { live = false; }; }, [kind, period]);
  const value = (row: PkTopRow) => (kind === "streak" ? <>{row.n} ardıcıl</> : <>{f(row.n)} <Gem /></>);
  const list = data?.list ?? [];
  return (
    <div className="page">
      <p className="sub">PK masalarında atılan premium hədiyyələrin kristalı sayılır.</p>
      <div className="gap"><Seg label="Reytinq növü" items={[{ key: "got", name: "Alanlar" }, { key: "sent", name: "Dəstəkçilər" }, { key: "streak", name: "Qələbə seriyası" }]} value={kind} onPick={setKind} /></div>
      {kind === "streak" ? null : <div className="gap"><Seg label="Müddət" items={[{ key: "day", name: "Bu gün" }, { key: "week", name: "Həftə" }, { key: "month", name: "Ay" }]} value={period} onPick={setPeriod} /></div>}
      {data === null ? <p className="empty">Yüklənir…</p> : list.length === 0 ? <p className="empty">Hələ nəticə yoxdur. İlk döyüşdən sonra burada görünəcək.</p> : <>
        <div className="gap"><Podium items={[list[1], list[0], list[2]].map((row) => (row ? { who: row, value: value(row) } : null))} /></div>
        {list.slice(3).map((row) => <div className="row" key={row.id}><span className="rk num">{row.place}</span><Ava who={row} /><div className="t"><b>{row.name}</b><span>{row.wins} qələbə · {row.losses} uduzma</span></div><span className="amt num">{value(row)}</span></div>)}
        {data.me ? <div className="row me"><span className="rk num">{data.me.place}</span><Ava who={data.me} /><div className="t"><b>Sən</b><span>{data.me.wins} qələbə · {data.me.losses} uduzma</span></div><span className="amt num">{value(data.me)}</span></div> : null}
      </>}
    </div>
  );
}
