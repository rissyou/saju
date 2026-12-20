import { describe, expect, it } from "vitest";
import { Solar } from "lunar-javascript";
import { calculateSaju, resolveSolarDate, SajuInputError } from "@/lib/saju/calculate";
import { correctBirthTime, seoulWallTimeToUtc } from "@/lib/saju/correctTime";
import { parseBirthInput } from "@/lib/saju/validate";
import type { BirthInput } from "@/lib/saju/types";

const base: BirthInput = {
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

const utcIso = (ms: number) => new Date(ms).toISOString().slice(0, 16);

describe("한국 표준시 변천 보정 (IANA Asia/Seoul)", () => {
  it("평시(UTC+9)", () => {
    expect(utcIso(seoulWallTimeToUtc({ year: 1970, month: 7, day: 1, hour: 12, minute: 0 }))).toBe("1970-07-01T03:00");
  });
  it("1988년 서머타임(UTC+10)", () => {
    expect(utcIso(seoulWallTimeToUtc({ year: 1988, month: 7, day: 1, hour: 12, minute: 0 }))).toBe("1988-07-01T02:00");
  });
  it("1958년 표준시 UTC+8:30에 서머타임(UTC+9:30)", () => {
    expect(utcIso(seoulWallTimeToUtc({ year: 1958, month: 7, day: 1, hour: 12, minute: 0 }))).toBe("1958-07-01T02:30");
  });
  it("1957년 겨울 표준시(UTC+8:30)", () => {
    expect(utcIso(seoulWallTimeToUtc({ year: 1957, month: 1, day: 1, hour: 12, minute: 0 }))).toBe("1957-01-01T03:30");
  });
  it("서울 지방평균시는 UTC+8:28 (경도 126.98°)", () => {
    const t = correctBirthTime({ year: 1990, month: 5, day: 15, hour: 14, minute: 30 }, 126.98);
    expect([t.localMeanTime.hour, t.localMeanTime.minute]).toEqual([13, 57]);
    expect([t.jieqiClock.hour, t.jieqiClock.minute]).toEqual([13, 30]);
  });
});

describe("메타 정보", () => {
  it("서머타임 기간이면 표시된다", () => {
    const r = calculateSaju({ ...base, year: 1988, month: 7, day: 1, hour: 12, minute: 0 });
    expect(r.meta.utcOffset).toBe("+10:00");
    expect(r.meta.summerTimeApplied).toBe(true);
  });
  it("평시에는 서머타임 표시가 없다", () => {
    const r = calculateSaju(base);
    expect(r.meta.utcOffset).toBe("+09:00");
    expect(r.meta.summerTimeApplied).toBe(false);
  });
});

describe("절기 경계 (년주는 입춘, 월주는 절입 시각 기준)", () => {
  // 2024년 입춘: 2월 4일 17:27 (KST)
  it("입춘 직전은 전년도 간지·이전 월", () => {
    const r = calculateSaju({ ...base, year: 2024, month: 2, day: 4, hour: 17, minute: 0 });
    expect(r.pillars.year.stem.hanja + r.pillars.year.branch.hanja).toBe("癸卯");
    expect(r.pillars.month.stem.hanja + r.pillars.month.branch.hanja).toBe("乙丑");
  });
  it("입춘 직후는 새해 간지·인월", () => {
    const r = calculateSaju({ ...base, year: 2024, month: 2, day: 4, hour: 17, minute: 40 });
    expect(r.pillars.year.stem.hanja + r.pillars.year.branch.hanja).toBe("甲辰");
    expect(r.pillars.month.stem.hanja + r.pillars.month.branch.hanja).toBe("丙寅");
  });
  it("양력 1월 1일이나 음력 설이 아니라 입춘으로 해가 바뀐다", () => {
    const r = calculateSaju({ ...base, year: 2024, month: 1, day: 20, hour: 12, minute: 0 });
    expect(r.pillars.year.stem.hanja + r.pillars.year.branch.hanja).toBe("癸卯");
  });
});

describe("자시 처리", () => {
  // KST 00:10 → 서울 지방평균시 전날 23:38
  const lateNight: BirthInput = { ...base, year: 2000, month: 3, day: 10, hour: 0, minute: 10 };
  it("조자시: 23시부터 다음 날 일주", () => {
    const jo = calculateSaju({ ...lateNight, ziHourRule: "jo" });
    const nextDayNoon = calculateSaju({ ...lateNight, hour: 12, minute: 0 });
    expect(jo.pillars.day.stem.hanja).toBe(nextDayNoon.pillars.day.stem.hanja);
    expect(jo.pillars.hour?.branch.hanja).toBe("子");
  });
  it("야자시: 23~24시는 당일 일주 유지", () => {
    const ya = calculateSaju({ ...lateNight, ziHourRule: "ya" });
    const prevDayNoon = calculateSaju({ ...lateNight, day: 9, hour: 12, minute: 0 });
    expect(ya.pillars.day.stem.hanja).toBe(prevDayNoon.pillars.day.stem.hanja);
    expect(ya.pillars.hour?.branch.hanja).toBe("子");
  });
});

describe("음력·윤달", () => {
  it("2020년 음력 윤4월 10일 = 양력 2020-06-01", () => {
    expect(resolveSolarDate({ ...base, calendar: "lunar", isLeapMonth: true, year: 2020, month: 4, day: 10 })).toEqual({
      year: 2020,
      month: 6,
      day: 1,
    });
  });
  it("윤달이 없는 해의 윤달 입력은 오류", () => {
    expect(() => resolveSolarDate({ ...base, calendar: "lunar", isLeapMonth: true, year: 2021, month: 4, day: 10 })).toThrow(
      SajuInputError,
    );
  });
  it("29일까지인 음력 달의 30일은 오류", () => {
    expect(() => resolveSolarDate({ ...base, calendar: "lunar", year: 2021, month: 1, day: 30 })).toThrow(SajuInputError);
  });
  it("존재하지 않는 양력 날짜는 오류", () => {
    expect(() => resolveSolarDate({ ...base, month: 2, day: 30 })).toThrow(SajuInputError);
  });
});

describe("오행·십신·대운", () => {
  it("시간 모름이면 시주는 null, 오행은 6글자 기준", () => {
    const r = calculateSaju({ ...base, hour: null, minute: null });
    expect(r.pillars.hour).toBeNull();
    expect(r.elements.total).toBe(6);
    expect(r.meta.timeUnknown).toBe(true);
  });
  it("오행 개수 합은 8, 비율 합은 약 100%", () => {
    const r = calculateSaju(base);
    expect(r.elements.total).toBe(8);
    const sum = Object.values(r.elements.ratios).reduce((a, b) => a + b, 0);
    expect(sum).toBeGreaterThan(99.5);
    expect(sum).toBeLessThan(100.5);
  });

  // 절기 경계에서 멀리 떨어진 날짜는 라이브러리 자체 계산과 일치해야 한다 (교차 검증)
  const crossCases: BirthInput[] = [
    base,
    { ...base, gender: "F", year: 1985, month: 10, day: 20, hour: 9, minute: 0 },
    { ...base, year: 2001, month: 8, day: 22, hour: 20, minute: 15 },
    { ...base, gender: "F", year: 1972, month: 12, day: 25, hour: 6, minute: 45 },
  ];
  it.each(crossCases)("라이브러리와 교차 검증 %#", (input) => {
    const r = calculateSaju(input);
    // 같은 순간을 UTC+8로 바꿔 라이브러리에 넣는다 (지방시 차이로 시주가 바뀌지 않는 시각만 사용)
    const t = correctBirthTime({ year: input.year, month: input.month, day: input.day, hour: input.hour!, minute: input.minute! }, 126.98);
    const c = t.jieqiClock;
    const ec = Solar.fromYmdHms(c.year, c.month, c.day, c.hour, c.minute, c.second).getLunar().getEightChar();
    const p = r.pillars;
    expect(p.year.stem.hanja + p.year.branch.hanja).toBe(ec.getYear());
    expect(p.month.stem.hanja + p.month.branch.hanja).toBe(ec.getMonth());
    expect(p.day.stem.hanja + p.day.branch.hanja).toBe(ec.getDay());
    expect(p.hour!.stem.hanja + p.hour!.branch.hanja).toBe(ec.getTime());
  });

  it("1990-05-15 남: 양년 남자는 순행, 월주 다음 간지부터 대운", () => {
    const r = calculateSaju(base);
    expect(r.pillars.month.stem.hangul + r.pillars.month.branch.hangul).toBe("신사");
    expect(r.daeun.forward).toBe(true);
    expect(r.daeun.periods[0].ganji.hangul).toBe("임오");
    // 출생(5/15) ~ 망종(6/6) 약 22일 ÷ 3 ≈ 7
    expect(r.daeun.number).toBe(7);
  });
  it("같은 사주의 여자는 역행", () => {
    const r = calculateSaju({ ...base, gender: "F" });
    expect(r.daeun.forward).toBe(false);
    expect(r.daeun.periods[0].ganji.hangul).toBe("경진");
  });
  it("십신: 일간 경금 기준", () => {
    const r = calculateSaju(base);
    expect(r.dayMaster.hangul).toBe("경");
    expect(r.pillars.year.stemTenGod).toBe("비견"); // 庚
    expect(r.pillars.month.stemTenGod).toBe("겁재"); // 辛
    expect(r.pillars.day.stemTenGod).toBe("일간");
  });
});

describe("입력 검증", () => {
  const raw = { ...base };
  it("정상 입력", () => {
    expect(parseBirthInput(raw).ok).toBe(true);
  });
  it("시간 모름은 hour·minute 모두 null", () => {
    expect(parseBirthInput({ ...raw, hour: null, minute: null }).ok).toBe(true);
    expect(parseBirthInput({ ...raw, hour: null, minute: 10 }).ok).toBe(false);
  });
  it("범위 밖 연도·잘못된 성별 거부", () => {
    expect(parseBirthInput({ ...raw, year: 1899 }).ok).toBe(false);
    expect(parseBirthInput({ ...raw, gender: "X" }).ok).toBe(false);
  });
  it("양력에 윤달 체크는 거부", () => {
    expect(parseBirthInput({ ...raw, isLeapMonth: true }).ok).toBe(false);
  });
});

/**
 * 골든 테스트: 외부 만세력 앱/사이트 2곳 이상에서 직접 확인한 8글자만 넣는다.
 * (CLAUDE.md 규칙: Claude가 정답값을 임의로 만들지 않는다)
 */
describe("골든 테스트 (외부 만세력 대조 필요)", () => {
  it.todo("본인 생년월일시 — 외부 만세력 결과 입력");
  it.todo("서머타임 기간 출생자 (1987~1988)");
  it.todo("1955~1960년 출생자 (UTC+8:30 + 서머타임)");
  it.todo("절입일 당일 출생자");
  it.todo("음력 윤달 출생자");
  it.todo("23:00~01:00 출생자 (야자시/조자시)");
});
