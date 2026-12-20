/**
 * 궁합 계산 (순수 함수). AI는 여기서 계산한 관계만 근거로 풀이한다.
 * - 일간끼리: 천간합 / 상생 / 같은 오행 / 상극
 * - 일지(배우자 자리)끼리, 년지(띠)끼리: 삼합·육합·방합·충·형·파·해·원진
 * - 오행 보완: 내게 부족한 오행을 상대가 넉넉히(2개 이상) 가졌는지
 * 점수는 위 전통 관계에 가중치를 둔 참고용 지표이며, 두 사람의 순서를 바꿔도 같다.
 */
import { pickWeakElements } from "@/lib/luckyItems";
import { BRANCHES, ELEMENTS, STEMS, tenGodOf } from "@/lib/saju/constants";
import type { Character, Element, SajuResult, TenGod } from "@/lib/saju/types";
import { branchRelations, type PairRelation } from "@/lib/sinnyeon/relations";

export type StemRelation = "천간합" | "상생" | "같은 오행" | "상극";

export interface PersonFacts {
  dayMaster: Character;
  /** 상대 일간이 나에게 어떤 십신인지 */
  partnerTenGod: TenGod;
  weak: Element[];
  /** weak 중 상대가 2개 이상 가진 오행 */
  coveredByPartner: Element[];
}

export interface ScoreItem {
  label: string;
  points: number;
}

export interface GunghapResult {
  score: number;
  grade: string;
  stem: { relation: StemRelation; detail: string };
  dayBranch: PairRelation[];
  yearBranch: PairRelation[];
  a: PersonFacts;
  b: PersonFacts;
  items: ScoreItem[];
}

/** 천간합: 甲己(토) 乙庚(금) 丙辛(수) 丁壬(목) 戊癸(화) — 인덱스 차이가 5 */
const HAP_ELEMENT: Element[] = ["토", "금", "수", "목", "화"];

const STEM_POINTS: Record<StemRelation, number> = { 천간합: 12, 상생: 8, "같은 오행": 3, 상극: -4 };
const DAY_BRANCH_POINTS: Record<PairRelation, number> = { 육합: 12, 삼합: 8, 방합: 4, 충: -10, 형: -6, 원진: -6, 해: -4, 파: -3 };
const YEAR_BRANCH_POINTS: Record<PairRelation, number> = { 육합: 5, 삼합: 5, 방합: 2, 충: -5, 원진: -3, 형: -3, 해: -2, 파: -1 };

const BASE_SCORE = 60;
export const MIN_SCORE = 35;
export const MAX_SCORE = 99;

const stemIndex = (c: Character) => STEMS.indexOf(c.hanja as (typeof STEMS)[number]);
const branchIndex = (c: Character) => BRANCHES.indexOf(c.hanja as (typeof BRANCHES)[number]);
const order = (e: Element) => ELEMENTS.indexOf(e);

/** 받침에 따라 조사 고르기 (예: 금이 / 수가, 목을 / 화를) */
function josa(word: string, pair: "이가" | "을를"): string {
  const code = word.charCodeAt(word.length - 1) - 0xac00;
  const hasFinal = code >= 0 && code <= 11171 && code % 28 !== 0;
  return word + (hasFinal ? pair[0] : pair[1]);
}

export function stemRelation(a: Character, b: Character): { relation: StemRelation; detail: string } {
  const ai = stemIndex(a);
  const bi = stemIndex(b);
  if (Math.abs(ai - bi) === 5) {
    const pair = ai < bi ? `${a.hangul}${b.hangul}` : `${b.hangul}${a.hangul}`;
    return { relation: "천간합", detail: `${pair}합(${HAP_ELEMENT[Math.min(ai, bi)]}) — 서로 끌어당기는 합` };
  }
  if (a.element === b.element) return { relation: "같은 오행", detail: `둘 다 ${a.element} — 닮은 성향` };
  const diff = (order(b.element) - order(a.element) + 5) % 5;
  if (diff === 1) return { relation: "상생", detail: `A의 ${josa(a.element, "이가")} B의 ${josa(b.element, "을를")} 생함` };
  if (diff === 4) return { relation: "상생", detail: `B의 ${josa(b.element, "이가")} A의 ${josa(a.element, "을를")} 생함` };
  if (diff === 2) return { relation: "상극", detail: `A의 ${josa(a.element, "이가")} B의 ${josa(b.element, "을를")} 극함` };
  return { relation: "상극", detail: `B의 ${josa(b.element, "이가")} A의 ${josa(a.element, "을를")} 극함` };
}

function personFacts(me: SajuResult, partner: SajuResult): PersonFacts {
  const weak = pickWeakElements(me.elements.counts);
  return {
    dayMaster: me.dayMaster,
    partnerTenGod: tenGodOf(stemIndex(me.dayMaster), stemIndex(partner.dayMaster)),
    weak,
    coveredByPartner: weak.filter((e) => partner.elements.counts[e] >= 2),
  };
}

export function gradeOf(score: number): string {
  if (score >= 90) return "천생연분";
  if (score >= 80) return "아주 잘 맞아요";
  if (score >= 70) return "잘 맞는 편이에요";
  if (score >= 60) return "무난해요";
  return "서로 맞춰 가는 궁합";
}

export function calculateGunghap(a: SajuResult, b: SajuResult): GunghapResult {
  const stem = stemRelation(a.dayMaster, b.dayMaster);
  const dayBranch = branchRelations(branchIndex(a.pillars.day.branch), branchIndex(b.pillars.day.branch));
  const yearBranch = branchRelations(branchIndex(a.pillars.year.branch), branchIndex(b.pillars.year.branch));
  const pa = personFacts(a, b);
  const pb = personFacts(b, a);

  const items: ScoreItem[] = [{ label: `일간 ${stem.relation}`, points: STEM_POINTS[stem.relation] }];
  for (const r of dayBranch) items.push({ label: `일지(배우자 자리) ${r}`, points: DAY_BRANCH_POINTS[r] });
  for (const r of yearBranch) items.push({ label: `띠 ${r}`, points: YEAR_BRANCH_POINTS[r] });
  for (const [who, p] of [["A", pa], ["B", pb]] as const) {
    if (p.coveredByPartner.length === 0) continue;
    const full = p.coveredByPartner.length === p.weak.length;
    items.push({ label: `${who}에게 부족한 ${josa(p.coveredByPartner.join("·"), "을를")} 상대가 채워 줌`, points: full ? 6 : 3 });
  }

  const raw = BASE_SCORE + items.reduce((sum, i) => sum + i.points, 0);
  const score = Math.min(MAX_SCORE, Math.max(MIN_SCORE, raw));
  return { score, grade: gradeOf(score), stem, dayBranch, yearBranch, a: pa, b: pb, items };
}
