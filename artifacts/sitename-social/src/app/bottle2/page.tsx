"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { GameWindow } from "@/components/bottle2/GameWindow";
import { bottle2Can, bottle2UseInvite } from "@/lib/bottle2Sync";
import { supabase } from "@/lib/supabase";
import { useTranslation } from "@/i18n/useTranslation";

// Butulka v2 (paket-PE): a full copy of the old game on its own database (bottle2_*), with its own hearts.
// Not in the games list yet: only the owner, the testers in bottle2_testers and, for 1 hour, those who open an invite link
// (/bottle2?davet=CODE, paket-SD) can play.
// The page is not translated by the browser: the game rewrites its texts many times a second.
export default function Bottle2Page() {
  const router = useRouter();
  const { locale } = useTranslation();
  const demo = !supabase;
  const [can, setCan] = useState<boolean | null>(demo ? true : null);
  // why the game is closed for an invite link: not signed in, or the link is over
  const [invite, setInvite] = useState<"login" | "expired" | null>(null);
  // not signed in (and no invite link): the game is open to every signed-in user, so ask to sign in
  const [guest, setGuest] = useState(false);
  useEffect(() => {
    if (demo || !supabase) return;
    const client = supabase;
    const code = new URLSearchParams(window.location.search).get("davet");
    void (async () => {
      if (!code) {
        const { data } = await client.auth.getSession();
        if (!data.session) { setGuest(true); setCan(false); return; }
      }
      if (code) {
        const { data } = await client.auth.getSession();
        if (!data.session) { setInvite("login"); setCan(false); return; }
        const used = await bottle2UseInvite(code);
        if (used?.error === "expired") setInvite("expired");
      }
      const ok = await bottle2Can();
      setCan(ok === true);
    })();
  }, [demo]);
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
  if (!can && guest) {
    return (
      <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-3 bg-[#120B24] px-4 text-center text-white">
        <p className="text-lg font-semibold">{(locale === "az" ? "Butulka Global" : locale === "ru" ? "Бутылочка Global" : locale === "tr" ? "Şişe Global" : locale === "ka" ? "ბოთლი Global" : "Bottle Global")}</p>
        <p className="max-w-sm text-sm text-white/80">{(locale === "az" ? "Oynamaq üçün əvvəl sayta daxil olun." : locale === "ru" ? "Чтобы играть, сначала войдите на сайт." : locale === "tr" ? "Oynamak için önce siteye giriş yapın." : locale === "ka" ? "სათამაშოდ ჯერ შედი საიტზე." : "Sign in to play.")}</p>
        <div className="flex gap-2">
          <button onClick={() => router.push("/login")} className="rounded-lg bg-[#7C3AED] px-4 py-2 font-semibold">{(locale === "az" ? "Daxil ol" : locale === "ru" ? "Войти" : locale === "tr" ? "Giriş yap" : locale === "ka" ? "შესვლა" : "Sign in")}</button>
          <button onClick={() => router.push("/register")} className="rounded-lg border border-white/40 px-4 py-2 font-semibold">{(locale === "az" ? "Qeydiyyat" : locale === "ru" ? "Регистрация" : locale === "tr" ? "Kayıt ol" : locale === "ka" ? "რეგისტრაცია" : "Sign up")}</button>
        </div>
      </div>
    );
  }
  if (!can) {
    return (
      <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-3 bg-[#120B24] px-4 text-center text-white">
        <p className="text-lg font-semibold">{locale === "az" ? "Butulka v2 hələ hazırlanır" : locale === "ka" ? "ბოთლი v2 ჯერ მზადდება" : "Bottle v2 is not ready yet"}</p>
        {invite === "login" ? <p className="max-w-sm text-sm text-white/80">{locale === "az" ? "Dəvət linki ilə oynamaq üçün əvvəl sayta daxil olun, sonra linki yenidən açın." : locale === "ka" ? "მოსაწვევი ბმულით სათამაშოდ ჯერ შედი საიტზე, შემდეგ ბმული ხელახლა გახსენი." : "To play with the invite link, sign in first, then open the link again."}</p> : null}
        {invite === "expired" ? <p className="max-w-sm text-sm text-white/80">{locale === "az" ? "Bu dəvət linkinin vaxtı bitib." : locale === "ka" ? "ამ მოსაწვევი ბმულის ვადა ამოიწურა." : "This invite link has expired."}</p> : null}
        <button onClick={exit} className="rounded-lg bg-[#7C3AED] px-4 py-2 font-semibold">{locale === "az" ? "Oyunlara qayıt" : locale === "ka" ? "თამაშებში დაბრუნება" : "Back to games"}</button>
      </div>
    );
  }
  return <div translate="no" className="notranslate"><GameWindow startFull onClose={exit} /></div>;
}
