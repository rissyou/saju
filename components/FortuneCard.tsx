import type { Fortune } from "@/lib/today";
import { RELATION_TONE } from "@/lib/sinnyeon/relations";

const TONE_STYLE = { good: "bg-wood/10 text-wood", caution: "bg-seal/10 text-seal", neutral: "bg-ink/5 text-ink" } as const;

export function Stars({ value }: { value: number }) {
  return (
    <span className="text-earth" role="img" aria-label={`5점 중 ${value}점`}>
      {"★".repeat(value)}
      <span className="text-line">{"★".repeat(5 - value)}</span>
    </span>
  );
}

/** 운세 한 장 (띠별·내 맞춤 공용) */
export default function FortuneCard({ heading, fortune, open = false }: { heading: string; fortune: Fortune; open?: boolean }) {
  return (
    <details open={open} className="group rounded-2xl border border-line bg-white px-4">
      <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-3 py-3">
        <span className="min-w-0">
          <span className="block font-serif text-lg font-bold">{heading}</span>
          <span className="block text-sm text-ink-soft">{fortune.title}</span>
        </span>
        <span className="flex shrink-0 items-center gap-2 text-lg">
          <Stars value={fortune.stars} />
          <span className="text-sm text-ink-soft transition group-open:rotate-180">⌄</span>
        </span>
      </summary>
      <div className="space-y-2 pb-4 text-[16px] leading-[1.8]">
        {fortune.relations.length > 0 && (
          <ul className="flex flex-wrap gap-1.5">
            {fortune.relations.map((r) => (
              <li key={r} className={`rounded-md px-2 py-0.5 text-xs font-semibold ${TONE_STYLE[RELATION_TONE[r]]}`}>
                {r}
              </li>
            ))}
          </ul>
        )}
        <p>{fortune.relationLine}</p>
        <p>{fortune.body}</p>
        {fortune.extra && <p className="text-wood">{fortune.extra}</p>}
        <p className="rounded-xl bg-seal/5 px-3 py-2 text-[15px]">
          <b className="text-seal">오늘의 팁</b> {fortune.tip}
        </p>
        <p className="text-sm text-ink-soft">
          행운의 색 {fortune.lucky.color} · 숫자 {fortune.lucky.number} · 방향 {fortune.lucky.direction}
        </p>
      </div>
    </details>
  );
}
