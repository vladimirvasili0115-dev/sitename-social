// Gifter level (TikTok-like): a small 💎 badge with a number next to the name, rising with the gifts a player sends.
// The level is kept on the server (paket-HU: bottle2_gifter, crystal gifts only) and comes with each seat in bottle2_sync.
export const LEVEL_MAX = 60; // 60 = VIP
export const LEVEL_PREMIUM = 30; // from here the badge is "premium" (animated)

export const levelColor = (level: number) =>
  level >= 40 ? "#111827" : level >= 30 ? "#DC2626" : level >= 20 ? "#F97316" : level >= 15 ? "#7C3AED" : level >= 10 ? "#2563EB" : "#9CA3AF";

// Premium looks by level: 30–39 Qızıl, 40–49 Alov, 50–59 Almaz, 60 VIP.
export const PREMIUM_LOOKS = ["Qızıl", "Alov", "Almaz", "VIP"] as const;
export type PremiumLook = 0 | 1 | 2 | 3;
export const lookFor = (level: number): PremiumLook => (level >= 60 ? 3 : level >= 50 ? 2 : level >= 40 ? 1 : 0);

// The keyframes for the premium badges and the entry banners; rendered once next to the chat.
export function LvStyle() {
  return (
    <style>{`
      @keyframes lvShine { 0% { background-position: -150% 0 } 60%, 100% { background-position: 250% 0 } }
      @keyframes lvFlame { 0%, 100% { box-shadow: 0 0 3px 1px rgba(249,115,22,.7) } 50% { box-shadow: 0 0 8px 3px rgba(239,68,68,.9) } }
      @keyframes lvHue { from { filter: hue-rotate(0deg) } to { filter: hue-rotate(360deg) } }
      @keyframes lvPop { 0% { transform: scale(.6); opacity: 0 } 60% { transform: scale(1.06); opacity: 1 } 100% { transform: scale(1) } }
      @keyframes lvSlide { 0% { transform: translateX(-30px); opacity: 0 } 100% { transform: translateX(0); opacity: 1 } }
      .lv-gold { background: linear-gradient(110deg,#B45309 0%,#F59E0B 30%,#FEF3C7 45%,#F59E0B 60%,#B45309 100%); background-size: 250% 100%; animation: lvShine 2.6s linear infinite; color: #451A03; box-shadow: 0 0 0 1px #FCD34D, 0 1px 4px rgba(180,83,9,.6) }
      .lv-fire { background: linear-gradient(90deg,#DC2626,#F97316,#DB2777); color: #fff; animation: lvFlame 1.4s ease-in-out infinite }
      .lv-gem { background: #0B0B12; color: #fff; box-shadow: 0 0 0 1px #FCD34D }
      .lv-gem .lv-n { background: linear-gradient(90deg,#F472B6,#60A5FA,#34D399,#FBBF24,#F472B6); -webkit-background-clip: text; background-clip: text; color: transparent; animation: lvHue 3s linear infinite }
      @keyframes lvFlow { from { background-position: 0% 0 } to { background-position: 300% 0 } }
      @keyframes lvGlow { 0%, 100% { box-shadow: 0 0 0 1.5px #FDE68A, 0 0 5px 1px rgba(236,72,153,.6) } 50% { box-shadow: 0 0 0 1.5px #FDE68A, 0 0 11px 4px rgba(168,85,247,.9) } }
      .lv-vip { background: linear-gradient(90deg,#4C1D95,#9333EA,#DB2777,#F59E0B,#DB2777,#9333EA,#4C1D95); background-size: 300% 100%; color: #fff; animation: lvFlow 3s linear infinite, lvGlow 1.6s ease-in-out infinite; text-shadow: 0 1px 1px rgba(0,0,0,.5) }
      .lv-vip-row { background: linear-gradient(90deg,#2E1065,#7E22CE,#BE185D,#B45309,#BE185D,#7E22CE,#2E1065); background-size: 300% 100%; animation: lvFlow 4s linear infinite, lvGlow 1.6s ease-in-out infinite }
      .lv-pop { animation: lvPop .5s ease-out }
      .lv-slide { animation: lvSlide .45s ease-out }
    `}</style>
  );
}

export function LvBadge({ level, className = "" }: { level: number; className?: string }) {
  if (level <= 0) return null;
  const base = `inline-flex shrink-0 items-center gap-[1px] rounded-full px-[5px] font-[Arial,Helvetica,sans-serif] text-[10px] font-bold leading-[14px] ${className}`;
  const look = lookFor(level);
  if (level >= LEVEL_MAX) {
    return (
      <span title={`Səviyyə ${level} VIP`} className={`${base} lv-vip`}>
        VIP {level}<span aria-hidden="true" className="ml-[1px] text-[9px]">👑</span>
      </span>
    );
  }
  if (level >= LEVEL_PREMIUM) {
    const cls = look === 1 ? "lv-fire" : look === 2 ? "lv-gem" : "lv-gold";
    const icon = look === 1 ? "🔥" : look === 2 ? "💠" : "👑";
    return (
      <span title={`Səviyyə ${level} (${PREMIUM_LOOKS[look]})`} className={`${base} ${cls}`}>
        <span aria-hidden="true" className="text-[8px]">{icon}</span><span className="lv-n">{level}</span>
      </span>
    );
  }
  return (
    <span title={`Səviyyə ${level}`} className={`${base} text-white`} style={{ background: levelColor(level) }}>
      <span aria-hidden="true" className="text-[8px]">💎</span>{level}
    </span>
  );
}
