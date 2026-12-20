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

/**
 * 궁합(두 사람) 판별용 정규화 문자열. 두 사람의 순서를 바꿔도 같은 값이 되도록 정렬한다.
 * "gunghap:" 접두사로 한 사람 사주의 값과 절대 겹치지 않게 한다. (사주 열람권으로 궁합을 열 수 없음)
 */
export function canonicalPair(a: BirthInput, b: BirthInput): string {
  return `gunghap:${JSON.stringify([canonicalInput(a), canonicalInput(b)].sort())}`;
}
