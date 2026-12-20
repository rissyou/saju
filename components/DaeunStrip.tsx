import type { SajuResult } from "@/lib/saju/types";

export default function DaeunStrip({ saju }: { saju: SajuResult }) {
  const { number, forward, periods } = saju.daeun;
  return (
    <section aria-labelledby="daeun-title" className="rounded-2xl border border-line bg-white p-4">
      <div className="mb-3 flex items-baseline justify-between">
        <h2 id="daeun-title" className="font-serif text-lg font-bold">
          대운
        </h2>
        <span className="text-sm text-ink-soft">
          대운수 <b className="text-seal">{number}</b> · {forward ? "순행" : "역행"}
        </span>
      </div>
      <ol className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        {periods.map((p) => (
          <li key={p.startAge} className="flex w-16 shrink-0 flex-col items-center rounded-xl bg-paper py-2">
            <span className="text-xs text-ink-soft">{p.startAge}세</span>
            <span className="mt-1 font-serif text-lg font-bold">{p.ganji.hanja}</span>
            <span className="text-xs text-ink-soft">{p.ganji.hangul}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
