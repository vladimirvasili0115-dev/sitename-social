"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Bottle2Game } from "@/components/bottle2/Bottle2Game";
import { bottle2Can } from "@/lib/bottle2Sync";
import { supabase } from "@/lib/supabase";
import { useTranslation } from "@/i18n/useTranslation";

// Butulka v2 (stage 1). Not in the games list yet: only the owner and the testers in bottle2_testers can play (paket-PA).
// Without a database (local preview) the page shows a demo table with computer players.
export default function Bottle2Page() {
  const router = useRouter();
  const { locale } = useTranslation();
  const demo = !supabase;
  const [can, setCan] = useState<boolean | null>(demo ? true : null);
  useEffect(() => { if (!demo) void bottle2Can().then((ok) => setCan(ok === true)); }, [demo]);
  useEffect(() => {
    const html = document.documentElement;
    const before = html.getAttribute("translate");
    html.setAttribute("translate", "no");
    return () => { if (before === null) html.removeAttribute("translate"); else html.setAttribute("translate", before); };
  }, []);
  const exit = () => router.push("/games");
  return (
    <div translate="no" className="notranslate fixed inset-0 z-[100] bg-[#120B24]">
      {can === null ? <p className="flex h-full items-center justify-center text-white/70">…</p>
        : can ? <Bottle2Game locale={locale} demo={demo} onExit={exit} />
        : (
          <div className="flex h-full flex-col items-center justify-center gap-3 px-4 text-center text-white">
            <p className="text-lg font-semibold">{locale === "az" ? "Butulka v2 hələ hazırlanır" : "Bottle v2 is not ready yet"}</p>
            <button onClick={exit} className="rounded-lg bg-[#7C3AED] px-4 py-2 font-semibold">{locale === "az" ? "Oyunlara qayıt" : "Back to games"}</button>
          </div>
        )}
    </div>
  );
}
