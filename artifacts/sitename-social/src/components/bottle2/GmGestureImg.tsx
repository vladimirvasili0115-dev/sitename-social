// GM jestleri ucun React komponenti: id-e gore kadr ardicilligini oynadir.
// All frames of the gesture are drawn at once on top of each other (loaded and decoded before the first beat), and only
// their opacity changes with a short cross-fade: no blank flash or stall while a new picture loads, no jump between frames.
import { useEffect, useState } from "react";
import { GM_BY_ID, gmFrameSrc, isGmGesture } from "./gmGestures";

// still: the smiley picker shows only the first frame; the gesture moves only when sent (on the photo and in the chat).
export function GmGestureImg({ id, className, still }: { id: string; className?: string; still?: boolean }) {
  const gesture = GM_BY_ID.get(id);
  const [step, setStep] = useState(0);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setStep(0);
    setReady(false);
    if (!gesture || still) return undefined;
    let alive = true;
    let timer = 0;
    // wait until every frame is decoded, then step on a steady clock (requestAnimationFrame, so a busy moment does not bunch frames up)
    void Promise.all([...new Set(gesture.frames)].map((frame) => { const img = new Image(); img.src = gmFrameSrc(frame); return img.decode().catch(() => undefined); })).then(() => {
      if (!alive) return;
      setReady(true);
      const start = performance.now();
      let last = -1;
      const tick = (now: number) => {
        const n = Math.floor((now - start) / gesture.ms) % gesture.frames.length;
        if (n !== last) { last = n; setStep(n); }
        timer = requestAnimationFrame(tick);
      };
      timer = requestAnimationFrame(tick);
    });
    return () => { alive = false; cancelAnimationFrame(timer); };
  }, [gesture, still]);
  if (!gesture) return null;
  if (still || !ready) return <img src={gmFrameSrc(gesture.frames[0])} alt="" aria-hidden="true" draggable={false} className={className} style={fitStyle(gesture.fit, gesture.frames[0])} />;
  const frames = [...new Set(gesture.frames)];
  const now = gesture.frames[step];
  const fade = Math.min(110, Math.round(gesture.ms * 0.45));
  return (
    <span aria-hidden="true" className={`relative inline-block ${className ?? ""}`}>
      <span className={gesture.sway ? "gm-sway absolute inset-0" : "absolute inset-0"} style={gesture.sway ? { animationDuration: `${gesture.ms * 2}ms` } : undefined}>
        {frames.map((frame) => (
          <img key={frame} src={gmFrameSrc(frame)} alt="" draggable={false} className="absolute inset-0 h-full w-full object-contain"
            style={{ opacity: frame === now ? 1 : 0, transition: `opacity ${fade}ms linear`, ...fitStyle(gesture.fit, frame) }} />
        ))}
      </span>
      {gesture.sway ? <style>{`
        @keyframes gmSway { 0% { transform: translateY(0) rotate(-2.5deg) } 25% { transform: translateY(-2.5%) rotate(0deg) } 50% { transform: translateY(0) rotate(2.5deg) } 75% { transform: translateY(-2.5%) rotate(0deg) } 100% { transform: translateY(0) rotate(-2.5deg) } }
        .gm-sway { transform-origin: 50% 70%; animation-name: gmSway; animation-timing-function: ease-in-out; animation-iteration-count: infinite }
        @media (prefers-reduced-motion: reduce) { .gm-sway { animation: none } }
      `}</style> : null}
    </span>
  );
}

// the frame's own size correction: [move down %, scale] around the floor line (70 % down the picture)
function fitStyle(fit: Record<number, [number, number]> | undefined, frame: number) {
  const value = fit?.[frame];
  return value ? { transform: `translateY(${value[0]}%) scale(${value[1]})`, transformOrigin: "50% 69%" } : undefined;
}

export function GmGestureStill({ id, className }: { id: string; className?: string }) {
  const gesture = GM_BY_ID.get(id);
  if (!gesture) return null;
  return <img src={gmFrameSrc(gesture.frames[0])} alt="" aria-hidden="true" draggable={false} className={className} style={fitStyle(gesture.fit, gesture.frames[0])} />;
}

export { isGmGesture };
