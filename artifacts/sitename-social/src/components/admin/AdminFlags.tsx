"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Link as LinkIcon, RefreshCw, Tag, Trash2 } from "lucide-react";
import { adminFlaggedMessages, adminMessageUnflag, type FlaggedMsg } from "@/lib/adminSync";
import { userHref } from "@/lib/links";
import { formatClock, formatDay } from "@/lib/datetime";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

// Owner-only: private messages the server flagged as possible rival-game advertising (link or keyword). Flagging is silent; here the owner reviews and clears them.
export function AdminFlags() {
  const [rows, setRows] = useState<FlaggedMsg[] | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const load = useCallback(() => void adminFlaggedMessages(30).then((list) => setRows(list ?? [])), []);
  useEffect(() => load(), [load]);

  async function dismiss(id: string) {
    setBusy(id);
    const ok = await adminMessageUnflag(id);
    setBusy(null);
    if (ok) setRows((list) => list?.filter((item) => item.id !== id) ?? null);
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-2">
        <p className="px-1 text-xs leading-5 text-muted">Şəxsi mesajlarda reklam/link şübhəsi (son 30 gün). Göndərənə ban vermək üçün adına kliklə.</p>
        <Button variant="outline" className="h-10 shrink-0 px-3 text-xs" onClick={load}><RefreshCw size={14} />Yenilə</Button>
      </div>
      {rows === null ? null : rows.length ? (
        <ul className="space-y-3">
          {rows.map((item) => (
            <li key={item.id}>
              <Card className="p-4">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">
                  <span className="flex items-center gap-1 rounded-full border border-danger px-2 py-0.5 font-semibold text-danger">
                    {item.reason === "link" ? <LinkIcon size={12} /> : <Tag size={12} />}
                    {item.reason === "link" ? "link" : "açar söz"}
                  </span>
                  <Link href={userHref(item.sender_id)} className="font-semibold text-text hover:underline">{item.sender_name}{item.handle ? ` @${item.handle}` : ""}</Link>
                  <span className="ml-auto tabular-nums">{formatDay(Date.parse(item.at))} · {formatClock(Date.parse(item.at))}</span>
                </div>
                <p className="mt-2 whitespace-pre-wrap break-words rounded-xl bg-surface-2 px-3.5 py-2.5 text-sm leading-6 text-text">{item.body}</p>
                <div className="mt-3 flex justify-end">
                  <Button variant="outline" className="h-9 px-3 text-xs" disabled={busy === item.id} onClick={() => void dismiss(item.id)}><Trash2 size={14} />Təmizlə</Button>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      ) : <Card className="p-8 text-center text-sm text-muted">Reklam şübhəli mesaj yoxdur.</Card>}
    </div>
  );
}
