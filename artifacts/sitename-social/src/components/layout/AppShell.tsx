"use client";
import { useEffect, useRef, useSyncExternalStore, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { isAuthRoute, isPublicRoute } from "@/lib/auth";
import { useAuth } from "@/components/auth/AuthProvider";
import { useSettings } from "@/components/settings/useSettings";
import { Header, MobileSearch } from "./Header";
import { Sidebar } from "./Sidebar";
import { MobileNav } from "./MobileNav";
import { Footer } from "./Footer";
import { wideLayout } from "./wide";
import { FlashNotice } from "./FlashNotice";
import { SiteNotice } from "./SiteNotice";
import { BannedScreen } from "./BannedScreen";
import { banStore } from "@/lib/banSync";
import { ReportHost } from "@/components/report/ReportHost";
import { SiteMusicHost } from "@/components/music/siteMusic";
import { CallHost } from "@/components/calls/CallHost";
import { ReelsHost } from "@/components/reels/ReelsHost";
import { startCallService, updateCallSelf } from "@/lib/callSync";
import { useProfile } from "@/components/profile/useProfile";
import { PushPrompt } from "./PushPrompt";

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, ready } = useAuth();
  const authRoute = isAuthRoute(pathname);
  const hadUser = useRef(false);
  const publicRoute = isPublicRoute(pathname);
  // On a phone the site footer (SAYT / ƏYLƏNCƏ / HESAB / MƏLUMAT) is shown on the feed (Lent) page only; on a computer it stays everywhere.
  const onFeed = pathname.replace(/\/+$/, "") === "/feed";
  const wide = wideLayout(pathname);
  const { settings } = useSettings();
  const ban = useSyncExternalStore(banStore.subscribe, banStore.get, banStore.getServer);
  // Calls: listen for incoming calls on every page while signed in.
  const profile = useProfile().user;
  const accountId = user?.id;
  useEffect(() => { if (!accountId) return; return startCallService({ id: accountId, name: profile.name, avatar: profile.avatar }); }, [accountId]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (accountId) updateCallSelf({ id: accountId, name: profile.name, avatar: profile.avatar }); }, [accountId, profile.name, profile.avatar]);

  useEffect(() => {
    document.documentElement.dataset.theme = settings.theme;
  }, [settings.theme]);
  // An invite link (?ref=<user id>) is remembered until the new player opens the bottle game.
  useEffect(() => {
    const ref = new URLSearchParams(window.location.search).get("ref");
    if (ref && /^[0-9a-f-]{36}$/i.test(ref)) { try { window.localStorage.setItem("sitename-ref", ref); } catch { /* storage is blocked */ } }
  }, []);

  useEffect(() => {
    if (!ready || publicRoute) return;
    // "why=session" marks a login that was lost while the site was open (helps tell apart sign-in problems on one device).
    if (!user && !authRoute) router.replace(hadUser.current ? "/login?why=session" : "/login");
    if (user) hadUser.current = true;
    if (user && authRoute) router.replace("/feed");
  }, [ready, user, authRoute, publicRoute, router]);

  if (authRoute || publicRoute) return <>{children}</>;
  if (!ready || !user) return <div className="min-h-[100dvh] bg-bg" />;
  if (ban) return <BannedScreen ban={ban} />;

  return <div className="isolate min-h-[100dvh] bg-bg text-text">
    {/* Wide computer screens (every page but the games): soft coloured lights on the empty sides. */}
    {wide ? <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 hidden overflow-hidden min-[1680px]:block">
      <span className="absolute -left-40 top-32 h-[520px] w-[520px] rounded-full bg-[#ff3b5c] opacity-[0.22] blur-[110px]" />
      <span className="absolute -right-44 -top-20 h-[560px] w-[560px] rounded-full bg-[#14B8A6] opacity-[0.22] blur-[110px]" />
      <span className="absolute -bottom-32 -right-32 h-[420px] w-[420px] rounded-full bg-[#8b5cf6] opacity-[0.22] blur-[110px]" />
      <span className="absolute -bottom-36 -left-24 h-[380px] w-[380px] rounded-full bg-[#f59e0b] opacity-[0.12] blur-[110px]" />
    </div> : null}
    <Header />
    <MobileSearch />
    <SiteNotice />
    <div className={`mx-auto flex min-h-[calc(100dvh-72px)] max-w-[1160px] items-start gap-6 px-4 pt-6 md:px-6${onFeed ? "" : " pb-24 lg:pb-0"}${wide ? " min-[1680px]:max-w-[1640px]" : ""}`}>
      <Sidebar />
      <main className="min-w-0 flex-1">{children}</main>
    </div>
    <div className={onFeed ? undefined : "hidden lg:block"}><Footer /></div>
    <MobileNav />
    <FlashNotice />
    <PushPrompt />
    <ReportHost />
    <SiteMusicHost />
    <CallHost />
    <ReelsHost />
  </div>;
}
