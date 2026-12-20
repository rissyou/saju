import { describe, expect, it } from "vitest";
import { ALL_TTI, getTti, yearGanji, YEAR_INFO } from "@/lib/sinnyeon";
import { relationsOf, samjaeOf } from "@/lib/sinnyeon/relations";
import { FORTUNE_2027 } from "@/lib/sinnyeon/y2027";

const rel = (slug: string) => getTti(slug)!.relations;

describe("연도 간지", () => {
  it.each([
    [2024, "갑진", "푸른 용"],
    [2025, "을사", "푸른 뱀"],
    [2026, "병오", "붉은 말"],
    [2027, "정미", "붉은 양"],
    [1984, "갑자", "푸른 쥐"],
  ])("%i → %s (%s)", (year, hangul, animal) => {
    expect(yearGanji(year).hangul).toBe(hangul);
    expect(yearGanji(year).animalName).toBe(animal);
  });
  it("2027 정보", () => {
    expect(YEAR_INFO.hanja).toBe("丁未");
  });
});

describe("지지 관계 (2027 정미년, 未)", () => {
  it.each([
    ["rat", ["해", "원진"]],
    ["ox", ["충", "형"]],
    ["tiger", []],
    ["rabbit", ["삼합", "삼재"]],
    ["dragon", []],
    ["snake", ["방합"]],
    ["horse", ["육합", "방합"]],
    ["goat", ["본명년", "삼재"]],
    ["monkey", []],
    ["rooster", []],
    ["dog", ["형", "파"]],
    ["pig", ["삼합", "삼재"]],
  ])("%s → %j", (slug, expected) => {
    expect(rel(slug)).toEqual(expected);
  });
  it("삼재: 2027년은 해묘미 띠의 날삼재", () => {
    expect(samjaeOf(3, 7)).toBe("날삼재");
    expect(samjaeOf(11, 7)).toBe("날삼재");
    expect(samjaeOf(7, 7)).toBe("날삼재");
    expect(ALL_TTI.filter((t) => t.samjae).map((t) => t.slug)).toEqual(["rabbit", "goat", "pig"]);
  });
  it("삼재 순서: 해묘미 띠는 巳년 들삼재, 午년 눌삼재", () => {
    expect(samjaeOf(3, 5)).toBe("들삼재");
    expect(samjaeOf(3, 6)).toBe("눌삼재");
    expect(samjaeOf(0, 2)).toBe("들삼재"); // 申子辰 띠 → 寅년
  });
  it("자형: 같은 지지 辰午酉亥", () => {
    expect(relationsOf(4, 4)).toContain("형");
    expect(relationsOf(0, 0)).not.toContain("형");
  });
});

describe("띠 페이지 데이터", () => {
  it("12개, 고유 주소, 본문 짝", () => {
    expect(ALL_TTI).toHaveLength(12);
    expect(FORTUNE_2027).toHaveLength(12);
    expect(new Set(ALL_TTI.map((t) => t.slug)).size).toBe(12);
    expect(new Set(FORTUNE_2027.map((f) => f.overall)).size).toBe(12);
    expect(getTti("ox")!.fortune.overall).toContain("충");
    expect(getTti("goat")!.fortune.overall).toContain("본명년");
    expect(getTti("dog")!.fortune.overall).toContain("형");
    expect(getTti("horse")!.fortune.overall).toContain("육합");
  });
  it("출생연도", () => {
    expect(getTti("goat")!.birthYears.slice(0, 3)).toEqual([2015, 2003, 1991]);
    expect(getTti("horse")!.birthYears[0]).toBe(2026);
    expect(getTti("rat")!.birthYears).toContain(1984);
    expect(getTti("rat")!.birthYears.at(-1)).toBe(1936);
  });
});
