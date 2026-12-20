import "server-only";

/**
 * 공유 미리보기 이미지(OG)용 한글 폰트.
 * 이미지에 들어갈 글자만 Google Fonts에서 잘라 받아 온다 (Noto Serif KR, OFL 라이선스).
 * 보내는 글자는 일주·점수 같은 공개 요약뿐이며 개인정보는 없다.
 * 실패하면 null — 이미지는 기본 폰트로 그려진다.
 */
const cache = new Map<string, ArrayBuffer>();

export async function loadKoreanFont(text: string): Promise<ArrayBuffer | null> {
  const glyphs = [...new Set(text)].sort().join("");
  const hit = cache.get(glyphs);
  if (hit) return hit;
  try {
    const css = await fetch(
      `https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@700&text=${encodeURIComponent(glyphs)}`,
    ).then((r) => r.text());
    const url = /src: url\(([^)]+)\) format\('(?:opentype|truetype)'\)/.exec(css)?.[1];
    if (!url) return null;
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = await res.arrayBuffer();
    if (cache.size > 200) cache.clear();
    cache.set(glyphs, data);
    return data;
  } catch (error) {
    console.error("[og] 폰트를 불러오지 못했습니다:", error instanceof Error ? error.message : error);
    return null;
  }
}
