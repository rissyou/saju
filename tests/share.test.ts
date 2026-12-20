import { describe, expect, it } from "vitest";
import { calculateSaju } from "@/lib/saju/calculate";
import type { BirthInput, Element } from "@/lib/saju/types";
import {
  gunghapSharePath,
  parseGunghapShare,
  parseSajuShare,
  sajuShareOf,
  sajuSharePath,
  sajuShareText,
  strongestElement,
} from "@/lib/share";

const input: BirthInput = {
  name: "홍길동",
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

describe("사주 공유 링크", () => {
  const saju = calculateSaju(input);
  const share = sajuShareOf(saju)!;
  const path = sajuSharePath(share);

  it("일주와 가장 강한 오행만 담는다 (생년월일·이름·8글자 없음)", () => {
    expect(share.ilju.hangul).toBe("경진");
    expect(path).toMatch(/^\/share\/saju\/gyeong-jin\/(wood|fire|earth|metal|water)$/);
    for (const s of ["1990", "05", "15", "1430", "홍길동", encodeURIComponent("홍길동")]) expect(path).not.toContain(s);
    expect(path.split("/")).toHaveLength(5);
  });
  it("링크를 다시 읽으면 같은 요약", () => {
    const [, , , slug, el] = path.split("/");
    expect(parseSajuShare(slug, el)).toEqual(share);
    expect(sajuShareText(share)).toContain("경진일주");
  });
  it("잘못된 링크는 거부", () => {
    expect(parseSajuShare("nope", "wood")).toBeNull();
    expect(parseSajuShare("gap-ja", "gold")).toBeNull();
  });
  it("가장 강한 오행 (같으면 목화토금수 순)", () => {
    const c = (o: Partial<Record<Element, number>>) => ({ 목: 0, 화: 0, 토: 0, 금: 0, 수: 0, ...o });
    expect(strongestElement(c({ 금: 3, 수: 2 }))).toBe("금");
    expect(strongestElement(c({ 화: 2, 수: 2 }))).toBe("화");
  });
});

describe("궁합 공유 링크", () => {
  it("점수만 담는다", () => {
    expect(gunghapSharePath(87)).toBe("/share/gunghap/87");
    expect(parseGunghapShare("87")).toEqual({ score: 87, grade: "아주 잘 맞아요" });
  });
  it("범위 밖·형식 오류는 거부", () => {
    for (const s of ["100", "34", "7", "87a", "-50", "8.5", ""]) expect(parseGunghapShare(s)).toBeNull();
    expect(parseGunghapShare("35")).not.toBeNull();
    expect(parseGunghapShare("99")).not.toBeNull();
  });
});
