// Wide computer screens (1680 px and wider): every page is 1640 px wide with a 250 px menu and soft coloured lights on the sides.
// The game pages keep their old width (their window is sized for it).
export const wideLayout = (pathname: string) => !/^\/(bottle|domino|mafia)(\/|$)/.test(pathname.replace(/\/+$/, "") || "/");
