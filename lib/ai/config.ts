import "server-only";

/** 사주 풀이에 쓰는 모델. 모델을 바꿀 때는 이 값만 수정한다. */
export const REPORT_MODEL = "claude-haiku-5-5";

/** 유료 5개 섹션 풀이에 충분한 상한. 비용 상한 역할도 한다. */
export const REPORT_MAX_TOKENS = 8000;

/** 경량·빠른 응답을 위해 사고 깊이를 낮춘다 (Haiku 5.5 기본값은 medium) */
export const REPORT_EFFORT = "low" as const;
