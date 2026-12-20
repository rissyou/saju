import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { calculateSaju } from "@/lib/saju/calculate";
import type { BirthInput } from "@/lib/saju/types";

// 1990-05-15 14:30 서울 남: 목 0개 → '목' 보완 대상
const input: BirthInput = {
  gender: "M",
  calendar: "solar",
  isLeapMonth: false,
  year: 1990,
  month: 5,
  day: 15,
  hour: 14,
  minute: 30,
  birthPlace: "seoul",
  ziHourRule: "jo",
};
const saju = calculateSaju(input);

async function render(withLink: boolean) {
  vi.resetModules();
  vi.doMock("@/lib/luckyItems", async (importOriginal) => {
    const mod = await importOriginal<typeof import("@/lib/luckyItems")>();
    if (!withLink) return mod;
    const guides = structuredClone(mod.LUCKY_GUIDES);
    guides.목.items[0].url = "https://link.coupang.com/a/example";
    return { ...mod, LUCKY_GUIDES: guides };
  });
  const { default: LuckyItems } = await import("@/components/LuckyItems");
  return renderToStaticMarkup(<LuckyItems saju={saju} />);
}

describe("개운 아이템 영역 렌더링", () => {
  it("목이 없는 사주에는 목 보완 안내가 나온다", async () => {
    const html = await render(false);
    expect(html).toContain("없는");
    expect(html).toContain("목(木) 기운 채우기");
  });

  it("링크가 없으면 (개발 모드) 안내만 나오고 고지 문구·링크는 없다", async () => {
    const html = await render(false);
    expect(html).toContain("개발 모드 안내");
    expect(html).not.toContain("쿠팡 파트너스 활동의 일환");
    expect(html).not.toContain("<a ");
  });

  it("링크가 있으면 고지 문구가 링크보다 먼저 나오고, 광고 링크 속성이 붙는다", async () => {
    const html = await render(true);
    const disclosureAt = html.indexOf("쿠팡 파트너스 활동의 일환");
    const linkAt = html.indexOf('href="https://link.coupang.com/a/example"');
    expect(disclosureAt).toBeGreaterThan(-1);
    expect(linkAt).toBeGreaterThan(disclosureAt);
    expect(html).toContain('rel="sponsored noopener noreferrer"');
    expect(html).toContain('target="_blank"');
    // 링크가 없는 나머지 아이템은 표시하지 않는다
    expect(html).not.toContain("원목 데스크 오거나이저");
  });
});
