import "server-only";
import { ImageResponse } from "next/og";
import { loadKoreanFont } from "./font";

export const OG_SIZE = { width: 1200, height: 630 };

/** 공유 미리보기 카드 (1200×630). 사이트 색(종이 배경·인주색)을 그대로 쓴다. */
export async function renderShareCard({
  eyebrow,
  big,
  title,
  subtitle,
  accent = "#a23b2a",
}: {
  eyebrow: string;
  big: string;
  title: string;
  subtitle: string;
  accent?: string;
}): Promise<ImageResponse> {
  const footer = "AI 사주 리포트 · 나도 보러 가기";
  const font = await loadKoreanFont(eyebrow + big + title + subtitle + footer);
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "#faf7f0",
          color: "#2b2621",
          border: "24px solid #e9e3d6",
          fontFamily: font ? "NotoSerifKR" : undefined,
        }}
      >
        <div style={{ fontSize: 34, color: accent, letterSpacing: 6 }}>{eyebrow}</div>
        <div style={{ marginTop: 12, fontSize: 150, fontWeight: 700, color: accent, lineHeight: 1.1 }}>{big}</div>
        <div style={{ marginTop: 16, fontSize: 56, fontWeight: 700 }}>{title}</div>
        <div style={{ marginTop: 14, fontSize: 34, color: "#6b6259" }}>{subtitle}</div>
        <div style={{ marginTop: 40, fontSize: 28, color: "#6b6259" }}>{footer}</div>
      </div>
    ),
    { ...OG_SIZE, fonts: font ? [{ name: "NotoSerifKR", data: font, weight: 700, style: "normal" }] : undefined },
  );
}
