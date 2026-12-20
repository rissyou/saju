import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import AdSlot from "@/components/AdSlot";
import IljuChars from "@/components/IljuChars";
import { ELEMENT_STYLE } from "@/components/elementStyles";
import { ALL_ILJU, getIlju, siblingsOf } from "@/lib/ilju";
import { BRANCH_TEXT, SEAT_TEN_GOD_TEXT, STAGE_TEXT, STEM_TEXT, TAG_TEXT } from "@/lib/ilju/text";
import { siteUrl } from "@/lib/siteUrl";

export function generateStaticParams() {
  return ALL_ILJU.map((i) => ({ slug: i.slug }));
}

export async function generateMetadata({ params }: PageProps<"/ilju/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const ilju = getIlju(slug);
  if (!ilju) return {};
  const title = `${ilju.hangul}일주(${ilju.hanja}) 성격·연애·직업 풀이 — ${ilju.text.image}`;
  return {
    title: `${title} | AI 사주 리포트`,
    description: `${ilju.hangul}일주(${ilju.animalName}) 특징: ${ilju.text.summary}`,
    keywords: [`${ilju.hangul}일주`, `${ilju.hanja}일주`, `${ilju.animalName}`, ...ilju.text.keywords, "일주론", "사주"],
    alternates: { canonical: `/ilju/${ilju.slug}` },
    openGraph: { title, description: ilju.text.summary, type: "article", locale: "ko_KR" },
  };
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <tr className="border-b border-line last:border-0">
      <th scope="row" className="w-24 py-2.5 pr-3 text-left align-top text-sm font-semibold text-ink-soft">
        {label}
      </th>
      <td className="py-2.5 text-[15px] text-ink">{children}</td>
    </tr>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-line bg-white p-4">
      <h2 className="mb-2 font-serif text-lg font-bold text-seal">{title}</h2>
      <div className="space-y-2 text-[16px] leading-[1.8] text-ink">{children}</div>
    </section>
  );
}

