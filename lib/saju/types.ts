import type { BirthPlaceId } from "./constants";

export type Element = "목" | "화" | "토" | "금" | "수";

export type TenGod =
  | "비견" | "겁재" | "식신" | "상관" | "편재"
  | "정재" | "편관" | "정관" | "편인" | "정인";

export type Gender = "M" | "F";
export type CalendarType = "solar" | "lunar";
/** jo: 23시부터 다음 날로 봄(조자시), ya: 23~24시는 당일로 봄(야자시) */
export type ZiHourRule = "jo" | "ya";

export interface BirthInput {
  /** 화면 호칭용. 계산과 AI 전송에는 쓰지 않는다. */
  name?: string;
  gender: Gender;
  calendar: CalendarType;
  /** 음력 윤달 여부 (calendar가 lunar일 때만 의미 있음) */
  isLeapMonth: boolean;
  year: number;
  month: number;
  day: number;
  /** 시간 모름이면 null */
  hour: number | null;
  minute: number | null;
  birthPlace: BirthPlaceId;
  ziHourRule: ZiHourRule;
}

export interface Character {
  hanja: string;
  hangul: string;
  element: Element;
}

export interface Pillar {
  stem: Character;
  branch: Character;
  /** 일간 기준 천간 십신 (일주 천간은 "일간") */
  stemTenGod: TenGod | "일간";
  /** 일간 기준 지지 십신 (본기 기준) */
  branchTenGod: TenGod;
}

export interface DaeunPeriod {
  /** 대운 시작 나이 (만 나이 기준) */
  startAge: number;
  startYear: number;
  ganji: { hanja: string; hangul: string };
}

export interface SajuResult {
  pillars: {
    year: Pillar;
    month: Pillar;
    day: Pillar;
    /** 시간 모름이면 null */
    hour: Pillar | null;
  };
  dayMaster: Character;
  elements: {
    counts: Record<Element, number>;
    /** 소수점 첫째 자리까지의 백분율 */
    ratios: Record<Element, number>;
    total: number;
  };
  daeun: {
    /** 대운수: 첫 대운이 시작되는 나이 */
    number: number;
    forward: boolean;
    periods: DaeunPeriod[];
  };
  meta: {
    /** 양력 변환된 생년월일 (YYYY-MM-DD) */
    solarDate: string;
    /** 경도 보정을 적용한 출생지 지방시 (YYYY-MM-DD HH:mm), 시간 모름이면 null */
    localSolarTime: string | null;
    /** 출생 당시 한국 표준시의 UTC 오프셋 (예: "+09:00", 서머타임이면 "+10:00") */
    utcOffset: string | null;
    /** 출생 시각이 서머타임 시행 중이었는지 */
    summerTimeApplied: boolean;
    timeUnknown: boolean;
  };
}
