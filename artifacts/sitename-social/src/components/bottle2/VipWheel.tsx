"use client";
import { useCallback, useEffect, useState } from "react";
import { bottleVipWheelSpin, bottleVipWheelState, type VipWheelState } from "@/lib/bottle2Sync";
import { playSfx } from "./sound";
import { useTranslation } from "@/i18n/useTranslation";
// Georgian next to the Azerbaijani text: L(az, ka) gives the Georgian one when the site is in Georgian, otherwise the Azerbaijani one as before.
const useKa = () => { const { locale } = useTranslation(); return (az: string, ka: string) => (locale === "ka" ? ka : az); };

// VIP+ daily wheel (paket-OW). After 20:00 (Baku) a VIP+ player who has sat at a table for 2 hours in total
// gets one spin a day for 3 000 – 10 000 hearts. The server counts the time and draws the prize; this only shows it.
// Sectors clockwise from the top, the same order as on the server.
const PRIZES = [3000, 3500, 4000, 5000, 6000, 7000, 8000, 10000];
const COLORS = ["#7C3AED", "#EC4899", "#7C3AED", "#EC4899", "#7C3AED", "#EC4899", "#7C3AED", "#F59E0B"];
const SPIN_MS = 4500;

function slice(i: number) {
  const a0 = ((i * 45 - 22.5 - 90) * Math.PI) / 180;
  const a1 = ((i * 45 + 22.5 - 90) * Math.PI) / 180;
  return `M100,100 L${100 + 96 * Math.cos(a0)},${100 + 96 * Math.sin(a0)} A96,96 0 0,1 ${100 + 96 * Math.cos(a1)},${100 + 96 * Math.sin(a1)} Z`;
}

