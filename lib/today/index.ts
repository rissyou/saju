/**
 * 오늘의 운세 계산 (순수 함수 — 현재 시각은 인자로 받는다).
 * - 오늘의 일진: 한국 날짜의 정오 기준으로 기존 만세력 엔진에서 계산
 * - 띠별: 띠(지지)의 본기 천간 기준 오늘 천간의 십신 + 띠와 오늘 지지의 합충
 * - 내 맞춤: 내 일간 기준 오늘 천간의 십신 + 내 일지와 오늘 지지의 합충 + 부족한 오행이 들어오는지
 */
import { Solar } from "lunar-javascript";
import { pickWeakElements } from "@/lib/luckyItems";
import { calculateSaju } from "@/lib/saju/calculate";
import { BRANCHES, BRANCH_ELEMENTS, BRANCH_MAIN_STEM, ELEMENTS, STEMS, STEM_ELEMENTS, tenGodOf } from "@/lib/saju/constants";
import type { Element, Pillar, SajuResult, TenGod } from "@/lib/saju/types";
import { branchRelations, type PairRelation } from "@/lib/sinnyeon/relations";
import { LUCKY, RELATION_DAY, RELATION_PRIORITY, TEN_GOD_DAY, type DayRelationKey } from "./text";

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];
const TTI_NAMES = ["쥐", "소", "호랑이", "토끼", "용", "뱀", "말", "양", "원숭이", "닭", "개", "돼지"];
const GOOD_TEN_GODS: TenGod[] = ["식신", "정재", "정관", "정인"];

export interface TodayInfo {
  year: number;
  month: number;
  day: number;
  /** 예: "2026년 12월 20일 (일)" */
  label: string;
  /** 예: "음력 11월 2일" */
  lunarLabel: string;
  dayPillar: Pillar;
  /** 60갑자 순번 (0=갑자) */
  ganjiIndex: number;
}

export interface Fortune {
  stars: number;
  tenGod: TenGod;
  title: string;
  relations: PairRelation[];
  relationLine: string;
  body: string;
  tip: string;
  extra: string | null;
  lucky: { element: Element; color: string; number: number; direction: string };
}

/** 현재 시각(ms)의 한국 날짜 */
export function kstDate(nowMs: number): { year: number; month: number; day: number } {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date(nowMs));
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  return { year: get("year"), month: get("month"), day: get("day") };
}

export function ganjiIndexOf(stem: number, branch: number): number {
  return (((6 * stem - 5 * branch) % 60) + 60) % 60;
}

export function todayInfo(nowMs: number): TodayInfo {
  const { year, month, day } = kstDate(nowMs);
  const saju = calculateSaju({
    gender: "M",
    calendar: "solar",
    isLeapMonth: false,
    year,
    month,
    day,
    hour: 12,
    minute: 0,
    birthPlace: "seoul",
    ziHourRule: "jo",
  });
  const lunar = Solar.fromYmdHms(year, month, day, 12, 0, 0).getLunar();
  const lm = lunar.getMonth();
  const weekday = WEEKDAYS[new Date(Date.UTC(year, month - 1, day)).getUTCDay()];
  const dayPillar = saju.pillars.day;
  return {
    year,
    month,
    day,
    label: `${year}년 ${month}월 ${day}일 (${weekday})`,
    lunarLabel: `음력 ${lm < 0 ? "윤" : ""}${Math.abs(lm)}월 ${lunar.getDay()}일`,
    dayPillar,
    ganjiIndex: ganjiIndexOf(STEMS.indexOf(dayPillar.stem.hanja as (typeof STEMS)[number]), branchIdx(dayPillar.branch.hanja)),
  };
}

function branchIdx(hanja: string): number {
  return BRANCHES.indexOf(hanja as (typeof BRANCHES)[number]);
}

function relationKey(mine: number, todayBranch: number, relations: PairRelation[]): DayRelationKey {
  const top = RELATION_PRIORITY.find((r) => relations.includes(r));
  if (top) return top;
  return mine === todayBranch ? "같은 지지" : "없음";
}

/** 나를 생해 주는 오행 (예: 목 → 수) */
function supportingElement(e: Element): Element {
  return ELEMENTS[(ELEMENTS.indexOf(e) + 4) % 5];
}

function build(
  myStem: number,
  myBranch: number,
  today: TodayInfo,
  luckyElement: Element,
  extra: { line: string; bonus: number } | null,
): Fortune {
  const todayStem = STEMS.indexOf(today.dayPillar.stem.hanja as (typeof STEMS)[number]);
  const todayBranch = branchIdx(today.dayPillar.branch.hanja);
  const tenGod = tenGodOf(myStem, todayStem);
  const relations = branchRelations(myBranch, todayBranch);

  let stars = 3;
  if (relations.some((r) => r === "육합" || r === "삼합")) stars += 1;
  if (relations.some((r) => r === "충" || r === "형" || r === "파" || r === "해" || r === "원진")) stars -= 1;
  if (GOOD_TEN_GODS.includes(tenGod)) stars += 1;
  stars += extra?.bonus ?? 0;

  const text = TEN_GOD_DAY[tenGod];
  const lucky = LUCKY[luckyElement];
  return {
    stars: Math.min(5, Math.max(1, stars)),
    tenGod,
    title: text.title,
    relations,
    relationLine: RELATION_DAY[relationKey(myBranch, todayBranch, relations)],
    body: text.body,
    tip: text.tip,
    extra: extra?.line ?? null,
    lucky: {
      element: luckyElement,
      color: lucky.color,
      number: lucky.numbers[today.ganjiIndex % 2],
      direction: lucky.direction,
    },
  };
}

export interface TtiFortune extends Fortune {
  tti: number;
  name: string;
}

/** 12띠 오늘의 운세. 띠 지지의 본기 천간을 기준으로 십신을 본다. */
export function ttiFortunes(today: TodayInfo): TtiFortune[] {
  return TTI_NAMES.map((name, b) => ({
    tti: b,
    name,
    ...build(BRANCH_MAIN_STEM[b], b, today, supportingElement(BRANCH_ELEMENTS[b]), null),
  }));
}

/** 내 사주 기준 오늘의 운세. 결과에는 생년월일이 담기지 않는다. */
export function personalFortune(saju: SajuResult, today: TodayInfo): Fortune {
  const myStem = STEMS.indexOf(saju.dayMaster.hanja as (typeof STEMS)[number]);
  const myBranch = branchIdx(saju.pillars.day.branch.hanja);
  const weak = pickWeakElements(saju.elements.counts);
  const todayElements = [STEM_ELEMENTS[STEMS.indexOf(today.dayPillar.stem.hanja as (typeof STEMS)[number])], today.dayPillar.branch.element];
  const filled = weak.find((e) => todayElements.includes(e));
  return build(
    myStem,
    myBranch,
    today,
    weak[0],
    filled ? { line: `오늘은 내 사주에 부족한 ${filled} 기운이 들어오는 날이라 평소보다 균형이 잘 맞아요.`, bonus: 1 } : null,
  );
}
