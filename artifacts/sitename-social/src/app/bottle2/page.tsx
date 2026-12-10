"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { GameWindow } from "@/components/bottle2/GameWindow";
import { bottle2Can } from "@/lib/bottle2Sync";
import { supabase } from "@/lib/supabase";
import { useTranslation } from "@/i18n/useTranslation";

// Butulka v2 (paket-PE): a full copy of the old game on its own database (bottle2_*), with its own hearts.
// Not in the games list yet: only the owner and the testers in bottle2_testers can play.
// The page is not translated by the browser: the game rewrites its texts many times a second.
export default function Bottle2Page() {
  const router = useRouter();
  const { locale } = useTranslation();
  const demo = !supabase;
  const [can, setCan] = useState<boolean | null>(demo ? true : null);
  useEffect(() => { if (!demo) void bottle2Can().then((ok) => setCan(ok === true)); }, [demo]);
  useEffect(() => {
    const meta = document.createElement("meta");
    meta.name = "google";
    meta.content = "notranslate";
    document.head.appendChild(meta);
    const html = document.documentElement;
    const before = html.getAttribute("translate");
    html.setAttribute("translate", "no");
    return () => { meta.remove(); if (before === null) html.removeAttribute("translate"); else html.setAttribute("translate", before); };
  }, []);
  const exit = () => router.push("/games");
  if (can === null) return <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#120B24] text-white/70">…</div>;
  if (!can) {
    return (
      <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-3 bg-[#120B24] px-4 text-center text-white">
        <p className="text-lg font-semibold">{locale === "az" ? "Butulka v2 hələ hazırlanır" : "Bottle v2 is not ready yet"}</p>
        <button onClick={exit} className="rounded-lg bg-[#7C3AED] px-4 py-2 font-semibold">{locale === "az" ? "Oyunlara qayıt" : "Back to games"}</button>
      </div>
    );
  }
  return <div translate="no" className="notranslate"><GameWindow startFull onClose={exit} /></div>;
}
