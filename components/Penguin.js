// 귀여운 펭귄 SVG. scarf: 목도리 색, bow: 리본 여부, wave: 손 흔들기
export default function Penguin({ size = 80, scarf = '#ff8fab', bow = false, wave = false, flip = false, className = '' }) {
  return (
    <svg
      className={`penguin ${wave ? 'penguin-wave' : ''} ${className}`}
      width={size}
      height={size}
      viewBox="0 0 100 100"
      style={flip ? { transform: 'scaleX(-1)' } : undefined}
      aria-hidden="true"
    >
      {/* 발 */}
      <ellipse cx="38" cy="93" rx="9" ry="4" fill="#ffb347" />
      <ellipse cx="62" cy="93" rx="9" ry="4" fill="#ffb347" />
      {/* 날개 */}
      <ellipse cx="17" cy="60" rx="7" ry="17" fill="#3d4a66" transform="rotate(18 17 60)" />
      <g className="penguin-arm">
        <ellipse cx="83" cy="60" rx="7" ry="17" fill="#3d4a66" transform="rotate(-18 83 60)" />
      </g>
      {/* 몸 */}
      <ellipse cx="50" cy="56" rx="33" ry="38" fill="#3d4a66" />
      <ellipse cx="50" cy="63" rx="23" ry="28" fill="#fffdf8" />
      {/* 얼굴 */}
      <ellipse cx="50" cy="38" rx="22" ry="17" fill="#fffdf8" />
      <circle cx="41" cy="36" r="4" fill="#2b2b2b" />
      <circle cx="59" cy="36" r="4" fill="#2b2b2b" />
      <circle cx="42.4" cy="34.6" r="1.4" fill="#fff" />
      <circle cx="60.4" cy="34.6" r="1.4" fill="#fff" />
      <ellipse cx="33" cy="44" rx="4.5" ry="3" fill="#ffb3c6" opacity="0.9" />
      <ellipse cx="67" cy="44" rx="4.5" ry="3" fill="#ffb3c6" opacity="0.9" />
      <path d="M45 42 Q50 49 55 42 Z" fill="#ffb347" />
      {/* 목도리 */}
      <path d="M25 52 Q50 62 75 52 L75 59 Q50 69 25 59 Z" fill={scarf} />
      <rect x="60" y="58" width="8" height="15" rx="3" fill={scarf} />
      {/* 리본 */}
      {bow && (
        <g transform="translate(66 18)">
          <path d="M0 0 L-10 -6 L-10 6 Z" fill="#ff8fab" />
          <path d="M0 0 L10 -6 L10 6 Z" fill="#ff8fab" />
          <circle cx="0" cy="0" r="3" fill="#ff6f91" />
        </g>
      )}
    </svg>
  );
}

export function PenguinCouple({ size = 70 }) {
  return (
    <div className="penguin-couple">
      <Penguin size={size} scarf="#a0c4ff" />
      <span className="heart-float">💗</span>
      <Penguin size={size} scarf="#ffafcc" bow flip />
    </div>
  );
}
