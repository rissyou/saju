import {
  BRANCHES,
  BRANCHES_KO,
  BRANCH_ELEMENTS,
  BRANCH_MAIN_STEM,
  STEMS,
  STEMS_KO,
  STEM_ELEMENTS,
  tenGodOf,
} from "@/lib/saju/constants";
import type { Element, TenGod } from "@/lib/saju/types";
import { BRANCH_TEXT, ILJU_TEXT, STEM_TEXT, TWELVE_STAGES, type IljuTag, type IljuText, type TwelveStage } from "./text";

/** 영문 주소용 표기 (예: /ilju/gap-ja) */
const STEM_SLUG = ["gap", "eul", "byeong", "jeong", "mu", "gi", "gyeong", "sin", "im", "gye"];
const BRANCH_SLUG = ["ja", "chuk", "in", "myo", "jin", "sa", "o", "mi", "sin", "yu", "sul", "hae"];

/** 지장간 (여기·중기·정기 순, 천간 인덱스) */
const HIDDEN_STEMS: number[][] = [
  [8, 9], [9, 7, 5], [4, 2, 0], [0, 1], [1, 9, 4], [4, 6, 2],
  [2, 5, 3], [3, 1, 5], [4, 8, 6], [6, 7], [7, 3, 4], [4, 0, 8],
];

/** 12운성 장생 위치 (지지 인덱스). 양간은 순행, 음간은 역행 */
const LONG_LIFE_START = [11, 6, 2, 9, 2, 9, 5, 0, 8, 3];

const COLOR_BY_ELEMENT: Record<Element, string> = { 목: "푸른", 화: "붉은", 토: "황금", 금: "흰", 수: "검은" };

const BAEKHO = new Set(["甲辰", "乙未", "丙戌", "丁丑", "戊辰", "壬戌", "癸丑"]);
const GOEGANG = new Set(["庚辰", "庚戌", "壬辰", "壬戌"]);
const GOEGANG_SOME = new Set(["戊辰", "戊戌"]);

export interface Ilju {
  index: number;
  slug: string;
  hanja: string;
  hangul: string;
  stem: { index: number; hanja: string; hangul: string; element: Element; yang: boolean; nature: string };
  branch: { index: number; hanja: string; hangul: string; element: Element; animal: string; season: string };
  /** 예: "푸른 쥐" */
  animalName: string;
  hiddenStems: { hanja: string; hangul: string; element: Element }[];
  seatTenGod: TenGod;
  stage: TwelveStage;
  tags: IljuTag[];
  text: IljuText;
}

export function twelveStage(stem: number, branch: number): TwelveStage {
  const start = LONG_LIFE_START[stem];
  const offset = stem % 2 === 0 ? (branch - start + 12) % 12 : (start - branch + 12) % 12;
  return TWELVE_STAGES[offset];
}

function build(index: number): Ilju {
  const s = index % 10;
  const b = index % 12;
  const hanja = STEMS[s] + BRANCHES[b];
  const tags: IljuTag[] = [];
  if (STEM_ELEMENTS[s] === BRANCH_ELEMENTS[b]) tags.push("간여지동");
  if (GOEGANG.has(hanja)) tags.push("괴강");
  if (GOEGANG_SOME.has(hanja)) tags.push("괴강(일부 학파)");
  if (BAEKHO.has(hanja)) tags.push("백호");

  return {
    index,
    slug: `${STEM_SLUG[s]}-${BRANCH_SLUG[b]}`,
    hanja,
    hangul: STEMS_KO[s] + BRANCHES_KO[b],
    stem: {
      index: s,
      hanja: STEMS[s],
      hangul: STEMS_KO[s],
      element: STEM_ELEMENTS[s],
      yang: s % 2 === 0,
      nature: STEM_TEXT[s].nature,
    },
    branch: {
      index: b,
      hanja: BRANCHES[b],
      hangul: BRANCHES_KO[b],
      element: BRANCH_ELEMENTS[b],
      animal: BRANCH_TEXT[b].animal,
      season: BRANCH_TEXT[b].season,
    },
    animalName: `${COLOR_BY_ELEMENT[STEM_ELEMENTS[s]]} ${BRANCH_TEXT[b].animal}`,
    hiddenStems: HIDDEN_STEMS[b].map((h) => ({ hanja: STEMS[h], hangul: STEMS_KO[h], element: STEM_ELEMENTS[h] })),
    seatTenGod: tenGodOf(s, BRANCH_MAIN_STEM[b]),
    stage: twelveStage(s, b),
    tags,
    text: ILJU_TEXT[index],
  };
}

export const ALL_ILJU: Ilju[] = Array.from({ length: 60 }, (_, i) => build(i));

const BY_SLUG = new Map(ALL_ILJU.map((i) => [i.slug, i]));

export function getIlju(slug: string): Ilju | undefined {
  return BY_SLUG.get(slug);
}

/** 천간·지지 인덱스로 일주 찾기 (결과 화면에서 내 일주 링크용) */
export function iljuOf(stemHanja: string, branchHanja: string): Ilju | undefined {
  return ALL_ILJU.find((i) => i.stem.hanja === stemHanja && i.branch.hanja === branchHanja);
}

/** 같은 일간을 가진 다른 일주 5개 */
export function siblingsOf(ilju: Ilju): Ilju[] {
  return ALL_ILJU.filter((i) => i.stem.index === ilju.stem.index && i.index !== ilju.index);
}
