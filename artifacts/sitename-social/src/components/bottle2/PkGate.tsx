"use client";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { pkAnswer, pkCallAnswer, pkState, type PkInvite, type PkState } from "@/lib/bottle2Pk";
import { cartoonAvatar } from "./avatarArt";

// The PK window is a separate file: only the people who may see it ever load it.
const PkArena = dynamic(() => import("./PkArena").then((mod) => mod.PkArena), { ssr: false });
const MODE = { duel: "1 × 1", team: "3 × 3 komanda", king: "Kral masası" } as const;

// Asks once whether PK is open for this account; only then it keeps looking for invitations.
// `ask` grows by one each time the menu entry is pressed.
// `onAway`: the first PK table entered takes the player off the ordinary table; closing the PK window brings them back.
export function PkGate({ online, ask, muted, home, hidden, onCan, onOpen, onAway }: { online: boolean; ask: number; muted: boolean; home?: number | null; hidden?: (id: string) => boolean; onCan: (can: boolean) => void; onOpen: (open: boolean) => void; onAway?: (away: boolean) => void }) {
  const [state, setState] = useState<PkState | null>(null);
  const [invite, setInvite] = useState<(PkInvite & { until: number; help: boolean }) | null>(null); // help: called as a supporter, not as a fighter
  const [open, setOpen] = useState<{ pk: string | null; side?: 0 | 1; key: number } | null>(null);
  const [left, setLeft] = useState(0);
  const [note, setNote] = useState<string | null>(null);
  const answered = useRef(new Set<string>());
  const quiet = useRef(new Map<string, number>()); // refused somebody: nothing from them for 10 minutes
  const hide = useRef(hidden); hide.current = hidden;
  const can = Boolean(state?.can);
  const mine = useRef<string | null>(null);

  useEffect(() => {
    if (!online) return;
    let live = true;
    const look = async () => {
      const data = await pkState();
      if (!live || !data) return;
      setState(data);
      mine.current = data.mine ?? null;
      const calm = (item: PkInvite | null | undefined) => Boolean(item && !answered.current.has(item.pk) && (quiet.current.get(item.by.id) ?? 0) < Date.now() && !hide.current?.(item.by.id));
      const help = !calm(data.invite);
      const now = !help ? data.invite! : calm(data.call) && !data.mine ? data.call! : null;
      setInvite((old) => (!now ? null : old?.pk === now.pk && old.help === help ? old : { ...now, help, until: Date.now() + now.left * 1000 }));
    };
    if (!can) { const once = window.setTimeout(() => void look(), 4000); return () => { live = false; window.clearTimeout(once); }; }
    const timer = window.setInterval(() => { if (document.visibilityState === "visible") void look(); }, 8000);
    return () => { live = false; window.clearInterval(timer); };
  }, [online, can]);
  useEffect(() => { onCan(can); }, [can, onCan]);
  useEffect(() => { onOpen(Boolean(open)); }, [open, onOpen]);
  const away = useRef(onAway); away.current = onAway;
  const isOpen = Boolean(open);
  useEffect(() => { if (isOpen) return () => away.current?.(false); }, [isOpen]);
  const inRoom = useCallback((pk: string) => setInvite((old) => (old?.pk === pk ? null : old)), []); // already at that table (a rematch accepted on the result screen)
  const entered = useCallback(() => away.current?.(true), []);
  const lastAsk = useRef(ask);
  useEffect(() => { if (ask === lastAsk.current) return; lastAsk.current = ask; if (can) setOpen({ pk: mine.current, key: Date.now() }); }, [ask, can]);
  useEffect(() => {
    if (!invite) return;
    const tick = () => { const rest = Math.ceil((invite.until - Date.now()) / 1000); setLeft(Math.max(0, rest)); if (rest <= 0) setInvite(null); };
    tick();
    const timer = window.setInterval(tick, 500);
    return () => window.clearInterval(timer);
  }, [invite]);
  useEffect(() => { if (!note) return; const timer = window.setTimeout(() => setNote(null), 4000); return () => window.clearTimeout(timer); }, [note]);

  async function answer(yes: boolean) {
    if (!invite) return;
    const { pk, help, by } = invite;
    answered.current.add(pk);
    setInvite(null);
    if (!yes) quiet.current.set(by.id, Date.now() + 600000);
    const result = help ? await pkCallAnswer(pk, yes) : await pkAnswer(pk, yes);
    window.setTimeout(() => answered.current.delete(pk), 35000);
    if (!yes) return;
    if (result?.pk) setOpen({ pk: result.pk, side: help ? invite.side : undefined, key: Date.now() });
    else setNote(result?.error === "busy" ? "Sən artıq başqa PK masasındasan." : result?.error === "full" ? "Yer artıq tutulub." : "Dəvətin vaxtı bitib.");
  }
  if (!can || typeof document === "undefined") return null;
  return createPortal(
    <>
      {open ? <PkArena key={open.key} start={open.pk} side={open.side} owner={Boolean(state?.owner)} all={Boolean(state?.all)} muted={muted} home={home ?? null} hidden={hidden} onRoom={inRoom} onEnter={entered} onClose={() => { mine.current = null; setOpen(null); }} /> : null}
      {invite ? (
        <div role="alertdialog" aria-label={invite.help ? "PK dəstək dəvəti" : "PK dəvəti"} className="fixed inset-x-3 top-[max(12px,env(safe-area-inset-top))] z-[210] mx-auto max-w-[400px] rounded-2xl border-2 border-[#F6C445] bg-[#2B170C] p-4 text-[#FFF1DC] shadow-2xl">
          <div className="flex items-center gap-3">
            <img src={invite.by.avatar || cartoonAvatar(3, false)} alt="" className="h-14 w-14 shrink-0 rounded-xl object-cover" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[16px] font-bold">{invite.by.name}</p>
              <p className="text-[13.5px] text-[#D9BC9A]">{invite.help ? "Səni PK-da dəstəyə çağırır." : "Səni PK döyüşünə çağırır."} {MODE[invite.mode]}, {invite.mins} dəqiqə.</p>
            </div>
            <span className="w-8 shrink-0 text-right text-[20px] font-bold tabular-nums text-[#F6C445]">{left}</span>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2.5">
            <button type="button" onClick={() => void answer(false)} className="h-12 rounded-xl bg-[#4A2C18] font-semibold">{invite.help ? "Yox" : "İmtina et"}</button>
            <button type="button" onClick={() => void answer(true)} className="h-12 rounded-xl bg-[#F6C445] font-bold text-[#4A2600]">{invite.help ? "Dəstəyə get" : "Qəbul et"}</button>
          </div>
        </div>
      ) : null}
      {note ? <p role="status" className="fixed inset-x-6 top-16 z-[210] mx-auto max-w-[340px] rounded-xl bg-[#2B170C] px-4 py-3 text-center text-[14px] font-semibold text-[#FFF1DC] shadow-xl">{note}</p> : null}
    </>, document.body);
}
