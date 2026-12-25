"use client";
import Link from "next/link";

// The home page banner "Gecə" (zip 1250): the night picture, the greeting and two game logos as buttons:
// the green bottle with the flag of Azerbaijan opens Butulka (V1), the violet one under a fan of flags opens Butulka Global (V2).
const FLAGS: Record<string, string> = {
  az: "<rect width=\"90\" height=\"56\" fill=\"#509E2F\"/><rect width=\"90\" height=\"37.3\" fill=\"#EF3340\"/><rect width=\"90\" height=\"18.7\" fill=\"#00B5E2\"/><circle cx=\"41\" cy=\"28\" r=\"10.5\" fill=\"#fff\"/><circle cx=\"44.2\" cy=\"28\" r=\"8.4\" fill=\"#EF3340\"/><polygon points=\"63.00,21.50 63.99,25.60 67.60,23.40 65.40,27.01 69.50,28.00 65.40,28.99 67.60,32.60 63.99,30.40 63.00,34.50 62.01,30.40 58.40,32.60 60.60,28.99 56.50,28.00 60.60,27.01 58.40,23.40 62.01,25.60\" fill=\"#fff\"/>",
  uz: "<rect x=\"0\" y=\"0\" width=\"90\" height=\"18\" fill=\"#0099B5\"/><rect x=\"0\" y=\"18\" width=\"90\" height=\"2\" fill=\"#CE1126\"/><rect x=\"0\" y=\"20\" width=\"90\" height=\"16\" fill=\"#fff\"/><rect x=\"0\" y=\"36\" width=\"90\" height=\"2\" fill=\"#CE1126\"/><rect x=\"0\" y=\"38\" width=\"90\" height=\"18\" fill=\"#1EB53A\"/><circle cx=\"13\" cy=\"9\" r=\"6.5\" fill=\"#fff\"/><circle cx=\"15.47\" cy=\"9\" r=\"5.59\" fill=\"#0099B5\"/><path fill=\"#fff\" d=\"M41.0 2.6L41.4 3.8L42.7 3.8L41.7 4.6L42.1 5.9L41.0 5.1L39.9 5.9L40.3 4.6L39.3 3.8L40.6 3.8Z\"/><path fill=\"#fff\" d=\"M36.0 2.6L36.4 3.8L37.7 3.8L36.7 4.6L37.1 5.9L36.0 5.1L34.9 5.9L35.3 4.6L34.3 3.8L35.6 3.8Z\"/><path fill=\"#fff\" d=\"M31.0 2.6L31.4 3.8L32.7 3.8L31.7 4.6L32.1 5.9L31.0 5.1L29.9 5.9L30.3 4.6L29.3 3.8L30.6 3.8Z\"/><path fill=\"#fff\" d=\"M41.0 7.4L41.4 8.6L42.7 8.6L41.7 9.4L42.1 10.7L41.0 9.9L39.9 10.7L40.3 9.4L39.3 8.6L40.6 8.6Z\"/><path fill=\"#fff\" d=\"M36.0 7.4L36.4 8.6L37.7 8.6L36.7 9.4L37.1 10.7L36.0 9.9L34.9 10.7L35.3 9.4L34.3 8.6L35.6 8.6Z\"/><path fill=\"#fff\" d=\"M31.0 7.4L31.4 8.6L32.7 8.6L31.7 9.4L32.1 10.7L31.0 9.9L29.9 10.7L30.3 9.4L29.3 8.6L30.6 8.6Z\"/><path fill=\"#fff\" d=\"M26.0 7.4L26.4 8.6L27.7 8.6L26.7 9.4L27.1 10.7L26.0 9.9L24.9 10.7L25.3 9.4L24.3 8.6L25.6 8.6Z\"/><path fill=\"#fff\" d=\"M41.0 12.2L41.4 13.4L42.7 13.4L41.7 14.2L42.1 15.5L41.0 14.7L39.9 15.5L40.3 14.2L39.3 13.4L40.6 13.4Z\"/><path fill=\"#fff\" d=\"M36.0 12.2L36.4 13.4L37.7 13.4L36.7 14.2L37.1 15.5L36.0 14.7L34.9 15.5L35.3 14.2L34.3 13.4L35.6 13.4Z\"/><path fill=\"#fff\" d=\"M31.0 12.2L31.4 13.4L32.7 13.4L31.7 14.2L32.1 15.5L31.0 14.7L29.9 15.5L30.3 14.2L29.3 13.4L30.6 13.4Z\"/><path fill=\"#fff\" d=\"M26.0 12.2L26.4 13.4L27.7 13.4L26.7 14.2L27.1 15.5L26.0 14.7L24.9 15.5L25.3 14.2L24.3 13.4L25.6 13.4Z\"/><path fill=\"#fff\" d=\"M21.0 12.2L21.4 13.4L22.7 13.4L21.7 14.2L22.1 15.5L21.0 14.7L19.9 15.5L20.3 14.2L19.3 13.4L20.6 13.4Z\"/>",
  kz: "<rect x=\"0\" y=\"0\" width=\"90\" height=\"56\" fill=\"#00AFCA\"/><path fill=\"#FEC50C\" d=\"M59.0 22.0L55.5 23.7L58.1 26.6L54.2 26.8L55.5 30.5L51.8 29.2L51.6 33.1L48.7 30.5L47.0 34.0L45.3 30.5L42.4 33.1L42.2 29.2L38.5 30.5L39.8 26.8L35.9 26.6L38.5 23.7L35.0 22.0L38.5 20.3L35.9 17.4L39.8 17.2L38.5 13.5L42.2 14.8L42.4 10.9L45.3 13.5L47.0 10.0L48.7 13.5L51.6 10.9L51.8 14.8L55.5 13.5L54.2 17.2L58.1 17.4L55.5 20.3Z\"/><circle cx=\"47\" cy=\"22\" r=\"7.6\" fill=\"#FEC50C\"/><path fill=\"#FEC50C\" d=\"M47 43c-7 0-17-3-21-12 7 6 14 6 18 6l3-2 3 2c4 0 11 0 18-6-4 9-14 12-21 12Z\"/><path d=\"M6 3v50\" stroke=\"#FEC50C\" stroke-width=\"4\" stroke-dasharray=\"4 2.4\"/>",
  tr: "<path fill=\"#E30A17\" d=\"M0 0h90v56H0z\"/><circle cx=\"34\" cy=\"28\" r=\"14\" fill=\"#fff\"/><circle cx=\"37.5\" cy=\"28\" r=\"11.2\" fill=\"#E30A17\"/><path fill=\"#fff\" d=\"m52 28 3-1.3v-3.2l2.1 2.4 3.1-1-1.7 2.8 1.7 2.7-3.1-1-2.1 2.4v-3.2Z\"/>",
  ru: "<path fill=\"#D52B1E\" d=\"M0 0h90v56H0z\"/><path fill=\"#0039A6\" d=\"M0 0h90v37.3H0z\"/><path fill=\"#fff\" d=\"M0 0h90v18.7H0z\"/>",
  ge: "<path fill=\"#fff\" d=\"M0 0h90v56H0z\"/><path fill=\"#E8112D\" d=\"M39 0h12v56H39zM0 22h90v12H0zM17 6h3v11h-3zM13 10h11v3H13zM68 6h3v11h-3zM64 10h11v3H64zM17 39h3v11h-3zM13 43h11v3H13zM68 39h3v11h-3zM64 43h11v3H64z\"/>",
  tj: "<rect x=\"0\" y=\"0\" width=\"90\" height=\"16\" fill=\"#CC0000\"/><rect x=\"0\" y=\"16\" width=\"90\" height=\"24\" fill=\"#fff\"/><rect x=\"0\" y=\"40\" width=\"90\" height=\"16\" fill=\"#006600\"/><path fill=\"#F8C300\" d=\"M37 35h16v-3H37Zm1-4 -2-6 5 3 4-6 4 6 5-3-2 6Z\"/><path fill=\"#F8C300\" d=\"M33.0 23.1L33.4 24.4L34.8 24.4L33.7 25.2L34.1 26.5L33.0 25.8L31.9 26.5L32.3 25.2L31.2 24.4L32.6 24.4Z\"/><path fill=\"#F8C300\" d=\"M35.5 19.6L35.9 20.9L37.3 20.9L36.2 21.7L36.6 23.0L35.5 22.3L34.4 23.0L34.8 21.7L33.7 20.9L35.1 20.9Z\"/><path fill=\"#F8C300\" d=\"M40.0 17.7L40.4 19.0L41.8 19.0L40.7 19.8L41.1 21.1L40.0 20.4L38.9 21.1L39.3 19.8L38.2 19.0L39.6 19.0Z\"/><path fill=\"#F8C300\" d=\"M45.0 16.9L45.4 18.2L46.8 18.2L45.7 19.0L46.1 20.3L45.0 19.6L43.9 20.3L44.3 19.0L43.2 18.2L44.6 18.2Z\"/><path fill=\"#F8C300\" d=\"M50.0 17.7L50.4 19.0L51.8 19.0L50.7 19.8L51.1 21.1L50.0 20.4L48.9 21.1L49.3 19.8L48.2 19.0L49.6 19.0Z\"/><path fill=\"#F8C300\" d=\"M54.5 19.6L54.9 20.9L56.3 20.9L55.2 21.7L55.6 23.0L54.5 22.3L53.4 23.0L53.8 21.7L52.7 20.9L54.1 20.9Z\"/><path fill=\"#F8C300\" d=\"M57.0 23.1L57.4 24.4L58.8 24.4L57.7 25.2L58.1 26.5L57.0 25.8L55.9 26.5L56.3 25.2L55.2 24.4L56.6 24.4Z\"/>",
  kg: "<rect x=\"0\" y=\"0\" width=\"90\" height=\"56\" fill=\"#E8112D\"/><path fill=\"#FFEF00\" d=\"M62.0 28.0L57.1 29.9L61.2 33.3L55.9 33.6L58.8 38.0L53.7 36.7L55.0 41.8L50.6 38.9L50.3 44.2L46.9 40.1L45.0 45.0L43.1 40.1L39.7 44.2L39.4 38.9L35.0 41.8L36.3 36.7L31.2 38.0L34.1 33.6L28.8 33.3L32.9 29.9L28.0 28.0L32.9 26.1L28.8 22.7L34.1 22.4L31.2 18.0L36.3 19.3L35.0 14.2L39.4 17.1L39.7 11.8L43.1 15.9L45.0 11.0L46.9 15.9L50.3 11.8L50.6 17.1L55.0 14.2L53.7 19.3L58.8 18.0L55.9 22.4L61.2 22.7L57.1 26.1Z\"/><circle cx=\"45\" cy=\"28\" r=\"10\" fill=\"#E8112D\"/><circle cx=\"45\" cy=\"28\" r=\"8.4\" fill=\"#FFEF00\"/><path d=\"M38 24q7 4 14 0M38 32q7-4 14 0M45 20v16\" stroke=\"#E8112D\" stroke-width=\"1.5\" fill=\"none\"/>",
  tm: "<rect x=\"0\" y=\"0\" width=\"90\" height=\"56\" fill=\"#00843D\"/><rect x=\"12\" y=\"0\" width=\"15\" height=\"56\" fill=\"#D22630\"/><path fill=\"#fff\" d=\"m19.5 4 5 4-5 4-5-4Z\"/><circle cx=\"19.5\" cy=\"8\" r=\"1.7\" fill=\"#D22630\"/><path fill=\"#fff\" d=\"m19.5 14 5 4-5 4-5-4Z\"/><circle cx=\"19.5\" cy=\"18\" r=\"1.7\" fill=\"#D22630\"/><path fill=\"#fff\" d=\"m19.5 24 5 4-5 4-5-4Z\"/><circle cx=\"19.5\" cy=\"28\" r=\"1.7\" fill=\"#D22630\"/><path fill=\"#fff\" d=\"m19.5 34 5 4-5 4-5-4Z\"/><circle cx=\"19.5\" cy=\"38\" r=\"1.7\" fill=\"#D22630\"/><path fill=\"#fff\" d=\"m19.5 44 5 4-5 4-5-4Z\"/><circle cx=\"19.5\" cy=\"48\" r=\"1.7\" fill=\"#D22630\"/><circle cx=\"50\" cy=\"17\" r=\"9\" fill=\"#fff\"/><circle cx=\"53.78\" cy=\"17\" r=\"7.74\" fill=\"#00843D\"/><path fill=\"#fff\" d=\"M57.0 6.0L57.5 7.4L58.9 7.4L57.8 8.2L58.2 9.6L57.0 8.8L55.8 9.6L56.2 8.2L55.1 7.4L56.5 7.4Z\"/><path fill=\"#fff\" d=\"M63.0 6.5L63.5 7.9L64.9 7.9L63.8 8.7L64.2 10.1L63.0 9.3L61.8 10.1L62.2 8.7L61.1 7.9L62.5 7.9Z\"/><path fill=\"#fff\" d=\"M68.0 10.0L68.5 11.4L69.9 11.4L68.8 12.2L69.2 13.6L68.0 12.8L66.8 13.6L67.2 12.2L66.1 11.4L67.5 11.4Z\"/><path fill=\"#fff\" d=\"M63.0 13.0L63.5 14.4L64.9 14.4L63.8 15.2L64.2 16.6L63.0 15.8L61.8 16.6L62.2 15.2L61.1 14.4L62.5 14.4Z\"/><path fill=\"#fff\" d=\"M68.5 16.0L69.0 17.4L70.4 17.4L69.3 18.2L69.7 19.6L68.5 18.8L67.3 19.6L67.7 18.2L66.6 17.4L68.0 17.4Z\"/>",
};
const GLOBAL = ["uz", "kz", "tr", "ru", "ge", "tj", "kg", "tm"];
// Where each flag of the fan stands round the logo (left %, top %, turn).
const FAN = GLOBAL.map((id, i) => {
  const t = (i / (GLOBAL.length - 1)) * 2 - 1, a = (t * 76 * Math.PI) / 180;
  return { id, left: `${(50 + 51 * Math.sin(a)).toFixed(1)}%`, top: `${(52 - 50 * Math.cos(a)).toFixed(1)}%`, transform: `translate(-50%,-50%) rotate(${Math.round(t * 40)}deg)` };
});
const Flag = ({ id, style, className }: { id: string; style?: React.CSSProperties; className?: string }) => <svg viewBox="0 0 90 56" className={className} style={style} dangerouslySetInnerHTML={{ __html: FLAGS[id] }} />;

