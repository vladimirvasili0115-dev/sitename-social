"use client";
import { useState, type FormEvent } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut, Mail, Search } from "lucide-react";
import { LogoMark } from "@/components/ui/LogoMark";
import { Wordmark } from "@/components/ui/Logo";
import { useTranslation } from "@/i18n/useTranslation";
import { Avatar } from "@/components/ui/Avatar";
import { IconButton } from "@/components/ui/IconButton";
import { useAuth } from "@/components/auth/AuthProvider";
import { useProfile } from "@/components/profile/useProfile";
import { NotificationBell } from "@/components/notifications/NotificationBell";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { useNavBadges } from "./useNavBadges";
import { wideLayout } from "./wide";
import { newestUnreadChat, openChatFromBadge } from "@/lib/messagesSync";
import { SiteMusicPill, useSiteMusic } from "@/components/music/siteMusic";

export function Header() {
  const { t } = useTranslation();
  const { signOut } = useAuth();
  const router = useRouter();
  // Wide computer screens: the page is wider (1640 px), so the top bar follows it.
  const onFeed = wideLayout(usePathname());
  const [query, setQuery] = useState("");
  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (query.trim()) router.push(`/search?q=${encodeURIComponent(query.trim())}`);
  }
  const { user } = useProfile();
  const unreadMessages = useNavBadges()["/messages"];
  const musicOn = Boolean(useSiteMusic().now);
  return (
    <header className="sticky top-0 z-40 bg-bg/95 pt-[env(safe-area-inset-top)] backdrop-blur">
      <div className={`relative mx-auto flex h-[72px] max-w-[1160px] items-center gap-2 px-4 sm:gap-5 md:px-6${onFeed ? " min-[1680px]:max-w-[1640px]" : ""}`}>
        {/* The logo: on a computer it stands at the top of the left menu card instead, so here it is shown on phones / narrow screens only. */}
        <Link href="/feed" className="flex min-w-0 items-center gap-2.5 lg:hidden">
          <LogoMark className="h-9 w-9 shrink-0 drop-shadow-[0_2px_6px_rgba(255,77,141,0.35)]" />
          <Wordmark className={musicOn ? "max-sm:hidden" : ""} />
        </Link>
        {/* Search: its own framed box; on a computer it starts above the page content, not above the left menu (menu 220 px + 24 px gap). */}
        <form onSubmit={handleSearch} role="search" className={`hidden h-11 max-w-[420px] flex-1 items-center gap-2.5 rounded-2xl border border-border bg-surface px-4 text-muted shadow-sm focus-within:border-accent md:flex lg:ml-[244px]${onFeed ? " min-[1680px]:ml-[274px] min-[1680px]:max-w-[560px]" : ""}`}>
          <Search size={16} />
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} aria-label={t("header.search")} className="w-full bg-transparent text-sm text-text outline-none placeholder:text-muted" placeholder={t("header.search")} />
        </form>
        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <SiteMusicPill />
          <Link href="/feed" className="hidden rounded-lg px-3 py-2 text-sm font-medium text-accent hover:bg-surface-2 lg:block">{t("nav.feed")}</Link>
          <Link href={unreadMessages && newestUnreadChat() ? `/messages?u=${newestUnreadChat()}` : "/messages"} onClick={() => { openChatFromBadge(); }} aria-label={t("header.messages")} className="relative hidden rounded-full p-2.5 text-muted hover:bg-surface-2 hover:text-text sm:flex"><Mail size={18} />{unreadMessages ? <span className="absolute right-0.5 top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-danger px-1 text-[10px] font-bold tabular-nums text-white">{unreadMessages}</span> : null}</Link>
          <NotificationBell />
          <Link href="/profile" aria-label={t("header.profile")} className="flex items-center gap-2 rounded-xl py-1 hover:bg-surface-2 md:border-l md:border-border md:pl-3 md:pr-2">
            <Avatar user={user} size="sm" />
            <span className="hidden max-w-[92px] truncate text-sm font-medium md:block">{user.name.split(" ")[0]}</span>
          </Link>
          <LanguageSwitcher />
          <IconButton aria-label={t("auth.logout")} title={t("auth.logout")} onClick={() => void signOut()}><LogOut size={18} /></IconButton>
        </div>
      </div>
    </header>
  );
}

// Phones / narrow screens: the search box stands under the top bar in its own frame (on a computer it is in the top bar).
// It is not sticky: it scrolls away with the page, so it does not take space from the screen while reading.
export function MobileSearch() {
  const { t } = useTranslation();
  const router = useRouter();
  const [query, setQuery] = useState("");
  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (query.trim()) router.push(`/search?q=${encodeURIComponent(query.trim())}`);
  }
  return (
    <div className="px-4 pt-3 md:hidden">
      <form onSubmit={handleSearch} role="search" className="flex h-11 items-center gap-2.5 rounded-2xl border border-border bg-surface px-4 text-muted shadow-sm focus-within:border-accent">
        <Search size={16} />
        <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} aria-label={t("header.search")} className="w-full bg-transparent text-sm text-text outline-none placeholder:text-muted" placeholder={t("header.search")} />
      </form>
    </div>
  );
}
