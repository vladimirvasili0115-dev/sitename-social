"use client";
import Link from "next/link";
import { useState } from "react";
import type { Game } from "@/types";
import { games } from "@/data/games";
import { useTranslation } from "@/i18n/useTranslation";
import type { TranslationKey } from "@/i18n/LanguageProvider";
import { Card } from "@/components/ui/Card";
import { BottleCover } from "@/components/bottle/BottleArt";
import { GameWindow } from "@/components/bottle/GameWindow";
import { FlagArt } from "@/components/bottle2/TableFlag";

// The game picture: put your own picture at public/games/bottle.png and it is shown here (any size; it is fitted into the square).
// Without that file the drawn picture is used.
function BottleTile() {
  const [own, setOwn] = useState(true);
  return own ? <img src="/games/bottle.png" alt="" onError={() => setOwn(false)} className="h-full w-full object-cover" /> : <BottleCover className="h-full w-full" />;
}

// "Spin the Bottle Global" picture: the bottle picture, a row of square country flags on top that light up one after
// another, and the purple "Global" badge below (no video).
const GLOBAL_FLAGS = ["tr", "ru", "ge", "tj", "uz"];
function GlobalBottleIcon() {
  return (
    <span className="relative block h-full w-full">
      <style>{"@keyframes gflag{0%,100%{opacity:.55;transform:scale(.92);box-shadow:0 1px 3px rgba(0,0,0,.4)}50%{opacity:1;transform:scale(1.08);box-shadow:0 0 8px 2px rgba(255,236,150,.95)}}@media (prefers-reduced-motion: reduce){.gflag{animation:none!important;opacity:1!important}}"}</style>
      <BottleTile />
      <span className="absolute left-[4%] right-[4%] top-[5%] flex justify-between">
        {GLOBAL_FLAGS.map((code, i) => <span key={code} className="gflag block aspect-square w-[18%] overflow-hidden rounded-[3px] border-[1.5px] border-white bg-white" style={{ animation: `gflag 1.6s ease-in-out ${i * 0.32}s infinite` }}><FlagArt code={code} className="h-full w-full object-cover" /></span>)}
      </span>
      <span className="absolute bottom-[5%] left-1/2 -translate-x-1/2 rounded-full bg-[#7C3AED] px-2 py-0.5 text-[10px] font-black text-white shadow">Global</span>
    </span>
  );
}
const globalText: Record<string, string> = {
  az: "Türkiyə, Rusiya, Gürcüstan, Tacikistan və Özbəkistandan oyunçularla butulka fırlat!",
  tr: "Türkiye, Rusya, Gürcistan, Tacikistan ve Özbekistan oyuncularıyla şişe çevir!",
  ru: "Крути бутылочку с игроками из Турции, России, Грузии, Таджикистана и Узбекистана!",
  ka: "დაატრიალე ბოთლი თურქეთის, რუსეთის, საქართველოს, ტაჯიკეთისა და უზბეკეთის მოთამაშეებთან!",
  en: "Spin the bottle with players from Turkey, Russia, Georgia, Tajikistan and Uzbekistan!",
};

// Domino picture: public/games/domino-ravetill-v2.png (the Canva logo), otherwise a drawn neon tile.
function DominoIcon() {
  const [own, setOwn] = useState(true);
  return own ? <img src="/games/domino-ravetill-v2.png" alt="" onError={() => setOwn(false)} className="h-full w-full object-cover" /> : (
    <span className="flex h-full w-full items-center justify-center bg-[radial-gradient(circle_at_50%_40%,#1d3bb0,#110726)]">
      <span className="flex h-[62px] w-[31px] flex-col rounded-md bg-[linear-gradient(145deg,#fffdf4,#e4dbc0)] p-[3px] shadow-[0_0_14px_#6d5bff]">
        <span className="grid flex-1 place-items-center"><span className="h-[6px] w-[6px] rounded-full bg-red-700" /></span>
        <span className="mx-1 h-px bg-[#8a7a4a]" />
        <span className="grid flex-1 grid-cols-2 place-items-center"><span className="h-[5px] w-[5px] rounded-full bg-black" /><span className="h-[5px] w-[5px] rounded-full bg-black" /><span className="h-[5px] w-[5px] rounded-full bg-black" /><span className="h-[5px] w-[5px] rounded-full bg-black" /></span>
      </span>
    </span>
  );
}

