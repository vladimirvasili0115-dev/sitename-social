"use client";

import { useEffect, useState } from "react";
import { contactHref, getSkullContact, setSkullContact } from "@/lib/skullContact";

const DEMO_KEY = "skull-contact-demo";
const MAX = 120;

// The "!" menu on the skull account's card (@robot2_d68b): only "Adminlə əlaqə", the contact line under it and "Profilə keçid et".
// The account itself and the site owner can write the contact line right here. In the local demo it is kept in localStorage.
export function SkullContactMenu({ locale, demo, canEdit, onProfile, onContact, onClose }: { locale: string; demo: boolean; canEdit: boolean; onProfile: () => void; onContact: (() => void) | null; onClose: () => void }) {
  const L = (az: string, ka: string, ru: string, en: string) => (locale === "az" ? az : locale === "ka" ? ka : locale === "ru" ? ru : en);
  const [link, setLink] = useState("");
  const [draft, setDraft] = useState("");
  const [note, setNote] = useState("");
  useEffect(() => {
    let alive = true;
    const load = demo ? Promise.resolve(window.localStorage.getItem(DEMO_KEY) ?? "") : getSkullContact();
    void load.then((value) => { if (alive) { setLink(value); setDraft(value); } });
    return () => { alive = false; };
  }, [demo]);
  async function save() {
    const value = draft.trim().slice(0, MAX);
    const ok = demo ? (window.localStorage.setItem(DEMO_KEY, value), true) : await setSkullContact(value);
    if (ok) setLink(value);
    setNote(ok ? L("Saxlandı", "შენახულია", "Сохранено", "Saved") : L("Alınmadı", "ვერ შეინახა", "Не удалось", "Failed"));
  }
  const href = contactHref(link);
  const item = "block w-full px-3 py-2 text-left hover:bg-black/5";
  return (
    <div role="menu" className="absolute bottom-9 right-1.5 z-10 w-56 overflow-hidden rounded-lg bg-white py-1 text-left text-xs font-semibold text-[#1F2937] shadow-xl">
      {onContact ? <button role="menuitem" onClick={() => { onClose(); onContact(); }} className={item}>{L("Adminlə əlaqə", "ადმინთან კავშირი", "Связь с админом", "Contact admin")}</button> : <p className="px-3 pt-2 text-[#6B7280]">{L("Adminlə əlaqə", "ადმინთან კავშირი", "Связь с админом", "Contact admin")}</p>}
      <div className="px-3 pb-2">
        {canEdit ? (
          <form onSubmit={(event) => { event.preventDefault(); void save(); }} className="flex flex-col gap-1">
            <input value={draft} onChange={(event) => { setDraft(event.target.value); setNote(""); }} maxLength={MAX} placeholder={L("Link yaz, məs. tiktok.az/eadmin", "ბმული, მაგ. tiktok.az/eadmin", "Ссылка, напр. tiktok.az/eadmin", "Link, e.g. tiktok.az/eadmin")} className="w-full rounded border border-[#D1D5DB] bg-white px-2 py-1 text-[#1F2937] text-[12px] font-normal outline-none focus:border-[#1D9BF0]" />
            <div className="flex items-center gap-2">
              <button type="submit" className="rounded bg-[#1D9BF0] px-2 py-1 text-[11px] font-bold text-white active:brightness-90">{L("Saxla", "შენახვა", "Сохранить", "Save")}</button>
              {note ? <span className="text-[11px] font-normal text-[#6B7280]">{note}</span> : null}
            </div>
            {link ? <span className="text-[10px] font-normal text-[#9CA3AF]">{L("Hamı belə görür:", "ყველა ასე ხედავს:", "Все видят так:", "Everybody sees:")}</span> : null}
            {link ? href ? <a href={href} target="_blank" rel="noopener noreferrer nofollow" className="block break-all text-[12px] font-normal text-[#1D9BF0] underline">{link}</a> : <p className="break-all text-[12px] font-normal text-[#4B5563]">{link}</p> : null}
          </form>
        ) : link ? (
          href ? <a href={href} target="_blank" rel="noopener noreferrer nofollow" className="block break-all text-[12px] font-normal text-[#1D9BF0] underline">{link}</a> : <p className="break-all text-[12px] font-normal text-[#4B5563]">{link}</p>
        ) : null}
      </div>
      <button role="menuitem" onClick={() => { onClose(); onProfile(); }} className={`${item} border-t border-[#F2F2F2]`}>{L("Onlayn çat", "ონლაინ ჩატი", "Онлайн-чат", "Online chat")}</button>
    </div>
  );
}
