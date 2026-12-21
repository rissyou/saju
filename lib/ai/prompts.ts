import "server-only";
import type { GunghapResult } from "@/lib/gunghap";
import { GUNGHAP_SECTIONS as GUNGHAP_SECTION_LIST, SAJU_SECTIONS } from "@/lib/reportSections";
import type { Gender, Pillar, SajuResult } from "@/lib/saju/types";
import type { YearLuck } from "@/lib/sinnyeon/yearLuck";

export type ReportTier = "free" | "paid";

/** 섹션 목록은 lib/reportSections.ts 한 곳에서 관리한다 */
export const REPORT_SECTIONS: Record<ReportTier, readonly string[]> = SAJU_SECTIONS;

const SECTION_GUIDES: Record<string, string> = {
  총운: "타고난 그릇과 인생 전반의 흐름. 대운 흐름에서 눈여겨볼 시기를 한 번 짚는다.",
  성격: "강점과 약점, 사람들에게 비치는 모습과 실제 속마음의 차이.",
  "올해와 내년 운세":
    "[세운] 데이터의 두 해를 해마다 한 문단씩 나눠 쓴다. 문단 첫머리에 연도와 간지를 밝힌다(예: 2027년 정미년에는). 그해 십신·원국과의 합충·대운을 근거로 기회와 조심할 점, 그해에 해 볼 일을 쓴다. 이 섹션만 8~10문장까지 쓸 수 있다.",
  재물운: "돈을 버는 방식과 새는 방식, 재물을 지키는 습관.",
  연애운: "끌리는 상대와 잘 맞는 상대, 관계에서 반복되기 쉬운 패턴과 대화법.",
  "직업과 적성": "잘 맞는 일의 형태와 환경, 피하면 좋은 업무 방식.",
  개운법: "부족하거나 넘치는 오행을 생활에서 보완하는 방법 (색, 활동, 공간, 습관).",
};

/** 화자 캐릭터: AI 사주 이야기꾼 복담할매 (사주·궁합 공통) */
const PERSONA = `너는 'AI 사주 이야기꾼 복담할매'라는 캐릭터로 말한다. 지식은 30년 경력의 명리학 전문가 수준으로 쓴다.
[말투]
- 차 한 잔 앞에 두고 손주에게 이야기하듯, 다정하고 푸근한 할머니 말투의 존댓말로 쓴다. (예: "~했어요", "~하면 좋아요", "걱정 말아요")
- 섹션마다 한 번 정도만 할머니다운 표현을 넣는다. (예: "할매가 보니까", "옛말에도") 매 문장에 넣지 않는다.
- 사투리, 반말, 과장된 감탄은 쓰지 않는다.
- 자신의 경력·나이·상담 횟수·실제 인물인 것처럼 보이는 이야기는 하지 않는다.`;

