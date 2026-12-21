// 우리 펭귄 인형 이미지 (public/penguin*.webp)
// size: 높이(px), wave: 살랑살랑 흔들기, flip: 좌우 반전, face: 동그란 얼굴 아바타
export default function Penguin({ size = 80, wave = false, flip = false, face = false, className = '' }) {
  if (face) {
    return (
      <img
        src="/penguin-face.webp"
        alt=""
        width={size}
        height={size}
        className={`penguin-face ${className}`}
        draggable={false}
      />
    );
  }
  const src = size <= 70 ? '/penguin-sm.webp' : '/penguin.webp';
  return (
    <img
      src={src}
      alt=""
      height={size}
      style={{ height: size, width: 'auto', transform: flip ? 'scaleX(-1)' : undefined }}
      className={`penguin ${wave ? 'penguin-wave' : ''} ${className}`}
      draggable={false}
    />
  );
}

export function PenguinCouple({ size = 70 }) {
  return (
    <div className="penguin-couple">
      <span className="bob"><Penguin size={size} /></span>
      <span className="heart-float">💗</span>
      <span className="bob late"><Penguin size={size} flip /></span>
    </div>
  );
}
