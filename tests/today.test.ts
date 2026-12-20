import { describe, expect, it } from "vitest";
import { calculateSaju } from "@/lib/saju/calculate";
import type { BirthInput } from "@/lib/saju/types";
import { ganjiIndexOf, kstDate, personalFortune, todayInfo, ttiFortunes } from "@/lib/today";

const DAY = 86_400_000;
const at = (iso: string) => Date.parse(iso);

describe("한국 날짜", () => {
  it("UTC 15시(한국 자정)를 기준으로 날짜가 바뀐다", () => {
    expect(kstDate(at("2026-12-19T14:59:59Z"))).toEqual({ year: 2026, month: 12, day: 19 });
    expect(kstDate(at("2026-12-19T15:00:00Z"))).toEqual({ year: 2026, month: 12, day: 20 });
    expect(kstDate(at("2026-12-31T16:00:00Z"))).toEqual({ year: 2027, month: 1, day: 1 });
  });
});

describe("오늘의 일진", () => {
  it("60갑자 순번 계산", () => {
    expect(ganjiIndexOf(0, 0)).toBe(0); // 갑자
    expect(ganjiIndexOf(1, 1)).toBe(1); // 을축
    expect(ganjiIndexOf(0, 10)).toBe(10); // 갑술
    expect(ganjiIndexOf(9, 11)).toBe(59); // 계해
  });
  it("만세력 엔진의 같은 날 정오 일주와 같다", () => {
    const t = todayInfo(at("2026-12-20T03:00:00Z"));
    const s = calculateSaju({
      gender: "F", calendar: "solar", isLeapMonth: false, year: 2026, month: 12, day: 20,
      hour: 12, minute: 0, birthPlace: "seoul", ziHourRule: "jo",
    });
    expect(t.dayPillar.stem.hanja + t.dayPillar.branch.hanja).toBe(s.pillars.day.stem.hanja + s.pillars.day.branch.hanja);
    expect(t.label).toBe("2026년 12월 20일 (일)");
    expect(t.lunarLabel).toMatch(/^음력 윤?\d{1,2}월 \d{1,2}일$/);
  });
  it("하루가 지나면 60갑자가 한 칸씩 나아간다", () => {
    let prev = todayInfo(at("2026-12-01T03:00:00Z")).ganjiIndex;
    for (let i = 1; i <= 70; i++) {
      const cur = todayInfo(at("2026-12-01T03:00:00Z") + i * DAY).ganjiIndex;
      expect(cur).toBe((prev + 1) % 60);
      prev = cur;
    }
  });
});

describe("띠별 운세", () => {
  const today = todayInfo(at("2026-12-20T03:00:00Z"));
  const list = ttiFortunes(today);

  it("12띠 모두 별점 1~5와 문장이 있다", () => {
    expect(list.map((f) => f.name)).toEqual(["쥐", "소", "호랑이", "토끼", "용", "뱀", "말", "양", "원숭이", "닭", "개", "돼지"]);
    for (const f of list) {
      expect(f.stars).toBeGreaterThanOrEqual(1);
      expect(f.stars).toBeLessThanOrEqual(5);
      expect(f.title && f.body && f.tip && f.relationLine).toBeTruthy();
    }
  });
  it("오늘 지지와 충인 띠는 충 문장, 같은 띠는 '같은 지지' 문장", () => {
    const b = list.findIndex((f) => f.relations.includes("충"));
    expect(list[b].relationLine).toContain("충(沖)");
    const same = list.find((f) => f.name === ["쥐", "소", "호랑이", "토끼", "용", "뱀", "말", "양", "원숭이", "닭", "개", "돼지"][
      ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"].indexOf(today.dayPillar.branch.hanja)
    ])!;
    expect(same.relations.filter((r) => r !== "형")).toEqual([]);
  });
  it("날마다 내용이 바뀐다", () => {
    const tomorrow = ttiFortunes(todayInfo(at("2026-12-21T03:00:00Z")));
    expect(tomorrow.map((f) => f.title + f.relationLine)).not.toEqual(list.map((f) => f.title + f.relationLine));
  });
});

describe("내 맞춤 운세", () => {
  const input: BirthInput = {
    name: "홍길동", gender: "M", calendar: "solar", isLeapMonth: false, year: 1990, month: 5, day: 15,
    hour: 14, minute: 30, birthPlace: "seoul", ziHourRule: "jo",
  };
  const saju = calculateSaju(input);

  it("일간 기준 십신과 행운의 오행(부족한 오행)을 쓴다", () => {
    const f = personalFortune(saju, todayInfo(at("2026-12-20T03:00:00Z")));
    expect(f.stars).toBeGreaterThanOrEqual(1);
    expect(f.stars).toBeLessThanOrEqual(5);
    expect(JSON.stringify(f)).not.toMatch(/홍길동|1990/);
  });
  it("부족한 오행이 들어오는 날은 안내 문장이 붙는다", () => {
    let found = false;
    for (let i = 0; i < 10 && !found; i++) {
      const f = personalFortune(saju, todayInfo(at("2026-12-01T03:00:00Z") + i * DAY));
      if (f.extra) {
        expect(f.extra).toContain("부족한");
        found = true;
      }
    }
    expect(found).toBe(true);
  });
});
