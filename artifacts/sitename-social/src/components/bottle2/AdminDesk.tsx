"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AlertTriangle, ArrowLeft, Bell, BellOff, Flag, ShieldAlert, ImagePlus, Mail, MicOff, Mic, Reply, SendHorizontal, Trash2, X } from "lucide-react";
import { resizeImage } from "@/lib/profile";
import { deskDmUnread, deskHere, deskList, deskMute, deskMutedList, deskMyMute, deskPost, deskRemove, deskReport, type DeskMuted, type DeskPost } from "@/lib/skullDesk";
import { VoiceRecorder } from "@/components/messages/VoiceRecorder";
import { staffWarn, warnLabel, warnResultText } from "@/lib/staffWarn";
import { VerifiedMark } from "./GlitchText";
import { NO_GIFT_IDS } from "./giftBlock";
import { DESK_SOUND } from "./DeskEmblem";

// Sending photos in the online chat is switched off for now; set to false to bring the photo button back.
const PHOTO_OFF = true;

// When I was last in the Onlayn çat (ms): the system note shows again only after more than a minute away.
const DESK_LEFT = "skull-desk-left";

const DEMO_KEY = "skull-desk-demo";
const DEMO_MUTED = "skull-desk-demo-muted";
const DEMO_REPORTS = "skull-desk-demo-reports";
const readReports = (): Record<string, number> => { try { return JSON.parse(window.localStorage.getItem(DEMO_REPORTS) ?? "{}"); } catch { return {}; } };
// The demo keeps a voice message as a data URL so it survives a reload.
const blobToDataUrl = (blob: Blob) => new Promise<string>((resolve) => { const reader = new FileReader(); reader.onload = () => resolve(String(reader.result)); reader.readAsDataURL(blob); });
// The demo keeps mutes here: who, until when (the live chat keeps them in skull_desk_mutes, paket-RA).
const readMutedAll = (): DeskMuted[] => { try { const raw = JSON.parse(window.localStorage.getItem(DEMO_MUTED) ?? "[]"); return Array.isArray(raw) ? raw.filter((item) => item && typeof item === "object" && typeof item.until === "number") : []; } catch { return []; } };
const readMuted = (): DeskMuted[] => readMutedAll().filter((item) => item.until > Date.now());
// Mute lengths in the online chat (minutes).
const MUTE_CHOICES = [15, 600, 1440] as const;

// The "Dəstək xidməti" picture of the admin page: a glowing operator with a headset (sample 2 of tmp/operator-numuneleri.html,
// chosen 19.12.2026; replaced the neon tick).
export function AdminNeonAvatar({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={`rounded-full ${className}`} aria-hidden="true">
      <rect width="100" height="100" fill="#020617" />
      <circle cx="50" cy="50" r="40" fill="none" stroke="#38BDF8" strokeWidth="3" className="admin-neon-pulse" style={{ filter: "drop-shadow(0 0 6px #38BDF8)" }} />
      <g style={{ filter: "drop-shadow(0 0 4px #38BDF8)" }}>
        <circle cx="50" cy="42" r="13" fill="#7DD3FC" />
        <path d="M26 82c2-14 12-20 24-20s22 6 24 20" fill="#7DD3FC" />
        <path d="M33 44v-3a17 17 0 0 1 34 0v3" fill="none" stroke="#E0F2FE" strokeWidth="4" strokeLinecap="round" />
        <rect x="29" y="40" width="7" height="11" rx="3" fill="#E0F2FE" />
        <rect x="64" y="40" width="7" height="11" rx="3" fill="#E0F2FE" />
        <path d="M67 51c0 5-4 7-10 7h-3" fill="none" stroke="#E0F2FE" strokeWidth="3" strokeLinecap="round" />
        <circle cx="53" cy="58" r="2.5" fill="#E0F2FE" />
      </g>
      <style>{`.admin-neon-pulse { animation: adminNeon 1.8s ease-in-out infinite } @keyframes adminNeon { 50% { opacity: .55 } } @media (prefers-reduced-motion: reduce) { .admin-neon-pulse { animation: none } }`}</style>
    </svg>
  );
}

