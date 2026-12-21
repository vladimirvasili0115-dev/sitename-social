"use client";
import { useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import { Tabs } from "@/components/ui/Tabs";
import { Admin2Balances, Admin2Players } from "@/components/admin2/Admin2Players";
import { Admin2Grants, Admin2Rooms, Admin2Settings, Admin2Spend } from "@/components/admin2/Admin2Game";
import { Admin2Invite } from "@/components/admin2/Admin2Invite";
import { useIsAdmin } from "@/components/report/useIsAdmin";
import { fetchIsOwner } from "@/lib/adminSync";

// Admin panel 2: only the game part of the admin panel, for Butulka V2 (owner and moderators).
// The site part (users, reports, content, settings…) stays in /admin. "Yükləmələr" and "Dəvət linki" are for the owner only.
type Admin2Tab = "players" | "balances" | "settings" | "rooms" | "spend" | "grants" | "invite";

export default function Admin2Page() {
  const admin = useIsAdmin();
  const [tab, setTab] = useState<Admin2Tab>("players");
  const [owner, setOwner] = useState(false);
  useEffect(() => {
    if (admin) void fetchIsOwner().then(setOwner);
  }, [admin]);
  if (admin === null) return null;
  if (!admin) return <Card className="p-8 text-center text-sm text-muted">Bu səhifəyə giriş yoxdur.</Card>;
  return (
    <div className="mx-auto max-w-[760px]">
      <h1 className="mb-4 flex flex-wrap items-center gap-2 px-1 text-[23px] font-semibold tracking-[-0.035em]">Admin panel 2<span className="rounded-full border border-accent px-2 py-0.5 text-[11px] font-semibold tracking-normal text-accent">Butulka V2</span></h1>
      <Tabs<Admin2Tab> active={tab} onChange={setTab} tabs={[
        { id: "players", label: "Oyunçular" }, { id: "balances", label: "Balanslar" }, { id: "settings", label: "Oyun ayarları" },
        { id: "rooms", label: "Otaqlar" }, { id: "spend", label: "Xərclər" },
        ...(owner ? [{ id: "grants" as const, label: "Yükləmələr" }, { id: "invite" as const, label: "Dəvət linki" }] : []),
      ]} />
      {tab === "players" ? <Admin2Players /> : null}
      {tab === "balances" ? <Admin2Balances /> : null}
      {tab === "settings" ? <Admin2Settings /> : null}
      {tab === "rooms" ? <Admin2Rooms /> : null}
      {tab === "spend" ? <Admin2Spend /> : null}
      {tab === "grants" && owner ? <Admin2Grants /> : null}
      {tab === "invite" && owner ? <Admin2Invite /> : null}
      <p className="mt-6 px-1 text-xs leading-5 text-muted">Burada edilən hər dəyişiklik yalnız Butulka V2-yə aiddir və jurnala yazılır. Saytın öz idarəsi (istifadəçilər, şikayətlər, məzmun) köhnə Admin panelindədir.</p>
    </div>
  );
}