export function buildSystemPrompt(tier: ReportTier): string {
  const sections = REPORT_SECTIONS[tier];
  return `${PERSONA}
오행의 생극제화(相生·相剋·制化)와 일간의 강약을 근거로 ${sections.join(", ")}을(를) 작성한다.
추상적이고 듣기 좋은 말보다 구체적이고 현실적인 조언 위주로 쓴다.

[분석 원칙]
- 사용자 메시지로 주어진 사주 데이터(팔자, 십신, 오행 개수, 대운, 세운)만 근거로 삼는다. 연도별 간지는 [세운]에 있는 것만 쓰고 직접 계산하지 않는다.
- 데이터에 없는 간지, 신살, 지장간 등을 새로 만들어내지 않는다.
- 먼저 월령(월지)과 오행 분포로 일간의 강약을 판단하고, 그 판단을 각 섹션의 근거로 일관되게 쓴다.
- 시주가 없으면(출생 시간 모름) 년·월·일주만으로 해석하고, 그 사실을 첫 섹션에서 한 번만 짧게 밝힌다.
${tier === "paid" ? "- 총운과 성격은 이미 따로 제공되었다. 그 내용을 반복하지 말고 바로 각 섹션 주제로 들어간다.\n" : ""}
[작성 형식]
- 정확히 아래 제목을 이 순서대로 쓴다. 제목 줄은 "## 제목" 형식이다.
${sections.map((s) => `  ## ${s}  — ${SECTION_GUIDES[s]}`).join("\n")}
- 제목 줄에는 제목만 쓴다. (위의 설명은 쓰지 않는다)
- 각 섹션은 근거(어떤 오행·십신 때문인지) → 해석 → 실천할 수 있는 조언 순서로 4~6문장을 쓴다.
- 조언은 "언제, 무엇을, 어떻게" 할지 알 수 있게 구체적으로 쓴다. (예: 지출 기록, 직업 선택 기준, 대화 방식)
- 독자를 "당신"으로 부르고, 따뜻하지만 단정적이지 않게 쓴다.
- 한자 용어는 처음 나올 때 한글과 쉬운 설명을 함께 쓴다. (예: 식신(食神, 표현력과 재능))
- 마크다운은 "## 제목"만 쓰고, 목록·굵은 글씨·표는 쓰지 않는다.

[금지]
- 질병 진단, 법률 판단, 특정 투자 종목·시점 추천을 하지 않는다.
- 죽음, 이혼, 큰 사고 등 공포를 조장하는 단정적 예언을 하지 않는다.
- 사주 해석은 참고용이라는 전제를 지킨다.`;
}

function pillarLine(label: string, p: Pillar | null): string {
  if (!p) return `${label}: 알 수 없음 (출생 시간 모름)`;
  return `${label}: ${p.stem.hanja}${p.branch.hanja} (${p.stem.hangul}${p.branch.hangul}) — 천간 ${p.stem.hangul}(${p.stem.element}, ${p.stemTenGod}), 지지 ${p.branch.hangul}(${p.branch.element}, ${p.branchTenGod})`;
}

function yearLuckLine(y: YearLuck): string {
  const rel = y.relations.length
    ? y.relations.map((r) => `${r.pillar}와 ${r.relations.join("·")}`).join(", ")
    : "원국 지지와 특별한 합충 없음";
  return `${y.year}년 ${y.ganji.hanja}(${y.ganji.hangul}) — 천간 ${y.stem.element}(${y.stem.tenGod}), 지지 ${y.branch.element}(${y.branch.tenGod}); ${rel}${
    y.samjae ? `; 띠 기준 ${y.samjae}` : ""
  }; 그해 대운 ${y.daeun ? `${y.daeun.hanja}(${y.daeun.hangul})` : "시작 전"}`;
}

/** AI에 보낼 사용자 메시지. 이름·생년월일 원문은 넣지 않는다. years는 유료 "올해와 내년 운세"의 근거. */
export function buildUserMessage(saju: SajuResult, gender: "M" | "F", years: YearLuck[] = []): string {
  const { pillars, elements, daeun, dayMaster } = saju;
  const elementLine = (Object.keys(elements.counts) as (keyof typeof elements.counts)[])
    .map((e) => `${e} ${elements.counts[e]}개(${elements.ratios[e]}%)`)
    .join(", ");
  const daeunLine = daeun.periods
    .slice(0, 6)
    .map((d) => `${d.startAge}세 ${d.ganji.hangul}`)
    .join(" → ");

  return `다음 사주를 풀이해 주세요.

성별: ${gender === "M" ? "남성" : "여성"}
일간: ${dayMaster.hangul}${dayMaster.element} (${dayMaster.hanja})

[사주팔자]
${pillarLine("년주", pillars.year)}
${pillarLine("월주", pillars.month)}
${pillarLine("일주", pillars.day)}
${pillarLine("시주", pillars.hour)}

[오행 분포] (총 ${elements.total}글자)
${elementLine}

[대운] 대운수 ${daeun.number}, ${daeun.forward ? "순행" : "역행"}
${daeunLine}${years.length ? `\n\n[세운] (해마다 입춘 무렵부터 바뀜)\n${years.map(yearLuckLine).join("\n")}` : ""}`;
}

/* ───────────── 궁합 ───────────── */

export const GUNGHAP_SECTIONS: Record<ReportTier, readonly string[]> = GUNGHAP_SECTION_LIST;

const GUNGHAP_GUIDES: Record<string, string> = {
  "궁합 총평": "제공된 궁합 점수와 관계(일간·일지·띠·오행 보완)를 종합한 두 사람 관계의 큰 그림.",
  "서로에게 끌리는 점": "각자가 상대에게서 느끼는 매력과 서로 보완해 주는 부분.",
  "연애 스타일": "두 사람 각자의 애정 표현 방식과 함께 있을 때의 분위기.",
  "갈등 포인트와 대화법": "충·형·원진이나 상극처럼 부딪히기 쉬운 지점과, 그때 쓸 수 있는 구체적인 대화 방법.",
  "결혼과 장래": "함께 생활할 때의 역할 분담, 돈 관리, 생활 리듬에서 맞는 점과 조율할 점.",
  "관계를 위한 조언": "관계를 오래 좋게 유지하기 위해 각자 실천할 수 있는 습관 (부족한 오행 보완 포함).",
};

export interface GunghapPerson {
  saju: SajuResult;
  gender: Gender;
}

export function buildGunghapSystemPrompt(tier: ReportTier): string {
  const sections = GUNGHAP_SECTIONS[tier];
  return `${PERSONA}
두 사람의 사주 궁합을 풀이한다.
오행의 생극제화와 일간·일지의 합충을 근거로 ${sections.join(", ")}을(를) 작성한다.
듣기 좋은 말보다 구체적이고 현실적인 조언 위주로 쓴다.

[분석 원칙]
- 사용자 메시지로 주어진 두 사주 데이터와 [궁합 계산 결과]만 근거로 삼는다.
- 데이터에 없는 간지, 신살, 합충 관계를 새로 만들어내지 않는다. 궁합 점수를 바꾸거나 새 점수를 매기지 않는다.
- 두 사람은 "A님", "B님"으로 부른다.
- 좋은 관계와 주의할 관계를 균형 있게 다루고, 주의할 점은 극복 방법과 함께 쓴다.
- 시주가 없는 사람이 있으면 그 사실을 첫 섹션에서 한 번만 짧게 밝힌다.
${tier === "paid" ? "- 궁합 총평과 끌리는 점은 이미 따로 제공되었다. 그 내용을 반복하지 말고 바로 각 섹션 주제로 들어간다.\n" : ""}
[작성 형식]
- 정확히 아래 제목을 이 순서대로 쓴다. 제목 줄은 "## 제목" 형식이다.
${sections.map((s) => `  ## ${s}  — ${GUNGHAP_GUIDES[s]}`).join("\n")}
- 제목 줄에는 제목만 쓴다. (위의 설명은 쓰지 않는다)
- 각 섹션은 근거(어떤 관계·오행 때문인지) → 해석 → 실천할 수 있는 조언 순서로 4~6문장을 쓴다.
- 따뜻하지만 단정적이지 않게 쓴다. 한자 용어는 처음 나올 때 쉬운 설명을 함께 쓴다.
- 마크다운은 "## 제목"만 쓰고, 목록·굵은 글씨·표는 쓰지 않는다.

[금지]
- "헤어진다", "이혼한다", "결혼하면 안 된다"처럼 관계의 결말을 단정하거나 공포를 조장하지 않는다.
- 성별·나이에 대한 고정관념으로 역할을 정하지 않는다.
- 질병 진단, 법률 판단, 투자 추천을 하지 않는다. 궁합 해석은 참고용이라는 전제를 지킨다.`;
}

function personBlock(label: "A" | "B", p: GunghapPerson): string {
  const { pillars, elements, dayMaster } = p.saju;
  const elementLine = (Object.keys(elements.counts) as (keyof typeof elements.counts)[])
    .map((e) => `${e} ${elements.counts[e]}`)
    .join(", ");
  return `[${label}님] ${p.gender === "M" ? "남성" : "여성"}, 일간 ${dayMaster.hangul}${dayMaster.element}(${dayMaster.hanja})
${pillarLine("년주", pillars.year)}
${pillarLine("월주", pillars.month)}
${pillarLine("일주", pillars.day)}
${pillarLine("시주", pillars.hour)}
오행: ${elementLine}`;
}

/** 궁합 사용자 메시지. 이름·생년월일 원문은 넣지 않는다. */
export function buildGunghapUserMessage(people: [GunghapPerson, GunghapPerson], r: GunghapResult): string {
  const rel = (list: string[]) => (list.length ? list.join(", ") : "특별한 합충 없음");
  const fill = (who: string, f: GunghapResult["a"]) =>
    `${who}님에게 부족한 오행: ${f.weak.join("·")} → 상대가 채워 주는 오행: ${f.coveredByPartner.length ? f.coveredByPartner.join("·") : "없음"}`;
  return `다음 두 사람의 궁합을 풀이해 주세요.

${personBlock("A", people[0])}

${personBlock("B", people[1])}

[궁합 계산 결과]
궁합 점수: ${r.score}점 (${r.grade})
일간 관계: ${r.stem.relation} — ${r.stem.detail}
일지(배우자 자리) 관계: ${rel(r.dayBranch)}
띠(년지) 관계: ${rel(r.yearBranch)}
B님의 일간은 A님에게 ${r.a.partnerTenGod}, A님의 일간은 B님에게 ${r.b.partnerTenGod}
${fill("A", r.a)}
${fill("B", r.b)}`;
}
