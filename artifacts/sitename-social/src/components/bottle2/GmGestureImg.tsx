// GM jestleri ucun React komponenti: id-e gore kadr ardicilligini setInterval ile oynadir.
// Yaddasda saxlamir, ancaq gorunende isleyir.
import { useEffect, useRef, useState } from "react";
import { GM_BY_ID, gmFrameSrc, isGmGesture } from "./gmGestures";

// still: the smiley picker shows only the first frame; the gesture moves only when sent (on the photo and in the chat).
export function GmGestureImg({ id, className, still }: { id: string; className?: string; still?: boolean }) {
  const gesture = GM_BY_ID.get(id);
  const [step, setStep] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  useEffect(() => {
    setStep(0);
    if (!gesture || still) return;
    timer.current = setInterval(() => setStep((value) => (value + 1) % gesture.frames.length), gesture.ms);
    return () => { if (timer.current) clearInterval(timer.current); };
  }, [gesture, still]);
  if (!gesture) return null;
  return <img src={gmFrameSrc(gesture.frames[step])} alt="" aria-hidden="true" draggable={false} className={className} />;
}

export function GmGestureStill({ id, className }: { id: string; className?: string }) {
  const gesture = GM_BY_ID.get(id);
  if (!gesture) return null;
  return <img src={gmFrameSrc(gesture.frames[0])} alt="" aria-hidden="true" draggable={false} className={className} />;
}

export { isGmGesture };
