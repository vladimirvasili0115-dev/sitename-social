"use client";
import { useState } from "react";
import { Copy, Link2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { formatClock } from "@/lib/datetime";
import { bottle2MakeInvite } from "@/lib/bottle2Sync";

// Admin panel 2, owner only (paket-SD): a 1-hour invite link to Butulka V2 before it is in the games list.
// A signed-in user who opens the link may play until the link ends; then it ends for everyone.
export function Admin2Invite() {
  const [link, setLink] = useState<{ url: string; until: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const make = async () => {
    setBusy(true);
    setNote("");
    const made = await bottle2MakeInvite();
    setBusy(false);
    if (!made?.code || !made.expires_at) { setNote("Alınmadı. Yenidən yoxlayın (paket-SD.sql işə salınıbmı?)."); return; }
    setLink({ url: `${window.location.origin}/bottle2?davet=${made.code}`, until: made.expires_at });
  };
  const copy = async () => {
    if (!link) return;
    try { await navigator.clipboard.writeText(link.url); setNote("Link kopyalandı."); } catch { setNote("Kopyalanmadı: linki seçib əl ilə kopyalayın."); }
  };
  return (
    <Card className="mt-4 p-4">
      <p className="flex items-center gap-2 text-sm font-semibold"><Link2 size={18} className="text-accent" />Dəvət linki (1 saat)</p>
      <p className="mt-1 text-xs leading-5 text-muted">Sayta daxil olmuş istifadəçi bu linki açanda Butulka V2-də oynaya bilir. Link yaradılandan 1 saat sonra hamı üçün bitir. Yeni link yaratsanız, köhnəsi də öz vaxtına qədər işləyir.</p>
      <button type="button" disabled={busy} onClick={() => void make()} className="mt-3 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{busy ? "…" : "1 saatlıq link yarat"}</button>
      {link ? (
        <div className="mt-3 rounded-lg bg-surface-2 p-3">
          <p className="break-all font-mono text-sm">{link.url}</p>
          <p className="mt-1 text-xs text-muted">Bitir: {formatClock(new Date(link.until).getTime())}</p>
          <button type="button" onClick={() => void copy()} className="mt-2 flex items-center gap-1 rounded-lg border border-accent px-3 py-1.5 text-xs font-semibold text-accent"><Copy size={14} />Kopyala</button>
        </div>
      ) : null}
      {note ? <p role="status" className="mt-2 text-xs font-semibold text-accent">{note}</p> : null}
    </Card>
  );
}
