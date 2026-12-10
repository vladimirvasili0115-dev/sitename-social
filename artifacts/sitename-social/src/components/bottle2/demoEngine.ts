import type { Bottle2Chat, Bottle2Seat, Bottle2State } from "@/lib/bottle2Sync";
import { giftById } from "./gifts2";

// Demo table for the local preview (no database): computer players follow the same rules as the server (paket-PA).
const BOTS = ["Leyla", "Rəşad", "Nigar", "Samir", "Aysel", "Kamran", "Günay"];
const LINES = ["Salam hamıya 👋", "Kim fırladır?", "😂😂", "Gecəniz xeyrə 🌙", "Haralısınız?", "🌹"];

export type Engine = {
  sync: (after: number) => Promise<Bottle2State | null>;
  spin: () => Promise<boolean | null>;
  answer: (kiss: boolean) => Promise<boolean | null>;
  say: (text: string) => Promise<boolean | null>;
  gift: (to: string[], gift: string) => Promise<{ hearts?: number; sent?: number; error?: "bad" | "gone" | "hearts" } | null>;
  leave: () => Promise<null>;
  testHearts?: () => Promise<number | null>;
};

export function demoEngine(myName: string): Engine {
  const me = "me";
  const seats: Bottle2Seat[] = [{ seat: 0, id: me, name: myName, avatar: null }, ...BOTS.map((name, n) => ({ seat: n + 1, id: `bot${n}`, name, avatar: null }))];
  const nameOf = (id: string | null) => seats.find((seat) => seat.id === id)?.name ?? null;
  const chat: Bottle2Chat[] = [];
  let nextId = 1;
  let hearts = 100;
  let phase: "waiting" | "spinning" | "choice" = "waiting";
  let phaseAt = Date.now();
  let turn: string = "bot0";
  let target: string | null = null;
  let spinnerAnswer: boolean | null = null;
  let targetAnswer: boolean | null = null;
  let round = 0;
  let botWait = 2000 + Math.random() * 2000;
  const push = (from: string | null, to: string | null, kind: Bottle2Chat["kind"], body: string | null) =>
    chat.push({ id: nextId++, from, to, kind, body, at: Date.now(), from_name: nameOf(from), to_name: nameOf(to) });
  push(me, null, "join", null);
  const spinDo = () => {
    const others = seats.filter((seat) => seat.id !== turn);
    target = others[Math.floor(Math.random() * others.length)].id;
    phase = "spinning"; phaseAt = Date.now(); spinnerAnswer = null; targetAnswer = null;
  };
  const tick = () => {
    const now = Date.now();
    if (phase === "waiting") {
      if ((turn !== me && now - phaseAt > botWait) || now - phaseAt > 20000) spinDo();
    } else if (phase === "spinning") {
      if (now - phaseAt > 3500) { phase = "choice"; phaseAt = now; }
    } else {
      // Computer players answer after 1–3 seconds, mostly "yes".
      const botAnswer = () => Math.random() < 0.75;
      if (turn !== me && spinnerAnswer === null && now - phaseAt > 1000 + (round % 3) * 700) spinnerAnswer = botAnswer();
      if (target !== me && targetAnswer === null && now - phaseAt > 1500 + (round % 2) * 900) targetAnswer = botAnswer();
      if ((spinnerAnswer !== null && targetAnswer !== null) || now - phaseAt > 12000) {
        push(turn, target, "kiss", spinnerAnswer && targetAnswer ? "yes" : "no");
        turn = target ?? turn; target = null; phase = "waiting"; phaseAt = now; spinnerAnswer = null; targetAnswer = null; round++;
        botWait = 2000 + Math.random() * 2000;
        if (Math.random() < 0.3) { const bot = seats[1 + Math.floor(Math.random() * BOTS.length)]; push(bot.id, null, "text", LINES[round % LINES.length]); }
        if (Math.random() < 0.2) { const a = seats[1 + (round % BOTS.length)], b = seats[(round * 3) % seats.length]; if (a.id !== b.id) push(a.id, b.id, "gift", ["1f339", "1f36d", "1f377", "1f381"][round % 4]); }
      }
    }
  };
  const state = (after: number): Bottle2State => ({
    table: 1, me, now: Date.now(), hearts, phase, phase_at: phaseAt, round, turn, target, spinner_answer: spinnerAnswer, target_answer: targetAnswer,
    seats: seats.map((seat) => ({ ...seat })), chat: chat.filter((line) => line.id > after).slice(-60),
  });
  return {
    sync: async (after) => { tick(); return state(after); },
    spin: async () => { if (turn !== me || phase !== "waiting") return false; spinDo(); return true; },
    answer: async (kiss) => {
      if (phase !== "choice") return false;
      if (turn === me && spinnerAnswer === null) spinnerAnswer = kiss; else if (target === me && targetAnswer === null) targetAnswer = kiss; else return false;
      tick(); return true;
    },
    say: async (text) => { const body = text.trim(); if (!body || body.length > 300) return false; push(me, null, "text", body); return true; },
    gift: async (to, id) => {
      const gift = giftById(id);
      const list = [...new Set(to)].filter((who) => who !== me && seats.some((seat) => seat.id === who));
      if (!gift) return { error: "bad" };
      if (!list.length) return { error: "gone" };
      if (hearts < gift.price * list.length) return { error: "hearts" };
      hearts -= gift.price * list.length;
      list.forEach((who) => push(me, who, "gift", id));
      return { hearts, sent: list.length };
    },
    leave: async () => null,
    testHearts: async () => { hearts += 1000; return hearts; },
  };
}
