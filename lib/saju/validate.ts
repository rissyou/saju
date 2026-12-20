import { BIRTH_PLACES, MAX_YEAR, MIN_YEAR } from "./constants";
import type { BirthInput } from "./types";

export type ParseResult = { ok: true; input: BirthInput } | { ok: false; error: string };

function isInt(v: unknown, min: number, max: number): v is number {
  return typeof v === "number" && Number.isInteger(v) && v >= min && v <= max;
}

/** 클라이언트·서버 공용 입력 검증. 알 수 없는 값은 모두 거부한다. */
export function parseBirthInput(raw: unknown): ParseResult {
  if (typeof raw !== "object" || raw === null) return { ok: false, error: "입력값이 올바르지 않습니다." };
  const r = raw as Record<string, unknown>;

  if (r.name !== undefined && (typeof r.name !== "string" || r.name.length > 10)) {
    return { ok: false, error: "이름은 10자 이내로 입력해 주세요." };
  }
  if (r.gender !== "M" && r.gender !== "F") return { ok: false, error: "성별을 선택해 주세요." };
  if (r.calendar !== "solar" && r.calendar !== "lunar") return { ok: false, error: "양력/음력을 선택해 주세요." };
  if (typeof r.isLeapMonth !== "boolean") return { ok: false, error: "윤달 여부가 올바르지 않습니다." };
  if (r.calendar === "solar" && r.isLeapMonth) return { ok: false, error: "윤달은 음력에서만 선택할 수 있습니다." };
  if (!isInt(r.year, MIN_YEAR, MAX_YEAR)) {
    return { ok: false, error: `${MIN_YEAR}년부터 ${MAX_YEAR}년까지 입력할 수 있습니다.` };
  }
  if (!isInt(r.month, 1, 12)) return { ok: false, error: "월이 올바르지 않습니다." };
  if (!isInt(r.day, 1, 31)) return { ok: false, error: "일이 올바르지 않습니다." };

  const timeUnknown = r.hour === null && r.minute === null;
  if (!timeUnknown && (!isInt(r.hour, 0, 23) || !isInt(r.minute, 0, 59))) {
    return { ok: false, error: "태어난 시간이 올바르지 않습니다." };
  }
  if (typeof r.birthPlace !== "string" || !BIRTH_PLACES.some((p) => p.id === r.birthPlace)) {
    return { ok: false, error: "출생지를 선택해 주세요." };
  }
  if (r.ziHourRule !== "jo" && r.ziHourRule !== "ya") return { ok: false, error: "자시 기준이 올바르지 않습니다." };

  return {
    ok: true,
    input: {
      name: typeof r.name === "string" && r.name.trim() ? r.name.trim() : undefined,
      gender: r.gender,
      calendar: r.calendar,
      isLeapMonth: r.isLeapMonth,
      year: r.year,
      month: r.month,
      day: r.day,
      hour: timeUnknown ? null : (r.hour as number),
      minute: timeUnknown ? null : (r.minute as number),
      birthPlace: r.birthPlace as BirthInput["birthPlace"],
      ziHourRule: r.ziHourRule,
    },
  };
}