type Me = { id: string; name: string; avatar: string | null };
// The admin page that "Profilə keçid et" opens inside the game for the skull account (@robot2_d68b): the neon picture,
// "Admin ✓", "Mesaj yaz" and the open "Şikayət və təkliflər" chat. Outside the game that account's profile stays normal.
// demo = the local demo: posts live in localStorage and "Admin kimi bax" switches the admin view on and off.
export function AdminDesk({ locale, demo, me, isAdmin, onDm, onClose }: { locale: string; demo: boolean; me: Me; isAdmin: boolean; onDm: (() => void) | null; onClose: () => void }) {
  const L = (az: string, ka: string, ru: string, en: string) => (locale === "az" ? az : locale === "ka" ? ka : locale === "ru" ? ru : en);
  const [posts, setPosts] = useState<DeskPost[]>([]);
  const [text, setText] = useState("");
  const [image, setImage] = useState<string | null>(null);
  const [replyTo, setReplyTo] = useState<DeskPost | null>(null);
  // New-message sound of this chat (the emblem's ping): on by default, the choice stays on this device.
  const [sound, setSound] = useState(() => typeof window === "undefined" || window.localStorage.getItem(DESK_SOUND) !== "off");
  const flipSound = () => setSound((on) => { try { window.localStorage.setItem(DESK_SOUND, on ? "off" : "on"); } catch { /* private mode: only for this visit */ } return !on; });
  const [note, setNote] = useState("");
  // The system note: shown for 5 s when the chat opens after more than a minute away (or the first time), not on a quick come-back.
  // Read once, before this visit stamps the time (React may run the effect twice in development).
  const [away] = useState(() => { try { return typeof window === "undefined" ? 0 : Date.now() - Number(window.localStorage.getItem(DESK_LEFT) ?? 0); } catch { return Infinity; } });
  const [rules, setRules] = useState(false);
  useEffect(() => {
    const stamp = () => { try { window.localStorage.setItem(DESK_LEFT, String(Date.now())); } catch { /* private mode */ } };
    stamp();
    const keep = window.setInterval(stamp, 10_000);
    let hide = 0;
    if (away > 60_000) { setRules(true); hide = window.setTimeout(() => setRules(false), 5000); }
    return () => { window.clearInterval(keep); window.clearTimeout(hide); stamp(); };
  }, [away]);
  // One post per 5 s for players (the server checks it too, paket-RI); the admin has no limit.
  const lastSent = useRef(0);
  const [busy, setBusy] = useState(false);
  const [recording, setRecording] = useState(false);
  const [demoAdmin, setDemoAdmin] = useState(false);
  // When my own mute ends (ms) and a clock that moves every 20 s, so the "time left" line counts down and the mute lifts by itself.
  const [muteUntil, setMuteUntil] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const timer = window.setInterval(() => setNow(Date.now()), 20_000); return () => window.clearInterval(timer); }, []);
  // Admin: the mute length picker for a post, and the list of muted players.
  const [muteAsk, setMuteAsk] = useState<DeskPost | null>(null);
  // ⚠ Xəbərdarlıq asks first: the post whose "Göndər / Ləğv et" is open.
  const [warnAsk, setWarnAsk] = useState<string | null>(null);
  const [mutedList, setMutedList] = useState<DeskMuted[]>([]);
  const [showMuted, setShowMuted] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const admin = demo ? demoAdmin : isAdmin;
  // Everybody sees this chat as "Onlayn çat"; only the skull account itself (@robot2_d68b) sees it as "Şikayət və təkliflər" (the demo: "admin kimi bax").
  // A name in the chat opens that player's site page inside this same window (the game keeps running behind); "Geri qayıt" brings the chat back.
  const [peek, setPeek] = useState<{ id: string; name: string } | null>(null);
  // Players of this chat who are online on the site now: a blinking blue dot next to the name (the demo marks Nigar and me).
  const [online, setOnline] = useState<Set<string>>(new Set());
  // An unread private reply from the support account: a red "!" on "Mesaj yaz" (the demo keeps it in localStorage until "Mesaj yaz" is pressed).
  const [dmUnread, setDmUnread] = useState(false);
  const peekUrl = (id: string) => (id === me.id ? "/profile" : `/user?id=${encodeURIComponent(id)}`);

  const readDemo = (): DeskPost[] => {
    try { return JSON.parse(window.localStorage.getItem(DEMO_KEY) ?? "null") ?? demoSeed(); } catch { return demoSeed(); }
  };
  const load = useCallback(async () => {
    const list = demo ? readDemo().map((post) => ({ ...post, audio: post.audio ?? null, muted: readMuted().some((item) => item.userId === post.userId), reports: readReports()[post.id] ?? 0, reported: Boolean(readReports()[post.id]) })) : await deskList();
    if (list) { setPosts(list); if (demo) setOnline(new Set(["bot-2", me.id])); else { const here = await deskHere(); if (here) setOnline(here); } }
    setMuteUntil(demo ? readMuted().find((item) => item.userId === me.id)?.until ?? null : await deskMyMute());
    setMutedList(demo ? readMuted().sort((a, b) => a.until - b.until) : await deskMutedList());
    setDmUnread(demo ? window.localStorage.getItem("skull-dm-demo-unread") !== "0" : await deskDmUnread(me.id, [...NO_GIFT_IDS]));
  }, [demo]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { void load(); if (demo) return; const timer = window.setInterval(() => void load(), 15000); return () => window.clearInterval(timer); }, [load, demo]);
  useEffect(() => { listRef.current?.scrollTo({ top: listRef.current.scrollHeight }); }, [posts.length]);

  const silenced = muteUntil !== null && muteUntil > now && !admin;

  async function send(voice: Blob | null = null) {
    const body = voice ? "" : text.trim().slice(0, 500);
    if ((!body && !image && !voice) || busy) return;
    if (silenced) return;
    if (!admin && Date.now() - lastSent.current < 5000) { setNote(L(`${Math.ceil((5000 - (Date.now() - lastSent.current)) / 1000)} saniyə gözləyin`, "დაელოდეთ 5 წამი", "Подождите 5 секунд", "Wait 5 seconds")); return; }
    setBusy(true);
    if (demo) {
      const post: DeskPost = { id: String(Date.now()), userId: admin ? "admin" : me.id, name: admin ? "Admin" : me.name, avatar: admin ? null : me.avatar, text: body, image: voice ? null : image, audio: voice ? await blobToDataUrl(voice) : null, replyTo: replyTo?.id ?? null, replyName: replyTo?.name ?? null, at: Date.now(), admin, muted: false, reports: 0, reported: false };
      const next = [...readDemo(), post];
      try { window.localStorage.setItem(DEMO_KEY, JSON.stringify(next)); } catch { /* full storage: the demo keeps it on screen only */ }
      setPosts(next);
      lastSent.current = Date.now();
      if (admin && replyTo) setNote(L(`${replyTo.name} bildiriş aldı: “Admin sizə cavab verdi”`, "შეტყობინება გაიგზავნა", "Уведомление отправлено", "Notification sent"));
      else setNote("");
    } else {
      const result = await deskPost(body, voice ? null : image, voice, replyTo?.id ?? null);
      if (result === -3) setNote(L("5 saniyə gözləyin", "დაელოდეთ 5 წამი", "Подождите 5 секунд", "Wait 5 seconds"));
      else if (result === null || result === -1) setNote(L("Göndərilmədi", "ვერ გაიგზავნა", "Не отправлено", "Not sent"));
      else if (result === -2) await load();
      else { lastSent.current = Date.now(); setNote(""); await load(); }
    }
    if (!voice) { setText(""); setImage(null); }
    setReplyTo(null); setBusy(false);
  }
  async function report(post: DeskPost) {
    if (demo) { const map = readReports(); map[post.id] = (map[post.id] ?? 0) + 1; window.localStorage.setItem(DEMO_REPORTS, JSON.stringify(map)); }
    else if (!(await deskReport(post.id))) return;
    setPosts((list) => list.map((item) => (item.id === post.id ? { ...item, reported: true, reports: item.reports + 1 } : item)));
    setNote(L("Şikayətiniz adminə göndərildi", "საჩივარი გაიგზავნა", "Жалоба отправлена админу", "Your report was sent to the admin"));
  }
  async function remove(post: DeskPost) {
    if (demo) { const next = readDemo().filter((item) => item.id !== post.id); window.localStorage.setItem(DEMO_KEY, JSON.stringify(next)); setPosts(next); return; }
    if (await deskRemove(post.id)) setPosts((list) => list.filter((item) => item.id !== post.id));
  }
  // minutes 0 = lift the mute.
  async function mute(who: { userId: string; name: string; avatar: string | null }, minutes: number) {
    const until = Date.now() + minutes * 60_000;
    if (demo) { const rest = readMuted().filter((item) => item.userId !== who.userId); window.localStorage.setItem(DEMO_MUTED, JSON.stringify(minutes > 0 ? [...rest, { userId: who.userId, name: who.name, avatar: who.avatar, until }] : rest)); }
    else if (!(await deskMute(who.userId, minutes))) return;
    setPosts((list) => list.map((item) => (item.userId === who.userId ? { ...item, muted: minutes > 0 } : item)));
    setMutedList((list) => [...list.filter((item) => item.userId !== who.userId), ...(minutes > 0 ? [{ ...who, until }] : [])].sort((a, b) => a.until - b.until));
    if (who.userId === me.id) setMuteUntil(minutes > 0 ? until : null);
  }
  const muteLabel = (minutes: number) => (minutes === 15 ? L("15 dəq", "15 წთ", "15 мин", "15 min") : minutes === 600 ? L("10 saat", "10 სთ", "10 ч", "10 h") : L("24 saat", "24 სთ", "24 ч", "24 h"));
  const leftLabel = (until: number) => { const mins = Math.max(1, Math.ceil((until - Math.max(now, Date.now())) / 60_000)); return mins >= 60 ? L(`${Math.floor(mins / 60)} saat ${mins % 60} dəq`, `${Math.floor(mins / 60)} სთ ${mins % 60} წთ`, `${Math.floor(mins / 60)} ч ${mins % 60} мин`, `${Math.floor(mins / 60)} h ${mins % 60} min`) : L(`${mins} dəq`, `${mins} წთ`, `${mins} мин`, `${mins} min`); };
  async function pick(file: File | undefined) {
    if (!file || !file.type.startsWith("image/")) return;
    setImage(await resizeImage(file, demo ? 720 : 1280));
  }
  const clock = (at: number) => new Date(at).toLocaleString(locale === "en" ? "en-GB" : "ru-RU", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });

  return (
    <div role="dialog" aria-modal="true" aria-label="Admin" className="fixed inset-0 z-[80] flex items-end justify-center bg-black/60 sm:items-center" onClick={onClose}>
      <style>{`.desk-online { box-shadow: 0 0 6px 2px rgba(29,155,240,.75); animation: deskOnline 1.4s ease-in-out infinite } @keyframes deskOnline { 50% { opacity: .3; box-shadow: 0 0 2px 0 rgba(29,155,240,.4) } } @media (prefers-reduced-motion: reduce) { .desk-online { animation: none } }`}</style>
      <div onClick={(event) => event.stopPropagation()} className="relative flex h-[92dvh] w-full max-w-[460px] flex-col overflow-hidden rounded-t-2xl bg-white text-[#1F2937] shadow-2xl sm:h-[86dvh] sm:rounded-2xl">
        <div className="relative flex shrink-0 flex-col items-center bg-[#020617] px-4 pb-4 pt-5 text-white">
          <button onClick={onClose} aria-label={L("Bağla", "დახურვა", "Закрыть", "Close")} className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"><X size={18} /></button>
          <AdminNeonAvatar className="h-24 w-24" />
          <p className="mt-2 flex items-center gap-1 text-[18px] font-bold">{L("Dəstək xidməti", "მხარდაჭერის სამსახური", "Служба поддержки", "Support service")}<VerifiedMark className="h-[18px] w-[18px]" /></p>
          {onDm ? <button onClick={() => { if (demo) window.localStorage.setItem("skull-dm-demo-unread", "0"); setDmUnread(false); onDm(); }} aria-label={dmUnread ? `${L("Mesaj yaz", "მიწერა", "Написать", "Message")} (!)` : undefined} className="relative mt-3 flex items-center gap-2 rounded-full bg-[#1D9BF0] px-5 py-2 text-[14px] font-semibold text-white active:brightness-90"><Mail size={17} />{L("Mesaj yaz", "მიწერა", "Написать", "Message")}{dmUnread ? <span aria-hidden="true" className="absolute -right-1 -top-1 flex h-[18px] w-[18px] items-center justify-center rounded-full border-2 border-[#020617] bg-[#E03D1F] text-[11px] font-black leading-none text-white">!</span> : null}</button> : null}
          {demo ? <label className="mt-3 flex items-center gap-2 text-[11px] text-white/70"><input type="checkbox" checked={demoAdmin} onChange={(event) => setDemoAdmin(event.target.checked)} />{L("Demo: admin kimi bax", "დემო: ადმინად", "Демо: как админ", "Demo: view as admin")}</label> : null}
        </div>
        <p className="flex shrink-0 items-center border-b border-[#F2F2F2] px-4 py-2 text-[14px] font-bold">{L("Onlayn çat", "ონლაინ ჩატი", "Онлайн-чат", "Online chat")}<span className="ml-auto flex items-center gap-1.5 text-[12px] font-semibold text-[#1D9BF0]"><span aria-hidden="true" className="desk-online inline-block h-2 w-2 rounded-full bg-[#1D9BF0]" />{L("Onlayn", "ონლაინ", "В сети", "Online")}: {online.size}</span><button type="button" onClick={flipSound} aria-pressed={!sound} aria-label={sound ? L("Səsi bağla", "ხმის გამორთვა", "Выключить звук", "Mute sound") : L("Səsi aç", "ხმის ჩართვა", "Включить звук", "Unmute sound")} title={sound ? L("Səsi bağla", "ხმის გამორთვა", "Выключить звук", "Mute sound") : L("Səsi aç", "ხმის ჩართვა", "Включить звук", "Unmute sound")} className={`ml-2 flex h-7 w-7 items-center justify-center rounded-full ${sound ? "text-[#1D9BF0] hover:bg-[#E0F2FE]" : "bg-[#FEE2E2] text-[#DC2626]"}`}>{sound ? <Bell size={16} /> : <BellOff size={16} />}</button>{admin ? <button type="button" onClick={() => setShowMuted(true)} className="ml-3 flex items-center gap-1 rounded-full bg-[#F3F4F6] px-2 py-0.5 text-[12px] font-semibold text-[#374151] hover:bg-[#E5E7EB]"><MicOff size={12} />{L("Susdurulanlar", "დადუმებულები", "Заглушённые", "Muted")} ({mutedList.filter((item) => item.until > now).length})</button> : null}</p>
        <div ref={listRef} className="min-h-0 flex-1 space-y-3 overflow-y-auto bg-[#F8FAFC] px-3 py-3">
          {posts.length ? posts.map((post) => (
            <div key={post.id} className="flex items-start gap-2">
              {post.admin ? <AdminNeonAvatar className="h-8 w-8 shrink-0" /> : <button type="button" onClick={() => setPeek({ id: post.userId, name: post.name })} aria-label={post.name} className="shrink-0"><img src={post.avatar || "/custom/profile/nophoto.svg"} alt="" className="h-8 w-8 rounded-full object-cover" /></button>}
              <div className={`min-w-0 max-w-[85%] rounded-2xl rounded-tl-md px-3 py-2 text-[13px] shadow-sm ${post.admin ? "bg-[#E0F2FE]" : "bg-white"}`}>
                <p className="flex items-center gap-1 font-bold">{post.admin ? <>Admin<VerifiedMark /></> : <button type="button" onClick={() => setPeek({ id: post.userId, name: post.name })} className="font-bold hover:underline">{post.name}</button>}{post.replyName ? <span className="font-bold text-[#1D9BF0]">&nbsp;➜ {posts.find((item) => item.id === post.replyTo)?.admin ? "Admin" : post.replyName}</span> : null}{!post.admin && online.has(post.userId) ? <span role="img" aria-label={L("onlayn", "ონლაინ", "в сети", "online")} title={L("onlayn", "ონლაინ", "в сети", "online")} className="desk-online ml-0.5 inline-block h-2 w-2 shrink-0 rounded-full bg-[#1D9BF0]" /> : null}{admin && post.muted ? <MicOff size={12} className="text-[#DC2626]" aria-label="muted" /> : null}<span className="ml-1 text-[10px] font-normal text-[#9CA3AF]">{clock(post.at)}</span></p>
                {post.image ? <a href={post.image} target="_blank" rel="noopener noreferrer"><img src={post.image} alt="" className="mt-1 max-h-56 rounded-lg object-contain" /></a> : null}
                {post.audio ? <audio src={post.audio} controls preload="metadata" className="mt-1 h-9 w-[220px] max-w-full" /> : null}
                {post.text ? <p className="whitespace-pre-wrap break-words leading-5">{post.text}</p> : null}
                {admin && warnAsk === post.id ? (
                  <div role="alertdialog" className="mt-1.5 rounded-lg border border-[#FCD34D] bg-[#FFFBEB] px-2 py-1.5 text-[12px]">
                    <p className="mb-1.5 font-semibold text-[#92400E]">⚠️ {L(`${post.name} xəbərdarlıq alsın?`, `${post.name} — გაფრთხილება?`, `Предупредить ${post.name}?`, `Warn ${post.name}?`)}</p>
                    <div className="flex gap-2">
                      <button onClick={() => { setWarnAsk(null); void staffWarn(post.userId, demo).then((result) => setNote(`⚠️ ${post.name}: ${warnResultText(locale, result)}`)); }} className="rounded-full bg-[#D97706] px-3 py-1 font-semibold text-white active:brightness-90">{L("Göndər", "გაგზავნა", "Отправить", "Send")}</button>
                      <button onClick={() => setWarnAsk(null)} className="rounded-full border border-[#D1D5DB] bg-white px-3 py-1 font-semibold text-[#374151] active:brightness-90">{L("Ləğv et", "გაუქმება", "Отмена", "Cancel")}</button>
                    </div>
                  </div>
                ) : null}
                {admin && post.reports ? <p className="mt-1 inline-flex items-center gap-1 rounded bg-[#FEF3C7] px-1.5 py-0.5 text-[10px] font-bold text-[#B45309]"><Flag size={10} />{L(`${post.reports} şikayət`, `${post.reports} საჩივარი`, `Жалоб: ${post.reports}`, `${post.reports} reports`)}</p> : null}
                {!admin && post.userId !== me.id ? (
                  <div className="mt-1 flex gap-3 text-[11px] font-semibold">{silenced ? null : <button onClick={() => setReplyTo(post)} className="flex items-center gap-1 text-[#1D9BF0]"><Reply size={11} />{L("Cavab ver", "პასუხი", "Ответить", "Reply")}</button>}{post.admin ? null : post.reported ? <span className="text-[#9CA3AF]">{L("Şikayət edildi", "გასაჩივრებულია", "Жалоба отправлена", "Reported")}</span> : <button onClick={() => void report(post)} className="flex items-center gap-1 text-[#9CA3AF] hover:text-[#DC2626]"><Flag size={11} />{L("Şikayət et", "გასაჩივრება", "Пожаловаться", "Report")}</button>}</div>
                ) : null}
                {admin ? (
                  <div className="mt-1 flex gap-3 text-[11px] font-semibold">
                    {!post.admin ? <button onClick={() => setReplyTo(post)} className="flex items-center gap-1 text-[#1D9BF0]"><Reply size={12} />{L("Cavab ver", "პასუხი", "Ответить", "Reply")}</button> : null}
                    {!post.admin ? <button onClick={() => (post.muted ? void mute(post, 0) : setMuteAsk(post))} className={`flex items-center gap-1 ${post.muted ? "text-[#16A34A]" : "text-[#6B7280]"}`}>{post.muted ? <Mic size={12} /> : <MicOff size={12} />}{post.muted ? L("Səsini aç", "ხმის ჩართვა", "Вернуть голос", "Unmute") : L("Sustur", "დადუმება", "Заглушить", "Mute")}</button> : null}
                    {!post.admin && post.userId !== me.id ? <button onClick={() => setWarnAsk(warnAsk === post.id ? null : post.id)} aria-expanded={warnAsk === post.id} className="flex items-center gap-1 text-[#D97706]"><AlertTriangle size={12} />{warnLabel(locale)}</button> : null}
                    <button onClick={() => void remove(post)} className="flex items-center gap-1 text-[#DC2626]"><Trash2 size={12} />{L("Sil", "წაშლა", "Удалить", "Delete")}</button>
                  </div>
                ) : null}
              </div>
            </div>
          )) : <p className="py-10 text-center text-[13px] text-[#9CA3AF]">{L("Hələ yazı yoxdur", "ჯერ არაფერია", "Пока пусто", "Nothing yet")}</p>}
          {/* The system note: 5 s on entering the chat after more than a minute away; only on this screen, never stored or seen by others. */}
          {rules ? <div role="note" className="mx-auto max-w-[94%] rounded-xl border border-[#FCD34D] bg-[#FFFBEB] px-3 py-2 text-[12px] leading-[17px] text-[#78350F] shadow-sm">
            <p className="mb-1 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-[#B45309]"><ShieldAlert size={14} />{L("Sistem mesajı", "სისტემური შეტყობინება", "Системное сообщение", "System message")}</p>
            {L("Onlayn çata xoş gəlmisiniz! Zəhmət olmasa etik qaydalara əməl edin: təhqir, söyüş, nifrət dili, spam və reklam, başqalarının şəxsi məlumatlarını paylaşmaq qadağandır. Qaydaları pozanlar susdurulacaq, ağır hallarda isə hesabları bloklanacaq.",
               "კეთილი იყოს თქვენი მობრძანება ონლაინ ჩატში! გთხოვთ, დაიცვათ ეთიკის წესები: შეურაცხყოფა, გინება, სიძულვილის ენა, სპამი და რეკლამა, სხვისი პირადი მონაცემების გავრცელება აკრძალულია. წესების დამრღვევები დადუმდებიან, მძიმე შემთხვევებში კი მათი ანგარიში დაიბლოკება.",
               "Добро пожаловать в онлайн-чат! Пожалуйста, соблюдайте этические правила: оскорбления, мат, язык вражды, спам и реклама, публикация чужих личных данных запрещены. Нарушители будут заглушены, а в серьёзных случаях их аккаунт будет заблокирован.",
               "Welcome to the online chat! Please follow the rules of conduct: insults, swearing, hate speech, spam and advertising, and sharing other people's personal data are not allowed. Those who break the rules will be muted, and in serious cases their account will be blocked.")}
          </div> : null}
        </div>
        {silenced ? <p className="shrink-0 border-t border-[#E5E7EB] bg-[#FEF2F2] px-3 py-3 text-center text-[13px] font-semibold text-[#B91C1C]">{L("Admin sizi bu çatda susdurub", "ადმინმა აქ დაგადუმათ", "Админ заглушил вас в этом чате", "An admin has muted you in this chat")}{muteUntil ? <span className="mt-0.5 block text-[12px] font-medium">{L("Qalan vaxt", "დარჩენილი დრო", "Осталось", "Time left")}: {leftLabel(muteUntil)}</span> : null}</p> : (
        <div className="shrink-0 border-t border-[#E5E7EB] bg-white px-3 pb-3 pt-2">
          {replyTo ? <p className="mb-1 flex items-center gap-2 text-[12px] text-[#1D9BF0]">↩ {replyTo.admin ? "Admin" : replyTo.name}<button onClick={() => setReplyTo(null)} aria-label="x" className="text-[#9CA3AF]"><X size={13} /></button></p> : null}
          {image ? <div className="relative mb-2 inline-block"><img src={image} alt="" className="h-20 rounded-lg" /><button onClick={() => setImage(null)} aria-label="x" className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-black/70 text-white"><X size={12} /></button></div> : null}
          <form onSubmit={(event) => { event.preventDefault(); void send(); }} className="flex items-end gap-2">
            {recording ? null : <>{PHOTO_OFF ? null : <button type="button" onClick={() => fileRef.current?.click()} aria-label={L("Foto", "ფოტო", "Фото", "Photo")} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F1F5F9] text-[#475569]"><ImagePlus size={19} /></button>}
            {PHOTO_OFF ? null : <input ref={fileRef} type="file" accept="image/*" hidden onChange={(event) => { void pick(event.target.files?.[0]); event.target.value = ""; }} />}
            <textarea value={text} onChange={(event) => { setText(event.target.value); setNote(""); }} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); void send(); } }} maxLength={500} rows={1} placeholder={L("Xoş söhbətlər arzu edirik…", "სასიამოვნო საუბარს გისურვებთ…", "Желаем приятного общения…", "Have a nice chat…")} className="max-h-24 min-h-10 flex-1 resize-none rounded-2xl border border-[#D1D5DB] bg-white px-3 py-2 text-[13px] text-[#1F2937] outline-none focus:border-[#1D9BF0]" />
            {text.trim() || image ? <button type="submit" disabled={busy} aria-label={L("Göndər", "გაგზავნა", "Отправить", "Send")} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#1D9BF0] text-white disabled:opacity-40"><SendHorizontal size={18} /></button> : null}</>}
            {text.trim() || image ? null : <VoiceRecorder onActiveChange={setRecording} onRecorded={(audio) => void send(audio)} />}
          </form>
          {note ? <p className="mt-1 text-[11px] text-[#6B7280]">{note}</p> : null}
        </div>
        )}
        {muteAsk ? (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/45" onClick={() => setMuteAsk(null)}>
            <div role="dialog" aria-modal="true" onClick={(event) => event.stopPropagation()} className="w-[min(300px,85%)] rounded-2xl bg-white p-4 text-center text-[#1F2937] shadow-2xl">
              <p className="text-sm font-bold">🤐 {L(`${muteAsk.name} onlayn çatda susdurulsun`, `${muteAsk.name} — დადუმება ონლაინ ჩატში`, `Заглушить ${muteAsk.name} в онлайн-чате`, `Mute ${muteAsk.name} in the online chat`)}</p>
              <div className="mt-3 grid grid-cols-3 gap-2">
                {MUTE_CHOICES.map((minutes) => <button key={minutes} type="button" onClick={() => { const who = muteAsk; setMuteAsk(null); void mute(who, minutes); }} className="rounded-xl bg-[#111827] py-2 text-sm font-bold text-white hover:brightness-125">{muteLabel(minutes)}</button>)}
              </div>
              <button type="button" onClick={() => setMuteAsk(null)} className="mt-2 w-full py-1.5 text-xs text-[#6B7280]">{L("Bağla", "დახურვა", "Закрыть", "Close")}</button>
            </div>
          </div>
        ) : null}
        {showMuted ? (
          <div className="absolute inset-0 z-20 flex flex-col bg-white">
            <div className="flex shrink-0 items-center gap-2 border-b border-[#E5E7EB] px-3 py-2.5">
              <button type="button" onClick={() => setShowMuted(false)} className="flex items-center gap-1 rounded-full bg-[#F3F4F6] px-3 py-1.5 text-[13px] font-semibold text-[#1F2937] hover:bg-[#E5E7EB]"><ArrowLeft size={15} />{L("Geri qayıt", "უკან", "Назад", "Back")}</button>
              <p className="flex items-center gap-1 text-[14px] font-bold text-[#1F2937]"><MicOff size={14} />{L("Susdurulanlar", "დადუმებულები", "Заглушённые", "Muted")}</p>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto">
              {mutedList.filter((item) => item.until > now).length ? mutedList.filter((item) => item.until > now).map((item) => (
                <div key={item.userId} className="flex items-center gap-3 border-b border-[#F2F2F2] px-3 py-2.5 text-[#1F2937]">
                  {item.avatar ? <img src={item.avatar} alt="" className="h-9 w-9 shrink-0 rounded-full object-cover" /> : <span className="h-9 w-9 shrink-0 rounded-full bg-[#E5E7EB]" />}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[14px] font-bold">{item.name}</p>
                    <p className="text-[12px] text-[#6B7280]">{L("Qalan vaxt", "დარჩენილი დრო", "Осталось", "Time left")}: {leftLabel(item.until)}</p>
                  </div>
                  <button type="button" onClick={() => void mute(item, 0)} className="flex shrink-0 items-center gap-1 rounded-full bg-[#DCFCE7] px-3 py-1.5 text-[12px] font-semibold text-[#15803D] hover:bg-[#BBF7D0]"><Mic size={12} />{L("Səsini aç", "ხმის ჩართვა", "Вернуть голос", "Unmute")}</button>
                </div>
              )) : <p className="p-6 text-center text-[13px] text-[#6B7280]">{L("Susdurulan yoxdur", "დადუმებული არავინაა", "Никто не заглушён", "Nobody is muted")}</p>}
            </div>
          </div>
        ) : null}
        {peek ? (
          <div className="absolute inset-0 z-10 flex flex-col bg-white">
            <div className="flex shrink-0 items-center bg-[#020617] px-3 py-2 text-white">
              <button type="button" onClick={() => setPeek(null)} className="flex items-center gap-2 rounded-full bg-[#1D9BF0] px-4 py-2 text-[14px] font-semibold active:brightness-90"><ArrowLeft size={17} />{L("Geri qayıt", "დაბრუნება", "Вернуться", "Go back")}</button>
            </div>
            <iframe src={peekUrl(peek.id)} title={peek.name} className="min-h-0 w-full flex-1 border-0" />
          </div>
        ) : null}
      </div>
    </div>
  );
}

function demoSeed(): DeskPost[] {
  const now = Date.now();
  return [
    { id: "s1", userId: "bot-1", name: "Rəşad", avatar: null, text: "Masada musiqi bəzən kəsilir, baxa bilərsiniz?", image: null, replyTo: null, replyName: null, at: now - 50 * 60_000, admin: false, muted: false, audio: null, reports: 0, reported: false },
    { id: "s2", userId: "admin", name: "Admin", avatar: null, text: "Salam, yoxlayırıq, tezliklə düzələcək.", image: null, replyTo: "s1", replyName: "Rəşad", at: now - 40 * 60_000, admin: true, muted: false, audio: null, reports: 0, reported: false },
    { id: "s3", userId: "bot-2", name: "Nigar", avatar: null, text: "Təklif: yeni butulka dizaynları əlavə edin 🙂", image: null, replyTo: null, replyName: null, at: now - 10 * 60_000, admin: false, muted: false, audio: null, reports: 0, reported: false },
  ];
}
