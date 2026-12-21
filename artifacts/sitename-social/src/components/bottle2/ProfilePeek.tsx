"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, Moon, Sun, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/i18n/useTranslation";

// "Profilə qonaq": the player's site page opens over the game as a window (same gap above and below, the game stays behind).
// Top bar: arrow on the left (one step back each time inside the window; on the first page it closes), X in the middle, dark / light switch on the right.
// The switch changes only this window (the iframe's own <html data-theme>), not the player's site setting.
type Mode = "dark" | "light";
const MODE_KEY = "bottle2-peek-theme";

function startMode(): Mode {
  try {
    const saved = window.localStorage.getItem(MODE_KEY);
    if (saved === "dark" || saved === "light") return saved;
    const raw = window.localStorage.getItem("sitename-settings");
    if (raw && (JSON.parse(raw) as { theme?: string }).theme === "light") return "light";
  } catch { /* storage closed: dark */ }
  return "dark";
}

export function ProfilePeek({ url, title, onClose }: { url: string; title: string; onClose: () => void }) {
  const { locale } = useTranslation();
  const [mode, setMode] = useState<Mode>(startMode);
  const frame = useRef<HTMLIFrameElement>(null);
  // How many steps the player went forward inside the window: the arrow takes one step back each time, and on the first page it closes.
  const depth = useRef(0);
  const first = useRef(true);
  const goingBack = useRef(false);
  const watch = useRef<MutationObserver | null>(null);
  const modeRef = useRef(mode);
  modeRef.current = mode;

  // Keeps the chosen mode on the page inside the window (the site sets data-theme from its own settings after it loads).
  function applyMode() {
    const doc = frame.current?.contentDocument;
    if (!doc) return;
    const root = doc.documentElement;
    if (root.dataset.theme !== modeRef.current) root.dataset.theme = modeRef.current;
    watch.current?.disconnect();
    watch.current = new MutationObserver(() => { if (root.dataset.theme !== modeRef.current) root.dataset.theme = modeRef.current; });
    watch.current.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
  }

  useEffect(() => {
    applyMode();
    try { window.localStorage.setItem(MODE_KEY, mode); } catch { /* ignore */ }
  }, [mode]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const key = (event: KeyboardEvent) => { if (event.key === "Escape") onClose(); };
    window.addEventListener("keydown", key);
    return () => { window.removeEventListener("keydown", key); watch.current?.disconnect(); };
  }, [onClose]);

  // The site moves between pages without a reload (pushState), so steps are counted there too, not only on full loads.
  function loaded() {
    const win = frame.current?.contentWindow as (Window & { __peekHooked?: boolean }) | null | undefined;
    if (first.current) first.current = false;
    else if (goingBack.current) goingBack.current = false;
    else depth.current += 1;
    try {
      if (win && !win.__peekHooked) {
        win.__peekHooked = true;
        const push = win.history.pushState.bind(win.history);
        win.history.pushState = (...args: Parameters<History["pushState"]>) => { depth.current += 1; push(...args); };
        win.addEventListener("popstate", () => { goingBack.current = false; });
      }
    } catch { /* other origin: only full loads are counted */ }
    applyMode();
  }

  function back() {
    if (depth.current > 0) {
      try {
        depth.current -= 1;
        goingBack.current = true;
        frame.current?.contentWindow?.history.back();
        return;
      } catch { /* fall through */ }
    }
    onClose();
  }

  const dark = mode === "dark";
  const view = (
    <div className="fixed inset-0 z-[150] flex items-center justify-center px-3 py-[max(16px,6vh)]" onClick={(event) => { event.stopPropagation(); onClose(); }}>
      <div className="absolute inset-0 bg-black/50 motion-safe:animate-[peekFade_.25s_ease-out]" />
      <div role="dialog" aria-modal="true" aria-label={title} onClick={(event) => event.stopPropagation()} className={cn("relative flex h-full w-full max-w-[480px] flex-col overflow-hidden rounded-[22px] shadow-[0_16px_40px_rgba(0,0,0,0.55)] motion-safe:animate-[peekPop_.25s_ease-out]", dark ? "bg-[#0B1215]" : "bg-[#F5F6F8]")}>
        <style>{"@keyframes peekPop{from{opacity:0;transform:scale(.95)}to{opacity:1;transform:none}}@keyframes peekFade{from{opacity:0}to{opacity:1}}"}</style>
        <div className="grid h-14 shrink-0 grid-cols-[1fr_auto_1fr] items-center px-3">
          <button type="button" onClick={back} aria-label={locale === "ka" ? "უკან" : "Geri"} title={locale === "ka" ? "უკან" : "Geri"} className={cn("flex h-9 w-9 items-center justify-center justify-self-start rounded-full", dark ? "text-[#E8EDF2] hover:bg-white/10" : "text-[#111827] hover:bg-black/5")}><ChevronLeft size={24} strokeWidth={2.6} /></button>
          <button type="button" onClick={onClose} aria-label={locale === "ka" ? "დახურვა" : "Bağla"} title={locale === "ka" ? "დახურვა" : "Bağla"} className={cn("flex h-10 w-10 items-center justify-center rounded-full shadow-[0_3px_10px_rgba(0,0,0,0.25)] active:brightness-90", dark ? "bg-[#2B323A] text-white" : "bg-white text-[#333]")}><X size={19} strokeWidth={2.8} /></button>
          <button type="button" role="switch" aria-checked={dark} onClick={() => setMode(dark ? "light" : "dark")} aria-label={locale === "ka" ? (dark ? "დღის რეჟიმი" : "ღამის რეჟიმი") : dark ? "Gündüz rejimi" : "Gecə rejimi"} title={locale === "ka" ? (dark ? "დღის რეჟიმი" : "ღამის რეჟიმი") : dark ? "Gündüz rejimi" : "Gecə rejimi"} className={cn("relative h-7 w-[52px] justify-self-end rounded-full transition-colors", dark ? "bg-[#2B323A]" : "bg-[#DFE3E8]")}>
            <span className={cn("absolute left-[3px] top-[3px] h-[22px] w-[22px] rounded-full transition-transform", dark ? "translate-x-6 bg-[#E8EDF2]" : "bg-white shadow")} />
            <Sun size={14} strokeWidth={2.6} className={cn("absolute left-[7px] top-[7px]", dark ? "text-[#6B7680]" : "text-[#F59E0B]")} />
            <Moon size={14} fill="currentColor" strokeWidth={0} className={cn("absolute right-[7px] top-[7px]", dark ? "text-[#2B323A]" : "text-[#8A96A0]")} />
          </button>
        </div>
        <iframe ref={frame} src={url} title={title} onLoad={loaded} className="min-h-0 w-full flex-1 border-0" />
      </div>
    </div>
  );
  return createPortal(view, document.body);
}
