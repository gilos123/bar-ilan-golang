// Small SVG building blocks shared by the world map and the level scenes.

export function Tree({ x, y, s = 1, color = "#3f8f4f" }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="-5" y="-6" width="10" height="26" rx="3" fill="#7a5132" />
      <circle cx="0" cy="-22" r="22" fill={color} />
      <circle cx="-14" cy="-10" r="14" fill={color} />
      <circle cx="14" cy="-10" r="14" fill={color} />
      <circle cx="-6" cy="-30" r="7" fill="#ffffff" opacity=".18" />
    </g>
  );
}

export function Pine({ x, y, s = 1, color = "#2f7a46" }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="-4" y="0" width="8" height="14" fill="#6b4529" />
      <path d="M0 -50 L22 -14 L-22 -14 Z" fill={color} />
      <path d="M0 -34 L26 4 L-26 4 Z" fill={color} />
    </g>
  );
}

export function Cloud({ x, y, s = 1, className = "" }) {
  return (
    <g className={`cloud ${className}`} transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="0" cy="0" rx="34" ry="16" fill="#fff" opacity=".9" />
      <ellipse cx="-22" cy="4" rx="20" ry="12" fill="#fff" opacity=".9" />
      <ellipse cx="24" cy="4" rx="22" ry="12" fill="#fff" opacity=".9" />
      <ellipse cx="4" cy="-10" rx="18" ry="14" fill="#fff" opacity=".9" />
    </g>
  );
}

export function House({ x, y, s = 1, roof = "#d9534f", wall = "#fff3de" }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="-22" y="-26" width="44" height="30" fill={wall} stroke="#2b3a4a" strokeWidth="2.5" />
      <path d="M-28 -24 L0 -48 L28 -24 Z" fill={roof} stroke="#2b3a4a" strokeWidth="2.5" strokeLinejoin="round" />
      <rect x="-6" y="-12" width="12" height="16" fill="#8a5a3b" />
      <rect x="10" y="-18" width="8" height="8" fill="#9fd8ff" stroke="#2b3a4a" strokeWidth="1.5" />
    </g>
  );
}

export function Castle({ x, y, s = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="-40" y="-60" width="80" height="64" fill="#b8aea3" stroke="#2b3a4a" strokeWidth="3" />
      {[-40, -20, 0, 20].map((bx) => (
        <rect key={bx} x={bx} y="-72" width="12" height="14" fill="#b8aea3" stroke="#2b3a4a" strokeWidth="3" />
      ))}
      <rect x="-62" y="-88" width="26" height="92" fill="#a39788" stroke="#2b3a4a" strokeWidth="3" />
      <rect x="36" y="-88" width="26" height="92" fill="#a39788" stroke="#2b3a4a" strokeWidth="3" />
      <path d="M-66 -86 L-49 -112 L-32 -86 Z" fill="#00add8" stroke="#2b3a4a" strokeWidth="3" />
      <path d="M32 -86 L49 -112 L66 -86 Z" fill="#00add8" stroke="#2b3a4a" strokeWidth="3" />
      <path d="M-14 4 L-14 -22 Q0 -38 14 -22 L14 4 Z" fill="#5b4334" stroke="#2b3a4a" strokeWidth="3" />
      <line x1="-49" y1="-112" x2="-49" y2="-128" stroke="#2b3a4a" strokeWidth="2.5" />
      <path className="flag" d="M-49 -128 L-31 -122 L-49 -116 Z" fill="#f6c445" />
    </g>
  );
}

export function Carrot({ x, y, s = 1, rot = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path d="M-7 -4 L7 -4 L0 26 Z" fill="#f08a24" stroke="#2b3a4a" strokeWidth="2" strokeLinejoin="round" />
      <path d="M0 -4 L-7 -18 M0 -4 L0 -20 M0 -4 L7 -18" stroke="#3f9a4f" strokeWidth="4" strokeLinecap="round" />
    </g>
  );
}

export function Stars({ count = 24, w = 1000, h = 300, seed = 3 }) {
  let r = seed;
  const rand = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
  return Array.from({ length: count }, (_, i) => (
    <circle key={i} className="twinkle" style={{ animationDelay: `${(i % 7) * 0.4}s` }}
      cx={rand() * w} cy={rand() * h} r={1 + rand() * 1.8} fill="#fff" />
  ));
}

