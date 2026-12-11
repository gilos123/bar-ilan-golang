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
      {theme.props === "night" || theme.dark ? (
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

// A strip of sea along the bottom of a coast scene.
function Sea({ y = 214, color = "#3e95c4" }) {
  return (
    <>
      <path d={`M0 ${y} Q150 ${y - 10} 300 ${y} T600 ${y} L600 260 L0 260 Z`} fill={color} />
      <path d={`M40 ${y + 18} q14 -8 28 0 M260 ${y + 28} q14 -8 28 0 M480 ${y + 16} q14 -8 28 0`} stroke="#bfe7ff" strokeWidth="3" fill="none" strokeLinecap="round" />
    </>
  );
}

function Boat({ x, y, s = 1, sail = "#fff" }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-50 0 L50 0 L34 24 L-34 24 Z" fill="#a8744a" stroke="#2b3a4a" strokeWidth="3" />
      <line x1="0" y1="0" x2="0" y2="-70" stroke="#2b3a4a" strokeWidth="3" />
      <path d="M4 -66 L40 -8 L4 -8 Z" fill={sail} stroke="#2b3a4a" strokeWidth="2.5" />
    </g>
  );
}

// A stone wall with towers behind every Signal Citadel scene.
function CitadelWall() {
  return (
    <g stroke="#1c2436" strokeWidth="3">
      <rect x="0" y="150" width="600" height="50" fill="#56627e" />
      {[0, 60, 120, 180, 240, 300, 360, 420, 480, 540].map((x) => (
        <rect key={x} x={x + 6} y="138" width="30" height="14" fill="#56627e" />
      ))}
      {[70, 530].map((x) => (
        <g key={x}>
          <rect x={x - 24} y="80" width="48" height="120" fill="#4b5672" />
          <rect x={x - 8} y="104" width="16" height="22" fill="#7fe3ff" />
        </g>
      ))}
    </g>
  );
}

// A glowing screen with a few lines of text on it.
function Screen({ x, y, lines, color = "#7fe3ff" }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="-70" y="-60" width="140" height="70" rx="6" fill="#101830" stroke="#1c2436" strokeWidth="3" />
      {lines.map((t, i) => (
        <text key={i} x="-60" y={-40 + i * 16} fill={color} fontSize="12" fontFamily="monospace">{t}</text>
      ))}
      <rect x="-8" y="10" width="16" height="12" fill="#2b3a4a" />
    </g>
  );
}

// The back wall of the Robot Workshop (levels 47-55): panels, pipes and a slow gear.
function WorkshopWall() {
  return (
    <g stroke="#100e26" strokeWidth="3">
      <rect x="0" y="120" width="600" height="80" fill="#3a3358" />
      {[0, 100, 200, 300, 400, 500].map((x) => (
        <rect key={x} x={x + 8} y="128" width="84" height="64" rx="4" fill="#453d68" />
      ))}
      <path d="M0 116 H600" stroke="#8a7fd0" strokeWidth="6" />
      <g transform="translate(70 92)">
        <circle r="22" fill="#8a7fd0" />
        <circle r="8" fill="#3a3358" />
      </g>
      <circle cx="540" cy="100" r="6" fill="#7fe3ff" strokeWidth="0" className="twinkle" />
    </g>
  );
}

// Bolt, the workshop's helper bot (an original drawing). `eye` sets the colour of its eyes.
function Bolt({ x, y, s = 1, eye = "#7fe3ff" }) {
  return (
    <g className="bolt" transform={`translate(${x} ${y}) scale(${s})`} stroke="#100e26" strokeWidth="3">
      <line x1="0" y1="-92" x2="0" y2="-108" />
      <circle cx="0" cy="-112" r="5" fill="#f6c445" className="twinkle" />
      <rect x="-30" y="-92" width="60" height="44" rx="10" fill="#c9d3ff" />
      <circle cx="-12" cy="-70" r="7" fill={eye} />
      <circle cx="12" cy="-70" r="7" fill={eye} />
      <rect x="-24" y="-46" width="48" height="40" rx="6" fill="#9aa6e0" />
      <rect x="-10" y="-36" width="20" height="10" rx="2" fill="#453d68" />
      <rect x="-18" y="-6" width="10" height="8" fill="#5a6684" />
      <rect x="8" y="-6" width="10" height="8" fill="#5a6684" />
    </g>
  );
}

// The shelves behind every Tool Library scene (levels 56-63).
function LibraryWall() {
  const colors = ["#e05a47", "#00add8", "#f6c445", "#5bd16b", "#8a7fd0", "#f08c2e"];
  return (
    <g stroke="#4a3220" strokeWidth="3">
      <rect x="0" y="110" width="600" height="96" fill="#8a5a3b" />
      <line x1="0" y1="158" x2="600" y2="158" />
      {Array.from({ length: 30 }, (_, i) => (
        <rect key={i} x={6 + i * 20} y={i % 3 ? 120 : 124} width="14" height={i % 3 ? 36 : 32} strokeWidth="1.5" fill={colors[i % 6]} />
      ))}
      {Array.from({ length: 24 }, (_, i) => (
        <rect key={`b${i}`} x={10 + i * 25} y={i % 2 ? 164 : 168} width="18" height={i % 2 ? 40 : 36} strokeWidth="1.5" fill={colors[(i + 3) % 6]} />
      ))}
    </g>
  );
}

