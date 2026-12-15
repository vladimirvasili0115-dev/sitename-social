// GM jestleri ucun React komponenti: id-e gore kadr ardicilligini setInterval ile oynadir.
// Yaddasda saxlamir, ancaq gorunende isleyir.
import { useEffect, useRef, useState } from "react";
import { GM_BY_ID, gmFrameSrc, isGmGesture } from "./gmGestures";

export function GmGestureImg({ id, className }: { id: string; className?: string }) {
  const gesture = GM_BY_ID.get(id);
  const [step, setStep] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  useEffect(() => {
    if (!gesture) return;
    setStep(0);
    timer.current = setInterval(() => setStep((value) => (value + 1) % gesture.frames.length), gesture.ms);
    return () => { if (timer.current) clearInterval(timer.current); };
  }, [gesture]);
  if (!gesture) return null;
  return <img src={gmFrameSrc(gesture.frames[step])} alt="" aria-hidden="true" draggable={false} className={className} />;
}

export function GmGestureStill({ id, className }: { id: string; className?: string }) {
  const gesture = GM_BY_ID.get(id);
  if (!gesture) return null;
  return <img src={gmFrameSrc(gesture.frames[0])} alt="" aria-hidden="true" draggable={false} className={className} />;
}

export { isGmGesture };
