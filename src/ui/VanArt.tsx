/** Title art: drawn, not 3D, so the first screen is instant. */
export function VanArt() {
  return (
    <svg className="van-art" viewBox="0 0 400 300" preserveAspectRatio="xMidYMax meet" aria-hidden>
      <rect x="-1600" y="-600" width="3600" height="900" fill="#a9dcf2" /><circle cx="318" cy="70" r="30" fill="#ffe07a" />
      {[-1200, -800, -400, 0, 400, 800, 1200].map(x => <g key={x} transform={`translate(${x} 0)`}><path d="M0 190 70 92l46 62 58-86 72 98 50-60 104 84v110H0z" fill="#8595a0" /><path d="m70 92-19 27 14 6 9-7 11 9 7-6zM174 68l-24 35 15 7 11-9 13 10 11-9z" fill="#fff" />
      <path d="M0 206q90-34 190-10t210-14v118H0z" fill="#94b45f" /></g>)}<rect x="-1600" y="238" width="3600" height="64" fill="#565c61" /><path d="M-1600 268h3600" stroke="#f4e9b8" strokeWidth="4" strokeDasharray="34 24" className="dash" />
      {[-900, -640, -590, -330, -210, 24, 58, 352, 380, 560, 640, 900].map((x, i) => <g key={x} transform={`translate(${x} ${214 + (i % 2) * 8})`}><path d="m0-62 17 34H-17zM0-42l22 42H-22z" fill="#2f6b4c" /></g>)}
      <g className="bob" transform="translate(118 160)">
        <rect x="16" y="-22" width="44" height="20" rx="2" fill="#c89b62" /><rect x="64" y="-16" width="32" height="14" rx="2" fill="#5a86a8" /><rect x="100" y="-24" width="26" height="22" rx="2" fill="#7c9a57" />
        <rect x="6" y="-2" width="148" height="12" rx="5" fill="#fff3dc" /><path d="M10 10h138l14 32H4z" fill="#4b3a33" />
        {[["#e8b98f", "#2a9d8f"], ["#a56a43", "#2b2018"], ["#d79b6c", "#e4c57a"]].map(([s, h], i) => <g key={i} transform={`translate(${118 - i * 40} 27)`}><circle r="13" cy="-3" fill={h} /><circle r="11" cy="1" fill={s} /><circle cx="-1" cy="0" r="1.5" fill="#23282b" /><circle cx="6" cy="0" r="1.5" fill="#23282b" /></g>)}
        <path d="M10 10h7v32h-7zM52 10h7v32h-7zM93 10h7v32h-7zM141 10h7l14 32h-7z" fill="#fff3dc" />
        <rect x="0" y="40" width="168" height="44" rx="9" fill="#ef5b42" /><rect x="0" y="40" width="168" height="7" fill="#fff3dc" /><circle cx="160" cy="60" r="8" fill="#fff7c2" /><rect x="-3" y="76" width="174" height="7" rx="3" fill="#c9d2d6" />
        {[36, 130].map(x => <g key={x}><circle cx={x} cy="86" r="17" fill="#2b2f33" /><circle cx={x} cy="86" r="8" fill="#fff3dc" /></g>)}
      </g>
    </svg>
  );
}
