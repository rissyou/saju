import { notFound } from "next/navigation";
import { OG_SIZE, renderShareCard } from "@/lib/og/card";
import { ELEMENT_TRAIT, parseSajuShare } from "@/lib/share";

export const alt = "사주 결과 공유 카드";
export const size = OG_SIZE;
export const contentType = "image/png";

const ELEMENT_COLOR = { 목: "#4f8a5b", 화: "#c8553d", 토: "#a8842f", 금: "#6f757d", 수: "#2e4057" } as const;

export default async function Image({ params }: { params: Promise<{ ilju: string; element: string }> }) {
  const { ilju, element } = await params;
  const share = parseSajuShare(ilju, element);
  if (!share) notFound();
  return renderShareCard({
    eyebrow: "나의 일주",
    big: share.ilju.hanja,
    title: `${share.ilju.hangul}일주 · ${share.element} 기운이 강한 사주`,
    subtitle: `${share.ilju.text.image} · ${ELEMENT_TRAIT[share.element]}`,
    accent: ELEMENT_COLOR[share.element],
  });
}
