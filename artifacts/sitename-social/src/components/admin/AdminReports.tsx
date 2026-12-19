"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Ban, Check, MessageSquareOff, RefreshCw, Trash2 } from "lucide-react";
import { adminMessageMute, adminMuteState, adminUnmute, chatMute, type MuteKind, type MuteState } from "@/lib/chatReport";
import { fetchReports, resolveReport, type Report, type ReportAction } from "@/lib/reportsSync";
import { userHref } from "@/lib/links";
import { formatClock, formatDay } from "@/lib/datetime";
import { useTranslation } from "@/i18n/useTranslation";
import type { TranslationKey } from "@/i18n/LanguageProvider";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

const typeLabel: Record<Report["type"], TranslationKey> = { post: "admin.typePost", comment: "admin.typeComment", video_comment: "admin.typeVideoComment", video: "admin.typeVideo", user: "admin.typeUser", bottle_chat: "admin.typeBottleChat", bottle2_chat: "admin.typeBottle2Chat", message: "admin.typeMessage" };
const reasonLabel: Record<Report["reason"], TranslationKey> = { spam: "report.reasonSpam", abuse: "report.reasonAbuse", adult: "report.reasonAdult", fraud: "report.reasonFraud", other: "report.reasonOther" };

const muteKind = (type: Report["type"]): MuteKind | null => (type === "message" ? "site" : type === "bottle_chat" ? "bottle" : type === "bottle2_chat" ? "bottle2" : null);
const leftText = (until: number) => { const mins = Math.max(1, Math.ceil((until - Date.now()) / 60000)); const h = Math.floor(mins / 60); return `${h ? `${h} saat ` : ""}${mins % 60} dəq qalıb`; };

