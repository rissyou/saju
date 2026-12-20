import { ELEMENTS } from "@/lib/saju/constants";
import type { SajuResult } from "@/lib/saju/types";
import { ELEMENT_STYLE } from "./elementStyles";

export default function ElementChart({ saju }: { saju: SajuResult }) {
  const { counts, ratios, total } = saju.elements;
  const missing = ELEMENTS.filter((e) => counts[e] === 0);
  const strong = ELEMENTS.filter((e) => counts[e] >= 3);

  return (
    <section aria-labelledby="element-title" className="rounded-2xl border border-line bg-white p-4">
      <div className="mb-3 flex items-baseline justify-between">
        <h2 id="element-title" className="font-serif text-lg font-bold">
          오행 분포
        </h2>
        <span className="text-xs text-ink-soft">총 {total}글자 기준</span>
      </div>

      <table className="w-full">
        <caption className="sr-only">오행별 글자 수와 비율</caption>
        <tbody>
          {ELEMENTS.map((e) => {
            const s = ELEMENT_STYLE[e];
            return (
              <tr key={e} className="h-10">
                <th scope="row" className="w-14 pr-2 text-left">
                  <span
                    className={`inline-flex h-7 w-12 items-center justify-center rounded-md text-sm font-bold ${s.bg} ${s.text}`}
                  >
                    {e} {s.hanja}
                  </span>
                </th>
                <td>
                  <div className="h-3 w-full overflow-hidden rounded-full bg-stone-100">
                    <div
                      className={`h-full rounded-full ${s.bar} transition-[width] duration-700`}
                      style={{ width: `${ratios[e]}%` }}
                    />
                  </div>
                </td>
                <td className="w-24 pl-3 text-right text-sm tabular-nums">
                  <span className="font-semibold">{counts[e]}개</span>
                  <span className="ml-1 text-ink-soft">{ratios[e]}%</span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {(missing.length > 0 || strong.length > 0) && (
        <p className="mt-3 rounded-lg bg-paper px-3 py-2 text-sm leading-relaxed text-ink-soft">
          {strong.length > 0 && (
            <>
              강한 기운: <b className="text-ink">{strong.join(", ")}</b>
            </>
          )}
          {strong.length > 0 && missing.length > 0 && " · "}
          {missing.length > 0 && (
            <>
              없는 기운: <b className="text-ink">{missing.join(", ")}</b>
            </>
          )}
        </p>
      )}
    </section>
  );
}
