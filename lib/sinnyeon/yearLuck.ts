import { BRANCH_ELEMENTS, BRANCH_MAIN_STEM, BRANCHES, STEM_ELEMENTS, STEMS, tenGodOf } from "@/lib/saju/constants";
import type { Element, SajuResult, TenGod } from "@/lib/saju/types";
import { yearGanji } from "./index";
import { branchRelations, samjaeOf, type PairRelation, type SamjaePhase } from "./relations";

/** 한 해(세운)가 이 사주에 닿는 방식. AI 리포트 "올해와 내년 운세"의 근거 데이터. */
export interface YearLuck {
  year: number;
  ganji: { hanja: string; hangul: string };
  stem: { element: Element; tenGod: TenGod };
  branch: { element: Element; tenGod: TenGod };
  /** 그해 지지와 원국 지지(년·월·일·시) 사이의 합충 등 (관계가 있는 자리만) */
  relations: { pillar: "년지" | "월지" | "일지" | "시지"; relations: PairRelation[] }[];
  /** 띠(년지) 기준 삼재 */
  samjae: SamjaePhase | null;
  /** 그해에 해당하는 대운 (대운 시작 전이면 null) */
  daeun: { hanja: string; hangul: string } | null;
}

/** 순수 함수: 연도는 인자로 받는다 (현재 시각을 직접 읽지 않음) */
export function yearLuck(saju: SajuResult, year: number): YearLuck {
  const y = yearGanji(year);
  const dayStem = STEMS.indexOf(saju.dayMaster.hanja as (typeof STEMS)[number]);
  const { pillars } = saju;
  const seats = [
    ["년지", pillars.year],
    ["월지", pillars.month],
    ["일지", pillars.day],
    ["시지", pillars.hour],
  ] as const;

  const relations: YearLuck["relations"] = [];
  for (const [pillar, p] of seats) {
    if (!p) continue;
    const list = branchRelations(BRANCHES.indexOf(p.branch.hanja as (typeof BRANCHES)[number]), y.branch);
    if (list.length) relations.push({ pillar, relations: list });
  }

  const tti = BRANCHES.indexOf(pillars.year.branch.hanja as (typeof BRANCHES)[number]);
  const current = saju.daeun.periods.filter((d) => d.startYear <= year).at(-1);

  return {
    year,
    ganji: { hanja: y.hanja, hangul: y.hangul },
    stem: { element: STEM_ELEMENTS[y.stem], tenGod: tenGodOf(dayStem, y.stem) },
    branch: { element: BRANCH_ELEMENTS[y.branch], tenGod: tenGodOf(dayStem, BRANCH_MAIN_STEM[y.branch]) },
    relations,
    samjae: samjaeOf(tti, y.branch),
    daeun: current ? current.ganji : null,
  };
}
