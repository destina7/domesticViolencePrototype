/*
 * Animated how-tos for the two gestures in the cover app, shown on setup's "Your private way in" cards.
 * Both draw a small phone with Bloom on it, matching the real screen (screens/cover.tsx): the title on the coloured
 * block, a card per habit, the card with the progress ring at the bottom, the tabs. Each loops every 7 seconds; the
 * timings live in index.css (the ti-… and hr-… keyframes). With reduced motion on, each shows one still frame: the
 * finger on the ring.
 */

/** Progress ring in the drawing: centre (56, 159), radius 9, so its length is 2πr ≈ 56.5. Drawn 4 of 6 done. */
const RING = 56.5;
const RING_X = 56;
const RING_Y = 159;

/** Colours from the scheme's roles, which an SVG attribute can't read: set as style instead. */
const fill = (role: string) => ({ fill: `var(--c-${role})` });

/** The phone and Bloom on it, shared by both drawings. */
function BloomPhone({ cover }: { cover: string }) {
  const rows = [50, 67, 84, 101, 118];
  return (
    <>
      {/* Phone */}
      <rect x="30" y="10" width="100" height="200" rx="16" fill="#fff" stroke="#1a1a1a" strokeWidth="2" />
      {/* The coloured block behind the greeting */}
      <path d="M31 59V26a15 15 0 0 1 15-15h68a15 15 0 0 1 15 15v33z" style={fill("primary-container")} />
      <rect x="70" y="16" width="20" height="4" rx="2" fill="#1a1a1a" />

      {/* Bloom: title, a card per habit (round checks), the ring card, tabs */}
      <text x="42" y="40" className="f-b" fontSize="11" fill="#1a1a1a">{cover}</text>
      {rows.map((y, i) => (
        <g key={y}>
          <rect x="40" y={y + 1} width="80" height="15" rx="5" fill="#fff" stroke="#c7c7c7" strokeWidth="1" />
          <circle cx="48" cy={y + 8.5} r="3" style={fill("primary")} />
          <rect x="55" y={y + 7} width={[34, 40, 26, 30, 36][i]} height="3" rx="1.5" fill="#999" />
          <circle cx="111" cy={y + 8.5} r="3.2" strokeWidth="1"
            style={i < 4 ? { fill: "var(--c-primary)", stroke: "var(--c-primary)" } : { fill: "none", stroke: "var(--c-on-surface-var)" }} />
        </g>
      ))}
      <rect x="40" y={RING_Y - 17} width="80" height="34" rx="6" fill="none" stroke="#c7c7c7" strokeWidth="1.2" />
      <circle cx={RING_X} cy={RING_Y} r="9" fill="none" stroke="#ebebeb" strokeWidth="3" />
      <circle cx={RING_X} cy={RING_Y} r="9" fill="none" strokeWidth="3" strokeLinecap="round" style={{ stroke: "var(--c-primary)" }}
        strokeDasharray={RING} strokeDashoffset={RING / 3} transform={`rotate(-90 ${RING_X} ${RING_Y})`} />
      <text x={RING_X} y={RING_Y + 2} textAnchor="middle" className="f-b" fontSize="5.5" fill="#1a1a1a">4/6</text>
      <rect x="72" y={RING_Y - 6} width="38" height="4" rx="2" fill="#c7c7c7" />
      <rect x="72" y={RING_Y + 2} width="26" height="3" rx="1.5" fill="#ebebeb" />
      <line x1="31" y1="186" x2="129" y2="186" stroke="#ebebeb" strokeWidth="1" />
      {[43, 68, 92, 117].map((x, i) => (
        <rect key={x} x={x - 3.5} y="193" width="7" height="7" rx="2" fill={i === 0 ? "#1a1a1a" : "none"} stroke="#1a1a1a" strokeWidth="1" />
      ))}
    </>
  );
}

/** Finger coming in from the lower right, its tip at the ring. `className` picks the keyframes that move it. */
function Finger({ className }: { className: string }) {
  return (
    <g transform={`translate(${RING_X + 1} ${RING_Y + 2}) rotate(-45)`}>
      <g className={className}>
        <rect x="-11" y="-2" width="22" height="110" rx="11" fill="#fff" stroke="#1a1a1a" strokeWidth="2" />
        <rect x="-6.5" y="3" width="13" height="15" rx="5.5" fill="none" stroke="#1a1a1a" strokeWidth="1.3" />
        <line x1="-7" y1="34" x2="7" y2="34" stroke="#1a1a1a" strokeWidth="1.2" strokeLinecap="round" />
      </g>
    </g>
  );
}