// Phone first; the wide layout follows the width of the banner itself (container query), not of the window.
const css = `
.hb-w{container-type:inline-size;margin-bottom:12px}.hb{position:relative;overflow:hidden;border-radius:24px;color:#fff;background:#12030d}
.hb-pic{position:relative;height:206px;background:url(/games/card-butulka-night.jpg) 92% 50%/cover}.hb-pic::after{content:"";position:absolute;inset:0;background:linear-gradient(0deg,#12030d 1%,#12030d00 30%)}
.hb-tx{position:relative;padding:4px 18px 18px}.hb-badge{display:inline-block;font-weight:700;font-size:13px;margin-bottom:8px;color:#ff9db4}
.hb h1{margin:0;font-weight:900;letter-spacing:-.02em;line-height:1.08;font-size:30px;max-width:360px;text-wrap:balance;overflow-wrap:anywhere}.hb-sub{margin:8px 0 0;font-size:14px}
.hb-end{margin-top:42px}.hb-lg{display:flex;justify-content:space-around}.hb-v{display:flex;flex-direction:column;align-items:center;gap:12px;-webkit-tap-highlight-color:transparent}
.hb-lo{display:block;position:relative;width:136px;height:136px;transition:transform .2s}.hb-v:hover .hb-lo{transform:scale(1.05)}.hb-v:active .hb-lo{transform:scale(.97)}
.hb-lo img{width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 10px 16px rgba(0,0,0,.65))}.hb-gl img{transform:scaleX(-1);filter:hue-rotate(200deg) drop-shadow(0 10px 16px rgba(0,0,0,.65))}
.hb-lo svg{position:absolute;width:35px;height:22px;border-radius:3px;box-shadow:0 0 0 1.5px #fff,0 4px 8px rgba(0,0,0,.55)}.hb-lo svg.hb-az{width:52px;height:32px;left:-10px;top:2px;transform:rotate(-10deg)}
.hb-in{position:relative;z-index:1;font-weight:800;font-size:14px;background:#fff;color:#4a0a24;border-radius:99px;min-height:40px;padding:0 20px;display:inline-flex;align-items:center;text-align:center}.hb-v:last-child .hb-in{background:#e31c54;color:#fff}
.hb-v:focus-visible{outline:3px solid #fff;outline-offset:6px;border-radius:16px}
.hb-get{display:flex;align-items:center;gap:12px;margin-top:20px}.hb-dl{display:inline-flex;align-items:center;justify-content:center;gap:7px;flex:none;font-weight:700;font-size:14px;min-height:44px;padding:0 14px;border-radius:12px;border:1.5px solid #fff;background:rgba(18,3,13,.6)}
.hb-dl svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}.hb-get small{font-size:12px;line-height:1.35;opacity:.9}
/* Phone (zip 1252): short, the picture lies behind the greeting instead of standing above it. */
@container (max-width:559px){.hb-pic{position:absolute;inset:0 0 auto 0;height:190px;background-position:100% 30%}.hb-pic::after{background:linear-gradient(90deg,#12030de6 25%,#12030d66 65%,#12030d00),linear-gradient(0deg,#12030d 2%,#12030d00 45%)}
.hb-tx{padding:16px 16px 14px}.hb-badge{margin-bottom:4px}.hb h1{font-size:25px;max-width:250px}.hb-sub{margin-top:5px;font-size:13px}.hb-end{margin-top:26px}.hb-v{gap:7px}.hb-in{min-height:36px}.hb-get{margin-top:12px}
.hb-lo{width:92px;height:92px}.hb-lo svg{width:26px;height:16px}.hb-lo svg.hb-az{width:40px;height:25px;left:-6px}}
@container (min-width:560px){.hb-pic{position:absolute;inset:0;height:auto;background-size:auto 112%;background-position:78% 0}.hb-pic::after{background:linear-gradient(90deg,#12030df2 18%,#12030d99 48%,#12030d00 75%),linear-gradient(0deg,#12030d 8%,#12030d00 52%)}
.hb-tx{padding:28px}.hb h1{font-size:42px}.hb-sub{font-size:15px}.hb-end{display:flex;align-items:flex-end;justify-content:space-between;gap:24px;margin-top:44px}.hb-lg{justify-content:flex-start;gap:44px}.hb-lo{width:148px;height:148px}.hb-lo svg{width:38px;height:24px}.hb-lo svg.hb-az{width:56px;height:35px;left:-4px}
.hb-get{flex-direction:column;align-items:stretch;gap:8px;width:170px;margin-top:0}}
@container (min-width:760px){.hb-pic{background-size:cover;background-position:50% 30%}}
@media (prefers-reduced-motion:reduce){.hb-lo{transition:none}}
`;

