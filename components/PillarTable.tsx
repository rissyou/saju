import type { Character, Pillar, SajuResult } from "@/lib/saju/types";
import { ELEMENT_STYLE } from "./elementStyles";

function CharCell({ c, highlight }: { c: Character; highlight?: boolean }) {
  const s = ELEMENT_STYLE[c.element];
  return (
    <div
      className={`flex aspect-square flex-col items-center justify-center rounded-xl ${s.bg} ${s.text} ${
        highlight ? "ring-2 ring-seal ring-offset-2 ring-offset-paper" : ""
      }`}
    >
      <span className="font-serif text-3xl leading-none font-bold">{c.hanja}</span>
      <span className="mt-1 text-xs opacity-90">
        {c.hangul} · {c.element}
      </span>
    </div>
  );
}

function EmptyCell() {
  return (
    <div className="flex aspect-square flex-col items-center justify-center rounded-xl border border-dashed border-line bg-stone-100 text-stone-400">
      <span className="font-serif text-2xl leading-none">?</span>
    </div>
  );
}

export default function PillarTable({ saju }: { saju: SajuResult }) {
  // 전통 표기 순서: 오른쪽부터 년·월·일·시 → 화면에는 시·일·월·년
  const columns: { label: string; pillar: Pillar | null; isDay?: boolean }[] = [
    { label: "시주", pillar: saju.pillars.hour },
    { label: "일주", pillar: saju.pillars.day, isDay: true },
    { label: "월주", pillar: saju.pillars.month },
    { label: "년주", pillar: saju.pillars.year },
  ];

  return (
    <section aria-labelledby="pillar-title" className="rounded-2xl border border-line bg-white p-4">
      <h2 id="pillar-title" className="mb-3 font-serif text-lg font-bold">
        사주팔자 원국
      </h2>
      <table className="w-full table-fixed border-separate border-spacing-x-1.5 border-spacing-y-1 text-center">
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col.label} scope="col" className="pb-1 text-sm font-semibold text-ink-soft">
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            {columns.map((col) => (
              <td key={col.label} className={`text-xs ${col.isDay ? "font-bold text-seal" : "text-ink-soft"}`}>
                {col.pillar ? (col.isDay ? "일간(나)" : col.pillar.stemTenGod) : "—"}
              </td>
            ))}
          </tr>
          <tr>
            {columns.map((col) => (
              <td key={col.label}>
                {col.pillar ? <CharCell c={col.pillar.stem} highlight={col.isDay} /> : <EmptyCell />}
              </td>
            ))}
          </tr>
          <tr>
            {columns.map((col) => (
              <td key={col.label}>{col.pillar ? <CharCell c={col.pillar.branch} /> : <EmptyCell />}</td>
            ))}
          </tr>
          <tr>
            {columns.map((col) => (
              <td key={col.label} className="text-xs text-ink-soft">
                {col.pillar ? col.pillar.branchTenGod : "시간 모름"}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </section>
  );
}
