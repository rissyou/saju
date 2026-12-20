import { describe, expect, it } from "vitest";
import { LUCKY_GUIDES, pickWeakElements } from "@/lib/luckyItems";

describe("개운 오행 선택", () => {
  it("없는 오행을 우선 고른다", () => {
    expect(pickWeakElements({ 목: 0, 화: 2, 토: 2, 금: 3, 수: 1 })).toEqual(["목"]);
  });
  it("없는 오행이 여럿이면 최대 2개", () => {
    expect(pickWeakElements({ 목: 0, 화: 4, 토: 0, 금: 4, 수: 0 })).toEqual(["목", "토"]);
  });
  it("모두 있으면 가장 적은 오행", () => {
    expect(pickWeakElements({ 목: 2, 화: 1, 토: 2, 금: 2, 수: 1 })).toEqual(["화", "수"]);
  });
});

describe("개운 아이템 설정", () => {
  it("모든 오행에 안내와 아이템이 있다", () => {
    for (const guide of Object.values(LUCKY_GUIDES)) {
      expect(guide.tip.length).toBeGreaterThan(0);
      expect(guide.items.length).toBeGreaterThan(0);
    }
  });
  it("입력된 링크는 쿠팡 HTTPS 링크만 허용", () => {
    for (const guide of Object.values(LUCKY_GUIDES)) {
      for (const item of guide.items) {
        if (!item.url) continue;
        const url = new URL(item.url);
        expect(url.protocol).toBe("https:");
        expect(url.hostname === "coupang.com" || url.hostname.endsWith(".coupang.com")).toBe(true);
      }
    }
  });
});
