import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { AD_SLOTS, ADSENSE_CLIENT, adsTxt, isAdsenseConfigured, isValidSlot } from "@/lib/ads";

describe("애드센스 설정", () => {
  it("게시자 ID 형식 검사", () => {
    expect(isAdsenseConfigured("ca-pub-1234567890123456")).toBe(true);
    expect(isAdsenseConfigured("")).toBe(false);
    expect(isAdsenseConfigured("pub-1234567890123456")).toBe(false);
  });
  it("광고 단위 ID는 숫자", () => {
    expect(isValidSlot("1234567890")).toBe(true);
    expect(isValidSlot("")).toBe(false);
    expect(isValidSlot("abc")).toBe(false);
  });
  it("ads.txt 표준 형식", () => {
    expect(adsTxt("ca-pub-1234567890123456")).toBe("google.com, pub-1234567890123456, DIRECT, f08c47fec0942fa0\n");
    expect(adsTxt("")).toBeNull();
  });
  it("입력된 값은 형식이 맞아야 한다 (설정 실수 방지)", () => {
    if (ADSENSE_CLIENT) expect(isAdsenseConfigured()).toBe(true);
    for (const slot of Object.values(AD_SLOTS)) {
      if (slot) expect(isValidSlot(slot)).toBe(true);
    }
  });
});

async function renderSlot(configured: boolean) {
  vi.resetModules();
  vi.doMock("@/lib/ads", async (importOriginal) => {
    const mod = await importOriginal<typeof import("@/lib/ads")>();
    if (!configured) return mod;
    return {
      ...mod,
      ADSENSE_CLIENT: "ca-pub-1234567890123456",
      AD_SLOTS: { resultMiddle: "1111111111", resultBottom: "" },
      isAdsenseConfigured: () => true,
    };
  });
  const { default: AdSlot } = await import("@/components/AdSlot");
  return {
    middle: renderToStaticMarkup(<AdSlot placement="resultMiddle" />),
    bottom: renderToStaticMarkup(<AdSlot placement="resultBottom" />),
  };
}

describe("광고 자리 렌더링", () => {
  it("미설정이면 (개발 모드) 자리 표시만, 광고 태그는 없다", async () => {
    const { middle } = await renderSlot(false);
    expect(middle).toContain("[개발 모드] 광고 자리");
    expect(middle).not.toContain("adsbygoogle");
  });
  it("설정되면 광고 라벨과 애드센스 태그를 그린다", async () => {
    const { middle, bottom } = await renderSlot(true);
    expect(middle).toContain(">광고<");
    expect(middle).toContain('class="adsbygoogle"');
    expect(middle).toContain('data-ad-client="ca-pub-1234567890123456"');
    expect(middle).toContain('data-ad-slot="1111111111"');
    // 광고 단위 ID가 없는 자리는 광고 태그 없음
    expect(bottom).not.toContain("adsbygoogle");
  });
});
