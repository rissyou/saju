import { notFound } from "next/navigation";
import { OG_SIZE, renderShareCard } from "@/lib/og/card";
import { parseGunghapShare } from "@/lib/share";

export const alt = "궁합 결과 공유 카드";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ score: string }> }) {
  const { score } = await params;
  const share = parseGunghapShare(score);
  if (!share) notFound();
  return renderShareCard({
    eyebrow: "우리의 궁합",
    big: `${share.score}점`,
    title: share.grade,
    subtitle: "생년월일로 보는 사주 궁합",
  });
}
