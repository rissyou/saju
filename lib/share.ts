/**
 * 결과 공유 링크 (순수 함수, 서버·클라이언트 공용).
 * 링크에는 요약(일주·가장 강한 오행, 궁합 점수)만 담는다. 생년월일·이름·사주 8글자는 담지 않는다.
 * (8글자를 모두 공개하면 생년월일을 거의 역산할 수 있기 때문)
 */
import { gradeOf, MAX_SCORE, MIN_SCORE } from "@/lib/gunghap";
import { getIlju, iljuOf, type Ilju } from "@/lib/ilju";
import { ELEMENTS } from "@/lib/saju/constants";
import type { Element, SajuResult } from "@/lib/saju/types";

export const ELEMENT_SLUG: Record<Element, string> = { 목: "wood", 화: "fire", 토: "earth", 금: "metal", 수: "water" };

export const ELEMENT_TRAIT: Record<Element, string> = {
  목: "성장과 추진력",
  화: "열정과 표현력",
  토: "신뢰와 포용력",
  금: "결단력과 원칙",
  수: "지혜와 유연함",
};

/** 가장 많은 오행 (같으면 목→화→토→금→수 순서) */
export function strongestElement(counts: Record<Element, number>): Element {
  return ELEMENTS.reduce((best, e) => (counts[e] > counts[best] ? e : best), ELEMENTS[0]);
}

export interface SajuShare {
  ilju: Ilju;
  element: Element;
}

export function sajuShareOf(saju: SajuResult): SajuShare | null {
  const ilju = iljuOf(saju.pillars.day.stem.hanja, saju.pillars.day.branch.hanja);
  return ilju ? { ilju, element: strongestElement(saju.elements.counts) } : null;
}

export function sajuSharePath(s: SajuShare): string {
  return `/share/saju/${s.ilju.slug}/${ELEMENT_SLUG[s.element]}`;
}

export function parseSajuShare(slug: string, elementSlug: string): SajuShare | null {
  const ilju = getIlju(slug);
  const element = ELEMENTS.find((e) => ELEMENT_SLUG[e] === elementSlug);
  return ilju && element ? { ilju, element } : null;
}

export function sajuShareText(s: SajuShare): string {
  return `나는 ${s.ilju.hangul}일주(${s.ilju.hanja}) · ${s.element} 기운이 강한 사주래요`;
}

export function gunghapSharePath(score: number): string {
  return `/share/gunghap/${score}`;
}

export function parseGunghapShare(raw: string): { score: number; grade: string } | null {
  if (!/^\d{2}$/.test(raw)) return null;
  const score = Number(raw);
  return score >= MIN_SCORE && score <= MAX_SCORE ? { score, grade: gradeOf(score) } : null;
}

export function gunghapShareText(score: number): string {
  return `우리 궁합은 ${score}점 · ${gradeOf(score)}`;
}
