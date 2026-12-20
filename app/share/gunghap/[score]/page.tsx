import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ShareLanding from "@/components/ShareLanding";
import { gunghapShareText, parseGunghapShare } from "@/lib/share";

/** 빌드 검증용 표본 하나. 나머지 점수는 요청 시 만든다. */
export function generateStaticParams() {
  return [{ score: "80" }];
}

export async function generateMetadata({ params }: PageProps<"/share/gunghap/[score]">): Promise<Metadata> {
  const { score } = await params;
  const share = parseGunghapShare(score);
  if (!share) return {};
  const title = gunghapShareText(share.score);
  const description = "생년월일로 보는 사주 궁합. 우리 둘의 궁합도 확인해 보세요.";
  return {
    title: `${title} | AI 사주 리포트`,
    description,
    robots: { index: false, follow: true },
    openGraph: { title, description, type: "website", locale: "ko_KR" },
  };
}

export default async function GunghapSharePage({ params }: PageProps<"/share/gunghap/[score]">) {
  const { score } = await params;
  const share = parseGunghapShare(score);
  if (!share) notFound();

  return (
    <ShareLanding cta="우리 궁합도 보기" ctaHref="/gunghap">
      <p className="text-sm text-ink-soft">사주 궁합</p>
      <h1 className="mt-1 font-serif text-6xl font-bold text-seal">
        {share.score}
        <span className="text-2xl">점</span>
      </h1>
      <p className="mt-2 text-xl font-semibold">{share.grade}</p>
      <p className="mt-4 text-[15px] leading-relaxed text-ink-soft">
        두 사람의 일간·일지·띠의 합과 충, 서로 채워 주는 오행으로 계산한 궁합 점수예요.
      </p>
    </ShareLanding>
  );
}
