/**
 * 지지 관계 계산 (띠 ↔ 그해의 지지). 전통 명리의 표준 관계표.
 * 인덱스: 子0 丑1 寅2 卯3 辰4 巳5 午6 未7 申8 酉9 戌10 亥11
 */

export type Relation = "삼합" | "육합" | "방합" | "충" | "형" | "파" | "해" | "원진" | "본명년" | "삼재";

/** 삼합: 申子辰(수) 亥卯未(목) 寅午戌(화) 巳酉丑(금) */
const SAMHAP = [[8, 0, 4], [11, 3, 7], [2, 6, 10], [5, 9, 1]];
/** 방합: 寅卯辰(동) 巳午未(남) 申酉戌(서) 亥子丑(북) */
const BANGHAP = [[2, 3, 4], [5, 6, 7], [8, 9, 10], [11, 0, 1]];
/** 육합: 子丑 寅亥 卯戌 辰酉 巳申 午未 */
const YUKHAP = [[0, 1], [2, 11], [3, 10], [4, 9], [5, 8], [6, 7]];
/** 형: 寅巳申 삼형, 丑戌未 삼형, 子卯 상형 (자형 辰午酉亥는 같은 지지끼리) */
const HYEONG = [[2, 5], [5, 8], [2, 8], [1, 10], [10, 7], [1, 7], [0, 3]];
const SELF_HYEONG = new Set([4, 6, 9, 11]);
/** 육파: 子酉 丑辰 寅亥 卯午 巳申 未戌 */
const PA = [[0, 9], [1, 4], [2, 11], [3, 6], [5, 8], [7, 10]];
/** 육해: 子未 丑午 寅巳 卯辰 申亥 酉戌 */
const HAE = [[0, 7], [1, 6], [2, 5], [3, 4], [8, 11], [9, 10]];
/** 원진: 子未 丑午 寅酉 卯申 辰亥 巳戌 */
const WONJIN = [[0, 7], [1, 6], [2, 9], [3, 8], [4, 11], [5, 10]];

const pairHas = (pairs: number[][], a: number, b: number) =>
  pairs.some(([x, y]) => (x === a && y === b) || (x === b && y === a));

export type SamjaePhase = "들삼재" | "눌삼재" | "날삼재";

/**
 * 삼재: 삼합 그룹의 띠는 그 그룹 왕지(旺支)의 다음 방합(충 방향) 3년 동안 삼재.
 * 申子辰 → 寅卯辰년, 亥卯未 → 巳午未년, 寅午戌 → 申酉戌년, 巳酉丑 → 亥子丑년
 */
export function samjaeOf(tti: number, yearBranch: number): SamjaePhase | null {
  const group = SAMHAP.findIndex((g) => g.includes(tti));
  // 삼합 그룹별 삼재 시작 지지 (인덱스 순서는 SAMHAP과 같다)
  const start = [2, 5, 8, 11][group];
  const offset = (yearBranch - start + 12) % 12;
  return offset < 3 ? (["들삼재", "눌삼재", "날삼재"] as const)[offset] : null;
}

/** 두 지지 사이의 관계 (궁합·신년운세 공용). 같은 지지면 자형(辰午酉亥)만 본다. */
export type PairRelation = Exclude<Relation, "본명년" | "삼재">;

export function branchRelations(a: number, b: number): PairRelation[] {
  const result: PairRelation[] = [];
  if (a === b) {
    if (SELF_HYEONG.has(a)) result.push("형");
    return result;
  }
  if (SAMHAP.some((g) => g.includes(a) && g.includes(b))) result.push("삼합");
  if (pairHas(YUKHAP, a, b)) result.push("육합");
  if (BANGHAP.some((g) => g.includes(a) && g.includes(b))) result.push("방합");
  if ((a - b + 12) % 12 === 6) result.push("충");
  if (pairHas(HYEONG, a, b)) result.push("형");
  if (pairHas(PA, a, b)) result.push("파");
  if (pairHas(HAE, a, b)) result.push("해");
  if (pairHas(WONJIN, a, b)) result.push("원진");
  return result;
}

export function relationsOf(tti: number, yearBranch: number): Relation[] {
  const result: Relation[] = tti === yearBranch ? ["본명년"] : [];
  result.push(...branchRelations(tti, yearBranch));
  if (samjaeOf(tti, yearBranch)) result.push("삼재");
  return result;
}

export const RELATION_TEXT: Record<Relation, string> = {
  삼합: "같은 기운으로 뭉치는 관계예요. 협력과 인연 운이 좋아지는 조합으로 봐요.",
  육합: "서로 끌어당기는 짝의 관계예요. 사람과 기회가 자연스럽게 모이는 조합으로 봐요.",
  방합: "같은 계절의 기운으로 묶이는 관계예요. 하던 일에 힘이 실리는 조합으로 봐요.",
  충: "정면으로 마주 보는 관계예요. 이사·이직 같은 이동과 변화가 생기기 쉬워 계획적인 대응이 필요해요.",
  형: "서로 긴장을 만드는 관계예요. 서류·계약·건강에서 평소보다 신중함이 필요해요.",
  파: "틀어지기 쉬운 관계예요. 약속과 계획을 한 번 더 점검하면 좋아요.",
  해: "보이지 않게 손해를 주고받기 쉬운 관계예요. 가까운 사이일수록 배려가 필요해요.",
  원진: "이유 없이 서운함이 생기기 쉬운 관계예요. 감정 표현에 조금만 주의하면 충분히 다스릴 수 있어요.",
  본명년: "자기 띠의 해예요. 존재감이 커지는 만큼 책임과 변화도 함께 찾아오기 쉬운 해로 봐요.",
  삼재: "9년마다 3년씩 돌아오는 조심의 시기예요. 무리한 확장보다 안정과 마무리에 힘쓰라는 뜻이며, 나쁜 일이 반드시 생긴다는 뜻은 아니에요.",
};

/** 관계의 성격: 좋은 쪽 / 주의할 쪽 / 중립 */
export const RELATION_TONE: Record<Relation, "good" | "caution" | "neutral"> = {
  삼합: "good",
  육합: "good",
  방합: "good",
  충: "caution",
  형: "caution",
  파: "caution",
  해: "caution",
  원진: "caution",
  본명년: "neutral",
  삼재: "caution",
};
