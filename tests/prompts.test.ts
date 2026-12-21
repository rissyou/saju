import { describe, expect, it } from "vitest";
import { buildSystemPrompt, buildUserMessage } from "@/lib/ai/prompts";
import { calculateSaju } from "@/lib/saju/calculate";
import { yearLuck } from "@/lib/sinnyeon/yearLuck";

const headings = (prompt: string) => [...prompt.matchAll(/^ {2}## (\S+(?: \S+)*?) {2}—/gm)].map((m) => m[1]);

describe("AI 프롬프트", () => {
  it("무료는 총운·성격만 요청", () => {
    expect(headings(buildSystemPrompt("free"))).toEqual(["총운", "성격"]);
  });
  it("유료는 올해와 내년 운세·재물운·연애운·직업과 적성·개운법을 요청하고 무료 내용 반복을 막는다", () => {
    const prompt = buildSystemPrompt("paid");
    expect(headings(prompt)).toEqual(["올해와 내년 운세", "재물운", "연애운", "직업과 적성", "개운법"]);
    expect(prompt).toContain("직접 계산하지 않는다");
    expect(prompt).toContain("반복하지 말고");
  });
  it("요청 지침(30년 경력·생극제화·일간 강약·현실적 조언)이 들어 있다", () => {
    const prompt = buildSystemPrompt("free");
    for (const phrase of ["30년 경력의 명리학 전문가", "생극제화", "일간의 강약", "현실적인 조언"]) {
      expect(prompt).toContain(phrase);
    }
  });
  it("복담할매 말투로 쓰되 실제 인물처럼 경력을 내세우지 않게 한다", () => {
    for (const prompt of [buildSystemPrompt("free"), buildSystemPrompt("paid")]) {
      expect(prompt).toContain("복담할매");
      expect(prompt).toContain("경력·나이·상담 횟수");
    }
  });
  it("사용자 메시지에는 이름·생년월일 원문이 없다", () => {
    const input = {
      name: "홍길동",
      gender: "M" as const,
      calendar: "solar" as const,
      isLeapMonth: false,
      year: 1990,
      month: 5,
      day: 15,
      hour: 14,
      minute: 30,
      birthPlace: "seoul" as const,
      ziHourRule: "jo" as const,
    };
    const message = buildUserMessage(calculateSaju(input), input.gender);
    expect(message).not.toContain("홍길동");
    expect(message).not.toContain("1990");
    expect(message).not.toContain("05-15");
    expect(message).toContain("庚午");
    expect(message).not.toContain("[세운]");
  });
  it("유료 메시지에는 코드로 계산한 세운이 들어간다", () => {
    const saju = calculateSaju({
      gender: "F",
      calendar: "solar",
      isLeapMonth: false,
      year: 1990,
      month: 5,
      day: 15,
      hour: null,
      minute: null,
      birthPlace: "seoul",
      ziHourRule: "jo",
    });
    const message = buildUserMessage(saju, "F", [yearLuck(saju, 2026), yearLuck(saju, 2027)]);
    expect(message).toContain("[세운]");
    expect(message).toContain("2026년 丙午(병오)");
    expect(message).toContain("2027년 丁未(정미)");
    expect(message).not.toContain("1990");
  });
});