// Emoji tiles stand in for game covers until each game has its own artwork.
const tiles: Record<string, { emoji: string; from: string; to: string; text: TranslationKey }> = {
  nard: { emoji: "🎲", from: "#8B4A1F", to: "#D99A4E", text: "games.descNard" },
  domino: { emoji: "🁫", from: "#1F2937", to: "#4B5563", text: "games.descDomino" },
  durak: { emoji: "🃏", from: "#7F1D1D", to: "#DC2626", text: "games.descDurak" },
  chess: { emoji: "♞", from: "#111827", to: "#6B7280", text: "games.descChess" },
  loto: { emoji: "🎱", from: "#065F46", to: "#10B981", text: "games.descLoto" },
  words: { emoji: "🔤", from: "#1E3A8A", to: "#3B82F6", text: "games.descWords" },
  quiz: { emoji: "💡", from: "#4C1D95", to: "#8B5CF6", text: "games.descQuiz" },
  poker: { emoji: "♠️", from: "#064E3B", to: "#047857", text: "games.descPoker" },
};
const row = "flex w-full items-center gap-4 rounded-2xl p-2.5 text-left";
const icon = "flex h-[88px] w-[88px] shrink-0 items-center justify-center overflow-hidden rounded-[22px] shadow-md sm:h-24 sm:w-24";

export default function GamesPage() {
  const { t, locale } = useTranslation();
  const mafiaText = locale === "az" ? "Gecə düşür, mafiya kimdir? Səsli və yazışmalı masalar." : "Night falls. Who is the mafia? Voice and text tables.";
  const [playing, setPlaying] = useState(false);
  const soon = (game: Game) => {
    const tile = tiles[game.id];
    return (
      <li key={game.id}>
        <div className={row}>
          <span aria-hidden="true" className={`${icon} text-[44px]`} style={{ background: `linear-gradient(135deg, ${tile?.from ?? "#1F2937"}, ${tile?.to ?? "#4B5563"})` }}>{tile?.emoji ?? "🎮"}</span>
          <span className="min-w-0 flex-1">
            <span className="flex flex-wrap items-center gap-2"><span className="text-base font-bold text-text">{game.name}</span><span className="rounded-full border border-border px-2 py-0.5 text-[10px] font-semibold text-muted">{t("common.soon")}</span></span>
            <span className="mt-1 block text-[13px] leading-5 text-muted">{tile ? t(tile.text) : ""}</span>
          </span>
        </div>
      </li>
    );
  };
  return (
    <div className="w-full">
      <Card className="p-3 sm:p-4">
        <h1 className="mb-3 px-2 pt-1 text-[22px] font-bold tracking-[-0.03em]">{t("nav.games")}</h1>
        <ul className="space-y-1">
          <li>
            <button onClick={() => setPlaying(true)} className={`${row} bg-surface-2 hover:brightness-110`}>
              <span aria-hidden="true" className={icon}><BottleTile /></span>
              <span className="min-w-0 flex-1">
                <span className="block text-base font-bold text-text">{t("bottle.title")}</span>
                <span className="mt-1 block text-[13px] leading-5 text-muted">{t("games.descBottle")}</span>
              </span>
              <span className="hidden shrink-0 rounded-full bg-accent px-4 py-2 text-xs font-bold text-bg sm:block">{t("games.play")}</span>
            </button>
          </li>
          <li>
            <Link href="/bottle2" className={`${row} bg-surface-2 hover:brightness-110`}>
              <span aria-hidden="true" className={icon}><GlobalBottleIcon /></span>
              <span className="min-w-0 flex-1">
                <span className="block text-base font-bold text-text">Spin the Bottle Global</span>
                <span className="mt-1 block text-[13px] leading-5 text-muted">{globalText[locale] ?? globalText.en}</span>
              </span>
              <span className="hidden shrink-0 rounded-full bg-accent px-4 py-2 text-xs font-bold text-bg sm:block">{t("games.play")}</span>
            </Link>
          </li>
          <li>
            <Link href="/mafia" className={`${row} bg-surface-2 hover:brightness-110`}>
              <span aria-hidden="true" className={icon}><img src="/games/mafia.png" alt="" className="h-full w-full object-cover" /></span>
              <span className="min-w-0 flex-1">
                <span className="block text-base font-bold text-text">{locale === "az" ? "Mafiya" : "Mafia"}</span>
                <span className="mt-1 block text-[13px] leading-5 text-muted">{mafiaText}</span>
              </span>
              <span className="hidden shrink-0 rounded-full bg-accent px-4 py-2 text-xs font-bold text-bg sm:block">{t("games.play")}</span>
            </Link>
          </li>
          <li>
            <Link href="/domino" className={`${row} bg-surface-2 hover:brightness-110`}>
              <span aria-hidden="true" className={icon}><DominoIcon /></span>
              <span className="min-w-0 flex-1">
                <span className="block text-base font-bold text-text">Domino</span>
                <span className="mt-1 block text-[13px] leading-5 text-muted">{locale === "az" ? "101 və Telefon 365. 2-4 nəfər, komanda ilə, reytinq və medallar." : "101 and Phone 365. 2-4 players, teams, rating and medals."}</span>
              </span>
              <span className="hidden shrink-0 rounded-full bg-accent px-4 py-2 text-xs font-bold text-bg sm:block">{t("games.play")}</span>
            </Link>
          </li>
          {games.filter((game) => game.id !== "domino").map(soon)}
        </ul>
      </Card>
      {playing ? <GameWindow onClose={() => setPlaying(false)} /> : null}
    </div>
  );
}
