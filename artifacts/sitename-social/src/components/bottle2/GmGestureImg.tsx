// GM jestleri ucun React komponenti: id-e gore kadr ardicilligini setInterval ile oynadir.
// Yaddasda saxlamir, ancaq gorunende isleyir.
import { useEffect, useRef, useState } from "react";
import { GM_BY_ID, gmFrameSrc, isGmGesture } from "./gmGestures";

// Chat smileys that have already been played to the end ("once" key): they stay on the last frame, also when the row is drawn again.
const played = new Set<string>();

// The frames are loaded before the single play starts (on a slow connection it would be over before the pictures come); at most 3 s of waiting.
const loadFrames = (frames: number[]) => Promise.race([
  Promise.all([...new Set(frames)].map((frame) => new Promise<void>((done) => { const img = new Image(); img.onload = img.onerror = () => done(); img.src = gmFrameSrc(frame); }))),
  new Promise((done) => setTimeout(done, 3000)),
]);

// still: the smiley picker shows only the first frame; the gesture moves only when sent (on the photo and in the chat).
export function GmGestureImg({ id, className, still, once }: { id: string; className?: string; still?: boolean; once?: string }) {
  const gesture = GM_BY_ID.get(id);
  const [step, setStep] = useState(() => (once && gesture && played.has(once) ? gesture.frames.length - 1 : 0));
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  useEffect(() => {
    if (once && gesture) {
      // Played exactly once, then it stands still on its last frame and the timer is gone.
      const last = gesture.frames.length - 1;
      if (played.has(once)) { setStep(last); return; }
      let at = 0, gone = false;
      setStep(0);
      void loadFrames(gesture.frames).then(() => { if (!gone) timer.current = setInterval(() => {
        at = Math.min(at + 1, last);
        setStep(at);
        if (at < last) return;
        if (timer.current) clearInterval(timer.current);
        if (played.size > 400) played.delete(played.values().next().value as string);
        played.add(once);
      }, gesture.ms); });
      return () => { gone = true; if (timer.current) clearInterval(timer.current); };
    }
    setStep(0);
    if (!gesture || still) return;
    timer.current = setInterval(() => setStep((value) => (value + 1) % gesture.frames.length), gesture.ms);
    return () => { if (timer.current) clearInterval(timer.current); };
  }, [gesture, still, once]);
  if (!gesture) return null;
  return <img src={gmFrameSrc(gesture.frames[step])} alt="" aria-hidden="true" draggable={false} className={className} />;
}

export function GmGestureStill({ id, className }: { id: string; className?: string }) {
  const gesture = GM_BY_ID.get(id);
  if (!gesture) return null;
  return <img src={gmFrameSrc(gesture.frames[0])} alt="" aria-hidden="true" draggable={false} className={className} />;
}

export { isGmGesture };
