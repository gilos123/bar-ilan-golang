// Gofi, the animated gopher. `mood` changes the face and the animation:
// idle (bobbing and blinking), thinking (while code runs), happy (jumping), sad (drooping).
export default function Gopher({ mood = "idle", size = 120, walking = false, className = "" }) {
  const eyeY = mood === "thinking" ? -4 : mood === "sad" ? 3 : 0;
  const eyeX = mood === "thinking" ? 3 : 0;
  return (
    <svg
      className={`gopher gopher-${mood} ${walking ? "gopher-walking" : ""} ${className}`}
      viewBox="0 0 200 230"
      width={size}
      height={size * 1.15}
      role="img"
      aria-label={`Gofi the gopher looks ${mood}`}
    >
      <ellipse className="gopher-shadow" cx="100" cy="222" rx="62" ry="7" fill="rgba(0,0,0,.18)" />
      <g className="gopher-body">
        {/* ears */}
        <g className={mood === "sad" ? "ears-down" : "ears"}>
          <ellipse cx="52" cy="48" rx="20" ry="18" fill="#6FC3DF" stroke="#2B3A4A" strokeWidth="5" />
          <ellipse cx="148" cy="48" rx="20" ry="18" fill="#6FC3DF" stroke="#2B3A4A" strokeWidth="5" />
          <ellipse cx="52" cy="50" rx="8" ry="7" fill="#F2A7B5" />
          <ellipse cx="148" cy="50" rx="8" ry="7" fill="#F2A7B5" />
        </g>
        {/* feet */}
        <ellipse className="foot foot-l" cx="68" cy="204" rx="22" ry="10" fill="#F4D6A8" stroke="#2B3A4A" strokeWidth="5" />
        <ellipse className="foot foot-r" cx="132" cy="204" rx="22" ry="10" fill="#F4D6A8" stroke="#2B3A4A" strokeWidth="5" />
        {/* body */}
        <path d="M30 100 C30 40 170 40 170 100 L170 170 C170 205 30 205 30 170 Z" fill="#6FC3DF" stroke="#2B3A4A" strokeWidth="5" />
        <path d="M62 150 C62 125 138 125 138 150 L138 172 C138 192 62 192 62 172 Z" fill="#BFE6F2" />
        {/* arms: raised when happy */}
        <g className="arm arm-l">
          <ellipse cx="30" cy={mood === "happy" ? 92 : 132} rx="9" ry="16" fill="#F4D6A8" stroke="#2B3A4A" strokeWidth="5"
            transform={mood === "happy" ? "rotate(-30 30 92)" : "rotate(20 30 132)"} />
        </g>
        <g className="arm arm-r">
          <ellipse cx="170" cy={mood === "happy" ? 92 : 132} rx="9" ry="16" fill="#F4D6A8" stroke="#2B3A4A" strokeWidth="5"
            transform={mood === "happy" ? "rotate(30 170 92)" : "rotate(-20 170 132)"} />
        </g>
        {/* eyes */}
        <g className="eyes">
          <circle cx="72" cy="86" r="22" fill="#fff" stroke="#2B3A4A" strokeWidth="5" />
          <circle cx="128" cy="86" r="22" fill="#fff" stroke="#2B3A4A" strokeWidth="5" />
          {mood === "happy" ? (
            <>
              <path d="M60 90 Q72 76 84 90" fill="none" stroke="#2B3A4A" strokeWidth="6" strokeLinecap="round" />
              <path d="M116 90 Q128 76 140 90" fill="none" stroke="#2B3A4A" strokeWidth="6" strokeLinecap="round" />
            </>
          ) : (
            <g className="pupils" transform={`translate(${eyeX} ${eyeY})`}>
              <circle cx="78" cy="88" r="9" fill="#2B3A4A" />
              <circle cx="122" cy="88" r="9" fill="#2B3A4A" />
              <circle cx="81" cy="84" r="3" fill="#fff" />
              <circle cx="125" cy="84" r="3" fill="#fff" />
            </g>
          )}
          <g className="eyelids">
            <rect x="48" y="62" width="48" height="48" fill="#6FC3DF" />
            <rect x="104" y="62" width="48" height="48" fill="#6FC3DF" />
          </g>
          {mood === "sad" && (
            <>
              <path d="M52 62 L90 72" stroke="#2B3A4A" strokeWidth="5" strokeLinecap="round" />
              <path d="M148 62 L110 72" stroke="#2B3A4A" strokeWidth="5" strokeLinecap="round" />
            </>
          )}
        </g>
        {/* snout and teeth */}
        <ellipse cx="100" cy="114" rx="20" ry="13" fill="#F4D6A8" stroke="#2B3A4A" strokeWidth="4" />
        <ellipse cx="100" cy="106" rx="8" ry="5.5" fill="#2B3A4A" />
        {mood === "happy" ? (
          <path d="M86 124 Q100 142 114 124 Z" fill="#9b3d4a" stroke="#2B3A4A" strokeWidth="3" />
        ) : (
          <>
            <rect x="93" y="121" width="14" height="13" rx="2" fill="#fff" stroke="#2B3A4A" strokeWidth="3" />
            <line x1="100" y1="121" x2="100" y2="134" stroke="#2B3A4A" strokeWidth="2.5" />
          </>
        )}
        <circle cx="50" cy="114" r="7" fill="#F2A7B5" opacity={mood === "happy" ? 1 : 0.7} />
        <circle cx="150" cy="114" r="7" fill="#F2A7B5" opacity={mood === "happy" ? 1 : 0.7} />
        {mood === "sad" && <path className="tear" d="M58 104 q-5 9 0 13 q5 -4 0 -13" fill="#7cc6f0" />}
      </g>
      {mood === "thinking" && (
        <g className="think-dots">
          <circle cx="160" cy="30" r="6" fill="#2B3A4A" />
          <circle cx="176" cy="18" r="6" fill="#2B3A4A" />
          <circle cx="192" cy="6" r="6" fill="#2B3A4A" />
        </g>
      )}
    </svg>
  );
}
