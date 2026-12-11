import { useEffect, useRef, useState } from "react";
import Gopher from "./Gopher.jsx";
import { Castle, Cloud, House, Pine, Tree, Carrot } from "./Scenery.jsx";
import { MAP_W, MAP_H, themeFor, trailPath } from "../themes.js";

// Three stars, n of them filled in.
function StarRow({ n, size = 14 }) {
  return (
    <span className="star-row" aria-label={`${n} of 3 stars`}>
      {[1, 2, 3].map((i) => (
        <span key={i} className={i <= n ? "star on" : "star"} style={{ fontSize: size }}>★</span>
      ))}
    </span>
  );
}

// The world map: one SVG with all the scenery, the trail and a button for each
// level. Gofi walks to the newest open level, and the card below the map shows
// the level under the mouse (or Gofi's level).
// Every level can be played in any order. nextId is the suggested next level
// (the first one without stars): it pulses and Gofi walks to it.
export default function WorldMap({ levels, progress, nextId, gopherAt, onPlay, onArrived }) {
  const ids = levels.map((l) => l.id);
  const path = trailPath(ids);
  const doneIds = ids.filter((id) => progress.stars[id]);
  // The golden part of the trail runs from level 1 to the next open level.
  const donePath = trailPath(ids.slice(0, Math.min(doneIds.length + 1, ids.length)));
  const [hover, setHover] = useState(null);

  // Gofi walks from where it last stood to the newest open level.
  const [pos, setPos] = useState(gopherAt.from);
  const [walking, setWalking] = useState(gopherAt.from !== gopherAt.to);
  useEffect(() => {
    if (gopherAt.from === gopherAt.to) return;
    const t1 = setTimeout(() => setPos(gopherAt.to), 350);
    const t2 = setTimeout(() => { setWalking(false); onArrived?.(gopherAt.to); }, 1700);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [gopherAt.from, gopherAt.to]);

  // The map is taller than most screens, so bring Gofi's spot into view.
  const gopherRef = useRef(null);
  useEffect(() => {
    const el = gopherRef.current;
    if (!el || typeof el.scrollIntoView !== "function") return;
    const r = el.getBoundingClientRect();
    if (r.top < 0 || r.bottom > window.innerHeight) {
      const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      el.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
    }
  }, [gopherAt.to, walking]);

  const g = themeFor(pos);
  const focus = levels.find((l) => l.id === (hover ?? gopherAt.to));

  return (
    <div className="map-screen">
      <div className="map-frame">
        <svg className="map-svg" viewBox={`0 0 ${MAP_W} ${MAP_H}`} role="img" aria-label="World map of Gopher Quest">
          <defs>
            <linearGradient id="map-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#bfe7ff" />
              <stop offset="1" stopColor="#e9f8ff" />
            </linearGradient>
            <linearGradient id="map-land" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#a9dc7f" />
              <stop offset="1" stopColor="#7cc576" />
            </linearGradient>
            <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#5fb0d8" />
              <stop offset="1" stopColor="#2f7fae" />
            </linearGradient>
            <linearGradient id="far-land" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#b9d77a" />
              <stop offset="1" stopColor="#e8b968" />
            </linearGradient>
            <filter id="soft" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="4" stdDeviation="3" floodOpacity=".25" />
            </filter>
          </defs>

          <rect width={MAP_W} height={MAP_H} fill="url(#map-sky)" />
          <Cloud x={160} y={60} className="drift" />
          <Cloud x={620} y={50} s={0.8} className="drift slow" />
          <Cloud x={900} y={220} s={0.6} className="drift" />

          {/* mountains in the back */}
          <path d="M560 140 L650 40 L740 140 Z M690 140 L790 20 L890 140 Z" fill="#9fb3c8" />
          <path d="M650 40 L668 62 L632 62 Z M790 20 L810 46 L770 46 Z" fill="#fff" />

          {/* land */}
          <path d="M0 150 Q200 110 420 140 T1000 120 L1000 640 L0 640 Z" fill="url(#map-land)" />
          <path d="M0 330 Q250 290 520 330 T1000 300 L1000 640 L0 640 Z" fill="#8fd17a" opacity=".6" />

          {/* the river */}
          <path d="M1000 260 Q820 300 700 360 Q600 410 540 470 Q500 520 520 640 L470 640 Q450 520 500 460 Q560 395 680 335 Q800 280 1000 225 Z"
            fill="#5fb0d8" />
          <path d="M760 300 q20 -6 40 0 M620 380 q18 -6 36 0 M520 520 q14 -4 28 0" stroke="#bfe7ff" strokeWidth="3" fill="none" strokeLinecap="round" />

          {/* scenery */}
          <ellipse cx="95" cy="572" rx="46" ry="16" fill="#6b4529" />
          {[[195, 200], [150, 250], [235, 165], [110, 205], [345, 300]].map(([x, y], i) => (
            <Tree key={i} x={x} y={y} s={0.75} color={i % 2 ? "#3f8f4f" : "#2f7a46"} />
          ))}
          {[[40, 420], [80, 380], [900, 520], [950, 470], [760, 600]].map(([x, y], i) => <Pine key={i} x={x} y={y} s={0.8} />)}
          <House x={620} y={200} s={0.8} />
          <House x={705} y={208} s={0.9} roof="#00add8" />
          <House x={665} y={235} s={0.7} roof="#f6c445" />
          <Castle x={920} y={150} s={0.7} />
          <g transform="translate(470 250)">
            <rect x="-14" y="-60" width="28" height="60" fill="#6d6a8a" stroke="#2b3a4a" strokeWidth="2.5" />
            <path d="M-20 -58 L0 -82 L20 -58 Z" fill="#46436b" stroke="#2b3a4a" strokeWidth="2.5" />
          </g>
          <g transform="translate(265 612)">
            <rect x="-26" y="-20" width="52" height="20" fill="#e9c58f" stroke="#2b3a4a" strokeWidth="2" />
            <path d="M-30 -20 L30 -20 L26 -32 L-26 -32 Z" fill="#e05a47" stroke="#2b3a4a" strokeWidth="2" />
          </g>
          <path d="M488 466 Q520 440 552 466" fill="none" stroke="#8a5a3b" strokeWidth="8" />
          <Carrot x={140} y={600} s={0.8} rot={30} />

          {/* the Autumn Lands, south of the valley (levels 11-22) */}
          <path d="M0 655 Q180 615 380 650 T760 645 T1000 630 L1000 1720 L0 1720 Z" fill="url(#far-land)" />
          <path d="M0 930 Q260 890 520 930 T1000 910 L1000 1720 L0 1720 Z" fill="#e0a85a" opacity=".45" />
          {/* the river ends in a lake */}
          <path d="M470 640 L520 640 Q530 660 515 675 L470 680 Q462 660 470 640 Z" fill="#5fb0d8" />
          <ellipse cx="480" cy="690" rx="62" ry="22" fill="#5fb0d8" />
          <path d="M455 688 q14 -5 28 0" stroke="#bfe7ff" strokeWidth="3" fill="none" strokeLinecap="round" />
          {/* Gopher Peak */}
          <path d="M820 890 L940 690 L1060 890 Z" fill="#a7b4c4" />
          <path d="M940 690 L972 744 L952 734 L938 748 L922 734 L908 744 Z" fill="#fff" />
          <line x1="940" y1="690" x2="940" y2="660" stroke="#2b3a4a" strokeWidth="3" />
          <path className="flag" d="M940 660 L962 667 L940 674 Z" fill="#f6c445" />
          {/* weather vane on Weather Hill */}
          <g transform="translate(965 400)" stroke="#2b3a4a" strokeWidth="3" strokeLinecap="round">
            <line x1="0" y1="0" x2="0" y2="-52" />
            <path d="M-16 -46 L16 -46 M10 -52 L16 -46 L10 -40" fill="none" />
            <circle cx="0" cy="-52" r="4" fill="#f6c445" />
          </g>
          {/* mine entrance */}
          <g transform="translate(950 640)">
            <path d="M-34 0 L-34 -26 Q0 -58 34 -26 L34 0 Z" fill="#8a6a4a" stroke="#2b3a4a" strokeWidth="3" />
            <path d="M-20 0 L-20 -20 Q0 -40 20 -20 L20 0 Z" fill="#2c1b0f" />
          </g>
          {/* signpost */}
          <g transform="translate(770 700)" stroke="#2b3a4a" strokeWidth="2">
            <rect x="-3" y="-40" width="6" height="40" fill="#8a5a3b" />
            <path d="M-26 -40 L18 -40 L26 -33 L18 -26 L-26 -26 Z" fill="#f6c445" />
          </g>
          {/* barn */}
          <g transform="translate(235 715)">
            <rect x="-30" y="-34" width="60" height="34" fill="#d9534f" stroke="#2b3a4a" strokeWidth="2.5" />
            <path d="M-36 -32 L0 -58 L36 -32 Z" fill="#a23b37" stroke="#2b3a4a" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M-10 0 L-10 -20 L10 -20 L10 0 M-10 -20 L10 0 M10 -20 L-10 0" fill="#fff3de" stroke="#fff3de" strokeWidth="2" />
          </g>
          {/* pebble pond */}
          <ellipse cx="225" cy="860" rx="44" ry="15" fill="#5fb0d8" />
          {[[190, 872], [258, 868], [215, 878]].map(([x, y]) => (
            <ellipse key={x} cx={x} cy={y} rx="7" ry="4" fill="#9aa5ad" stroke="#2b3a4a" strokeWidth="1.5" />
          ))}
          {/* wagon */}
          <g transform="translate(55 1050)">
            <rect x="-28" y="-26" width="56" height="20" fill="#c08a4f" stroke="#2b3a4a" strokeWidth="2.5" />
            <circle cx="-16" cy="-4" r="8" fill="#6b4529" stroke="#2b3a4a" strokeWidth="2.5" />
            <circle cx="16" cy="-4" r="8" fill="#6b4529" stroke="#2b3a4a" strokeWidth="2.5" />
          </g>
          {/* lanterns */}
          <path d="M410 930 Q470 950 530 930" fill="none" stroke="#2b3a4a" strokeWidth="2" />
          {[430, 470, 510].map((x, i) => (
            <rect key={x} x={x - 6} y={934 + (i === 1 ? 8 : 0)} width="12" height="16" rx="5" fill="#ffd34d" stroke="#2b3a4a" strokeWidth="2" />
          ))}
          {/* echo cave */}
          <g transform="translate(735 1150)">
            <path d="M-70 0 Q-60 -70 0 -76 Q60 -70 70 0 Z" fill="#7d7670" stroke="#2b3a4a" strokeWidth="3" />
            <path d="M-26 0 Q-24 -38 0 -40 Q24 -38 26 0 Z" fill="#1d1f3a" />
          </g>
          {/* podium */}
          <g transform="translate(860 1060)" stroke="#2b3a4a" strokeWidth="2.5">
            <rect x="-14" y="-34" width="28" height="34" fill="#f6c445" />
            <rect x="-40" y="-22" width="26" height="22" fill="#cfd6dc" />
            <rect x="14" y="-14" width="26" height="14" fill="#e0a06a" />
          </g>
          {[[50, 720], [600, 690], [570, 880], [255, 930], [700, 880], [60, 1150], [390, 1150]].map(([x, y], i) => (
            <Tree key={`a${i}`} x={x} y={y} s={0.7} color={["#e07a2f", "#d9a12b", "#c4532d"][i % 3]} />
          ))}

          {/* the Starlight Coast and its islands (levels 23-33) */}
          <path d="M0 1195 Q250 1170 500 1195 T1000 1185 L1000 1720 L0 1720 Z" fill="#f0dca6" />
          <path d="M0 1370 Q120 1340 260 1375 T560 1365 T1000 1360 L1000 1720 L0 1720 Z" fill="url(#sea)" />
          <path d="M0 1370 Q120 1340 260 1375 T560 1365 T1000 1360" fill="none" stroke="#fff" strokeWidth="5" opacity=".7" />
          {[[140, 1460], [360, 1600], [700, 1420], [880, 1700], [520, 1680], [60, 1650]].map(([x, y], i) => (
            <path key={`w${i}`} d={`M${x} ${y} q12 -8 24 0 q12 8 24 0`} stroke="#bfe7ff" strokeWidth="3" fill="none" strokeLinecap="round" />
          ))}
          {/* islands under the sea levels */}
          {[[240, 1528, 62], [420, 1462, 40], [600, 1580, 80], [780, 1488, 44], [925, 1625, 60]].map(([x, y, r]) => (
            <ellipse key={`i${x}`} cx={x} cy={y} rx={r} ry={r * 0.36} fill="#f0dca6" stroke="#d8bd7e" strokeWidth="3" />
          ))}
          <path d="M600 1572 m-34 -6 l4 -40 q14 -10 22 4 M570 1526 q-16 -6 -26 6 M574 1526 q12 -16 26 -10" stroke="#5b8f3a" strokeWidth="5" fill="none" strokeLinecap="round" />
          <path d="M632 1568 l8 -8 m-8 0 l8 8" stroke="#d9534f" strokeWidth="4" strokeLinecap="round" />
          {/* lighthouse */}
          <g transform="translate(150 1250)">
            <path d="M-12 0 L-8 -70 L8 -70 L12 0 Z" fill="#fff" stroke="#2b3a4a" strokeWidth="2.5" />
            <path d="M-11 -20 L11 -20 L10 -36 L-10 -36 Z M-9 -50 L9 -50 L8 -62 L-8 -62 Z" fill="#d9534f" />
            <rect x="-9" y="-82" width="18" height="12" fill="#ffd34d" stroke="#2b3a4a" strokeWidth="2.5" />
            <path d="M-12 -82 L0 -94 L12 -82 Z" fill="#d9534f" stroke="#2b3a4a" strokeWidth="2.5" />
          </g>
          {/* harbour pier and stalls */}
          <path d="M985 1290 L985 1380 M965 1290 L965 1380" stroke="#8a5a3b" strokeWidth="6" />
          <rect x="955" y="1284" width="40" height="8" fill="#a8744a" />
          <g transform="translate(690 1250)">
            <rect x="-24" y="-18" width="48" height="18" fill="#e9c58f" stroke="#2b3a4a" strokeWidth="2" />
            <path d="M-28 -18 L28 -18 L24 -30 L-24 -30 Z" fill="#00add8" stroke="#2b3a4a" strokeWidth="2" />
          </g>
          {[[520, 1225], [545, 1235], [660, 1310]].map(([x, y]) => (
            <path key={`s${x}`} d={`M${x} ${y} l-8 -10 a10 10 0 0 1 16 0 Z`} fill="#ffb3a7" stroke="#2b3a4a" strokeWidth="1.5" />
          ))}
          {/* boats */}
          {[[700, 1530], [860, 1430]].map(([x, y]) => (
            <g key={`b${x}`} transform={`translate(${x} ${y})`}>
              <path d="M-22 0 L22 0 L14 12 L-14 12 Z" fill="#a8744a" stroke="#2b3a4a" strokeWidth="2" />
              <line x1="0" y1="0" x2="0" y2="-30" stroke="#2b3a4a" strokeWidth="2" />
              <path d="M2 -28 L18 -4 L2 -4 Z" fill="#fff" stroke="#2b3a4a" strokeWidth="1.5" />
            </g>
          ))}
          <g transform="translate(40 1440) rotate(-25)">
            <rect x="-6" y="-16" width="12" height="22" rx="4" fill="#8fd1b0" stroke="#2b3a4a" strokeWidth="2" />
            <rect x="-3" y="-22" width="6" height="7" fill="#a8744a" />
          </g>

          {/* the Signal Citadel across the sea: the security levels (34-46) */}
          <path d="M0 1750 Q200 1715 420 1745 T800 1735 T1000 1725 L1000 2460 L0 2460 Z" fill="#3d4b63" />
          <path d="M0 1750 Q200 1715 420 1745 T800 1735 T1000 1725" fill="none" stroke="#bfe7ff" strokeWidth="5" opacity=".6" />
          <path d="M0 2140 Q250 2110 500 2145 T1000 2130 L1000 2460 L0 2460 Z" fill="#33405a" />
          {/* glowing circuit lines in the ground */}
          <path d="M40 1960 H200 V2000 H380 M560 1940 H640 V1990 H800 M120 2200 H300 V2180 H420 M560 2360 H760 V2330 H960 M40 2380 H180"
            fill="none" stroke="#00add8" strokeWidth="3" opacity=".45" strokeLinecap="round" />
          {[[200, 2000], [380, 2000], [800, 1990], [420, 2180], [960, 2330], [180, 2380]].map(([x, y]) => (
            <circle key={`c${x}${y}`} cx={x} cy={y} r="5" fill="#7fe3ff" className="twinkle" />
          ))}
          {/* the citadel walls and towers */}
          <path d="M520 1930 H1000 M520 1930 V1905 H545 V1930 M590 1930 V1905 H615 V1930 M660 1930 V1905 H685 V1930 M730 1930 V1905 H755 V1930"
            stroke="#1c2436" strokeWidth="4" fill="none" />
          {[[960, 1900], [560, 2150], [80, 2140], [990, 2360]].map(([x, y]) => (
            <g key={`t${x}`} transform={`translate(${x} ${y})`}>
              <rect x="-16" y="-70" width="32" height="70" fill="#5a6684" stroke="#1c2436" strokeWidth="3" />
              <path d="M-20 -70 V-82 H-10 V-74 H-4 V-82 H4 V-74 H10 V-82 H20 V-70 Z" fill="#5a6684" stroke="#1c2436" strokeWidth="3" />
              <rect x="-6" y="-56" width="12" height="16" fill="#7fe3ff" />
            </g>
          ))}
          {/* radar dish on the practice range */}
          <g transform="translate(330 1935)" stroke="#1c2436" strokeWidth="3">
            <line x1="0" y1="0" x2="0" y2="-26" />
            <path d="M-22 -34 Q0 -6 22 -34 Z" fill="#c9d3ff" />
          </g>
          {/* the citadel's own stars */}
          {[[60, 1790], [300, 1770], [520, 1880], [940, 1790], [150, 2260], [620, 2390], [760, 2160]].map(([x, y], i) => (
            <circle key={`st${i}`} className="twinkle" style={{ animationDelay: `${(i % 4) * 0.5}s` }} cx={x} cy={y} r="2" fill="#fff" />
          ))}

          {/* the Robot Workshop below the Citadel: the AI security levels (47-55) */}
          <path d="M0 2440 Q250 2410 500 2445 T1000 2430 L1000 2900 L0 2900 Z" fill="#3a3358" />
          <path d="M0 2440 Q250 2410 500 2445 T1000 2430" fill="none" stroke="#8a7fd0" strokeWidth="5" opacity=".7" />
          <path d="M0 2700 Q300 2670 600 2705 T1000 2690 L1000 2900 L0 2900 Z" fill="#312b4c" />
          {/* pipes and gears */}
          <path d="M30 2640 H240 V2680 H520 M620 2660 H860 V2620 M80 2860 H260 M560 2870 H960"
            fill="none" stroke="#8a7fd0" strokeWidth="4" opacity=".5" strokeLinecap="round" />
          {[[240, 2680, 18], [860, 2620, 14], [260, 2860, 12], [960, 2870, 16]].map(([x, y, r]) => (
            <g key={`g${x}`} transform={`translate(${x} ${y})`}>
              <circle r={r} fill="#8a7fd0" stroke="#100e26" strokeWidth="3" />
              <circle r={r / 3} fill="#3a3358" />
            </g>
          ))}
          {/* the workshop roof with a lit sign */}
          <g transform="translate(560 2650)" stroke="#100e26" strokeWidth="3">
            <rect x="-60" y="-40" width="120" height="40" fill="#453d68" />
            <path d="M-70 -40 L0 -74 L70 -40 Z" fill="#2c2846" />
            <rect x="-14" y="-30" width="28" height="18" fill="#7fe3ff" />
          </g>
          {[[60, 2480], [450, 2500], [960, 2500], [180, 2760], [800, 2860]].map(([x, y], i) => (
            <circle key={`ws${i}`} className="twinkle" style={{ animationDelay: `${(i % 3) * 0.6}s` }} cx={x} cy={y} r="2" fill="#fff" />
          ))}

          {/* the Tool Library at the bottom: the Go library levels (56-63) */}
          <path d="M0 2940 Q250 2910 500 2945 T1000 2930 L1000 3400 L0 3400 Z" fill="#c9a77c" />
          <path d="M0 2940 Q250 2910 500 2945 T1000 2930" fill="none" stroke="#f3e2bd" strokeWidth="5" opacity=".8" />
          <path d="M0 3150 Q300 3120 600 3155 T1000 3140 L1000 3400 L0 3400 Z" fill="#b48e63" />
          {/* bookshelves */}
          {[[260, 3150], [520, 3140], [760, 3150], [80, 3190], [930, 3360], [300, 3390]].map(([x, y]) => (
            <g key={`b${x}`} transform={`translate(${x} ${y})`} stroke="#4a3220" strokeWidth="3">
              <rect x="-34" y="-60" width="68" height="60" fill="#8a5a3b" />
              <line x1="-34" y1="-30" x2="34" y2="-30" />
              {[-26, -16, -6, 4, 14, 24].map((bx, i) => (
                <rect key={bx} x={bx} y={i % 2 ? -56 : -54} width="8" height={i % 2 ? 24 : 22} strokeWidth="1.5"
                  fill={["#e05a47", "#00add8", "#f6c445", "#5bd16b", "#8a7fd0", "#f08c2e"][i]} />
              ))}
              {[-26, -14, -2, 10, 22].map((bx, i) => (
                <rect key={`l${bx}`} x={bx} y="-26" width="9" height="24" strokeWidth="1.5"
                  fill={["#5bd16b", "#e05a47", "#00add8", "#f6c445", "#8a7fd0"][i]} />
              ))}
            </g>
          ))}
          {/* a big open book in the middle */}
          <g transform="translate(520 3360)" stroke="#4a3220" strokeWidth="3">
            <path d="M0 0 Q-40 -14 -80 0 V-40 Q-40 -54 0 -40 Z" fill="#fff8ea" />
            <path d="M0 0 Q40 -14 80 0 V-40 Q40 -54 0 -40 Z" fill="#fff8ea" />
            <text x="-62" y="-18" fontSize="12" fontFamily="monospace" fill="#00add8" stroke="none">import</text>
          </g>

          {/* the Web Works at the very bottom: the web and API levels (64-75) */}
          <path d="M0 3440 Q250 3410 500 3445 T1000 3430 L1000 4040 L0 4040 Z" fill="#7fb8b4" />
          <path d="M0 3440 Q250 3410 500 3445 T1000 3430" fill="none" stroke="#e7f7f5" strokeWidth="5" opacity=".8" />
          <path d="M0 3840 Q300 3810 600 3845 T1000 3830 L1000 4040 L0 4040 Z" fill="#6aa6a2" />
          {/* server racks with blinking lights */}
          {[[300, 3650], [760, 3660], [60, 3680], [520, 3860], [960, 3850], [250, 4030]].map(([x, y], i) => (
            <g key={`r${x}`} transform={`translate(${x} ${y})`} stroke="#1f3a40" strokeWidth="3">
              <rect x="-22" y="-64" width="44" height="64" rx="4" fill="#3b5f66" />
              {[0, 1, 2].map((j) => (
                <g key={j}>
                  <rect x="-16" y={-58 + j * 20} width="32" height="14" rx="2" fill="#24454c" strokeWidth="2" />
                  <circle className="twinkle" style={{ animationDelay: `${((i + j) % 3) * 0.5}s` }}
                    cx="10" cy={-51 + j * 20} r="3" fill={j === 1 ? "#5bd16b" : "#f6c445"} strokeWidth="0" />
                </g>
              ))}
            </g>
          ))}
          {/* cables between the racks */}
          <path d="M300 3640 Q530 3600 760 3650 M520 3850 Q740 3800 960 3840" fill="none" stroke="#24454c"
            strokeWidth="4" opacity=".6" strokeLinecap="round" />
          {/* a big browser window sign */}
          <g transform="translate(500 3620)" stroke="#1f3a40" strokeWidth="3">
            <rect x="-70" y="-46" width="140" height="56" rx="6" fill="#e7f7f5" />
            <rect x="-70" y="-46" width="140" height="14" rx="6" fill="#00add8" />
            <text x="-58" y="-6" fontSize="14" fontFamily="monospace" fill="#1f3a40" stroke="none">GET /api</text>
          </g>

          {/* the trail */}
          <path d={path} fill="none" stroke="#f3e2bd" strokeWidth="18" strokeLinecap="round" />
          <path d={path} fill="none" stroke="#c9a46b" strokeWidth="4" strokeDasharray="2 14" strokeLinecap="round" />
          <path className="trail-done" d={donePath} fill="none" stroke="#f6c445" strokeWidth="6" strokeLinecap="round" opacity=".9" />

          {/* level nodes */}
          {levels.map((l) => {
            const t = themeFor(l.id);
            const stars = progress.stars[l.id] || 0;
            const cls = stars ? "done" : l.id === nextId ? "open next" : "open";
            return (
              <g
                key={l.id}
                className={`map-node ${cls}`}
                transform={`translate(${t.x} ${t.y})`}
                onClick={() => onPlay(l.id)}
                onMouseEnter={() => setHover(l.id)}
                onMouseLeave={() => setHover(null)}
                onFocus={() => setHover(l.id)}
                onBlur={() => setHover(null)}
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onPlay(l.id); } }}
                tabIndex={0}
                role="button"
                aria-label={`Level ${l.id}: ${l.title}${stars ? `, ${stars} stars` : l.id === nextId ? ", next" : ", open"}`}
                filter="url(#soft)"
              >
                {l.id === nextId && !stars && <circle className="pulse" r="30" fill="none" stroke="#00add8" strokeWidth="4" />}
                <circle r="24" />
                <text y="7" textAnchor="middle">{l.id}</text>
                {stars > 0 && (
                  <g transform="translate(0 -36)">
                    {[1, 2, 3].map((i) => (
                      <text key={i} x={(i - 2) * 15} y="0" textAnchor="middle"
                        className={i <= stars ? "node-star on" : "node-star"}>★</text>
                    ))}
                  </g>
                )}
              </g>
            );
          })}
        </svg>

        <div
          ref={gopherRef}
          className="map-gopher"
          style={{ left: `${(g.x / MAP_W) * 100}%`, top: `${(g.y / MAP_H) * 100}%` }}
          aria-hidden="true"
        >
          <Gopher size={64} mood={walking ? "happy" : "idle"} walking={walking} />
        </div>
      </div>

      {focus && (
        <aside className="map-card">
          <div className="map-card-place">{themeFor(focus.id).place}</div>
          <h2>Level {focus.id}: {focus.title}</h2>
          <p className="map-card-concept"><span className="chip">{focus.concept}</span></p>
          <p>{focus.story}</p>
          {progress.stars[focus.id] ? <StarRow n={progress.stars[focus.id]} size={22} /> : null}
          <button className="btn btn-play" onClick={() => onPlay(focus.id)}>
            {progress.stars[focus.id] ? "Play again" : "Play ▶"}
          </button>
        </aside>
      )}
    </div>
  );
}

export { StarRow };
