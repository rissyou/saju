import type { Element, TenGod } from "./types";

export const STEMS = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"] as const;
export const STEMS_KO = ["갑", "을", "병", "정", "무", "기", "경", "신", "임", "계"] as const;
export const STEM_ELEMENTS: readonly Element[] = ["목", "목", "화", "화", "토", "토", "금", "금", "수", "수"];

export const BRANCHES = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"] as const;
export const BRANCHES_KO = ["자", "축", "인", "묘", "진", "사", "오", "미", "신", "유", "술", "해"] as const;
export const BRANCH_ELEMENTS: readonly Element[] = ["수", "토", "목", "목", "토", "화", "화", "토", "금", "금", "토", "수"];

/** 지지의 본기(정기) 천간 인덱스 — 지지 십신의 음양 판단에 사용 (子=癸, 亥=壬, 巳=丙, 午=丁) */
export const BRANCH_MAIN_STEM = [9, 5, 0, 1, 4, 2, 3, 5, 6, 7, 4, 8] as const;

export const ELEMENTS: readonly Element[] = ["목", "화", "토", "금", "수"];

/** 상생 순서상의 위치 (목→화→토→금→수→목) */
const ELEMENT_ORDER: Record<Element, number> = { 목: 0, 화: 1, 토: 2, 금: 3, 수: 4 };

/**
 * 일간 기준 십신.
 * @param dayStem 일간 천간 인덱스
 * @param otherStem 비교할 천간 인덱스 (지지는 본기 천간 인덱스)
 */
export function tenGodOf(dayStem: number, otherStem: number): TenGod {
  const diff = (ELEMENT_ORDER[STEM_ELEMENTS[otherStem]] - ELEMENT_ORDER[STEM_ELEMENTS[dayStem]] + 5) % 5;
  const samePolarity = dayStem % 2 === otherStem % 2;
  const table: Record<number, [TenGod, TenGod]> = {
    0: ["비견", "겁재"], // 같은 오행
    1: ["식신", "상관"], // 내가 생하는 오행
    2: ["편재", "정재"], // 내가 극하는 오행
    3: ["편관", "정관"], // 나를 극하는 오행
    4: ["편인", "정인"], // 나를 생하는 오행
  };
  return table[diff][samePolarity ? 0 : 1];
}

/** 출생지 선택지. 경도는 시·도 대표 도시 기준 */
export const BIRTH_PLACES = [
  { id: "seoul", label: "서울", longitude: 126.98 },
  { id: "busan", label: "부산", longitude: 129.08 },
  { id: "daegu", label: "대구", longitude: 128.6 },
  { id: "incheon", label: "인천", longitude: 126.71 },
  { id: "gwangju", label: "광주", longitude: 126.85 },
  { id: "daejeon", label: "대전", longitude: 127.38 },
  { id: "ulsan", label: "울산", longitude: 129.31 },
  { id: "sejong", label: "세종", longitude: 127.29 },
  { id: "gyeonggi", label: "경기 (수원)", longitude: 127.03 },
  { id: "gangwon", label: "강원 (춘천)", longitude: 127.73 },
  { id: "chungbuk", label: "충북 (청주)", longitude: 127.49 },
  { id: "chungnam", label: "충남 (천안)", longitude: 127.15 },
  { id: "jeonbuk", label: "전북 (전주)", longitude: 127.15 },
  { id: "jeonnam", label: "전남 (목포)", longitude: 126.39 },
  { id: "gyeongbuk", label: "경북 (포항)", longitude: 129.36 },
  { id: "gyeongnam", label: "경남 (창원)", longitude: 128.68 },
  { id: "jeju", label: "제주", longitude: 126.53 },
] as const;

export type BirthPlaceId = (typeof BIRTH_PLACES)[number]["id"];

export const MIN_YEAR = 1900;
export const MAX_YEAR = 2050;
