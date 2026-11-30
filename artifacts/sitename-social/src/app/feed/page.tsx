"use client";
import { useState } from "react";
import { usePosts } from "@/components/feed/usePosts";
import { useProfile } from "@/components/profile/useProfile";
import { useFriends } from "@/components/friends/useFriends";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/i18n/useTranslation";
import { StoriesBar } from "@/components/feed/StoriesBar";
import { PostComposer } from "@/components/feed/PostComposer";
import { PostCard } from "@/components/feed/PostCard";
import { Card } from "@/components/ui/Card";
import { NeonHome } from "@/components/feed/NeonHome";
import { SiteStats } from "@/components/feed/SiteStats";
import { FeedExtra } from "@/components/feed/FeedExtra";
import { HomeSideCards } from "@/components/feed/HomeSideCards";
import { BirthdayReminder } from "@/components/feed/BirthdayReminder";

export default function FeedPage() {
  const { t } = useTranslation();
  const { feed } = usePosts();
  const { user } = useProfile();
  const { friends } = useFriends();
  const [tab, setTab] = useState<"forYou" | "following">("forYou");
  const posts = tab === "following" ? feed.filter((post) => post.mine || friends.some((item) => item.user.id === post.author.id)) : feed;
  const tabClass = (active: boolean) => cn("relative px-3 py-3 text-xs", active ? "font-semibold text-accent" : "font-medium text-muted hover:text-text");
  const body = <div className="mx-auto min-w-0 max-w-[620px] flex-1 xl:mx-0 min-[1680px]:max-w-none">
    {/* Stories first (right under the search), then the banner and the games. */}
    <StoriesBar />
    <NeonHome name={user.name ? user.name.split(" ")[0] : ""} />
    {/* On a phone / narrow screen the right-column cards stand here, under the games. */}
    <HomeSideCards className="mb-4 xl:hidden" />
    <BirthdayReminder />
    <PostComposer />
    <div className="mb-3 flex items-center gap-1 border-b border-border px-1">
      <button onClick={() => setTab("forYou")} aria-pressed={tab === "forYou"} className={tabClass(tab === "forYou")}>{t("feed.forYou")}{tab === "forYou" ? <span className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-accent" /> : null}</button>
      <button onClick={() => setTab("following")} aria-pressed={tab === "following"} className={tabClass(tab === "following")}>{t("feed.following")}{tab === "following" ? <span className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-accent" /> : null}</button>
    </div>
    {posts.length ? posts.map((post) => <PostCard key={post.id} post={post} />) : <Card className="p-8 text-center text-sm text-muted">{t("profile.noPosts")}</Card>}
  </div>;
  return <div className="flex items-start gap-5 min-[1680px]:gap-6">{body}<SiteStats /><FeedExtra /></div>;
}