export function AdminReports() {
  const { t } = useTranslation();
  const [reports, setReports] = useState<Report[] | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<{ id: string; action: ReportAction } | null>(null);
  const [failed, setFailed] = useState(false);
  // Game chat and site message reports: block for 15 min / 10 h / 24 h, or lift an active block early
  // (paket-RD; only admins and moderators, the database checks it). The user then gets a "messages are active again" notice.
  const [muted, setMuted] = useState<Record<string, string>>({});
  const [states, setStates] = useState<Record<string, MuteState>>({});
  const refreshStates = useCallback((list: Report[]) => {
    const ids = Array.from(new Set(list.filter((report) => muteKind(report.type)).map((report) => report.ownerId)));
    void adminMuteState(ids).then(setStates);
  }, []);
  async function mute(report: Report, minutes: 15 | 600 | 1440) {
    const kind = muteKind(report.type);
    if (!kind) return;
    setBusy(report.id);
    const result = kind === "site" ? await adminMessageMute(report.ownerId, minutes) : await chatMute(kind === "bottle2", report.ownerId, minutes);
    setBusy(null);
    const span = minutes === 15 ? "15 dəqiqə" : minutes === 600 ? "10 saat" : "24 saat";
    setMuted((value) => ({ ...value, [report.id]: result === "ok" ? (kind === "site" ? `Saytda mesaj yazması ${span} əngəlləndi` : `Oyun çatından ${span} bloklandı`) : result === "admin_target" ? "Admini bloklamaq olmur" : "Alınmadı" }));
    if (reports) refreshStates(reports);
  }
  async function unmute(report: Report) {
    const kind = muteKind(report.type);
    if (!kind) return;
    setBusy(report.id);
    const result = await adminUnmute(report.ownerId, kind);
    setBusy(null);
    setMuted((value) => ({ ...value, [report.id]: result === "ok" ? "Blok açıldı — istifadəçiyə bildiriş getdi" : result === "none" ? "Aktiv blok yoxdur" : "Alınmadı" }));
    if (reports) refreshStates(reports);
  }
  const load = useCallback(() => void fetchReports().then((list) => { setReports(list ?? []); refreshStates(list ?? []); }), [refreshStates]);
  useEffect(() => load(), [load]);

  async function act(report: Report, action: ReportAction) {
    if (action !== "dismiss" && (confirm?.id !== report.id || confirm.action !== action)) return setConfirm({ id: report.id, action });
    setConfirm(null);
    setBusy(report.id);
    setFailed(false);
    const done = await resolveReport(report, action);
    setBusy(null);
    if (!done) return setFailed(true);
    load();
  }

  return (
    <div>
      <div className="mb-4 flex justify-end"><Button variant="outline" className="h-10 px-3 text-xs" onClick={load}><RefreshCw size={14} />{t("admin.refresh")}</Button></div>
      {failed ? <p role="alert" className="mb-3 rounded-xl border border-danger px-4 py-2.5 text-sm text-danger">{t("report.failed")}</p> : null}
      {reports === null ? null : reports.length ? (
        <ul className="space-y-3">
          {reports.map((report) => {
            const asking = confirm?.id === report.id ? confirm.action : null;
            return (
              <li key={report.id}>
                <Card className="p-4">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">
                    <span className={`rounded-full border px-2 py-0.5 font-semibold ${report.type === "message" ? "border-[#1D9BF0] text-[#1D9BF0]" : report.type === "bottle_chat" || report.type === "bottle2_chat" ? "border-[#22C55E] text-[#22C55E]" : "border-border text-text"}`}>{report.type === "message" ? "✉ " : report.type === "bottle_chat" || report.type === "bottle2_chat" ? "🍾 " : ""}{t(typeLabel[report.type])}</span>
                    <span className="rounded-full border border-danger px-2 py-0.5 font-semibold text-danger">{t(reasonLabel[report.reason])}</span>
                    <span className="ml-auto tabular-nums">{formatDay(report.at)} · {formatClock(report.at)}</span>
                  </div>
                  <p className="mt-3 text-sm">
                    <span className="text-muted">{t("admin.owner")}: </span>
                    <Link href={userHref(report.ownerId)} className="font-semibold hover:underline">{report.owner?.user.name ?? report.ownerId.slice(0, 8)}</Link>
                  </p>
                  {report.snapshot && report.type !== "user" ? <p className="mt-2 whitespace-pre-wrap break-words rounded-xl bg-surface-2 px-3.5 py-2.5 text-sm leading-6 text-text">{report.snapshot}</p> : null}
                  {report.mediaUrl ? (report.type === "video"
                    ? <video src={report.mediaUrl} controls preload="metadata" className="mt-2 max-h-[260px] w-full rounded-xl bg-bg" />
                    : <img src={report.mediaUrl} alt="" className="mt-2 max-h-[260px] rounded-xl object-contain" />) : null}
                  {report.note ? <p className="mt-2 text-sm leading-6 text-muted">“{report.note}”</p> : null}
                  <p className="mt-2 text-xs text-muted">{t("admin.reporter")}: {report.reporter ? <Link href={userHref(report.reporter.user.id)} className="hover:underline">{report.reporter.user.name}</Link> : "—"}</p>
                  {muteKind(report.type) ? (
                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-text"><MessageSquareOff size={14} />{report.type === "message" ? "Mesaj yazmağı əngəllə:" : "Çatdan blokla:"}</span>
                      {([[15, "15 dəq"], [600, "10 saat"], [1440, "24 saat"]] as const).map(([minutes, label]) => <button key={minutes} type="button" disabled={busy === report.id} onClick={() => void mute(report, minutes)} className="inline-flex h-8 items-center rounded-xl border border-[#f59e0b] px-3 text-xs font-semibold text-[#f59e0b] hover:bg-surface-2 disabled:opacity-50">{label}</button>)}
                      {muted[report.id] ? <span role="status" className="text-xs font-semibold text-muted">{muted[report.id]}</span> : null}
                    </div>
                  ) : null}
                  {(() => { const kind = muteKind(report.type); const until = kind ? states[report.ownerId]?.[kind] : null; return until && until > Date.now() ? (
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-semibold text-[#E03D1F]">🔒 Bloklanıb · {leftText(until)}</span>
                      <button type="button" disabled={busy === report.id} onClick={() => void unmute(report)} className="inline-flex h-8 items-center rounded-xl border border-[#22C55E] px-3 text-xs font-semibold text-[#22C55E] hover:bg-surface-2 disabled:opacity-50">Bloku aç</button>
                    </div>
                  ) : null; })()}
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Button variant="outline" className="h-9 px-3 text-xs" disabled={busy === report.id} onClick={() => void act(report, "dismiss")}><Check size={14} />{t("admin.dismiss")}</Button>
                    {report.type === "user" || report.type === "bottle_chat" || report.type === "bottle2_chat" || report.type === "message" ? null : <button disabled={busy === report.id} onClick={() => void act(report, "delete")} className={`inline-flex h-9 items-center gap-2 rounded-xl border border-danger px-3 text-xs font-semibold ${asking === "delete" ? "bg-danger text-bg" : "text-danger hover:bg-surface-2"}`}><Trash2 size={14} />{t(asking === "delete" ? "admin.confirm" : "admin.delete")}</button>}
                    <button disabled={busy === report.id} onClick={() => void act(report, "ban")} className={`inline-flex h-9 items-center gap-2 rounded-xl border border-danger px-3 text-xs font-semibold ${asking === "ban" ? "bg-danger text-bg" : "text-danger hover:bg-surface-2"}`}><Ban size={14} />{t(asking === "ban" ? "admin.confirm" : "admin.ban")}</button>
                  </div>
                </Card>
              </li>
            );
          })}
        </ul>
      ) : <Card className="p-8 text-center text-sm text-muted">{t("admin.empty")}</Card>}
    </div>
  );
}
