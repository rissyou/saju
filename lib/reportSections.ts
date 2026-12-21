/**
 * 리포트 섹션 목록 (AI 프롬프트·결과 화면·홈 목차 공용). 섹션을 바꿀 때는 이 파일만 고친다.
 * 무료: 기본 풀이 / 유료(상세 리포트): 결제 후 생성
 */
export const SAJU_SECTIONS = {
  free: ["총운", "성격"],
  paid: ["올해와 내년 운세", "재물운", "연애운", "직업과 적성", "개운법"],
} as const satisfies Record<"free" | "paid", readonly string[]>;

export const GUNGHAP_SECTIONS = {
  free: ["궁합 총평", "서로에게 끌리는 점"],
  paid: ["연애 스타일", "갈등 포인트와 대화법", "결혼과 장래", "관계를 위한 조언"],
} as const satisfies Record<"free" | "paid", readonly string[]>;
