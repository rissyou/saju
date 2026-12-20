import { BRANCHES, BRANCHES_KO, STEMS, STEMS_KO } from "@/lib/saju/constants";
import { relationsOf, samjaeOf, type Relation, type SamjaePhase } from "./relations";
import { FORTUNE_2027, YEAR_2027_INTRO, type TtiFortune } from "./y2027";

export const FORTUNE_YEAR = 2027;

const TTI_SLUG = ["rat", "ox", "tiger", "rabbit", "dragon", "snake", "horse", "goat", "monkey", "rooster", "dog", "pig"];
const TTI_NAME = ["쥐", "소", "호랑이", "토끼", "용", "뱀", "말", "양", "원숭이", "닭", "개", "돼지"];
const COLOR_BY_STEM = ["푸른", "푸른", "붉은", "붉은", "황금", "황금", "흰", "흰", "검은", "검은"];

/** 해당 연도의 간지 (입춘 이후 기준) */
export function yearGanji(year: number) {
  const stem = (((year - 4) % 10) + 10) % 10;
  const branch = (((year - 4) % 12) + 12) % 12;
  return {
    stem,
    branch,
    hanja: STEMS[stem] + BRANCHES[branch],
    hangul: STEMS_KO[stem] + BRANCHES_KO[branch],
    /** 예: "붉은 양" */
    animalName: `${COLOR_BY_STEM[stem]} ${TTI_NAME[branch]}`,
  };
}

export interface TtiPage {
  index: number;
  slug: string;
  name: string;
  branchHanja: string;
  branchHangul: string;
  relations: Relation[];
  samjae: SamjaePhase | null;
  /** 1936~(대상 연도 − 1) 중 이 띠의 출생연도 (최근순) */
  birthYears: number[];
  fortune: TtiFortune;
}

const YEAR = yearGanji(FORTUNE_YEAR);

export const YEAR_INFO = { year: FORTUNE_YEAR, ...YEAR, intro: YEAR_2027_INTRO };

export const ALL_TTI: TtiPage[] = TTI_SLUG.map((slug, i) => ({
  index: i,
  slug,
  name: TTI_NAME[i],
  branchHanja: BRANCHES[i],
  branchHangul: BRANCHES_KO[i],
  relations: relationsOf(i, YEAR.branch),
  samjae: samjaeOf(i, YEAR.branch),
  birthYears: Array.from({ length: FORTUNE_YEAR - 1936 }, (_, k) => FORTUNE_YEAR - 1 - k).filter(
    (y) => yearGanji(y).branch === i,
  ),
  fortune: FORTUNE_2027[i],
}));

export function getTti(slug: string): TtiPage | undefined {
  return ALL_TTI.find((t) => t.slug === slug);
}