// The backdrop for a level screen, chosen by the theme's `props`.
export function LevelScene({ theme }) {
  const [skyTop, skyBottom] = theme.sky;
  const gid = `sky-${theme.props}`;
  return (
    <svg className="scene-svg" viewBox="0 0 600 260" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={skyTop} />
          <stop offset="1" stopColor={skyBottom} />
        </linearGradient>
      </defs>
      <rect width="600" height="260" fill={`url(#${gid})`} />
      {theme.props === "night" ? (
        <>
          <Stars count={30} w={600} h={150} />
          <circle cx="500" cy="50" r="24" fill="#fff6c9" />
          <circle cx="510" cy="44" r="22" fill={skyTop} />
        </>
      ) : (
        <>
          <circle cx="520" cy="52" r="26" fill="#ffd34d" opacity=".9" />
          <Cloud x={120} y={50} s={0.9} className="drift" />
          <Cloud x={360} y={34} s={0.7} className="drift slow" />
        </>
      )}
      <path d="M0 190 Q150 140 300 180 T600 170 L600 260 L0 260 Z" fill={theme.ground} opacity=".55" />
      <path d="M0 215 Q200 185 400 210 T600 205 L600 260 L0 260 Z" fill={theme.ground} />
      <SceneProps kind={theme.props} />
    </svg>
  );
}

function SceneProps({ kind }) {
  switch (kind) {
    case "burrow":
      return (
        <>
          <ellipse cx="470" cy="222" rx="60" ry="26" fill="#5a3a22" />
          <ellipse cx="470" cy="228" rx="40" ry="14" fill="#2c1b0f" />
          <Carrot x={420} y={186} rot={-20} />
          <Tree x={300} y={206} s={1.1} color="#6aa84f" />
        </>
      );
    case "market":
      return (
        <>
          {[130, 430].map((sx) => (
            <g key={sx} transform={`translate(${sx} 210)`}>
              <rect x="-50" y="-40" width="100" height="40" fill="#e9c58f" stroke="#2b3a4a" strokeWidth="2.5" />
              <path d="M-58 -40 L58 -40 L50 -62 L-50 -62 Z" fill="#e05a47" stroke="#2b3a4a" strokeWidth="2.5" />
              {[-30, -10, 10, 30].map((cx) => <Carrot key={cx} x={cx} y={-34} s={0.6} rot={cx} />)}
            </g>
          ))}
        </>
      );
    case "bridge":
      return (
        <>
          <rect x="230" y="210" width="160" height="50" fill="#5fb0d8" />
          <path d="M210 212 Q310 160 410 212" fill="none" stroke="#8a5a3b" strokeWidth="12" />
          {[240, 270, 300, 330, 360, 390].map((px) => (
            <line key={px} x1={px} y1={212 - (px > 300 ? 410 - px : px - 210) * 0.45} x2={px} y2="214" stroke="#8a5a3b" strokeWidth="4" />
          ))}
          <Pine x={120} y={210} s={1.1} />
          <Pine x={500} y={212} s={0.9} />
        </>
      );
    case "river":
      return (
        <>
          <path d="M0 220 Q300 200 600 222 L600 260 L0 260 Z" fill="#3e95c4" />
          {[120, 210, 300, 390, 480].map((sx, i) => (
            <ellipse key={sx} cx={sx} cy={228 + (i % 2) * 6} rx="26" ry="9" fill="#9aa5ad" stroke="#2b3a4a" strokeWidth="2" />
          ))}
        </>
      );
    case "night":
      return (
        <g transform="translate(440 214)">
          <rect x="-28" y="-120" width="56" height="120" fill="#6d6a8a" stroke="#1d1f3a" strokeWidth="3" />
          <path d="M-36 -118 L0 -160 L36 -118 Z" fill="#46436b" stroke="#1d1f3a" strokeWidth="3" />
          <rect x="-10" y="-96" width="20" height="22" rx="10" fill="#ffd34d" />
          <circle cx="-4" cy="-86" r="3" fill="#1d1f3a" />
          <circle cx="4" cy="-86" r="3" fill="#1d1f3a" />
        </g>
      );
    case "forest":
      return (
        <>
          {[60, 150, 420, 520, 580].map((tx, i) => <Tree key={tx} x={tx} y={212 + (i % 2) * 6} s={0.9 + (i % 3) * 0.2} />)}
          {[200, 380].map((bx) => (
            <g key={bx}>
              <circle cx={bx} cy="220" r="16" fill="#2f7a46" />
              <circle cx={bx - 6} cy="216" r="4" fill="#d6336c" />
              <circle cx={bx + 5} cy="222" r="4" fill="#d6336c" />
              <circle cx={bx + 2} cy="211" r="4" fill="#d6336c" />
            </g>
          ))}
        </>
      );
    case "village":
      return (
        <>
          <House x={110} y={214} />
          <House x={440} y={212} s={1.15} roof="#00add8" />
          <House x={540} y={216} s={0.85} roof="#f6c445" />
          <Tree x={210} y={214} s={0.8} />
        </>
      );
    case "castle":
      return <Castle x={460} y={214} s={1} />;
    default:
      return (
        <>
          <Tree x={90} y={210} />
          <Tree x={520} y={208} s={0.8} color="#4f9f5a" />
          <Pine x={460} y={214} s={0.8} />
        </>
      );
  }
}
