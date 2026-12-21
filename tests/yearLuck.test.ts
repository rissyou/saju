import { describe, expect, it } from "vitest";
import { calculateSaju } from "@/lib/saju/calculate";
import { BRANCHES } from "@/lib/saju/constants";
import { branchRelations } from "@/lib/sinnyeon/relations";
import { yearLuck } from "@/lib/sinnyeon/yearLuck";

const saju = calculateSaju({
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
});

// 정답값을 새로 만들지 않고, 이미 검증된 다른 모듈(간지 순환·지지 관계표·대운)과 일관되는지만 본다
describe("세운 (올해와 내년 운세 근거)", () => {
  it("연도 간지는 60갑자 순환을 따른다", () => {
    expect(yearLuck(saju, 2026).ganji.hangul).toBe("병오");
    expect(yearLuck(saju, 2027).ganji.hangul).toBe("정미");
  });

  it("원국 지지와의 관계는 지지 관계표와 일치하고, 관계 없는 자리는 빠진다", () => {
    const luck = yearLuck(saju, 2027);
    const yearBranch = BRANCHES.indexOf("未");
    const seats = { 년지: saju.pillars.year, 월지: saju.pillars.month, 일지: saju.pillars.day, 시지: saju.pillars.hour };
    for (const [pillar, p] of Object.entries(seats)) {
      if (!p) continue;
      const expected = branchRelations(BRANCHES.indexOf(p.branch.hanja as (typeof BRANCHES)[number]), yearBranch);
      const found = luck.relations.find((r) => r.pillar === pillar);
      expect(found?.relations ?? []).toEqual(expected);
    }
  });

  it("그해 대운은 시작 연도가 그해 이하인 마지막 대운이다", () => {
    const periods = saju.daeun.periods;
    const target = periods[2];
    expect(yearLuck(saju, target.startYear).daeun).toEqual(target.ganji);
    expect(yearLuck(saju, periods[0].startYear - 1).daeun).toBeNull();
  });
});
