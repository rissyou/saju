import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import AdSlot from "@/components/AdSlot";
import { ALL_TTI, getTti, YEAR_INFO } from "@/lib/sinnyeon";
import { RELATION_TEXT, RELATION_TONE } from "@/lib/sinnyeon/relations";
import { siteUrl } from "@/lib/siteUrl";

export function generateStaticParams() {
  return ALL_TTI.map((t) => ({ tti: t.slug }));
}

export async function generateMetadata({ params }: PageProps<"/sinnyeon/2027/[tti]">): Promise<Metadata> {
  const { tti } = await params;
  const t = getTti(tti);
  if (!t) return {};
  const title = `2027년 ${t.name}띠 운세 — ${t.fortune.flow}`;
  return {
    title: `${title} | AI 사주 리포트`,
    description: `2027 정미년 ${t.name}띠 신년운세: ${t.fortune.overall.slice(0, 110)}…`,
    keywords: [`2027 ${t.name}띠 운세`, `${t.name}띠 신년운세`, "2027 띠별 운세", "정미년 운세", "2027 삼재"],
    alternates: { canonical: `/sinnyeon/2027/${t.slug}` },
    openGraph: { title, description: t.fortune.overall, type: "article", locale: "ko_KR" },
  };
}

const TONE_STYLE = {
  good: "bg-wood/10 text-wood",
  caution: "bg-seal/10 text-seal",
  neutral: "bg-ink/5 text-ink",
} as const;

const TONE_LABEL = { good: "좋은 관계", caution: "주의", neutral: "참고" } as const;

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-line bg-white p-4">
      <h2 className="mb-2 font-serif text-lg font-bold text-seal">{title}</h2>
      <div className="space-y-2 text-[16px] leading-[1.8] text-ink">{children}</div>
    </section>
  );
}

export default async function TtiPage({ params }: PageProps<"/sinnyeon/2027/[tti]">) {
  const { tti } = await params;
  const t = getTti(tti);
  if (!t) notFound();

  const base = siteUrl();
  const others = ALL_TTI.filter((o) => o.slug !== t.slug);
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: `2027년 ${t.name}띠 운세`,
      description: t.fortune.overall,
      inLanguage: "ko-KR",
      mainEntityOfPage: `${base}/sinnyeon/2027/${t.slug}`,
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "홈", item: `${base}/` },
        { "@type": "ListItem", position: 2, name: "2027 신년운세", item: `${base}/sinnyeon/2027` },
        { "@type": "ListItem", position: 3, name: `${t.name}띠`, item: `${base}/sinnyeon/2027/${t.slug}` },
      ],
    },
  ];

  return (
    <main className="py-8">
      <script
        type="application/ld+json"
        // 정적 데이터만 들어가며 '<'를 이스케이프해 스크립트 주입을 막는다
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <nav aria-label="경로" className="mb-4 text-xs text-ink-soft">
        <Link href="/" className="py-2">
          홈
        </Link>{" "}
        ›{" "}
        <Link href="/sinnyeon/2027" className="py-2">
          2027 신년운세
        </Link>{" "}
        › {t.name}띠
      </nav>

      <header>
        <p className="text-sm text-seal">
          {YEAR_INFO.hangul}년({YEAR_INFO.hanja}) · {YEAR_INFO.animalName}의 해
        </p>
        <h1 className="mt-1 font-serif text-3xl font-bold">
          2027년 {t.name}띠 운세 <span className="text-xl text-ink-soft">{t.branchHanja}</span>
        </h1>
        <p className="mt-1 text-lg font-semibold">{t.fortune.flow}</p>
      </header>

      <div className="mt-5 space-y-4">
        <Section title="총운">
          <p>{t.fortune.overall}</p>
        </Section>

        {t.relations.length > 0 && (
          <section aria-labelledby="rel" className="rounded-2xl border border-line bg-white p-4">
            <h2 id="rel" className="mb-2 font-serif text-lg font-bold">
              {t.name}띠({t.branchHanja})와 {YEAR_INFO.hangul}년({YEAR_INFO.hanja})의 관계
            </h2>
            <ul className="space-y-2">
              {t.relations.map((r) => {
                const tone = RELATION_TONE[r];
                return (
                  <li key={r} className="text-[15px] leading-relaxed">
                    <span className={`mr-1.5 inline-block rounded-md px-2 py-0.5 text-xs font-semibold ${TONE_STYLE[tone]}`}>
                      {r === "삼재" && t.samjae ? t.samjae : r} · {TONE_LABEL[tone]}
                    </span>
                    {RELATION_TEXT[r]}
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        <Section title="재물운">
          <p>{t.fortune.money}</p>
        </Section>
        <AdSlot placement="sinnyeonMiddle" />
        <Section title="연애운">
          <p>{t.fortune.love}</p>
        </Section>
        <Section title="직장·사업운">
          <p>{t.fortune.work}</p>
        </Section>
        <Section title="건강운">
          <p>{t.fortune.health}</p>
        </Section>

        <section aria-labelledby="advice" className="rounded-2xl bg-seal/5 p-4">
          <h2 id="advice" className="mb-2 font-serif text-lg font-bold">
            2027년 {t.name}띠 실천 포인트
          </h2>
          <ol className="list-inside list-decimal space-y-1 text-[16px]">
            {t.fortune.advice.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="years" className="rounded-2xl border border-line bg-white p-4">
          <h2 id="years" className="mb-2 font-serif text-lg font-bold">
            {t.name}띠 출생연도
          </h2>
          <p className="text-[15px] leading-relaxed">{t.birthYears.map((y) => `${y}년`).join(" · ")}</p>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">
            사주에서 띠는 음력 설이 아니라 입춘(양력 2월 4일 무렵)에 바뀌어요. 1월~2월 초에 태어났다면 앞 해의 띠일 수 있으니
            생년월일로 정확히 확인해 보세요.
          </p>
        </section>

        <div className="rounded-2xl bg-seal/5 p-5 text-center">
          <p className="font-serif text-lg font-bold">띠는 사주 여덟 글자 중 하나예요</p>
          <p className="mt-1 text-[15px] leading-relaxed text-ink-soft">
            생년월일시로 내 사주를 계산하면 2027년 흐름을 훨씬 정확하게 볼 수 있어요.
          </p>
          <Link
            href="/"
            className="mt-4 flex h-14 items-center justify-center rounded-2xl bg-seal text-lg font-bold text-white shadow-md"
          >
            무료로 내 사주 보기
          </Link>
        </div>

        <section aria-labelledby="others">
          <h2 id="others" className="mb-2 font-serif text-lg font-bold">
            다른 띠 2027년 운세
          </h2>
          <ul className="grid grid-cols-4 gap-2">
            {others.map((o) => (
              <li key={o.slug}>
                <Link
                  href={`/sinnyeon/2027/${o.slug}`}
                  className="flex min-h-12 items-center justify-center rounded-xl border border-line bg-white text-sm"
                >
                  {o.name}띠
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <p className="text-center text-xs leading-relaxed text-ink-soft">
          띠 운세는 전통 명리학의 일반적인 해석이며, 재미와 참고용입니다.
        </p>
      </div>
    </main>
  );
}