export default async function IljuPage({ params }: PageProps<"/ilju/[slug]">) {
  const { slug } = await params;
  const ilju = getIlju(slug);
  if (!ilju) notFound();

  const prev = ALL_ILJU[(ilju.index + 59) % 60];
  const next = ALL_ILJU[(ilju.index + 1) % 60];
  const siblings = siblingsOf(ilju);
  const stemStyle = ELEMENT_STYLE[ilju.stem.element];
  const branchStyle = ELEMENT_STYLE[ilju.branch.element];

  const base = siteUrl();
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: `${ilju.hangul}일주(${ilju.hanja}) 성격·연애·직업 풀이`,
      description: ilju.text.summary,
      inLanguage: "ko-KR",
      mainEntityOfPage: `${base}/ilju/${ilju.slug}`,
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "홈", item: `${base}/` },
        { "@type": "ListItem", position: 2, name: "60일주", item: `${base}/ilju` },
        { "@type": "ListItem", position: 3, name: `${ilju.hangul}일주`, item: `${base}/ilju/${ilju.slug}` },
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
        <Link href="/ilju" className="py-2">
          60일주
        </Link>{" "}
        › {ilju.hangul}일주
      </nav>

      <header className="flex items-center gap-4">
        <IljuChars ilju={ilju} />
        <div className="min-w-0">
          <p className="text-sm text-seal">
            {ilju.animalName}의 날 · {ilju.text.image}
          </p>
          <h1 className="mt-1 font-serif text-3xl font-bold">
            {ilju.hangul}일주 <span className="text-xl text-ink-soft">{ilju.hanja}</span>
          </h1>
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {ilju.text.keywords.map((k) => (
              <li key={k} className="rounded-full bg-seal/10 px-2.5 py-1 text-xs font-semibold text-seal">
                #{k}
              </li>
            ))}
          </ul>
        </div>
      </header>

      <p className="mt-5 rounded-2xl bg-white p-4 text-[16px] leading-[1.8] text-ink shadow-[inset_0_0_0_1px_var(--color-line)]">
        {ilju.text.summary}
      </p>

      <div className="mt-4 space-y-4">
        <section aria-labelledby="facts" className="rounded-2xl border border-line bg-white p-4">
          <h2 id="facts" className="mb-1 font-serif text-lg font-bold">
            {ilju.hangul}일주 구성
          </h2>
          <table className="w-full">
            <tbody>
              <Fact label="일간 (천간)">
                <span className={`mr-1.5 inline-block rounded px-1.5 font-serif ${stemStyle.bg} ${stemStyle.text}`}>
                  {ilju.stem.hanja}
                </span>
                {ilju.stem.hangul}
                {ilju.stem.element} · {ilju.stem.yang ? "양" : "음"} · {ilju.stem.nature}
              </Fact>
              <Fact label="일지 (지지)">
                <span className={`mr-1.5 inline-block rounded px-1.5 font-serif ${branchStyle.bg} ${branchStyle.text}`}>
                  {ilju.branch.hanja}
                </span>
                {ilju.branch.hangul}
                {ilju.branch.element} · {ilju.branch.animal}띠 · {ilju.branch.season}
              </Fact>
              <Fact label="지장간">{ilju.hiddenStems.map((h) => `${h.hanja}(${h.hangul}${h.element})`).join(" · ")}</Fact>
              <Fact label="일지 십신">{ilju.seatTenGod}</Fact>
              <Fact label="12운성">{ilju.stage}</Fact>
              {ilju.tags.length > 0 && <Fact label="특징">{ilju.tags.join(" · ")}</Fact>}
            </tbody>
          </table>
        </section>

        <Section title={`${ilju.hangul}일주의 성격`}>
          <p>
            <b>
              일간 {ilju.stem.hangul}
              {ilju.stem.element}({ilju.stem.hanja})
            </b>
            : {STEM_TEXT[ilju.stem.index].body}
          </p>
          <p>
            <b>12운성 {ilju.stage}</b>: {STAGE_TEXT[ilju.stage]}
          </p>
        </Section>

        <AdSlot placement="iljuMiddle" />

        <Section title="연애와 배우자">
          <p>{BRANCH_TEXT[ilju.branch.index].body}</p>
        </Section>

        <Section title={`일지 ${ilju.seatTenGod} — 직업과 생활`}>
          <p>{SEAT_TEN_GOD_TEXT[ilju.seatTenGod]}</p>
        </Section>

        {ilju.tags.length > 0 && (
          <Section title="알아 두면 좋은 특징">
            {ilju.tags.map((t) => (
              <p key={t}>
                <b>{t}</b>: {TAG_TEXT[t]}
              </p>
            ))}
          </Section>
        )}

        <div className="rounded-2xl bg-seal/5 p-5 text-center">
          <p className="font-serif text-lg font-bold">일주는 사주의 4분의 1이에요</p>
          <p className="mt-1 text-[15px] leading-relaxed text-ink-soft">
            같은 {ilju.hangul}일주라도 태어난 해·달·시에 따라 풀이가 크게 달라져요. 내 사주 전체를 정확히 계산해 보세요.
          </p>
          <Link
            href="/"
            className="mt-4 flex h-14 items-center justify-center rounded-2xl bg-seal text-lg font-bold text-white shadow-md"
          >
            무료로 내 사주 보기
          </Link>
        </div>

        <section aria-labelledby="siblings">
          <h2 id="siblings" className="mb-2 font-serif text-lg font-bold">
            {ilju.stem.hangul}
            {ilju.stem.element} 일간의 다른 일주
          </h2>
          <ul className="grid grid-cols-5 gap-2">
            {siblings.map((s) => (
              <li key={s.slug}>
                <Link
                  href={`/ilju/${s.slug}`}
                  className="flex min-h-14 flex-col items-center justify-center rounded-xl border border-line bg-white py-1.5"
                >
                  <span className="font-serif font-bold">{s.hanja}</span>
                  <span className="text-[11px] text-ink-soft">{s.hangul}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <nav aria-label="이전·다음 일주" className="grid grid-cols-2 gap-2">
          <Link href={`/ilju/${prev.slug}`} className="flex min-h-12 items-center rounded-xl border border-line bg-white px-3 text-sm">
            ‹ {prev.hangul}일주
          </Link>
          <Link
            href={`/ilju/${next.slug}`}
            className="flex min-h-12 items-center justify-end rounded-xl border border-line bg-white px-3 text-sm"
          >
            {next.hangul}일주 ›
          </Link>
        </nav>
        <Link href="/ilju" className="block py-2 text-center text-sm text-ink-soft underline">
          60일주 전체 보기
        </Link>

        <p className="text-center text-xs leading-relaxed text-ink-soft">
          일주론은 전통 명리학의 일반적인 해석이며, 재미와 참고용입니다.
        </p>
      </div>
    </main>
  );
}
