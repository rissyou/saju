import { describe, expect, it } from "vitest";
import { buildGunghapSystemPrompt, buildGunghapUserMessage } from "@/lib/ai/prompts";
import { calculateGunghap, gradeOf, MAX_SCORE, MIN_SCORE, stemRelation } from "@/lib/gunghap";
import { BRANCHES, BRANCHES_KO, BRANCH_ELEMENTS, STEMS, STEMS_KO, STEM_ELEMENTS } from "@/lib/saju/constants";
import { calculateSaju } from "@/lib/saju/calculate";
import type { BirthInput, Character, Element, SajuResult } from "@/lib/saju/types";
import { branchRelations } from "@/lib/sinnyeon/relations";

const stem = (h: string): Character => {
  const i = STEMS.indexOf(h as (typeof STEMS)[number]);
  return { hanja: STEMS[i], hangul: STEMS_KO[i], element: STEM_ELEMENTS[i] };
};
const branch = (h: string): Character => {
  const i = BRANCHES.indexOf(h as (typeof BRANCHES)[number]);
  return { hanja: BRANCHES[i], hangul: BRANCHES_KO[i], element: BRANCH_ELEMENTS[i] };
};
const EVEN: Record<Element, number> = { 목: 2, 화: 2, 토: 2, 금: 1, 수: 1 };

/** 궁합 계산에 쓰는 필드만 채운 사주 (일간·일지·년지·오행 개수) */
function fake(day: string, yearBranch: string, counts: Record<Element, number> = EVEN): SajuResult {
  const pillar = (s: string, b: string) => ({ stem: stem(s), branch: branch(b) });
  return {
    dayMaster: stem(day[0]),
    pillars: { day: pillar(day[0], day[1]), year: pillar("甲", yearBranch) },
    elements: { counts },
  } as unknown as SajuResult; // 테스트용 부분 객체 (calculateGunghap이 읽는 필드만 채움)
}

describe("일간 관계", () => {
  it("천간합", () => {
    expect(stemRelation(stem("甲"), stem("己"))).toEqual({ relation: "천간합", detail: "갑기합(토) — 서로 끌어당기는 합" });
    expect(stemRelation(stem("癸"), stem("戊")).detail).toContain("무계합(화)");
    expect(stemRelation(stem("丁"), stem("壬")).detail).toContain("정임합(목)");
  });
  it("상생·상극·같은 오행 (방향 포함)", () => {
    expect(stemRelation(stem("甲"), stem("丙")).detail).toBe("A의 목이 B의 화를 생함");
    expect(stemRelation(stem("丙"), stem("甲")).detail).toBe("B의 목이 A의 화를 생함");
    expect(stemRelation(stem("甲"), stem("庚")).detail).toBe("B의 금이 A의 목을 극함");
    expect(stemRelation(stem("甲"), stem("戊")).relation).toBe("상극");
    expect(stemRelation(stem("甲"), stem("乙")).relation).toBe("같은 오행");
  });
});

describe("지지 관계 (궁합용)", () => {
  it("육합·충·원진·자형", () => {
    expect(branchRelations(0, 1)).toEqual(["육합", "방합"]); // 子丑: 육합이자 亥子丑 방합
    expect(branchRelations(2, 11)).toEqual(["육합", "파"]); // 寅亥: 육합이자 파
    expect(branchRelations(0, 6)).toContain("충");
    expect(branchRelations(0, 7)).toEqual(["해", "원진"]);
    expect(branchRelations(6, 6)).toEqual(["형"]);
    expect(branchRelations(0, 0)).toEqual([]);
  });
});

describe("궁합 점수", () => {
  it("천간합 + 일지 육합 + 띠 삼합 → 높은 점수", () => {
    const r = calculateGunghap(fake("甲子", "子"), fake("己丑", "辰"));
    expect(r.stem.relation).toBe("천간합");
    expect(r.dayBranch).toEqual(["육합", "방합"]);
    expect(r.yearBranch).toEqual(["삼합"]);
    expect(r.score).toBe(60 + 12 + 12 + 4 + 5);
    expect(r.grade).toBe("천생연분");
  });
  it("일지 충은 감점", () => {
    const r = calculateGunghap(fake("甲子", "寅"), fake("庚午", "寅"));
    expect(r.dayBranch).toContain("충");
    expect(r.score).toBeLessThan(60);
  });
  it("부족한 오행을 상대가 채워 주면 가점", () => {
    const a = fake("甲子", "寅", { 목: 3, 화: 0, 토: 2, 금: 2, 수: 1 });
    const b = fake("乙丑", "卯", { 목: 1, 화: 3, 토: 2, 금: 1, 수: 1 });
    const r = calculateGunghap(a, b);
    expect(r.a.weak).toEqual(["화"]);
    expect(r.a.coveredByPartner).toEqual(["화"]);
    expect(r.items).toContainEqual({ label: "A에게 부족한 화를 상대가 채워 줌", points: 6 });
  });
  it("두 사람 순서를 바꿔도 점수가 같고 범위 안에 있다", () => {
    for (let i = 0; i < 60; i++) {
      for (let j = 0; j < 60; j += 7) {
        const a = fake(STEMS[i % 10] + BRANCHES[i % 12], BRANCHES[(i * 5) % 12]);
        const b = fake(STEMS[j % 10] + BRANCHES[j % 12], BRANCHES[(j * 7) % 12], { 목: 0, 화: 3, 토: 1, 금: 2, 수: 2 });
        const ab = calculateGunghap(a, b).score;
        expect(calculateGunghap(b, a).score).toBe(ab);
        expect(ab).toBeGreaterThanOrEqual(MIN_SCORE);
        expect(ab).toBeLessThanOrEqual(MAX_SCORE);
      }
    }
  });
  it("등급", () => {
    expect([95, 85, 75, 65, 50].map(gradeOf)).toEqual([
      "천생연분",
      "아주 잘 맞아요",
      "잘 맞는 편이에요",
      "무난해요",
      "서로 맞춰 가는 궁합",
    ]);
  });
});

describe("궁합 AI 프롬프트", () => {
  const base: BirthInput = {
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
  const other: BirthInput = { ...base, name: "김영희", gender: "F", year: 1992, month: 11, day: 3, hour: null, minute: null };
  const a = calculateSaju(base);
  const b = calculateSaju(other);
  const result = calculateGunghap(a, b);

  it("무료·유료 섹션", () => {
    const heads = (p: string) => [...p.matchAll(/^ {2}## (\S+(?: \S+)*?) {2}—/gm)].map((m) => m[1]);
    expect(heads(buildGunghapSystemPrompt("free"))).toEqual(["궁합 총평", "서로에게 끌리는 점"]);
    expect(heads(buildGunghapSystemPrompt("paid"))).toEqual(["연애 스타일", "갈등 포인트와 대화법", "결혼과 장래", "관계를 위한 조언"]);
    expect(buildGunghapSystemPrompt("paid")).toContain("반복하지 말고");
    expect(buildGunghapSystemPrompt("free")).toContain("결말을 단정");
  });
  it("사용자 메시지에 이름·생년월일 원문이 없고 계산 결과는 있다", () => {
    const msg = buildGunghapUserMessage(
      [
        { saju: a, gender: "M" },
        { saju: b, gender: "F" },
      ],
      result,
    );
    for (const s of ["홍길동", "김영희", "1990", "1992", "14:30"]) expect(msg).not.toContain(s);
    expect(msg).toContain(`궁합 점수: ${result.score}점`);
    expect(msg).toContain("알 수 없음 (출생 시간 모름)");
  });
});