type Words = { badge: string; title: string; sub: string; enter: string; bottle: string; country: string; get: string; all: string; old: string };
export function HomeBanner({ name, w, canInstall }: { name: string; w: Words; canInstall: boolean }) {
  return <div className="hb-w">
    <style dangerouslySetInnerHTML={{ __html: css }} />
    <section className="hb">
      <div className="hb-pic" aria-hidden="true" />
      <div className="hb-tx">
        <span className="hb-badge">{w.badge}</span>
        <h1>{w.title}{name ? `, ${name}` : ""}?</h1>
        <p className="hb-sub">{w.sub}</p>
        <div className="hb-end">
          <div className="hb-lg">
            <Link href="/bottle" className="hb-v" aria-label={`${w.bottle} ${w.country}`}>
              <span className="hb-lo" aria-hidden="true"><img src="/bottle-hero.png" alt="" draggable={false} /><Flag id="az" className="hb-az" /></span>
              <span className="hb-in">{w.enter}</span>
            </Link>
            <Link href="/bottle2" className="hb-v" aria-label={`${w.bottle} Global`}>
              <span className="hb-lo hb-gl" aria-hidden="true"><img src="/bottle-hero.png" alt="" draggable={false} />{FAN.map(({ id, ...style }) => <Flag key={id} id={id} style={style} />)}</span>
              <span className="hb-in">{w.enter}</span>
            </Link>
          </div>
          <div className="hb-get">
            {canInstall
              ? <><a href="/ravetill.apk" download="Ravetill.apk" className="hb-dl"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11m-5-4 5 5 5-5M5 20h14" /></svg>{w.get}</a><small>{w.old}</small></>
              : <Link href="/games" className="hb-dl">{w.all}</Link>}
          </div>
        </div>
      </div>
    </section>
  </div>;
}