export function VipWheel({ online, isPlus, onHearts }: { online: boolean; isPlus: boolean; onHearts: (hearts: number) => void }) {
  const L = useKa();
  const [state, setState] = useState<VipWheelState | null>(null);
  const [open, setOpen] = useState(false);
  const [turn, setTurn] = useState(0);
  const [busy, setBusy] = useState(false);
  const [won, setWon] = useState<number | null>(null);
  const [note, setNote] = useState("");

  const pull = useCallback(() => { void bottleVipWheelState().then((value) => { if (value) setState(value); }); }, []);
  useEffect(() => {
    if (!online || !isPlus) return undefined;
    pull();
    const timer = window.setInterval(pull, 60000);
    return () => window.clearInterval(timer);
  }, [online, isPlus, pull]);

  if (!online || !isPlus || !state || !state.plus) return null;
  const ready = state.evening && !state.spun && state.secs >= state.need;
  const showButton = (state.evening && !state.spun) || open;
  if (!showButton) return null;
  const minutes = Math.floor(state.secs / 60);
  const needMin = Math.round(state.need / 60);

  const spin = async () => {
    if (busy || !ready) return;
    setBusy(true);
    setWon(null);
    setNote("");
    playSfx("roulette_spin");
    const res = await bottleVipWheelSpin();
    if (!res || res.sector === undefined || res.prize === undefined) {
      setBusy(false);
      setNote(res?.error === "done" ? L("Bu gün artıq fırlatmısan.", "დღეს უკვე დაატრიალე.") : res?.error === "time" ? L("Hələ 2 saat dolmayıb.", "2 საათი ჯერ არ გასულა.") : res?.error === "ban" ? L("Blokda olanlar fırlada bilməz.", "დაბლოკილებს დატრიალება არ შეუძლიათ.") : L("Alınmadı, bir az sonra yenə yoxla.", "ვერ მოხერხდა, ცოტა ხანში ისევ სცადე."));
      pull();
      return;
    }
    const sector = res.sector;
    setTurn((current) => current - (current % 360) + 5 * 360 + ((360 - sector * 45) % 360));
    window.setTimeout(() => {
      setWon(res.prize ?? 0);
      if (typeof res.hearts === "number") onHearts(res.hearts);
      if ((res.prize ?? 0) >= 7000) { playSfx("jackpot_fanfare"); playSfx("jackpot_coins"); } else playSfx("roulette_reward");
      setBusy(false);
      setState((value) => (value ? { ...value, spun: true, prize: res.prize ?? null } : value));
    }, SPIN_MS + 100);
  };

  return (
    <>
      {state.evening && !state.spun ? (
        <button type="button" onClick={() => setOpen(true)} aria-label={L("VIP+ çarx", "VIP+ ბორბალი")} title={L("VIP+ gündəlik çarx", "VIP+ ყოველდღიური ბორბალი")}
          className={`absolute left-2 top-[72px] z-[35] flex items-center gap-1 rounded-full px-2.5 py-1 text-[12px] font-extrabold text-white shadow-lg ${ready ? "animate-pulse bg-[linear-gradient(135deg,#F59E0B,#EC4899)]" : "bg-[#7C3AED]/85"}`}>
          <span aria-hidden="true">🎡</span>{ready ? L("Çarx!", "ბორბალი!") : `${minutes}/${needMin} ${L("dəq", "წთ")}`}
        </button>
      ) : null}
      {open ? (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/60 p-4" onClick={() => { if (!busy) setOpen(false); }}>
          <div role="dialog" aria-modal="true" aria-label={L("VIP+ gündəlik çarx", "VIP+ ყოველდღიური ბორბალი")} onClick={(event) => event.stopPropagation()}
            className="w-full max-w-[340px] rounded-3xl bg-[linear-gradient(#2E1065,#4C1D95)] p-5 text-center text-white shadow-2xl">
            <p className="text-lg font-extrabold">🎡 {L("VIP+ gündəlik çarx", "VIP+ ყოველდღიური ბორბალი")}</p>
            <p className="mt-1 text-[12px] opacity-80">{L("Hər gün 20:00-dan sonra masada 2 saat otur — gündə bir dəfə 3 000 – 10 000 ❤ qazan.", "ყოველდღე 20:00-ის შემდეგ მაგიდასთან 2 საათი იჯექი — დღეში ერთხელ მოიგე 3 000 – 10 000 ❤.")}</p>
            <div className="relative mx-auto mt-4 h-[240px] w-[240px]">
              <div className="absolute left-1/2 top-[-6px] z-10 h-0 w-0 -translate-x-1/2 border-x-[11px] border-t-[20px] border-x-transparent border-t-[#FDE047] drop-shadow" />
              <svg viewBox="0 0 200 200" className="h-full w-full drop-shadow-xl" style={{ transform: `rotate(${turn}deg)`, transition: busy ? `transform ${SPIN_MS}ms cubic-bezier(0.17,0.67,0.12,0.99)` : "none" }}>
                <circle cx="100" cy="100" r="99" fill="#FDE047" />
                {PRIZES.map((prize, i) => (
                  <g key={prize}>
                    <path d={slice(i)} fill={COLORS[i]} stroke="#FDE047" strokeWidth="1.5" />
                    <text x="100" y="30" transform={`rotate(${i * 45} 100 100)`} textAnchor="middle" fontSize="13" fontWeight="800" fill="#fff">{prize.toLocaleString("ru-RU")}</text>
                    <text x="100" y="45" transform={`rotate(${i * 45} 100 100)`} textAnchor="middle" fontSize="11" fill="#fff">❤</text>
                  </g>
                ))}
                <circle cx="100" cy="100" r="16" fill="#FDE047" stroke="#fff" strokeWidth="2" />
              </svg>
            </div>
            {won !== null ? (
              <p className="mt-3 text-3xl font-extrabold text-[#FDE047]">+{won.toLocaleString("ru-RU")} ❤</p>
            ) : state.spun ? (
              <p className="mt-3 text-sm font-bold">{L("Bu gün artıq fırlatmısan", "დღეს უკვე დაატრიალე")}{state.prize ? `: +${state.prize.toLocaleString("ru-RU")} ❤` : ""}. {L("Sabah yenə!", "ხვალ ისევ!")}</p>
            ) : !ready ? (
              <div className="mt-3">
                <div className="h-2.5 overflow-hidden rounded-full bg-white/20"><div className="h-full rounded-full bg-[#F59E0B]" style={{ width: `${Math.min(100, (state.secs / state.need) * 100)}%` }} /></div>
                <p className="mt-1 text-[12px]">{minutes} / {needMin} {L("dəqiqə (20:00-dan sonra masada)", "წუთი (20:00-ის შემდეგ მაგიდასთან)")}</p>
              </div>
            ) : null}
            {note ? <p className="mt-2 text-[12px] font-bold text-[#FCA5A5]">{note}</p> : null}
            <div className="mt-4 flex gap-2">
              <button type="button" onClick={() => setOpen(false)} disabled={busy} className="flex-1 rounded-full bg-white/15 py-2.5 text-sm font-bold disabled:opacity-50">{L("Bağla", "დახურვა")}</button>
              {ready && won === null ? <button type="button" onClick={() => void spin()} disabled={busy} className="flex-1 rounded-full bg-[linear-gradient(135deg,#F59E0B,#EC4899)] py-2.5 text-sm font-extrabold shadow disabled:opacity-60">{busy ? L("Fırlanır…", "ტრიალებს…") : L("Fırlat!", "დაატრიალე!")}</button> : null}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
