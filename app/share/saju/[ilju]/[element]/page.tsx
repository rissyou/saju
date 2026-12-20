import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import IljuChars from "@/components/IljuChars";
import ShareLanding from "@/components/ShareLanding";
import { ELEMENT_TRAIT, parseSajuShare, sajuShareText } from "@/lib/share";

/** 빌드 검증용 표본 하나. 나머지 조합(60일주×5오행)은 요청 시 만든다. */
export function generateStaticParams() {
  return [{ ilju: "gap-ja", element: "wood" }];
}

export async function generateMetadata({ params }: PageProps<"/share/saju/[ilju]/[element]">): Promise<Metadata> {
  const { ilju, element } = await params;
  const share = parseSajuShare(ilju, element);
  if (!share) return {};
  const title = sajuShareText(share);
  const description = `${share.ilju.text.summary} 나의 일주도 확인해 보세요.`;
  return {
    title: `${title} | AI 사주 리포트`,
    description,
    robots: { index: false, follow: true },
    openGraph: { title, description, type: "website", locale: "ko_KR" },
  };
}

export default async function SajuSharePage({ params }: PageProps<"/share/saju/[ilju]/[element]">) {
  const { ilju, element } = await params;
  const share = parseSajuShare(ilju, element);
  if (!share) notFound();
  const { ilju: i } = share;

  return (
    <ShareLanding cta="내 사주도 보기" ctaHref="/">
      <div className="flex justify-center">
        <IljuChars ilju={i} />
      </div>
      <h1 className="mt-4 font-serif text-2xl font-bold">
        {i.hangul}일주 · {share.element} 기운이 강한 사주
      </h1>
      <p className="mt-1 text-sm text-seal">
        {i.text.image} · {ELEMENT_TRAIT[share.element]}
      </p>
      <p className="mt-4 text-left text-[16px] leading-[1.8]">{i.text.summary}</p>
      <ul className="mt-3 flex flex-wrap justify-center gap-1.5">
        {i.text.keywords.map((k) => (
          <li key={k} className="rounded-full bg-seal/10 px-2.5 py-1 text-xs font-semibold text-seal">
            #{k}
          </li>
        ))}
      </ul>
      <Link href={`/ilju/${i.slug}`} className="mt-4 inline-block py-2 text-sm text-ink-soft underline">
        {i.hangul}일주 자세히 보기
      </Link>
    </ShareLanding>
  );
}
