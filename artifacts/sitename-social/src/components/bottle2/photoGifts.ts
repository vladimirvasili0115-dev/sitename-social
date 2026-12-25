import { useCallback, useLayoutEffect, useRef, useState } from "react";

// The gifts that sit on the players' photos (zip 1243; "apart" is on for everybody online since zip 1245).
// apart = false: a plain React state, exactly as before (every landing redraws the whole game).
// apart = true: the list lives outside the game's state. The canvas layer is told about every change at once (changed), and the game
// itself is redrawn only when needsGame says that something drawn by the game (not by the canvas) is different.
export type PhotoLists<T> = Record<string, T[]>;
export type PhotoHooks<T> = { needsGame: (before: T[], after: T[]) => boolean; changed: (value: PhotoLists<T>) => void };
type Next<T> = PhotoLists<T> | ((value: PhotoLists<T>) => PhotoLists<T>);
const NONE: never[] = [];

export function usePhotoGifts<T>(apart: boolean, initial: PhotoLists<T>) {
  const [state, setState] = useState<PhotoLists<T>>(initial);
  const [, setRedraws] = useState(0);
  const live = useRef(state);
  const seen = useRef(state);
  const on = useRef(false);
  const redrawn = useRef(false); // set when a change had to redraw the game; the landing code reads and clears it
  const hooks = useRef<PhotoHooks<T>>({ needsGame: () => true, changed: () => {} });
  const redraw = useCallback(() => { redrawn.current = true; setRedraws((n) => n + 1); }, []);
  useLayoutEffect(() => {
    if (apart && !on.current) { on.current = true; live.current = state; seen.current = state; return; }
    if (!apart && on.current) { on.current = false; setState(live.current); return; }
    if (!apart || state === seen.current) return;
    // A low-priority landing that was put in just before the switch arrives only now: its gifts join the live list.
    const next = { ...live.current };
    for (const [id, list] of Object.entries(state)) {
      const add = list.filter((item) => !(seen.current[id] ?? NONE).includes(item as never) && !(next[id] ?? NONE).includes(item as never));
      if (add.length) next[id] = [...(next[id] ?? []), ...add];
    }
    seen.current = state;
    live.current = next;
    hooks.current.changed(next);
    redraw();
  }, [apart, state, redraw]);
  const set = useCallback((next: Next<T>) => {
    if (!on.current) { setState(next); return; }
    const before = live.current;
    const after = typeof next === "function" ? next(before) : next;
    if (after === before) return;
    live.current = after;
    hooks.current.changed(after);
    for (const id of new Set([...Object.keys(before), ...Object.keys(after)])) {
      if (hooks.current.needsGame(before[id] ?? NONE, after[id] ?? NONE)) { redraw(); return; }
    }
  }, [redraw]);
  return { value: on.current ? live.current : state, set, hooks, on, redrawn };
}
