import { useEffect, useState } from "react";
import Gopher from "./Gopher.jsx";
import { Castle, Cloud, House, Pine, Tree, Carrot } from "./Scenery.jsx";
import { MAP_W, MAP_H, themeFor, trailPath } from "../themes.js";

function StarRow({ n, size = 14 }) {
  return (
    <span className="star-row" aria-label={`${n} of 3 stars`}>
      {[1, 2, 3].map((i) => (
        <span key={i} className={i <= n ? "star on" : "star"} style={{ fontSize: size }}>★</span>
      ))}
    </span>
  );
}

export default function WorldMap({ levels, progress, isUnlocked, gopherAt, onPlay, onArrived }) {
  const ids = levels.map((l) => l.id);
  const path = trailPath(ids);
  const doneIds = ids.filter((id) => progress.stars[id]);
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

          {/* the trail */}
          <path d={path} fill="none" stroke="#f3e2bd" strokeWidth="18" strokeLinecap="round" />
          <path d={path} fill="none" stroke="#c9a46b" strokeWidth="4" strokeDasharray="2 14" strokeLinecap="round" />
          <path className="trail-done" d={donePath} fill="none" stroke="#f6c445" strokeWidth="6" strokeLinecap="round" opacity=".9" />

          {/* level nodes */}
          {levels.map((l) => {
            const t = themeFor(l.id);
            const open = isUnlocked(l.id);
            const stars = progress.stars[l.id] || 0;
            const cls = stars ? "done" : open ? "open" : "locked";
            return (
              <g
                key={l.id}
                className={`map-node ${cls}`}
                transform={`translate(${t.x} ${t.y})`}
                onClick={() => open && onPlay(l.id)}
                onMouseEnter={() => setHover(l.id)}
                onMouseLeave={() => setHover(null)}
                onFocus={() => setHover(l.id)}
                onBlur={() => setHover(null)}
                onKeyDown={(e) => { if (open && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); onPlay(l.id); } }}
                tabIndex={open ? 0 : -1}
                role="button"
                aria-disabled={!open}
                aria-label={`Level ${l.id}: ${l.title}${stars ? `, ${stars} stars` : open ? ", open" : ", locked"}`}
                filter="url(#soft)"
              >
                {cls === "open" && <circle className="pulse" r="30" fill="none" stroke="#00add8" strokeWidth="4" />}
                <circle r="24" />
                {cls === "locked" ? (
                  <g className="lock">
                    <path d="M-6 -2 V-7 a6 6 0 0 1 12 0 V-2" fill="none" strokeWidth="3" />
                    <rect x="-9" y="-2" width="18" height="13" rx="3" />
                  </g>
                ) : (
                  <text y="7" textAnchor="middle">{l.id}</text>
                )}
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
          <button
            className="btn btn-play"
            disabled={!isUnlocked(focus.id)}
            onClick={() => onPlay(focus.id)}
          >
            {!isUnlocked(focus.id) ? "Locked" : progress.stars[focus.id] ? "Play again" : "Play ▶"}
          </button>
        </aside>
      )}
    </div>
  );
}

export { StarRow };
