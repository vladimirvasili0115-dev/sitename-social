"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Trash2 } from "lucide-react";
import { deleteContent, fetchContent, type AdminContent as Item, type ContentKind } from "@/lib/adminSync";
import { formatClock, formatDay } from "@/lib/datetime";
import { userHref } from "@/lib/links";
import { useTranslation } from "@/i18n/useTranslation";
import type { TranslationKey } from "@/i18n/LanguageProvider";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";

const kinds: { id: Exclude<ContentKind, "story">; label: TranslationKey }[] = [{ id: "post", label: "saved.tabPosts" }, { id: "comment", label: "post.comments" }, { id: "video", label: "nav.videos" }, { id: "track", label: "nav.music" }, { id: "group", label: "nav.groups" }];

const storyWords = {
  az: { title: "Bu Story silinsin?", text: "Geri qaytarmaq olmayacaq.", yes: "Bəli, sil" },
  en: { title: "Delete this story?", text: "This cannot be undone.", yes: "Yes, delete" },
};

export function AdminContent() {
  const { t, locale } = useTranslation();
  const w = locale === "az" ? storyWords.az : storyWords.en;
  const [asking, setAsking] = useState<Item | null>(null);
  const [kind, setKind] = useState<ContentKind>("post");
  const [items, setItems] = useState<Item[] | null>(null);
  const [confirm, setConfirm] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const latest = useRef<ContentKind>("post");
  const load = useCallback((which: ContentKind) => {
    latest.current = which;
    setItems(null);
    void fetchContent(which).then((list) => {
      if (latest.current !== which) return; // a late answer for a tab that is no longer open
      setItems(list ?? []);
      setFailed(!list);
    });
  }, []);
  useEffect(() => load(kind), [kind, load]);

  async function remove(item: Item) {
    if (kind !== "story" && confirm !== item.id) return setConfirm(item.id);
    setConfirm(null);
    setBusy(item.id);
    const done = await deleteContent(kind, item);
    setBusy(null);
    setFailed(!done);
    if (done) setItems((list) => (list ?? []).filter((entry) => entry.id !== item.id));
  }
  // A story is deleted only from the confirmation window.
  async function removeStory(item: Item) {
    await remove(item);
    setAsking(null);
  }
  useEffect(() => {
    if (!asking || busy) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") setAsking(null); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [asking, busy]);

  return (
    <>
      <div className="mb-4 flex flex-wrap gap-2">
        {[...kinds, { id: "story" as const, label: null }].map((item) => <button key={item.id} onClick={() => setKind(item.id)} aria-pressed={kind === item.id} className={cn("h-9 rounded-full border px-3.5 text-xs font-semibold capitalize", kind === item.id ? "border-accent bg-surface-2 text-accent" : "border-border text-muted hover:text-text")}>{item.label ? t(item.label) : "Story"}</button>)}
      </div>
      {failed ? <p role="alert" className="mb-3 rounded-xl border border-danger px-4 py-2.5 text-sm text-danger">{t("report.failed")}</p> : null}
      {items === null ? null : items.length ? (
        <ul className="space-y-3">
          {items.map((item) => (
            <li key={item.id}>
              <Card className="p-4">
                <div className="flex items-center gap-3 text-xs text-muted">
                  <Link href={userHref(item.ownerId)} className="truncate text-sm font-semibold text-text hover:underline">{item.ownerName || "—"}</Link>
                  <span className="ml-auto shrink-0 tabular-nums">{formatDay(item.at)} · {formatClock(item.at)}</span>
                </div>
                {item.body ? <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-text">{item.body}</p> : null}
                {item.mediaUrl ? (kind === "post" || kind === "group" || (kind === "story" && !item.isVideo)
                  ? <img src={item.mediaUrl} alt="" loading="lazy" className="mt-2 max-h-[240px] rounded-xl object-contain" />
                  : kind === "video" || kind === "story"
                    ? <video src={item.mediaUrl} controls preload="metadata" className="mt-2 max-h-[240px] w-full rounded-xl bg-bg" />
                    : <audio src={item.mediaUrl} controls preload="none" className="mt-2 h-10 w-full max-w-[360px]" />) : null}
                <div className="mt-3">
                  <button disabled={busy === item.id} onClick={() => { if (kind === "story") setAsking(item); else void remove(item); }} className={cn("inline-flex h-9 items-center gap-1.5 rounded-xl border border-danger px-3 text-xs font-semibold disabled:opacity-50", confirm === item.id ? "bg-danger text-bg" : "text-danger hover:bg-surface-2")}><Trash2 size={14} />{t(confirm === item.id ? "admin.confirm" : "post.delete")}</button>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      ) : <Card className="p-8 text-center text-sm text-muted">{t("admin.emptyContent")}</Card>}
      {asking ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[color-mix(in_srgb,var(--bg)_80%,transparent)] p-4" onClick={() => { if (!busy) setAsking(null); }}>
          <div role="alertdialog" aria-modal="true" aria-labelledby="story-delete-title" aria-describedby="story-delete-text" onClick={(event) => event.stopPropagation()} className="w-full max-w-sm rounded-card border border-border bg-surface p-5 shadow-xl">
            <p id="story-delete-title" className="text-base font-semibold text-text">{w.title}</p>
            <p id="story-delete-text" className="mt-1.5 text-sm text-muted">{asking.ownerName ? `${asking.ownerName} · ` : ""}{w.text}</p>
            <div className="mt-5 flex justify-end gap-2">
              <button autoFocus disabled={busy === asking.id} onClick={() => setAsking(null)} className="h-10 rounded-xl border border-border px-4 text-sm font-semibold text-text hover:bg-surface-2 disabled:opacity-50">{t("common.cancel")}</button>
              <button disabled={busy === asking.id} onClick={() => void removeStory(asking)} className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-danger bg-danger px-4 text-sm font-semibold text-bg disabled:opacity-50"><Trash2 size={15} />{w.yes}</button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
