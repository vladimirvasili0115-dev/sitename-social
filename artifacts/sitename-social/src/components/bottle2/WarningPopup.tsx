"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { myWarning, warningSeen } from "@/lib/staffWarn";

const TEXT: Record<string, [string, string, string]> = {
  az: ["Diqqət!", "Kobud qayda pozuntularına davam etsəniz, cəza ala bilərsiniz.", "Başa düşdüm"],
  tr: ["Dikkat!", "Ağır kural ihlallerine devam ederseniz ceza alabilirsiniz.", "Anladım"],
  ru: ["Внимание!", "Если вы продолжите грубо нарушать правила, вы можете получить наказание.", "Понятно"],
  ka: ["ყურადღება!", "თუ წესების უხეშ დარღვევას გააგრძელებთ, შეიძლება დაისაჯოთ.", "გასაგებია"],
  en: ["Warning!", "If you keep seriously breaking the rules, you may be punished.", "I understand"],
};
const POLL_MS = 30_000;
const SHOW_MS = 5_000;

// The warning an admin or moderator sent me (paket-RE): a red triangle with "!", the text and "Başa düşdüm", with the chime;
// it goes away on the button or by itself after 5 seconds and is never shown again. It sits above the game and the online chat.
export function WarningPopup({ locale, demo, enabled, onSound }: { locale: string; demo: boolean; enabled: boolean; onSound: () => void }) {
  const [shown, setShown] = useState<number | null>(null);
  const soundRef = useRef(onSound);
  soundRef.current = onSound;
  const busy = useRef(false);

  const close = useCallback((id: number) => { setShown(null); busy.current = false; void warningSeen(id, demo); }, [demo]);
  useEffect(() => {
    if (!enabled) return;
    const check = async () => {
      if (busy.current) return;
      const id = await myWarning(demo);
      if (id === null) return;
      busy.current = true;
      setShown(id);
      soundRef.current();
    };
    void check();
    const timer = window.setInterval(() => void check(), demo ? 2000 : POLL_MS);
    return () => window.clearInterval(timer);
  }, [enabled, demo]);
  useEffect(() => {
    if (shown === null) return;
    const timer = window.setTimeout(() => close(shown), SHOW_MS);
    return () => window.clearTimeout(timer);
  }, [shown, close]);

  if (shown === null) return null;
  const [title, body, ok] = TEXT[locale] ?? TEXT.en;
  return (
    <div role="alertdialog" aria-modal="false" aria-label={title} className="pointer-events-none fixed inset-0 z-[95] flex items-center justify-center p-4">
      <div className="pointer-events-auto w-full max-w-[320px] animate-[bottle-pop_0.25s_ease-out] rounded-2xl border-2 border-[#F59E0B] bg-white p-4 text-center text-[#1F2937] shadow-[0_12px_40px_rgba(0,0,0,0.45)]">
        <svg viewBox="0 0 64 56" className="mx-auto h-14 w-16" aria-hidden="true">
          <path d="M32 3 61 53H3Z" fill="#DC2626" stroke="#7F1D1D" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="29" y="18" width="6" height="20" rx="3" fill="#fff" />
          <circle cx="32" cy="45" r="3.4" fill="#fff" />
        </svg>
        <p className="mt-2 text-[17px] font-black text-[#B91C1C]">{title}</p>
        <p className="mt-1 text-[14px] leading-5">{body}</p>
        <button type="button" onClick={() => close(shown)} className="mt-3 w-full rounded-xl bg-[#DC2626] py-2 text-[14px] font-bold text-white hover:bg-[#B91C1C]">{ok}</button>
      </div>
    </div>
  );
}
