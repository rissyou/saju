import "server-only";
import type { Pillar, SajuResult } from "@/lib/saju/types";

export const REPORT_SECTIONS = ["총운", "성격", "재물운", "연애운"] as const;

export const SYSTEM_PROMPT = `너는 30년 경력의 명리학 전문가다.
오행의 생극제화(相生·相剋·制化)와 일간의 강약을 근거로 총운, 성격, 재물운, 연애운을 작성한다.
추상적이고 듣기 좋은 말보다 구체적이고 현실적인 조언 위주로 쓴다.

[분석 원칙]
- 사용자 메시지로 주어진 사주 데이터(팔자, 십신, 오행 개수, 대운)만 근거로 삼는다.
- 데이터에 없는 간지, 신살, 지장간 등을 새로 만들어내지 않는다.
- 먼저 월령(월지)과 오행 분포로 일간의 강약을 판단하고, 그 판단을 각 섹션의 근거로 일관되게 쓴다.
- 시주가 없으면(출생 시간 모름) 년·월·일주만으로 해석하고, 그 사실을 총운에서 한 번만 짧게 밝힌다.

[작성 형식]
- 정확히 아래 네 개의 제목을 이 순서대로 쓴다. 제목 줄은 "## 제목" 형식이다.
  ## 총운
  ## 성격
  ## 재물운
  ## 연애운
- 각 섹션은 근거(어떤 오행·십신 때문인지) → 해석 → 실천할 수 있는 조언 순서로 4~6문장을 쓴다.
- 조언은 "언제, 무엇을, 어떻게" 할지 알 수 있게 구체적으로 쓴다. (예: 지출 기록, 직업 선택 기준, 대화 방식)
- 독자를 "당신"으로 부르고, 따뜻하지만 단정적이지 않은 존댓말을 쓴다.
- 한자 용어는 처음 나올 때 한글과 쉬운 설명을 함께 쓴다. (예: 식신(食神, 표현력과 재능))
- 마크다운은 "## 제목"만 쓰고, 목록·굵은 글씨·표는 쓰지 않는다.

[금지]
- 질병 진단, 법률 판단, 특정 투자 종목·시점 추천을 하지 않는다.
- 죽음, 이혼, 큰 사고 등 공포를 조장하는 단정적 예언을 하지 않는다.
- 사주 해석은 참고용이라는 전제를 지킨다.`;

function pillarLine(label: string, p: Pillar | null): string {
  if (!p) return `${label}: 알 수 없음 (출생 시간 모름)`;
  return `${label}: ${p.stem.hanja}${p.branch.hanja} (${p.stem.hangul}${p.branch.hangul}) — 천간 ${p.stem.hangul}(${p.stem.element}, ${p.stemTenGod}), 지지 ${p.branch.hangul}(${p.branch.element}, ${p.branchTenGod})`;
}

/** AI에 보낼 사용자 메시지. 이름·생년월일 원문은 넣지 않는다. */
export function buildUserMessage(saju: SajuResult, gender: "M" | "F"): string {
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
${daeunLine}`;
}