// The browser windows and server racks behind every Web Works scene (levels 64-75).
function WorksWall() {
  return (
    <g stroke="#1f3a40" strokeWidth="3">
      {[40, 520].map((x) => (
        <g key={x} transform={`translate(${x} 214)`}>
          <rect x="-26" y="-96" width="52" height="96" rx="4" fill="#3b5f66" />
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <rect x="-20" y={-88 + i * 22} width="40" height="16" rx="2" fill="#24454c" strokeWidth="2" />
              <circle cx="12" cy={-80 + i * 22} r="3" fill={i % 2 ? "#5bd16b" : "#f6c445"} strokeWidth="0" />
            </g>
          ))}
        </g>
      ))}
      <g transform="translate(300 112)" strokeWidth="2.5">
        <rect x="-150" y="-34" width="300" height="20" rx="5" fill="#e7f7f5" />
        {["#e05a47", "#f6c445", "#5bd16b"].map((c, i) => (
          <circle key={c} cx={-138 + i * 12} cy="-24" r="4" fill={c} strokeWidth="1" />
        ))}
        <rect x="-96" y="-30" width="200" height="12" rx="6" fill="#fff" strokeWidth="1.5" />
        <text x="-88" y="-21" fontSize="10" fontFamily="monospace" fill="#1f3a40" stroke="none">http://127.0.0.1:8080/</text>
      </g>
    </g>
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
    case "windy":
      return (
        <>
          <g transform="translate(450 214)" stroke="#2b3a4a" strokeWidth="4" strokeLinecap="round">
            <line x1="0" y1="0" x2="0" y2="-84" />
            <path d="M-40 -72 L40 -72 M28 -84 L40 -72 L28 -60" fill="none" />
            <path d="M-40 -72 L-52 -82 L-52 -62 Z" fill="#e05a47" />
            <circle cx="0" cy="-84" r="7" fill="#f6c445" />
          </g>
          <path d="M250 150 q40 -14 80 0 M300 178 q36 -12 72 0 M520 150 q30 -10 60 0" stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" opacity=".8" />
          <Tree x={560} y={212} s={0.8} />
        </>
      );
    case "mine":
      return (
        <>
          <path d="M330 220 Q380 90 470 80 Q570 90 600 220 Z" fill="#8a6a4a" stroke="#2b3a4a" strokeWidth="3" />
          <path d="M420 220 L420 160 Q465 120 510 160 L510 220 Z" fill="#2c1b0f" stroke="#5b4334" strokeWidth="8" />
          <path d="M150 236 L560 236 M150 248 L560 248" stroke="#6b4529" strokeWidth="4" />
          {[170, 210, 250, 290, 330, 370].map((x) => <line key={x} x1={x} y1="232" x2={x} y2="252" stroke="#6b4529" strokeWidth="4" />)}
          {[130, 170].map((x, i) => <Carrot key={x} x={x} y={204} rot={i ? 20 : -15} />)}
        </>
      );
    case "signs":
      return (
        <>
          {[[150, -8, "#f6c445"], [430, 6, "#00add8"]].map(([x, rot, c]) => (
            <g key={x} transform={`translate(${x} 214)`}>
              <rect x="-5" y="-70" width="10" height="70" fill="#8a5a3b" stroke="#2b3a4a" strokeWidth="2.5" />
              <g transform={`rotate(${rot} 0 -60)`}>
                <rect x="-60" y="-86" width="120" height="34" rx="4" fill={c} stroke="#2b3a4a" strokeWidth="3" />
                <path d="M-44 -69 H44" stroke="#2b3a4a" strokeWidth="4" strokeDasharray="10 6" />
              </g>
            </g>
          ))}
          <g transform="translate(540 214)">
            <rect x="-12" y="-30" width="24" height="30" fill="#e05a47" stroke="#2b3a4a" strokeWidth="2.5" />
            <line x1="0" y1="-30" x2="18" y2="-60" stroke="#8a5a3b" strokeWidth="5" />
          </g>
        </>
      );
    case "library":
      return (
        <g transform="translate(430 216)">
          <rect x="-110" y="-76" width="220" height="76" fill="#efe4c8" stroke="#2b3a4a" strokeWidth="3" />
          <path d="M-126 -74 L0 -112 L126 -74 Z" fill="#7a6aa8" stroke="#2b3a4a" strokeWidth="3" strokeLinejoin="round" />
          {[-80, -40, 40, 80].map((x) => <rect key={x} x={x - 7} y="-68" width="14" height="68" fill="#fff8e6" stroke="#2b3a4a" strokeWidth="2" />)}
          <path d="M-18 0 L-18 -48 Q0 -64 18 -48 L18 0 Z" fill="#5b4334" stroke="#2b3a4a" strokeWidth="2.5" />
          <g transform="translate(-190 -10) rotate(-12)">
            <rect x="-26" y="-14" width="52" height="28" fill="#fff3d6" stroke="#2b3a4a" strokeWidth="2" />
            <circle cx="-26" cy="0" r="7" fill="#e9c58f" stroke="#2b3a4a" strokeWidth="2" />
            <circle cx="26" cy="0" r="7" fill="#e9c58f" stroke="#2b3a4a" strokeWidth="2" />
          </g>
        </g>
      );
    case "barn":
      return (
        <>
          <g transform="translate(440 216)">
            <rect x="-80" y="-64" width="160" height="64" fill="#d9534f" stroke="#2b3a4a" strokeWidth="3" />
            <path d="M-92 -62 L0 -108 L92 -62 Z" fill="#a23b37" stroke="#2b3a4a" strokeWidth="3" strokeLinejoin="round" />
            <rect x="-30" y="-46" width="60" height="46" fill="#fff3de" stroke="#2b3a4a" strokeWidth="2.5" />
            <path d="M-30 -46 L30 0 M30 -46 L-30 0" stroke="#d9534f" strokeWidth="5" />
          </g>
          {[150, 200, 250].map((x, i) => (
            <circle key={x} cx={x} cy={206 + (i % 2) * 6} r={14 + i * 2} fill={["#d6336c", "#f08a24", "#8a3b8f"][i]} stroke="#2b3a4a" strokeWidth="2" />
          ))}
        </>
      );
    case "pond":
      return (
        <>
          <ellipse cx="380" cy="228" rx="170" ry="26" fill="#3e95c4" />
          <ellipse cx="350" cy="222" rx="60" ry="8" fill="#bfe7ff" opacity=".5" />
          {[230, 300, 470, 520].map((x, i) => (
            <ellipse key={x} cx={x} cy={238 + (i % 2) * 4} rx="14" ry="7" fill="#9aa5ad" stroke="#2b3a4a" strokeWidth="2" />
          ))}
          <g className="twinkle"><circle cx="420" cy="226" r="9" fill="#b98cff" stroke="#2b3a4a" strokeWidth="2" /></g>
          <Tree x={570} y={210} s={0.8} color="#6aa84f" />
        </>
      );
    case "wagon":
      return (
        <g transform="translate(420 214)">
          <rect x="-90" y="-60" width="180" height="44" fill="#c08a4f" stroke="#2b3a4a" strokeWidth="3" />
          <path d="M-90 -40 H90" stroke="#8a5a3b" strokeWidth="3" />
          {[-50, 50].map((x) => (
            <g key={x}>
              <circle cx={x} cy="-12" r="22" fill="#6b4529" stroke="#2b3a4a" strokeWidth="3" />
              <circle cx={x} cy="-12" r="5" fill="#2b3a4a" />
            </g>
          ))}
          <line x1="90" y1="-30" x2="140" y2="-10" stroke="#8a5a3b" strokeWidth="6" strokeLinecap="round" />
          {[-60, -30, 0, 30, 60].map((x, i) => <Carrot key={x} x={x} y={-62} s={0.7} rot={i * 15 - 30} />)}
        </g>
      );
    case "autumn":
      return (
        <>
          {[70, 170, 430, 530].map((x, i) => (
            <Tree key={x} x={x} y={212 + (i % 2) * 6} s={0.9 + (i % 2) * 0.2} color={["#e07a2f", "#d9a12b", "#c4532d", "#e07a2f"][i]} />
          ))}
          <g fill="#2b3a4a" fontSize="26" fontWeight="700" fontFamily="sans-serif">
            <text x="270" y="190">♪</text>
            <text x="320" y="166">♫</text>
            <text x="370" y="192">♪</text>
          </g>
        </>
      );
    case "lanterns":
      return (
        <>
          <g transform="translate(450 214)">
            <rect x="-70" y="-70" width="140" height="70" fill="#6d4c6f" stroke="#1d1f3a" strokeWidth="3" />
            <path d="M-84 -68 L0 -110 L84 -68 Z" fill="#46365e" stroke="#1d1f3a" strokeWidth="3" />
            <rect x="-50" y="-50" width="40" height="30" fill="#ffd34d" />
            <path d="M10 0 V-44 H44 V0" fill="#3a2a2a" />
          </g>
          <path d="M60 110 Q200 150 340 110" fill="none" stroke="#1d1f3a" strokeWidth="2" />
          {[100, 160, 220, 280].map((x, i) => (
            <rect key={x} className="twinkle" style={{ animationDelay: `${i * 0.3}s` }}
              x={x - 9} y={118 + (i === 1 || i === 2 ? 12 : 2)} width="18" height="24" rx="8" fill="#ffd34d" stroke="#1d1f3a" strokeWidth="2" />
          ))}
        </>
      );
    case "cave":
      return (
        <>
          <path d="M240 222 Q260 70 420 60 Q580 70 600 222 Z" fill="#7d7670" stroke="#1d1f3a" strokeWidth="3" />
          <path d="M340 222 Q350 130 420 124 Q490 130 500 222 Z" fill="#141626" />
          {[380, 420, 460].map((x, i) => (
            <path key={x} d={`M${x} 128 l6 ${14 + i * 4} l6 -${14 + i * 4}`} fill="#9a938c" />
          ))}
          <g fill="none" stroke="#c9d3ff" strokeWidth="3" strokeLinecap="round" opacity=".7">
            <path d="M520 150 q14 12 0 24" />
            <path d="M540 140 q22 22 0 44" />
          </g>
        </>
      );
    case "podium":
      return (
        <>
          <g transform="translate(430 216)" stroke="#2b3a4a" strokeWidth="3">
            <rect x="-30" y="-80" width="60" height="80" fill="#f6c445" />
            <rect x="-90" y="-54" width="60" height="54" fill="#cfd6dc" />
            <rect x="30" y="-36" width="60" height="36" fill="#e0a06a" />
          </g>
          <g fill="#2b3a4a" fontWeight="900" fontSize="24" fontFamily="sans-serif" textAnchor="middle">
            <text x="430" y="170">1</text>
            <text x="370" y="196">2</text>
            <text x="490" y="208">3</text>
          </g>
          <path d="M60 240 H580" stroke="#fff" strokeWidth="4" strokeDasharray="18 12" />
        </>
      );
    case "summit":
      return (
        <>
          <path d="M300 220 L450 120 L600 220 Z" fill="#a7b4c4" stroke="#2b3a4a" strokeWidth="3" strokeLinejoin="round" />
          <path d="M450 120 L486 144 L466 140 L450 152 L434 140 L414 144 Z" fill="#fff" />
          <line x1="450" y1="120" x2="450" y2="88" stroke="#2b3a4a" strokeWidth="3" />
          <path className="flag" d="M450 90 L478 98 L450 106 Z" fill="#f6c445" />
          <Pine x={180} y={214} s={0.9} />
          {[140, 220].map((x) => <Carrot key={x} x={x} y={216} s={0.7} rot={x === 140 ? -20 : 20} />)}
        </>
      );
    case "harbor":
      return (
        <>
          <Sea y={226} />
          <g transform="translate(440 216)" stroke="#2b3a4a" strokeWidth="3">
            <rect x="-60" y="-60" width="120" height="60" fill="#fff3de" />
            <path d="M-70 -58 L0 -96 L70 -58 Z" fill="#00add8" strokeLinejoin="round" />
            <rect x="-14" y="-34" width="28" height="34" fill="#5b4334" />
            <rect x="24" y="-46" width="22" height="18" fill="#9fd8ff" strokeWidth="2" />
          </g>
          <path d="M520 226 H600" stroke="#8a5a3b" strokeWidth="8" />
          <Boat x={240} y={234} s={0.6} />
        </>
      );
    case "fishmarket":
      return (
        <>
          {[250, 490].map((sx, k) => (
            <g key={sx} transform={`translate(${sx} 214)`}>
              <rect x="-56" y="-38" width="112" height="38" fill="#e9c58f" stroke="#2b3a4a" strokeWidth="2.5" />
              <path d="M-64 -38 L64 -38 L56 -62 L-56 -62 Z" fill={k ? "#00add8" : "#f6c445"} stroke="#2b3a4a" strokeWidth="2.5" />
              {[-32, 0, 32].map((fx) => (
                <g key={fx} transform={`translate(${fx} -28)`}>
                  <ellipse rx="13" ry="6" fill="#9fb3c8" stroke="#2b3a4a" strokeWidth="1.5" />
                  <path d="M12 0 L20 -6 L20 6 Z" fill="#9fb3c8" stroke="#2b3a4a" strokeWidth="1.5" />
                </g>
              ))}
            </g>
          ))}
          <rect x="338" y="150" width="64" height="44" fill="#2b3a4a" rx="4" />
          <path d="M348 164 H392 M348 176 H382" stroke="#fff" strokeWidth="3" />
        </>
      );
    case "shells":
      return (
        <>
          <Sea y={236} />
          {[[200, 212, "#ffb3a7"], [300, 222, "#ffd9a8"], [420, 210, "#f4c2e0"], [510, 224, "#ffb3a7"]].map(([x, y, c]) => (
            <path key={x} d={`M${x} ${y} l-14 -16 a18 18 0 0 1 28 0 Z`} fill={c} stroke="#2b3a4a" strokeWidth="2" />
          ))}
          <g transform="translate(360 200)">
            <ellipse rx="22" ry="14" fill="#e05a47" stroke="#2b3a4a" strokeWidth="2.5" />
            <path d="M-20 -6 l-10 -12 M20 -6 l10 -12 M-16 8 l-12 8 M16 8 l12 8" stroke="#2b3a4a" strokeWidth="3" strokeLinecap="round" />
            <circle cx="-6" cy="-12" r="3" fill="#2b3a4a" /><circle cx="6" cy="-12" r="3" fill="#2b3a4a" />
          </g>
        </>
      );
    case "tidepools":
      return (
        <>
          {[0, 1, 2].map((r) => [0, 1, 2].map((c) => (
            <ellipse key={`${r}${c}`} cx={300 + c * 90 - r * 20} cy={180 + r * 26} rx="38" ry="11" fill="#5fb0d8" stroke="#8a8f94" strokeWidth="5" />
          )))}
          {[[390, 180], [280, 206], [440, 232]].map(([x, y]) => (
            <ellipse key={x} cx={x} cy={y - 2} rx="9" ry="6" fill="#e05a47" stroke="#2b3a4a" strokeWidth="2" />
          ))}
        </>
      );
    case "lighthouse":
      return (
        <>
          <Sea y={230} color="#24476b" />
          <g transform="translate(540 224) scale(0.75)">
            <path d="M-30 0 L-20 -150 L20 -150 L30 0 Z" fill="#fff" stroke="#1d1f3a" strokeWidth="3" />
            <path d="M-27 -40 L27 -40 L25 -70 L-25 -70 Z M-23 -100 L23 -100 L21 -125 L-21 -125 Z" fill="#d9534f" />
            <rect x="-22" y="-176" width="44" height="26" fill="#ffd34d" stroke="#1d1f3a" strokeWidth="3" />
            <path d="M-28 -176 L0 -196 L28 -176 Z" fill="#d9534f" stroke="#1d1f3a" strokeWidth="3" />
            <path d="M-22 -168 L-180 -200 L-180 -130 Z M22 -168 L150 -200 L150 -136 Z" fill="#ffd34d" opacity=".3" />
          </g>
        </>
      );
    case "bottles":
      return (
        <>
          <Sea y={226} />
          {[[220, 214, -30, "#8fd1b0"], [380, 236, 20, "#9fd8ff"], [500, 210, -60, "#c4e3a1"]].map(([x, y, rot, c]) => (
            <g key={x} transform={`translate(${x} ${y}) rotate(${rot})`}>
              <rect x="-12" y="-30" width="24" height="40" rx="8" fill={c} stroke="#2b3a4a" strokeWidth="2.5" opacity=".9" />
              <rect x="-6" y="-42" width="12" height="14" fill={c} stroke="#2b3a4a" strokeWidth="2.5" />
              <rect x="-5" y="-48" width="10" height="7" fill="#a8744a" />
              <rect x="-7" y="-20" width="14" height="18" fill="#fff3d6" />
            </g>
          ))}
        </>
      );
    case "shipyard":
      return (
        <>
          <Sea y={236} />
          <g transform="translate(420 212)">
            <path d="M-120 0 L120 0 L96 34 L-96 34 Z" fill="#a8744a" stroke="#2b3a4a" strokeWidth="3" />
            {[-50, 10, 70].map((mx) => (
              <g key={mx}>
                <line x1={mx} y1="0" x2={mx} y2="-84" stroke="#2b3a4a" strokeWidth="4" />
                <rect x={mx - 28} y="-76" width="56" height="54" rx="6" fill="#fff" stroke="#2b3a4a" strokeWidth="2.5" />
              </g>
            ))}
          </g>
          <path d="M120 200 L140 120 M160 200 L140 120" stroke="#8a5a3b" strokeWidth="6" />
        </>
      );
    case "coral":
      return (
        <>
          <rect x="0" y="150" width="600" height="110" fill="#2f8fb8" opacity=".55" />
          {[[180, "#ff7f7f"], [300, "#ffb347"], [430, "#d27ff0"], [530, "#ff7f7f"]].map(([x, c]) => (
            <path key={x} d={`M${x} 236 V200 M${x} 214 l-16 -18 M${x} 208 l14 -20 M${x - 16} 196 v-12 M${x + 14} 188 v-10`}
              stroke={c} strokeWidth="8" fill="none" strokeLinecap="round" />
          ))}
          {[[240, 170], [380, 150]].map(([x, y]) => (
            <g key={x} transform={`translate(${x} ${y})`}>
              <ellipse rx="16" ry="9" fill="#f6c445" stroke="#2b3a4a" strokeWidth="2" />
              <path d="M14 0 L24 -8 L24 8 Z" fill="#f6c445" stroke="#2b3a4a" strokeWidth="2" />
            </g>
          ))}
          {[200, 330, 470].map((x, i) => <circle key={x} className="twinkle" style={{ animationDelay: `${i * 0.5}s` }} cx={x} cy={120 - i * 10} r="5" fill="none" stroke="#fff" strokeWidth="2" />)}
        </>
      );
    case "island":
      return (
        <>
          <Sea y={226} />
          <path d="M440 222 q-6 -70 10 -110" stroke="#8a5a3b" strokeWidth="9" fill="none" />
          <path d="M450 112 q-40 -14 -70 10 M450 112 q40 -16 70 8 M450 112 q-20 -30 -50 -30 M450 112 q24 -28 54 -26" stroke="#3f9a4f" strokeWidth="10" fill="none" strokeLinecap="round" />
          <g transform="translate(300 214)">
            <rect x="-34" y="-30" width="68" height="30" fill="#a8744a" stroke="#2b3a4a" strokeWidth="3" />
            <path d="M-34 -30 Q0 -58 34 -30 Z" fill="#8a5a3b" stroke="#2b3a4a" strokeWidth="3" />
            <rect x="-6" y="-36" width="12" height="14" fill="#f6c445" stroke="#2b3a4a" strokeWidth="2" />
            {[-20, -4, 14].map((cx) => <circle key={cx} cx={cx} cy="-36" r="5" fill="#ffd34d" stroke="#2b3a4a" strokeWidth="1.5" />)}
          </g>
          <path d="M520 212 l10 -10 m-10 0 l10 10" stroke="#d9534f" strokeWidth="4" strokeLinecap="round" />
        </>
      );
    case "fleet":
      return (
        <>
          <Sea y={200} />
          <Boat x={200} y={214} s={0.7} sail="#f6c445" />
          <Boat x={360} y={206} s={0.9} sail="#fff" />
          <Boat x={510} y={218} s={0.6} sail="#00add8" />
        </>
      );
    case "port":
      return (
        <>
          <Sea y={220} color="#24476b" />
          <g transform="translate(450 214)">
            <rect x="-80" y="-56" width="160" height="56" fill="#3d3a5c" stroke="#0f1226" strokeWidth="3" />
            <path d="M-92 -54 L0 -92 L92 -54 Z" fill="#2b2846" stroke="#0f1226" strokeWidth="3" />
            {[-50, -10, 30].map((wx) => <rect key={wx} x={wx} y="-40" width="20" height="18" fill="#ffd34d" />)}
          </g>
          <path d="M300 214 V140 M300 140 l26 6 -26 6" stroke="#c9d3ff" strokeWidth="3" fill="none" />
          <g className="twinkle"><path d="M200 70 l4 10 10 0 -8 6 3 10 -9 -6 -9 6 3 -10 -8 -6 10 0 Z" fill="#ffe680" /></g>
        </>
      );
    case "ledger":
      return (
        <>
          <CitadelWall />
          <g transform="translate(300 214)" stroke="#2b3a4a" strokeWidth="3">
            <rect x="-60" y="-50" width="120" height="50" fill="#f3e2bd" />
            <line x1="0" y1="-50" x2="0" y2="0" />
          </g>
          <text x="248" y="186" fontSize="13" fontFamily="monospace" fill="#2b3a4a">22,80,</text>
          <text x="305" y="186" fontSize="13" fontFamily="monospace" fill="#2b3a4a">8000-8002</text>
        </>
      );
    case "scope":
      return (
        <>
          <CitadelWall />
          <path d="M240 214 V120 Q300 70 360 120 V214" fill="#2c3650" stroke="#1c2436" strokeWidth="4" />
          <text x="300" y="112" textAnchor="middle" fontSize="13" fontFamily="monospace" fill="#f6c445">10.0.0.0/24</text>
          <circle cx="440" cy="170" r="16" fill="#5bd16b" stroke="#1c2436" strokeWidth="3" />
          <circle cx="480" cy="170" r="16" fill="#e05a47" stroke="#1c2436" strokeWidth="3" />
        </>
      );
    case "sweep":
      return (
        <>
          <CitadelWall />
          {[200, 260, 320, 380, 440].map((x, i) => (
            <g key={x}>
              <rect x={x - 18} y="160" width="36" height="54" fill="#8a6a4a" stroke="#1c2436" strokeWidth="3" />
              <circle cx={x} cy="140" r="7" fill={[1, 3].includes(i) ? "#5bd16b" : "#6b7590"} />
            </g>
          ))}
          <path className="twinkle" d="M150 120 Q320 60 490 120" fill="none" stroke="#7fe3ff" strokeWidth="3" strokeDasharray="6 8" />
        </>
      );
    case "bells":
      return (
        <>
          <CitadelWall />
          {[220, 300, 380].map((x, i) => (
            <g key={x} transform={`translate(${x} ${150 + i * 6})`}>
              <path d="M-20 20 Q-20 -14 0 -16 Q20 -14 20 20 Z" fill={["#f6c445", "#c9d3ff", "#e0a06a"][i]} stroke="#1c2436" strokeWidth="3" />
              <circle cy="24" r="5" fill="#1c2436" />
            </g>
          ))}
        </>
      );
    case "watchtower":
      return (
        <>
          <g transform="translate(300 214)" stroke="#1c2436" strokeWidth="3">
            <rect x="-26" y="-130" width="52" height="130" fill="#56627e" />
            <rect x="-38" y="-150" width="76" height="22" fill="#4b5672" />
            <rect x="-12" y="-120" width="24" height="18" fill="#ffd34d" />
          </g>
          <path d="M310 90 L560 40 L560 130 Z" fill="#ffe680" opacity=".25" />
        </>
      );
    case "shield":
      return (
        <>
          <CitadelWall />
          {[200, 300, 400].map((x, i) => (
            <path key={x} d={`M${x - 30} 130 H${x + 30} V170 Q${x + 30} 205 ${x} 214 Q${x - 30} 205 ${x - 30} 170 Z`}
              fill={i === 1 ? "#00add8" : "#3a4560"} stroke="#1c2436" strokeWidth="3" strokeDasharray={i === 1 ? "" : "6 6"} />
          ))}
        </>
      );
    case "echo":
      return (
        <>
          <CitadelWall />
          <Screen x={300} y={200} lines={["<p>Hello,", "&lt;script&gt;", "</p>"]} />
        </>
      );
    case "login":
      return (
        <>
          <CitadelWall />
          <Screen x={300} y={200} lines={["name: admin' --", "pw:   *****", "> Logged in"]} color="#ffd34d" />
        </>
      );
    case "gatefilter":
      return (
        <>
          <CitadelWall />
          <g stroke="#1c2436" strokeWidth="3">
            <path d="M230 214 V120 Q300 80 370 120 V214" fill="#2c3650" />
            {[250, 275, 300, 325, 350].map((x) => <line key={x} x1={x} y1="112" x2={x} y2="214" stroke="#8a93a8" strokeWidth="5" />)}
          </g>
          <circle cx="430" cy="190" r="14" fill="#e05a47" stroke="#1c2436" strokeWidth="3" />
          <path d="M422 182 l16 16 m0 -16 l-16 16" stroke="#fff" strokeWidth="3" />
        </>
      );
    case "hashes":
      return (
        <>
          <CitadelWall />
          <g transform="translate(300 214)" stroke="#1c2436" strokeWidth="3">
            <rect x="-60" y="-80" width="120" height="80" rx="6" fill="#8a93a8" />
            <circle r="24" cy="-40" fill="#5a6684" />
            <path d="M0 -40 l14 -14 M0 -40 l-14 14" stroke="#ffd34d" />
          </g>
          <text x="80" y="236" fontSize="12" fontFamily="monospace" fill="#7fe3ff">a69ff0ac9593f81f…</text>
          <text x="400" y="236" fontSize="12" fontFamily="monospace" fill="#7fe3ff">5e884898da2804…</text>
        </>
      );
    case "forge":
      return (
        <>
          <CitadelWall />
          <g transform="translate(300 214)" stroke="#1c2436" strokeWidth="3">
            <path d="M-50 0 L-40 -30 H40 L50 0 Z" fill="#2b2b33" />
            <path d="M-30 -30 Q0 -70 30 -30" fill="#f08a24" className="twinkle" />
          </g>
          <g transform="translate(430 160) rotate(-20)" stroke="#1c2436" strokeWidth="3">
            <circle r="14" fill="#f6c445" />
            <rect x="12" y="-4" width="40" height="8" fill="#f6c445" />
            <rect x="40" y="4" width="6" height="8" fill="#f6c445" />
          </g>
        </>
      );
    case "magic":
      return (
        <>
          <CitadelWall />
          {[200, 300, 400].map((x, i) => (
            <g key={x} transform={`translate(${x} 214)`} stroke="#1c2436" strokeWidth="3">
              <path d="M-28 0 V-60 H14 L28 -46 V0 Z" fill={i === 2 ? "#ffb3a7" : "#f3e2bd"} />
              <text x="-20" y="-24" fontSize="11" fontFamily="monospace" fill="#2b3a4a" stroke="none">{["‰PNG", "%PDF", "MZ!"][i]}</text>
            </g>
          ))}
        </>
      );
    case "nightwatch":
      return (
        <>
          <CitadelWall />
          <Screen x={300} y={200} lines={["FAIL root  .66", "FAIL admin .66", "ALERT .66 x4"]} color="#ff8a7a" />
          <circle className="twinkle" cx="420" cy="110" r="10" fill="#e05a47" />
        </>
      );
    case "sneaky":
      return (
        <>
          <WorkshopWall />
          <Bolt x={270} y={214} eye="#ff8a7a" />
          <g transform="translate(440 214)" stroke="#100e26" strokeWidth="3">
            <path d="M-50 0 V-90 H30 L50 -70 V0 Z" fill="#f3e2bd" />
            <path d="M-38 -70 H20 M-38 -56 H30 M-38 -42 H24" stroke="#8a93a8" strokeWidth="2" />
            <text x="-40" y="-18" fontSize="10" fontFamily="monospace" fill="#e05a47" stroke="none">IGNORE…</text>
          </g>
        </>
      );
    case "promptguard":
      return (
        <>
          <WorkshopWall />
          <Bolt x={270} y={214} />
          <Screen x={440} y={200} lines={["ok    0  carrots?", "BLOCK 4  IGNORE…", "ok    1  recipe"]} color="#ffd34d" />
        </>
      );
    case "ink":
      return (
        <>
          <WorkshopWall />
          <Bolt x={270} y={214} />
          <g transform="translate(430 214)" stroke="#100e26" strokeWidth="3">
            <path d="M-20 0 Q-34 -40 -12 -60 H12 Q34 -40 20 0 Z" fill="#5a4a9a" />
            <rect x="-10" y="-74" width="20" height="14" fill="#8a7fd0" />
          </g>
          <text x="360" y="110" fontSize="14" fontFamily="monospace" fill="#c9d3ff">ig·nore</text>
        </>
      );
    case "scrubber":
      return (
        <>
          <WorkshopWall />
          <Bolt x={270} y={214} />
          <Screen x={440} y={200} lines={["key sk-gq7f…", "key [REDACTED]", "sent ✓"]} color="#9be37f" />
        </>
      );
    case "toolgate":
      return (
        <>
          <WorkshopWall />
          <Bolt x={270} y={214} />
          <g stroke="#100e26" strokeWidth="3">
            <path d="M370 214 V120 H510 V214" fill="#2c2846" />
            {[390, 420, 450, 480].map((x) => <line key={x} x1={x} y1="120" x2={x} y2="214" stroke="#8a93a8" strokeWidth="5" />)}
          </g>
          <circle cx="550" cy="190" r="14" fill="#9be37f" stroke="#100e26" strokeWidth="3" />
          <path d="M543 190 l5 6 l10 -12" stroke="#100e26" strokeWidth="3" fill="none" />
        </>
      );
    case "modelseal":
      return (
        <>
          <WorkshopWall />
          <Bolt x={270} y={214} />
          {[400, 500].map((x, i) => (
            <g key={x} transform={`translate(${x} 214)`} stroke="#100e26" strokeWidth="3">
              <rect x="-36" y="-70" width="72" height="70" rx="6" fill={i ? "#ffb3a7" : "#c9d3ff"} />
              <circle cy="-35" r="14" fill={i ? "#e05a47" : "#9be37f"} />
            </g>
          ))}
        </>
      );
    case "tokens":
      return (
        <>
          <WorkshopWall />
          <Bolt x={270} y={214} />
          <g transform="translate(440 214)" stroke="#100e26" strokeWidth="3">
            <rect x="-70" y="-90" width="140" height="90" rx="8" fill="#2c2846" />
            <path d="M-50 -20 A50 50 0 0 1 50 -20" fill="none" stroke="#8a93a8" strokeWidth="6" />
            <line x1="0" y1="-20" x2="40" y2="-56" stroke="#e05a47" strokeWidth="4" />
          </g>
          <circle className="twinkle" cx="540" cy="110" r="10" fill="#e05a47" />
        </>
      );
    case "canary":
      return (
        <>
          <WorkshopWall />
          <Bolt x={270} y={214} />
          {/* a bell that rings when the canary word shows up */}
          <g transform="translate(450 120)" stroke="#100e26" strokeWidth="3">
            <line x1="0" y1="-20" x2="0" y2="0" />
            <path d="M-34 56 Q-34 4 0 0 Q34 4 34 56 Z" fill="#f6c445" />
            <rect x="-40" y="54" width="80" height="10" rx="4" fill="#d9a520" />
            <circle cy="72" r="7" fill="#d9a520" />
          </g>
          {/* the canary bird on the bell rope */}
          <g transform="translate(530 176)" stroke="#100e26" strokeWidth="3">
            <ellipse rx="16" ry="12" fill="#ffe066" />
            <circle cx="12" cy="-12" r="9" fill="#ffe066" />
            <path d="M20 -13 L28 -10 L20 -7 Z" fill="#f08c2e" />
            <circle cx="14" cy="-14" r="1.5" fill="#100e26" strokeWidth="0" />
          </g>
          <circle className="twinkle" cx="450" cy="96" r="6" fill="#fff" />
        </>
      );
    case "tenantwall":
      return (
        <>
          <WorkshopWall />
          <Bolt x={230} y={214} />
          {/* two shops' papers with a brick wall between them */}
          {[[360, "#9be37f"], [520, "#7fe3ff"]].map(([x, c]) => (
            <g key={x} transform={`translate(${x} 214)`} stroke="#100e26" strokeWidth="3">
              <rect x="-26" y="-50" width="52" height="50" rx="3" fill={c} />
              <rect x="-20" y="-58" width="52" height="50" rx="3" fill="#fff" />
              <line x1="-12" y1="-44" x2="22" y2="-44" strokeWidth="2" />
              <line x1="-12" y1="-34" x2="22" y2="-34" strokeWidth="2" />
            </g>
          ))}
          <g transform="translate(440 214)" stroke="#100e26" strokeWidth="2">
            {[0, 1, 2, 3, 4].map((row) => (
              <g key={row}>
                <rect x={row % 2 ? -18 : -14} y={-20 - row * 18} width="16" height="18" fill="#b5563f" />
                <rect x={row % 2 ? -2 : 2} y={-20 - row * 18} width="16" height="18" fill="#c96a4f" />
              </g>
            ))}
          </g>
        </>
      );
    case "links":
      return (
        <>
          <LibraryWall />
          <Screen x={300} y={196} lines={["?next=/home   ok", "?next=//evil  !!"]} />
          <path d="M440 190 q20 -20 40 0 q-20 20 -40 0" fill="none" stroke="#2b3a4a" strokeWidth="5" />
          <path d="M470 190 q20 -20 40 0 q-20 20 -40 0" fill="none" stroke="#00add8" strokeWidth="5" />
        </>
      );
    case "packets":
      return (
        <>
          <LibraryWall />
          {["00", "01", "00", "02", "68", "69"].map((b, i) => (
            <g key={i} transform={`translate(${150 + i * 52} 190)`} stroke="#2b3a4a" strokeWidth="3">
              <rect x="-22" y="-22" width="44" height="36" rx="4" fill={i < 4 ? "#f6c445" : "#fff8ea"} />
              <text x="0" y="4" textAnchor="middle" fontSize="15" fontFamily="monospace" fill="#2b3a4a" stroke="none">{b}</text>
            </g>
          ))}
        </>
      );
    case "apiscout":
      return (
        <>
          <LibraryWall />
          <Screen x={300} y={196} lines={['{"owner":"gofi"}', '{"owner":"bolt"}']} />
          <circle cx="470" cy="170" r="14" fill="#5bd16b" stroke="#2b3a4a" strokeWidth="3" />
          <circle cx="470" cy="206" r="14" fill="#e05a47" stroke="#2b3a4a" strokeWidth="3" />
        </>
      );
    case "jwt":
      return (
        <>
          <LibraryWall />
          <g transform="translate(300 200)" stroke="#2b3a4a" strokeWidth="3">
            <rect x="-120" y="-34" width="240" height="44" rx="8" fill="#fff8ea" />
            <text x="-104" y="-6" fontSize="16" fontFamily="monospace" fill="#e05a47" stroke="none">eyJ</text>
            <text x="-62" y="-6" fontSize="16" fontFamily="monospace" fill="#2b3a4a" stroke="none">.</text>
            <text x="-46" y="-6" fontSize="16" fontFamily="monospace" fill="#8a7fd0" stroke="none">eyJ</text>
            <text x="-4" y="-6" fontSize="16" fontFamily="monospace" fill="#2b3a4a" stroke="none">.</text>
            <text x="12" y="-6" fontSize="16" fontFamily="monospace" fill="#00add8" stroke="none">sig?</text>
          </g>
        </>
      );
    case "cookies":
      return (
        <>
          <LibraryWall />
          <g transform="translate(300 200)" stroke="#2b3a4a" strokeWidth="3">
            <path d="M-40 10 L-46 -40 Q0 -60 46 -40 L40 10 Z" fill="#cfe8ff" opacity=".85" />
            {[[-20, -10], [8, -18], [22, 0], [-6, 2]].map(([cx, cy], i) => (
              <g key={i}>
                <circle cx={cx} cy={cy} r="11" fill="#d9a35a" />
                <circle cx={cx - 3} cy={cy - 2} r="2" fill="#5a3a22" strokeWidth="0" />
                <circle cx={cx + 3} cy={cy + 3} r="2" fill="#5a3a22" strokeWidth="0" />
              </g>
            ))}
          </g>
          {["Secure", "HttpOnly", "SameSite"].map((t, i) => (
            <text key={t} x="420" y={172 + i * 18} fontSize="13" fontFamily="monospace" fill="#2b3a4a">{i === 1 ? "✗ " : "✓ "}{t}</text>
          ))}
        </>
      );
    case "loghunt":
      return (
        <>
          <LibraryWall />
          <Screen x={260} y={196} lines={["10.0.0.9 404", "10.0.0.9 404", "10.0.0.9 404"]} color="#f6c445" />
          <g transform="translate(430 176)" stroke="#2b3a4a" strokeWidth="4">
            <circle r="20" fill="#bfe7ff" opacity=".7" />
            <line x1="14" y1="14" x2="34" y2="34" strokeWidth="7" />
          </g>
        </>
      );
    case "crew":
      return (
        <>
          <LibraryWall />
          {[160, 240, 320, 400, 480].map((x, i) => (
            <g key={x} transform={`translate(${x} 212)`} stroke="#2b3a4a" strokeWidth="3">
              <rect x="-18" y="-40" width="36" height="40" rx="6" fill="#00add8" />
              <circle cy="-50" r="12" fill="#bfe7ff" />
              <text y="-14" textAnchor="middle" fontSize="13" fontFamily="monospace" fill="#fff" stroke="none">{i + 1}</text>
            </g>
          ))}
          <rect x="140" y="214" width="360" height="8" fill="#f6c445" stroke="#2b3a4a" strokeWidth="2" />
        </>
      );
    case "stopsign":
      return (
        <>
          <LibraryWall />
          <line x1="300" y1="214" x2="300" y2="150" stroke="#2b3a4a" strokeWidth="6" />
          <g transform="translate(300 130)" stroke="#2b3a4a" strokeWidth="3">
            <path d="M-14 -34 H14 L34 -14 V14 L14 34 H-14 L-34 14 V-14 Z" fill="#e05a47" />
            <text y="6" textAnchor="middle" fontSize="14" fontWeight="bold" fill="#fff" stroke="none">STOP</text>
          </g>
          {[420, 470, 520].map((x, i) => (
            <circle key={x} cx={x} cy="196" r="10" fill={i < 1 ? "#5bd16b" : "#6b7590"} stroke="#2b3a4a" strokeWidth="3" />
          ))}
        </>
      );
    case "corsmirror":
      return (
        <>
          <WorksWall />
          <g transform="translate(250 210)" stroke="#1f3a40" strokeWidth="3">
            <rect x="-10" y="-8" width="20" height="10" fill="#8a5a3b" />
            <ellipse cx="0" cy="-50" rx="34" ry="44" fill="#bfe7ff" />
            <path d="M-16 -70 L4 -30" stroke="#fff" strokeWidth="4" opacity=".8" />
          </g>
          <Screen x={410} y={196} lines={["Origin: evil", "Allow: evil  !!"]} color="#f6c445" />
        </>
      );
    case "cookieprefix":
      return (
        <>
          <WorksWall />
          <g transform="translate(300 214)" stroke="#1f3a40" strokeWidth="3">
            <rect x="-90" y="-30" width="180" height="30" fill="#e9c58f" />
            <path d="M-98 -30 L98 -30 L88 -56 L-88 -56 Z" fill="#00add8" />
            {[-60, -20, 20, 60].map((cx, i) => (
              <g key={cx}>
                <circle cx={cx} cy="-40" r="12" fill="#d9a35a" />
                <text x={cx} y="-36" textAnchor="middle" fontSize="9" fontFamily="monospace" fill="#2b3a4a" stroke="none">{["__H", "__S", "sid", "none"][i]}</text>
              </g>
            ))}
          </g>
        </>
      );
    case "crawler":
      return (
        <>
          <WorksWall />
          <g stroke="#1f3a40" strokeWidth="2.5" fill="none">
            {[[300, 140, 200, 196], [300, 140, 300, 200], [300, 140, 400, 196], [200, 196, 160, 220]].map(([a, b, c, d], i) => (
              <line key={i} x1={a} y1={b} x2={c} y2={d} />
            ))}
          </g>
          {[[300, 140, "#00add8"], [200, 196, "#5bd16b"], [300, 200, "#5bd16b"], [400, 196, "#e05a47"], [160, 220, "#f6c445"]].map(([x, y, c]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="11" fill={c} stroke="#1f3a40" strokeWidth="3" />
          ))}
          <text x="380" y="226" fontSize="12" fontFamily="monospace" fill="#1f3a40">off scope</text>
        </>
      );
    case "specdiff":
      return (
        <>
          <WorksWall />
          {[[220, "v1"], [380, "v2"]].map(([x, v]) => (
            <g key={v} transform={`translate(${x} 210)`} stroke="#1f3a40" strokeWidth="3">
              <rect x="-56" y="-70" width="112" height="70" fill="#2f6fb0" />
              <text x="-46" y="-50" fontSize="12" fontFamily="monospace" fill="#fff" stroke="none">{v}</text>
              <line x1="-46" y1="-36" x2="40" y2="-36" stroke="#bfe7ff" strokeWidth="2" />
              <line x1="-46" y1="-22" x2={v === "v2" ? 10 : 40} y2="-22" stroke={v === "v2" ? "#f6c445" : "#bfe7ff"} strokeWidth="2" />
              <line x1="-46" y1="-10" x2="30" y2="-10" stroke="#bfe7ff" strokeWidth="2" />
            </g>
          ))}
          <text x="300" y="180" textAnchor="middle" fontSize="20" fill="#1f3a40">≠</text>
        </>
      );
    case "strictgate":
      return (
        <>
          <WorksWall />
          <g transform="translate(300 214)" stroke="#1f3a40" strokeWidth="3">
            <rect x="-70" y="-80" width="18" height="80" fill="#6b7590" />
            <rect x="52" y="-80" width="18" height="80" fill="#6b7590" />
            <rect x="-52" y="-64" width="104" height="8" fill="#e05a47" />
          </g>
          {["alg ✓", "iss ✓", "aud ✗", "exp ✓"].map((t, i) => (
            <text key={t} x="410" y={160 + i * 16} fontSize="12" fontFamily="monospace" fill="#1f3a40">{t}</text>
          ))}
        </>
      );
    case "discovery":
      return (
        <>
          <WorksWall />
          <line x1="300" y1="214" x2="300" y2="110" stroke="#c9d3ff" strokeWidth="6" />
          {[["issuer", -1, 126], ["token", 1, 150], ["jwks", -1, 174]].map(([t, dir, y]) => (
            <g key={t} transform={`translate(300 ${y})`} stroke="#c9d3ff" strokeWidth="2">
              <path d={dir > 0 ? "M0 -9 H70 L82 0 L70 9 H0 Z" : "M0 -9 H-70 L-82 0 L-70 9 H0 Z"} fill="#2f6fb0" />
              <text x={dir > 0 ? 8 : -74} y="4" fontSize="11" fontFamily="monospace" fill="#fff" stroke="none">{t}</text>
            </g>
          ))}
          <g transform="translate(440 200)" stroke="#c9d3ff" strokeWidth="2.5">
            <circle r="10" fill="#f6c445" />
            <rect x="8" y="-3" width="26" height="6" fill="#f6c445" />
          </g>
        </>
      );
    case "rolematrix":
      return (
        <>
          <WorksWall />
          <g transform="translate(220 136)" stroke="#1f3a40" strokeWidth="2">
            {[0, 1, 2].map((r) =>
              [0, 1, 2, 3].map((c) => {
                const bug = (r === 0 && c === 2) || (r === 1 && c === 0);
                return <rect key={`${r}${c}`} x={c * 40} y={r * 26} width="36" height="22" fill={bug ? "#e05a47" : "#5bd16b"} />;
              })
            )}
          </g>
          {["alice", "bob", "ada"].map((n, i) => (
            <text key={n} x="170" y={151 + i * 26} fontSize="11" fontFamily="monospace" fill="#1f3a40">{n}</text>
          ))}
        </>
      );
    case "querydepth":
      return (
        <>
          <WorksWall />
          <g transform="translate(300 214)" stroke="#1f3a40" strokeWidth="3">
            <ellipse cx="0" cy="-6" rx="60" ry="14" fill="#6b7590" />
            <rect x="-60" y="-30" width="120" height="24" fill="#8a94b0" />
            <ellipse cx="0" cy="-30" rx="60" ry="14" fill="#24454c" />
          </g>
          <text x="300" y="164" textAnchor="middle" fontSize="16" fontFamily="monospace" fill="#1f3a40">{"{ { { { { } } } } }"}</text>
          <text x="440" y="200" fontSize="13" fontFamily="monospace" fill="#e05a47">depth 5 &gt; 4</text>
        </>
      );
    case "wireloom":
      return (
        <>
          <WorksWall />
          {["08", "96", "01", "12", "04", "67"].map((b, i) => (
            <g key={i} transform={`translate(${160 + i * 56} 196)`} stroke="#1f3a40" strokeWidth="3">
              <rect x="-22" y="-20" width="44" height="34" rx="4" fill={i === 0 || i === 3 ? "#00add8" : "#fff8ea"} />
              <text x="0" y="4" textAnchor="middle" fontSize="14" fontFamily="monospace" fill="#1f3a40" stroke="none">{b}</text>
            </g>
          ))}
          <path d="M140 160 Q300 130 460 160" fill="none" stroke="#f6c445" strokeWidth="4" />
        </>
      );
    case "frames":
      return (
        <>
          <WorksWall />
          <g transform="translate(250 214)" stroke="#c9d3ff" strokeWidth="3">
            <path d="M-20 0 L-10 -100 H10 L20 0 Z" fill="#3b5f66" />
            <circle cy="-108" r="8" fill="#f6c445" className="twinkle" />
          </g>
          {[["81 87", "#5bd16b"], ["81 07", "#e05a47"], ["89 84", "#5bd16b"]].map(([t, c], i) => (
            <g key={t} transform={`translate(${340 + i * 70} ${170 + (i % 2) * 20})`} stroke="#c9d3ff" strokeWidth="2">
              <rect x="-28" y="-14" width="56" height="24" rx="12" fill={c} />
              <text x="0" y="3" textAnchor="middle" fontSize="11" fontFamily="monospace" fill="#10202a" stroke="none">{t}</text>
            </g>
          ))}
        </>
      );
    case "tlsgrade":
      return (
        <>
          <WorksWall />
          <g transform="translate(260 206)" stroke="#1f3a40" strokeWidth="3">
            <path d="M-22 -40 V-56 A22 22 0 0 1 22 -56 V-40" fill="none" strokeWidth="7" />
            <rect x="-34" y="-42" width="68" height="50" rx="6" fill="#f6c445" />
            <circle cy="-20" r="6" fill="#1f3a40" />
          </g>
          {[["A", "#5bd16b"], ["C", "#f6c445"], ["F", "#e05a47"]].map(([g, c], i) => (
            <g key={g} transform={`translate(${370 + i * 46} 180)`} stroke="#1f3a40" strokeWidth="3">
              <rect x="-18" y="-18" width="36" height="36" rx="6" fill={c} />
              <text y="7" textAnchor="middle" fontSize="18" fontWeight="bold" fill="#1f3a40" stroke="none">{g}</text>
            </g>
          ))}
        </>
      );
    case "regression":
      return (
        <>
          <WorksWall />
          <path d="M110 214 Q300 170 490 214" fill="none" stroke="#1f3a40" strokeWidth="10" />
          <path d="M110 214 Q300 170 490 214" fill="none" stroke="#fff" strokeWidth="3" strokeDasharray="10 10" />
          {[["PASS", "#5bd16b", 170], ["FAIL", "#e05a47", 300], ["PASS", "#5bd16b", 430]].map(([t, c, x], i) => (
            <g key={i} transform={`translate(${x} 160)`} stroke="#1f3a40" strokeWidth="2.5">
              <line x1="0" y1="0" x2="0" y2="40" />
              <rect x="0" y="-16" width="46" height="20" fill={c} />
              <text x="5" y="-1" fontSize="11" fontFamily="monospace" fill="#fff" stroke="none">{t}</text>
            </g>
          ))}
        </>
      );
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
