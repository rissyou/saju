import { AI_BADGE, TELLER } from "@/lib/teller";
import TellerVideo from "./TellerVideo";

/** 달과 별, 네 기둥을 그린 기본 문양 (점술가 영상이 없을 때) */
function Emblem() {
  return (
    <svg viewBox="0 0 200 200" className="mx-auto size-40" aria-hidden>
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f3dc9a" />
          <stop offset="1" stopColor="#a8842f" />
        </linearGradient>
        <radialGradient id="glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#d4af5a" stopOpacity="0.25" />
          <stop offset="1" stopColor="#d4af5a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="100" cy="100" r="98" fill="url(#glow)" />
      <circle cx="100" cy="100" r="78" fill="none" stroke="url(#g)" strokeWidth="1.2" />
      <circle cx="100" cy="100" r="70" fill="none" stroke="url(#g)" strokeWidth="0.6" strokeDasharray="2 5" />
      {/* 초승달 */}
      <path d="M118 58a34 34 0 1 0 0 64a27 27 0 1 1 0-64z" fill="url(#g)" opacity="0.95" />
      {/* 별 */}
      {[
        [62, 62, 2.2],
        [142, 70, 1.6],
        [150, 128, 2],
        [56, 136, 1.4],
        [100, 34, 1.8],
      ].map(([x, y, r]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill="#f3dc9a" />
      ))}
    </svg>
  );
}

export default function TellerHero() {
  const media = TELLER.video ?? TELLER.poster;
  if (!media) return <Emblem />;
  return (
    <figure className="relative mx-auto w-full overflow-hidden rounded-3xl gold-frame">
      {TELLER.video ? (
        <TellerVideo src={TELLER.video} poster={TELLER.poster} label={TELLER.name ? `${TELLER.name} 영상` : "점술가 영상"} />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element -- 정적 파일 한 장, 크기 고정
        <img className="aspect-[3/4] w-full object-cover object-[center_30%]" src={TELLER.poster!} alt={TELLER.name ?? "점술가"} />
      )}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-paper via-paper/60 to-transparent" />
      {TELLER.name && (
        <p className="pointer-events-none absolute bottom-4 left-4 text-left">
          <span className="flex items-baseline gap-1.5">
            <span className="font-serif text-xl font-bold gold-text">{TELLER.name}</span>
            <span className="text-[10px] text-ink-soft">{AI_BADGE}</span>
          </span>
          <span className="text-xs text-ink">당신의 사주를 풀어 드려요</span>
        </p>
      )}
    </figure>
  );
}
