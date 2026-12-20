import { Lunar, Solar } from "lunar-javascript";
import {
  BIRTH_PLACES,
  BRANCHES,
  BRANCHES_KO,
  BRANCH_ELEMENTS,
  BRANCH_MAIN_STEM,
  ELEMENTS,
  STEMS,
  STEMS_KO,
  STEM_ELEMENTS,
  tenGodOf,
} from "./constants";
import { correctBirthTime, formatOffset, isSummerTimeOffset, type WallTime } from "./correctTime";
import type { BirthInput, DaeunPeriod, Element, Pillar, SajuResult } from "./types";

const DAY_MS = 86_400_000;

export class SajuInputError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SajuInputError";
  }
}

interface Ganji {
  stem: number;
  branch: number;
}

function parseGanji(text: string): Ganji {
  const stem = STEMS.indexOf(text[0] as (typeof STEMS)[number]);
  const branch = BRANCHES.indexOf(text[1] as (typeof BRANCHES)[number]);
  if (stem < 0 || branch < 0) throw new Error(`알 수 없는 간지: ${text}`);
  return { stem, branch };
}

function shiftGanji(g: Ganji, k: number): Ganji {
  return { stem: (((g.stem + k) % 10) + 10) % 10, branch: (((g.branch + k) % 12) + 12) % 12 };
}

function ganjiLabel(g: Ganji) {
  return { hanja: STEMS[g.stem] + BRANCHES[g.branch], hangul: STEMS_KO[g.stem] + BRANCHES_KO[g.branch] };
}

function toPillar(g: Ganji, dayStem: number, isDay: boolean): Pillar {
  return {
    stem: { hanja: STEMS[g.stem], hangul: STEMS_KO[g.stem], element: STEM_ELEMENTS[g.stem] },
    branch: { hanja: BRANCHES[g.branch], hangul: BRANCHES_KO[g.branch], element: BRANCH_ELEMENTS[g.branch] },
    stemTenGod: isDay ? "일간" : tenGodOf(dayStem, g.stem),
    branchTenGod: tenGodOf(dayStem, BRANCH_MAIN_STEM[g.branch]),
  };
}

function solarOf(t: WallTime): Solar {
  return Solar.fromYmdHms(t.year, t.month, t.day, t.hour, t.minute, t.second);
}

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

/** 입력 날짜를 양력 날짜로 바꾼다. 존재하지 않는 날짜면 SajuInputError */
export function resolveSolarDate(input: BirthInput): { year: number; month: number; day: number } {
  if (input.calendar === "solar") {
    const d = new Date(Date.UTC(input.year, input.month - 1, input.day));
    if (d.getUTCFullYear() !== input.year || d.getUTCMonth() + 1 !== input.month || d.getUTCDate() !== input.day) {
      throw new SajuInputError("존재하지 않는 날짜입니다.");
    }
    return { year: input.year, month: input.month, day: input.day };
  }
  try {
    const lunarMonth = input.isLeapMonth ? -input.month : input.month;
    const solar = Lunar.fromYmdHms(input.year, lunarMonth, input.day, 0, 0, 0).getSolar();
    return { year: solar.getYear(), month: solar.getMonth(), day: solar.getDay() };
  } catch {
    throw new SajuInputError(
      input.isLeapMonth ? "해당 연도에 그 윤달이 없거나 존재하지 않는 날짜입니다." : "존재하지 않는 음력 날짜입니다.",
    );
  }
}

function longitudeOf(id: BirthInput["birthPlace"]): number {
  const place = BIRTH_PLACES.find((p) => p.id === id);
  if (!place) throw new SajuInputError("알 수 없는 출생지입니다.");
  return place.longitude;
}

/** 사주팔자·오행·대운 계산 */
export function calculateSaju(input: BirthInput): SajuResult {
  const date = resolveSolarDate(input);
  const timeUnknown = input.hour === null || input.minute === null;
  // 시간을 모르면 정오 기준으로 년·월·일주와 대운을 계산한다 (시주는 비움)
  const hour = timeUnknown ? 12 : input.hour!;
  const minute = timeUnknown ? 0 : input.minute!;

  const times = correctBirthTime({ ...date, hour, minute }, longitudeOf(input.birthPlace));

  // 년주·월주: 실제 순간 기준 (절기)
  const jieqiLunar = solarOf(times.jieqiClock).getLunar();
  const jieqiEc = jieqiLunar.getEightChar();
  const yearG = parseGanji(jieqiEc.getYear());
  const monthG = parseGanji(jieqiEc.getMonth());

  // 일주·시주: 출생지 지방평균시 기준
  const localEc = solarOf(times.localMeanTime).getLunar().getEightChar();
  localEc.setSect(input.ziHourRule === "ya" ? 2 : 1);
  const dayG = parseGanji(localEc.getDay());
  const hourG = timeUnknown ? null : parseGanji(localEc.getTime());

  const dayStem = dayG.stem;
  const pillars = {
    year: toPillar(yearG, dayStem, false),
    month: toPillar(monthG, dayStem, false),
    day: toPillar(dayG, dayStem, true),
    hour: hourG ? toPillar(hourG, dayStem, false) : null,
  };

  // 오행 분포 (천간·지지 글자 수 기준)
  const counts: Record<Element, number> = { 목: 0, 화: 0, 토: 0, 금: 0, 수: 0 };
  for (const p of [pillars.year, pillars.month, pillars.day, pillars.hour]) {
    if (!p) continue;
    counts[p.stem.element] += 1;
    counts[p.branch.element] += 1;
  }
  const total = ELEMENTS.reduce((sum, e) => sum + counts[e], 0);
  const ratios = Object.fromEntries(
    ELEMENTS.map((e) => [e, Math.round((counts[e] / total) * 1000) / 10]),
  ) as Record<Element, number>;

  // 대운: 양남음녀 순행, 음남양녀 역행. 출생 순간과 다음(이전) 절입 사이 날짜 ÷ 3 = 대운수
  const yangYear = yearG.stem % 2 === 0;
  const forward = yangYear === (input.gender === "M");
  const jie = forward ? jieqiLunar.getNextJie(false) : jieqiLunar.getPrevJie(false);
  const js = jie.getSolar();
  const jieUtc =
    Date.UTC(js.getYear(), js.getMonth() - 1, js.getDay(), js.getHour(), js.getMinute(), js.getSecond()) -
    8 * 3_600_000;
  const diffDays = Math.abs(jieUtc - times.utcMs) / DAY_MS;
  const daeunNumber = Math.min(10, Math.max(1, Math.round(diffDays / 3)));

  const periods: DaeunPeriod[] = Array.from({ length: 8 }, (_, i) => {
    const startAge = daeunNumber + i * 10;
    return {
      startAge,
      startYear: date.year + startAge,
      ganji: ganjiLabel(shiftGanji(monthG, forward ? i + 1 : -(i + 1))),
    };
  });

  const lmt = times.localMeanTime;
  return {
    pillars,
    dayMaster: pillars.day.stem,
    elements: { counts, ratios, total },
    daeun: { number: daeunNumber, forward, periods },
    meta: {
      solarDate: `${date.year}-${pad(date.month)}-${pad(date.day)}`,
      localSolarTime: timeUnknown
        ? null
        : `${lmt.year}-${pad(lmt.month)}-${pad(lmt.day)} ${pad(lmt.hour)}:${pad(lmt.minute)}`,
      utcOffset: timeUnknown ? null : formatOffset(times.seoulOffsetMinutes),
      summerTimeApplied: !timeUnknown && isSummerTimeOffset(times.seoulOffsetMinutes),
      timeUnknown,
    },
  };
}
