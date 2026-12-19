// The skull account's card (@robot2_d68b): a plain grey outline padlock on the admirer photo and on the locked
// "Məftun ol" button (lock no. 5 of the samples, chosen 19.12.2026). Used by V1 and V2.
export function LockMark({ big = false, color = "#9CA3AF" }: { big?: boolean; color?: string }) {
  return (
    <svg viewBox="0 0 16 19" className={big ? "block h-[34px] w-[30px]" : "inline-block h-[14px] w-[12px] align-[-2px]"} aria-hidden="true">
      <path d="M4.5 8V5.5a3.5 3.5 0 0 1 7 0V8" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
      <rect x="2" y="8" width="12" height="9" rx="2" fill="none" stroke={color} strokeWidth="1.8" />
      <circle cx="8" cy="12.4" r="1.1" fill={color} />
    </svg>
  );
}

// "ERR" / "404" in a shaking red-blue glitch: shown instead of the numbers on the card of the flaming-skull account
// (@robot2_d68b), whose kisses, songs, smiles, admirer and hearts are hidden. Used by V1 and V2.
export function GlitchText({ text, big = false }: { text: string; big?: boolean }) {
  return (
    <span className={`glitch-txt relative inline-block font-['Courier_New',monospace] font-black leading-none text-[#111] ${big ? "text-[18px]" : "text-[13px]"}`} data-t={text}>
      {text}
      <style>{`
        .glitch-txt::before, .glitch-txt::after { content: attr(data-t); position: absolute; left: 0; top: 0 }
        .glitch-txt::before { color: #EF4444; clip-path: inset(0 0 55% 0); animation: glitchA .5s steps(2) infinite }
        .glitch-txt::after { color: #06B6D4; clip-path: inset(50% 0 0 0); animation: glitchB .7s steps(2) infinite }
        @keyframes glitchA { 0% { transform: translate(-2px, 0) } 50% { transform: translate(2px, -1px) } }
        @keyframes glitchB { 0% { transform: translate(2px, 0) } 50% { transform: translate(-2px, 1px) } }
        @media (prefers-reduced-motion: reduce) { .glitch-txt::before, .glitch-txt::after { animation: none } }
      `}</style>
    </span>
  );
}

// Blue "verified" rosette with a white tick: next to the skull account's name on its card and next to "Admin" when somebody
// writes to that account in the table chat (19.12.2026). Used by V1 and V2.
export function VerifiedMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`inline-block h-[15px] w-[15px] shrink-0 align-[-2px] ${className}`} aria-label="✓" role="img">
      <path fill="#1D9BF0" d="M22.25 12c0-1.43-.88-2.67-2.19-3.34.46-1.39.2-2.9-.81-3.91s-2.52-1.27-3.91-.81c-.66-1.31-1.91-2.19-3.34-2.19s-2.67.88-3.33 2.19c-1.4-.46-2.91-.2-3.92.81s-1.26 2.52-.8 3.91C2.63 9.33 1.75 10.57 1.75 12s.88 2.67 2.19 3.34c-.46 1.39-.2 2.9.81 3.91s2.52 1.26 3.91.81c.67 1.31 1.91 2.19 3.34 2.19s2.68-.88 3.34-2.19c1.39.45 2.9.2 3.91-.81s1.27-2.52.81-3.91c1.31-.67 2.19-1.91 2.19-3.34z" />
      <path fill="#fff" d="M10.54 16.2 6.8 12.46l1.41-1.41 2.26 2.26 5.3-5.66 1.46 1.37z" />
    </svg>
  );
}

// The skull account's automatic hello in private messages: shown only on the other person's screen, never stored or sent
// (owner, 19.12.2026). Used by the game DM window (V1, V2) and the site's Messages page.
export function skullGreeting(locale: string) {
  return locale === "ka" ? "გამარჯობა, შეგიძლიათ მოგვწეროთ თქვენი პრობლემა, მალე გიპასუხებთ."
    : locale === "ru" ? "Здравствуйте, вы можете описать свою проблему, я скоро вам отвечу."
    : locale === "az" || locale === "tr" ? "Salam, probleminizi bildirə bilərsiniz, tezliklə sizə dönüş edəcəm."
    : "Hello, you can describe your problem, I will get back to you soon.";
}
