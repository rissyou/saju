import type { Metadata } from "next";
import Link from "next/link";
import { ALL_TTI, YEAR_INFO } from "@/lib/sinnyeon";
import { RELATION_TONE } from "@/lib/sinnyeon/relations";

export const metadata: Metadata = {
  title: `2027년 띠별 운세 — ${YEAR_INFO.hangul}년(${YEAR_INFO.animalName}의 해) 신년운세 | AI 사주 리포트`,
  description:
    "2027년 정미년 붉은 양의 해, 12띠별 총운·재물운·연애운·건강운과 삼재·충·합을 정리했어요. 내 띠의 2027년 흐름을 확인해 보세요.",
  alternates: { canonical: "/sinnyeon/2027" },
};

export default function Sinnyeon2027Page() {
  return (
    <main className="py-8">
      <nav aria-label="경로" className="mb-4 text-xs text-ink-soft">
        <Link href="/" className="py-2">
          홈
        </Link>{" "}
        › 2027 신년운세
      </nav>
      <p className="font-serif text-sm tracking-[0.3em] text-seal">
        {YEAR_INFO.hanja} · {YEAR_INFO.year}
      </p>
      <h1 className="mt-1 font-serif text-3xl font-bold">2027년 띠별 운세</h1>
      <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">{YEAR_INFO.intro}</p>

      <ul className="mt-6 grid grid-cols-2 gap-2">
        {ALL_TTI.map((t) => {
          const caution = t.relations.some((r) => RELATION_TONE[r] === "caution");
          const good = t.relations.some((r) => RELATION_TONE[r] === "good");
          return (
            <li key={t.slug}>
              <Link
                href={`/sinnyeon/2027/${t.slug}`}
                className="flex min-h-20 flex-col justify-center rounded-xl border border-line bg-white px-3 py-2 transition hover:border-seal/40"
              >
                <span className="font-serif text-lg font-bold">
                  {t.name}띠 <span className="text-sm text-ink-soft">{t.branchHanja}</span>
                </span>
                <span className="text-sm text-ink">{t.fortune.flow}</span>
                {t.relations.length > 0 && (
                  <span className={`mt-0.5 text-xs ${caution ? "text-seal" : good ? "text-wood" : "text-ink-soft"}`}>
                    {t.relations.join(" · ")}
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>

      <p className="mt-6 rounded-xl bg-white p-4 text-sm leading-relaxed text-ink-soft shadow-[inset_0_0_0_1px_var(--color-line)]">
        띠 운세는 태어난 해의 지지 하나만 본 일반적인 흐름이에요. 같은 띠라도 사주 전체에 따라 한 해의 흐름이 크게 달라요.
      </p>
      <Link href="/" className="mt-4 flex h-12 items-center justify-center rounded-xl bg-seal font-semibold text-white">
        내 사주로 정확히 보기
      </Link>
      <p className="mt-6 text-center text-xs text-ink-soft">신년운세는 재미와 참고용입니다.</p>
    </main>
  );
}
