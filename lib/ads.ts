/**
 * 구글 애드센스 설정 — 승인 후 아래 값만 채우면 광고가 켜진다.
 *
 *  1. 애드센스(https://adsense.google.com) 승인 후 "계정 > 계정 정보"의 게시자 ID(ca-pub-로 시작)를 ADSENSE_CLIENT에
 *  2. "광고 > 광고 단위 기준 > 디스플레이 광고"로 광고 단위를 만들고, 생성된 data-ad-slot 숫자를 각 자리에
 *
 * 게시자 ID와 광고 단위 ID는 원래 페이지 HTML에 공개되는 값이라 비밀값이 아니다.
 * ADSENSE_CLIENT가 비어 있으면 광고 스크립트·광고 자리·ads.txt가 모두 꺼진다 (개발 서버에서는 자리 표시만 보인다).
 */

/** 예: "ca-pub-1234567890123456" */
export const ADSENSE_CLIENT = "";

/** 광고 자리별 광고 단위 ID (data-ad-slot). 비어 있으면 그 자리는 표시하지 않는다. */
export const AD_SLOTS = {
  /** 결과 화면: 대운 아래, AI 풀이 위 */
  resultMiddle: "",
  /** 결과 화면: 개운 아이템 아래 (맨 끝) */
  resultBottom: "",
  /** 일주 소개 페이지: 성격 풀이 아래 */
  iljuMiddle: "",
  /** 띠별 신년운세 페이지: 재물운 아래 */
  sinnyeonMiddle: "",
  /** 궁합 결과 화면: 관계 분석 아래, AI 풀이 위 */
  gunghapMiddle: "",
  /** 오늘의 운세: 내 운세 아래, 띠별 운세 위 */
  todayMiddle: "",
} as const;

export type AdPlacement = keyof typeof AD_SLOTS;

const CLIENT_PATTERN = /^ca-pub-\d{16}$/;
const SLOT_PATTERN = /^\d{6,}$/;

export function isAdsenseConfigured(client: string = ADSENSE_CLIENT): boolean {
  return CLIENT_PATTERN.test(client);
}

export function isValidSlot(slot: string): boolean {
  return SLOT_PATTERN.test(slot);
}

/** ads.txt 내용. 구글 애드센스 표준 형식 (f08c47fec0942fa0는 구글 고정 인증 ID) */
export function adsTxt(client: string = ADSENSE_CLIENT): string | null {
  if (!isAdsenseConfigured(client)) return null;
  return `google.com, ${client.replace(/^ca-/, "")}, DIRECT, f08c47fec0942fa0\n`;
}
