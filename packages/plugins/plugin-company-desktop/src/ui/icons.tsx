import type { ReactNode } from "react";

/** White line glyphs for the app tiles, drawn on a 24px grid. */
const GLYPHS: Record<string, ReactNode> = {
  needsYou: <><path d="M6 10a6 6 0 0 1 12 0c0 5 2 6 2 7H4c0-1 2-2 2-7Z" /><path d="M10 20.5h4" /></>,
  pickups: <><path d="M2.5 6.5h11v10h-11z" /><path d="M13.500 10h4l4 3.500v3h-8" /><circle cx="7" cy="17.500" r="1.900" /><circle cx="17.500" cy="17.500" r="1.900" /></>,
  leads: <><circle cx="11" cy="11" r="6.500" /><path d="m16 16 4.500 4.500M11 8v6M8 11h6" /></>,
  dropoffs: <><path d="M12 3v9m-3.500-3.500L12 12l3.500-3.500" /><path d="M4 12v8h16v-8" /></>,
  team: <><circle cx="9" cy="8.500" r="3.200" /><path d="M3 19c0-3.500 2.700-5.500 6-5.500s6 2 6 5.500" /><path d="M15.500 5.700a3 3 0 0 1 0 5.700M17.500 14c2.200.7 3.500 2.500 3.500 5" /></>,
  tasks: <><path d="m4 6.500 1.500 1.500L8 5M4 12.500 5.500 14 8 11M4 18.500 5.500 20 8 17" /><path d="M12 6.500h8M12 12.500h8M12 18.500h8" /></>,
  budget: <><circle cx="12" cy="12" r="8.500" /><path d="M14.700 9c-.5-.9-1.500-1.400-2.700-1.400-1.600 0-2.800.8-2.800 2.100 0 3 5.700 1.500 5.700 4.500 0 1.400-1.300 2.200-2.900 2.200-1.400 0-2.500-.6-3-1.600M12 6v12" /></>,
  activity: <path d="M3 12h4l3-7 4 14 3-7h4" />,
};

export function Glyph({ name }: { name: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.700" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {GLYPHS[name]}
    </svg>
  );
}

/** Curved sheets of circuit-board green, crossed by copper traces. */
export function Wallpaper() {
  const traces = [0, 1, 2, 3, 4, 5];
  return (
    <svg className="cd-wall" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        {[1, 2, 3, 4].map((sheet) => (
          <linearGradient key={sheet} id={`cd-s${sheet}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={`var(--cd-w${sheet}a)`} />
            <stop offset="1" stopColor={`var(--cd-w${sheet}b)`} />
          </linearGradient>
        ))}
        <linearGradient id="cd-copper" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#f6c08f" /><stop offset=".5" stopColor="#d9803f" /><stop offset="1" stopColor="#ffd9b0" />
        </linearGradient>
      </defs>
      <rect width="1440" height="900" fill="url(#cd-s1)" />
      <path d="M-20 420C260 180 520 300 760 180S1220-60 1460 60V920H-20Z" fill="url(#cd-s2)" />
      <path d="M-20 640C240 420 560 600 860 420S1260 160 1460 260V920H-20Z" fill="url(#cd-s3)" />
      <g fill="none" stroke="url(#cd-copper)" strokeWidth="5" opacity="var(--cd-trace)">
        {traces.map((line) => (
          <path key={line} transform={`translate(${line * 7} ${line * 15})`} d="M-60 700C240 480 560 660 860 480S1260 220 1500 320" />
        ))}
      </g>
      <path d="M-20 860C300 660 620 850 940 670S1300 470 1460 500V920H-20Z" fill="url(#cd-s4)" />
    </svg>
  );
}
