"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useTranslation } from "@/i18n/useTranslation";
import { userHref } from "@/lib/links";
import { bottleTables, type BottleTables } from "@/lib/bottleSync";
import { nameColorClass } from "@/components/bottle/nameColors";
import { useSiteCounts } from "./siteCounts";

// The extra (fourth) column of the home page, shown only on wide computer screens (1680 px and wider):
// people online now (their photos, a tap opens the profile) and the busiest bottle tables (a tap opens the game).
const words = {
  az: { online: "İndi onlayn", onlineSub: "Bir toxunuşla profilə keç", all: "Hamısını gör", hot: "Qızğın masalar", hotSub: "İndi ən çox oyunçu olan masalar", join: "Oyuna gir", none: "Hələ heç kim yoxdur" },
  en: { online: "Online now", onlineSub: "Tap to open a profile", all: "See all", hot: "Busy tables", hotSub: "Tables with the most players now", join: "Play", none: "Nobody yet" },
  ru: { online: "Сейчас онлайн", onlineSub: "Нажми, чтобы открыть профиль", all: "Смотреть всех", hot: "Горячие столы", hotSub: "Столы, где сейчас больше всего игроков", join: "Играть", none: "Пока никого нет" },
  tr: { online: "Şimdi çevrimiçi", onlineSub: "Profile geçmek için dokun", all: "Hepsini gör", hot: "Hareketli masalar", hotSub: "Şu an en kalabalık masalar", join: "Oyna", none: "Henüz kimse yok" },
  ka: { online: "ახლა ონლაინ", onlineSub: "შეეხე პროფილის გასახსნელად", all: "ყველას ნახვა", hot: "ცხელი მაგიდები", hotSub: "მაგიდები, სადაც ახლა ყველაზე მეტი მოთამაშეა", join: "თამაში", none: "ჯერ არავინაა" },
} as const;

const tableLabel = (n: number) => (n >= 1000000 ? String(n - 1000000) : n === 21 ? "021" : n === 14 ? "014" : String(n));

export function FeedExtra() {
  const { locale } = useTranslation();
  const w = words[locale as keyof typeof words] ?? words.az;
  const counts = useSiteCounts();
  const [tables, setTables] = useState<BottleTables["tables"] | null>(null);
  useEffect(() => {
    let alive = true;
    const load = () => { if (document.visibilityState === "visible") void bottleTables().then((data) => { if (alive && data) setTables(data.tables); }).catch(() => {}); };
    load();
    const timer = window.setInterval(load, 60_000);
    return () => { alive = false; window.clearInterval(timer); };
  }, []);
  const hot = (tables ?? []).filter((room) => !room.lock && room.boys + room.girls > 0).sort((a, b) => b.boys + b.girls - (a.boys + a.girls)).slice(0, 4);
  const faces = counts?.faces ?? [];
  return <aside className="hidden w-[300px] shrink-0 min-[1680px]:block">
    <div className="sticky top-[96px] space-y-4">
      <section className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
        <p className="flex items-center gap-2 text-base font-extrabold text-text"><span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-[#34d399]" />{w.online}</p>
        <p className="mt-0.5 text-[11px] text-muted">{w.onlineSub}</p>
        {faces.length ? <ul className="mt-3 grid grid-cols-4 gap-2.5">
          {faces.map((face) => <li key={face.id}><Link href={userHref(face.id)} title={face.name} className="block text-center hover:brightness-110">
            <span className="relative mx-auto block h-12 w-12"><img src={face.avatar} alt="" className="h-12 w-12 rounded-full object-cover" /><span aria-hidden="true" className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-surface bg-[#34d399]" /></span>
            <span className="mt-1 block truncate text-[10.5px] text-muted">{face.name.split(" ")[0]}</span>
          </Link></li>)}
        </ul> : <p className="mt-3 text-xs text-muted">{counts ? w.none : "…"}</p>}
        <Link href="/online" className="mt-3 block text-center text-[13px] font-bold text-accent hover:underline">{w.all} →</Link>
      </section>
      <section className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
        <p className="flex items-center gap-2 text-base font-extrabold text-text"><span aria-hidden="true">🍾</span>{w.hot}</p>
        <p className="mt-0.5 text-[11px] text-muted">{w.hotSub}</p>
        {tables === null ? <div className="mt-3 space-y-2">{[0, 1, 2].map((n) => <div key={n} className="h-9 animate-pulse rounded-lg bg-surface-2" />)}</div>
          : hot.length ? <ul className="mt-2 divide-y divide-border">
            {hot.map((room) => <li key={room.id}><Link href="/bottle" className="flex items-center gap-2.5 py-2 hover:brightness-110">
              <span aria-hidden="true" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#E9A957]">🍾</span>
              <span className={`min-w-0 flex-1 truncate text-[13px] font-bold ${room.plus && room.color ? nameColorClass(room.color) : "text-text"}`}>{room.plus ? <span className="mr-1 rounded bg-[#7C3AED] px-1 py-px align-[1px] text-[10px] font-extrabold text-white">VIP+</span> : null}#{tableLabel(room.id)}</span>
              <span className="shrink-0 text-xs tabular-nums text-muted">♂ {room.boys} · ♀ {room.girls}</span>
            </Link></li>)}
          </ul> : <p className="mt-3 text-xs text-muted">{w.none}</p>}
        <Link href="/bottle" className="mt-3 block text-center text-[13px] font-bold text-accent hover:underline">{w.join} →</Link>
      </section>
    </div>
  </aside>;
}
