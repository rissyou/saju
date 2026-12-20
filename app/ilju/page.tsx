import type { Metadata } from "next";
import Link from "next/link";
import { ALL_ILJU } from "@/lib/ilju";
import { STEMS, STEMS_KO, STEM_ELEMENTS } from "@/lib/saju/constants";
import { ELEMENT_STYLE } from "@/components/elementStyles";

export const metadata: Metadata = {
  title: "60일주 총정리 — 일주별 성격·연애·직업 풀이 | AI 사주 리포트",
  description:
    "갑자부터 계해까지 60일주의 성격, 연애·배우자, 직업 적성, 12운성과 십신을 한눈에 정리했어요. 내 일주를 찾아 특징을 확인해 보세요.",
  alternates: { canonical: "/ilju" },
};

export default function IljuIndexPage() {
  return (
    <main className="py-8">
      <nav aria-label="경로" className="mb-4 text-xs text-ink-soft">
        <Link href="/" className="py-2">
          홈
        </Link>{" "}
        › 60일주
      </nav>
      <h1 className="font-serif text-3xl font-bold">60일주 총정리</h1>
      <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">
        일주(日柱)는 태어난 날의 천간과 지지로, 사주에서 &lsquo;나 자신&rsquo;을 가장 잘 보여 주는 기둥이에요. 천간은 겉으로 드러나는
        성향을, 지지는 속마음과 생활 방식, 배우자 자리를 뜻해요.
      </p>
      <Link
        href="/"
        className="mt-4 flex h-12 items-center justify-center rounded-xl bg-seal font-semibold text-white"
      >
        생년월일로 내 일주 찾기
      </Link>

      <div className="mt-8 space-y-6">
        {STEMS.map((stem, si) => {
          const group = ALL_ILJU.filter((i) => i.stem.index === si);
          const s = ELEMENT_STYLE[STEM_ELEMENTS[si]];
          return (
            <section key={stem} aria-labelledby={`stem-${si}`}>
              <h2 id={`stem-${si}`} className="mb-2 flex items-center gap-2 font-serif text-lg font-bold">
                <span className={`inline-flex size-7 items-center justify-center rounded-md text-sm ${s.bg} ${s.text}`}>{stem}</span>
                {STEMS_KO[si]}
                {STEM_ELEMENTS[si]} 일간
              </h2>
              <ul className="grid grid-cols-3 gap-2">
                {group.map((i) => (
                  <li key={i.slug}>
                    <Link
                      href={`/ilju/${i.slug}`}
                      className="flex min-h-16 flex-col items-center justify-center rounded-xl border border-line bg-white py-2 transition hover:border-seal/40"
                    >
                      <span className="font-serif text-lg font-bold">{i.hanja}</span>
                      <span className="text-xs text-ink-soft">{i.hangul}일주</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </main>
  );
}