/** Three dots under the phone that fill one by one: taps in one drawing, seconds in the other. */
function Counter({ prefix }: { prefix: string }) {
  return (
    <>
      {[68, 80, 92].map((x, i) => (
        <g key={x}>
          <circle cx={x} cy="222" r="3.5" fill="none" stroke="#1a1a1a" strokeWidth="1.2" />
          <circle className={`${prefix}${i + 1}`} cx={x} cy="222" r="3.5" fill="#1a1a1a" opacity="0" />
        </g>
      ))}
    </>
  );
}

/**
 * The way in: a finger taps the progress ring three times, a ripple and a dot under the phone mark each tap, then
 * Nura opens.
 */
export function TapRingArt({ cover }: { cover: string }) {
  return (
    <svg data-art="tap-ring" viewBox="0 0 160 232" className="ti-anim h-full w-full" role="img"
      aria-label={`Animation: a finger taps the progress ring in ${cover} 3 times, then Nura opens`}>
      <defs>
        <clipPath id="ti-screen"><rect x="31" y="11" width="98" height="198" rx="15" /></clipPath>
      </defs>

      <BloomPhone cover={cover} />

      {/* A ripple on the ring for each tap */}
      <circle className="ti-ripple" cx={RING_X} cy={RING_Y} r="13" fill="none" stroke="#1a1a1a" strokeWidth="1.5" opacity="0" />

      {/* Nura opens: title, a few lines, the three capture buttons */}
      <g className="ti-nura" opacity="0" clipPath="url(#ti-screen)">
        <rect x="31" y="11" width="98" height="198" fill="#fff" />
        <rect x="70" y="16" width="20" height="4" rx="2" fill="#1a1a1a" />
        <text x="42" y="44" className="f-b" fontSize="13" fill="#1a1a1a">Nura</text>
        <rect x="42" y="58" width="76" height="16" rx="5" fill="none" stroke="#c7c7c7" strokeWidth="1.2" />
        <rect x="42" y="78" width="76" height="16" rx="5" fill="none" stroke="#c7c7c7" strokeWidth="1.2" />
        <rect x="42" y="98" width="76" height="16" rx="5" fill="none" stroke="#c7c7c7" strokeWidth="1.2" />
        <rect x="42" y="140" width="76" height="12" rx="6" fill="#1a1a1a" />
        <rect x="42" y="156" width="76" height="12" rx="6" fill="#1a1a1a" />
        <rect x="42" y="172" width="76" height="12" rx="6" fill="#1a1a1a" />
        <line x1="31" y1="192" x2="129" y2="192" stroke="#ebebeb" strokeWidth="1" />
      </g>

      <Finger className="ti-finger" />
      <Counter prefix="ti-dot" />
    </svg>
  );
}

/**
 * The hidden recording: a finger presses the progress ring and keeps holding it. An arc around the ring fills over
 * 3 seconds and a dot under the phone fills each second; then the ring turns orange and a small "rec" mark shows the
 * recording has started, the finger lets go, and Bloom stays on screen (Nura never opens).
 */
export function HoldRingArt({ cover }: { cover: string }) {
  // Hold arc around the ring: radius 13, so its length is 2πr ≈ 81.7 (also in the hr-arc keyframes).
  const ARC = 81.7;
  return (
    <svg data-art="hold-ring" viewBox="0 0 160 232" className="hr-anim h-full w-full" role="img"
      aria-label={`Animation: a finger holds the progress ring in ${cover} for 3 seconds, and a recording starts in secret`}>
      <BloomPhone cover={cover} />

      {/* The 3 seconds, filling around the ring while the finger holds it */}
      <circle className="hr-arc" cx={RING_X} cy={RING_Y} r="13" fill="none" stroke="#1a1a1a" strokeWidth="1.5" strokeLinecap="round"
        strokeDasharray={ARC} strokeDashoffset="0" transform={`rotate(-90 ${RING_X} ${RING_Y})`} />

      {/* The recording has started: the ring turns orange (a "focus session") and a small rec mark shows at the top */}
      <g className="hr-rec" opacity="0">
        <circle cx={RING_X} cy={RING_Y} r="9" fill="none" strokeWidth="3" strokeLinecap="round" style={{ stroke: "var(--c-cover-focus)" }}
          strokeDasharray={RING} strokeDashoffset={RING / 3} transform={`rotate(-90 ${RING_X} ${RING_Y})`} />
        <circle cx="103" cy="18" r="2" fill="#1a1a1a" />
        <text x="107" y="20" className="f-s" fontSize="6" fill="#1a1a1a">rec</text>
      </g>

      <Finger className="hr-finger" />
      <Counter prefix="hr-dot" />
    </svg>
  );
}
