import type { BirthInput } from "./types";

/**
 * 같은 사주인지 판별하기 위한 입력 정규화 문자열.
 * 이름은 계산에 쓰지 않으므로 제외한다. (결제 열람권·리포트 캐시 키에 사용)
 */
export function canonicalInput(input: BirthInput): string {
  return JSON.stringify([
    input.gender,
    input.calendar,
    input.isLeapMonth,
    input.year,
    input.month,
    input.day,
    input.hour,
    input.minute,
    input.birthPlace,
    input.ziHourRule,
  ]);
}
