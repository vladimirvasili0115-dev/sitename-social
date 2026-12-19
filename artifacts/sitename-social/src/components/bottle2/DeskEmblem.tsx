"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { MessagesSquare } from "lucide-react";
import { deskList, type DeskPost } from "@/lib/skullDesk";

// The Onlayn çat's sound switch (AdminDesk header): "off" = no ping for new messages.
export const DESK_SOUND = "skull-desk-sound";

const SEEN_KEY = "desk-seen";
const DEMO_KEY = "skull-desk-demo";
// How often the game looks for new posts while the chat is closed (the same list call the chat itself makes).
const POLL_MS = 30_000;

// The "Şikayət və təkliflər" emblem in the game's top row, between the league cup and the menu: it opens the skull account's
// online chat (AdminDesk). Its neon light pulses softly; a new post by somebody else rings the message chime once and puts a red
// "!" on it until the chat is opened. demo = the local demo, which reads the demo posts from localStorage.
export function DeskEmblem({ locale, demo, meId, open, className, onPing, onOpen }: { locale: string; demo: boolean; meId: string; open: boolean; className: string; onPing: () => void; onOpen: () => void }) {
  const L = (az: string, ka: string, ru: string, en: string) => (locale === "az" ? az : locale === "ka" ? ka : locale === "ru" ? ru : en);
  const [unread, setUnread] = useState(false);
  const newest = useRef(0);
  const pingRef = useRef(onPing);
  pingRef.current = onPing;
  const seen = () => Number(window.localStorage.getItem(SEEN_KEY) ?? 0) || 0;
  const markSeen = useCallback(() => { window.localStorage.setItem(SEEN_KEY, String(Math.max(Date.now(), newest.current))); setUnread(false); }, []);

  const check = useCallback(async () => {
    let list: DeskPost[] | null;
    if (demo) { try { list = JSON.parse(window.localStorage.getItem(DEMO_KEY) ?? "[]"); } catch { list = []; } }
    else list = await deskList();
    if (!list) return;
    const theirs = list.filter((post) => post.userId !== meId);
    const last = theirs.reduce((max, post) => Math.max(max, post.at), 0);
    if (last > newest.current && newest.current > 0 && !open && window.localStorage.getItem(DESK_SOUND) !== "off") pingRef.current();
    newest.current = Math.max(newest.current, last);
    if (open) { markSeen(); return; }
    setUnread(last > seen());
  }, [demo, meId, open, markSeen]);

  useEffect(() => {
    void check();
    const timer = window.setInterval(() => void check(), demo ? 3000 : POLL_MS);
    return () => window.clearInterval(timer);
  }, [check, demo]);
  useEffect(() => { if (open) markSeen(); }, [open, markSeen]);

  const label = L("Onlayn çat", "ონლაინ ჩატი", "Онлайн-чат", "Online chat");
  return (
    <button type="button" onClick={() => { markSeen(); onOpen(); }} aria-label={unread ? `${label} (!)` : label} title={label} className={`desk-emblem relative !bg-[#020617] !text-[#7DD3FC] ${className}`}>
      <style>{`.desk-emblem { box-shadow: 0 0 5px 1px rgba(56,189,248,.45); animation: deskEmblem 2.4s ease-in-out infinite } @keyframes deskEmblem { 50% { box-shadow: 0 0 9px 3px rgba(56,189,248,.75) } } @media (prefers-reduced-motion: reduce) { .desk-emblem { animation: none } }`}</style>
      <MessagesSquare size={17} />
      {unread ? <span aria-hidden="true" className="absolute -right-0.5 -top-0.5 flex h-[15px] w-[15px] items-center justify-center rounded-full bg-[#E03D1F] text-[10px] font-black leading-none text-white">!</span> : null}
    </button>
  );
}
