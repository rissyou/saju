import type { Element } from "@/lib/saju/types";

/**
 * 개운 아이템 추천 설정 — 쿠팡 파트너스 링크는 여기서만 바꾸면 된다.
 *
 * 링크 넣는 법:
 *  1. 쿠팡 파트너스(https://partners.coupang.com) 로그인 → 링크 생성 → 상품/검색 페이지 링크 생성
 *  2. 생성된 단축 링크(https://link.coupang.com/a/...)를 아래 해당 아이템의 url에 붙여 넣기
 *  3. (선택) 상품 이미지 주소를 imageUrl에 넣으면 썸네일이 표시된다
 *
 * url이 빈 문자열인 아이템은 운영(배포) 화면에 표시되지 않는다.
 * 개발 서버에서는 어떤 칸이 비어 있는지 안내 문구가 대신 보인다.
 */

export interface LuckyItem {
  name: string;
  /** 왜 이 오행을 보완하는지 한 줄 설명 */
  reason: string;
  /** 쿠팡 파트너스 링크 (https://link.coupang.com/a/...) */
  url: string;
  imageUrl?: string;
}

export interface ElementGuide {
  color: string;
  direction: string;
  /** 생활 속 보완 팁 */
  tip: string;
  items: LuckyItem[];
}

export const COUPANG_DISCLOSURE = "이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.";

export const LUCKY_GUIDES: Record<Element, ElementGuide> = {
  목: {
    color: "초록·청색",
    direction: "동쪽",
    tip: "아침 산책, 식물 가꾸기처럼 자라나는 것을 곁에 두면 목(木)의 성장 기운이 보완돼요.",
    items: [
      { name: "공기정화 관엽식물 화분", reason: "살아 있는 나무 기운을 책상 위에", url: "" },
      { name: "원목 데스크 오거나이저", reason: "자연 나무 소재로 목 기운 보충", url: "" },
      { name: "그린 컬러 다이어리", reason: "매일 쓰는 물건에 목의 색을", url: "" },
    ],
  },
  화: {
    color: "빨강·주황",
    direction: "남쪽",
    tip: "햇볕 쬐기, 따뜻한 조명, 사람들과 어울리는 활동이 화(火)의 활력을 살려 줘요.",
    items: [
      { name: "무드등·캔들 워머", reason: "따뜻한 불빛으로 화 기운 보충", url: "" },
      { name: "레드 포인트 지갑", reason: "늘 지니는 물건에 화의 색을", url: "" },
      { name: "향초 세트", reason: "작은 불꽃으로 공간에 온기를", url: "" },
    ],
  },
  토: {
    color: "노랑·베이지·황토색",
    direction: "중앙",
    tip: "규칙적인 식사와 생활 리듬, 집 안 정리가 토(土)의 안정감을 채워 줘요.",
    items: [
      { name: "도자기 머그컵", reason: "흙으로 빚은 그릇으로 토 기운 보충", url: "" },
      { name: "황토 찜질팩", reason: "몸을 따뜻하게 감싸는 흙의 기운", url: "" },
      { name: "베이지 쿠션 커버", reason: "공간의 중심에 토의 색을", url: "" },
    ],
  },
  금: {
    color: "흰색·은색·금색",
    direction: "서쪽",
    tip: "불필요한 물건 비우기, 결단이 필요한 일을 미루지 않는 습관이 금(金)의 기운을 세워 줘요.",
    items: [
      { name: "실버 액세서리", reason: "몸에 지니는 금속으로 금 기운 보충", url: "" },
      { name: "메탈 만년필", reason: "결단과 기록의 도구에 금의 기운을", url: "" },
      { name: "화이트 데스크 매트", reason: "깔끔한 흰색으로 정리된 기운을", url: "" },
    ],
  },
  수: {
    color: "검정·남색",
    direction: "북쪽",
    tip: "물 충분히 마시기, 충분한 수면, 혼자 생각을 정리하는 시간이 수(水)의 지혜를 키워 줘요.",
    items: [
      { name: "보온·보냉 텀블러", reason: "물을 가까이 두는 습관으로 수 기운 보충", url: "" },
      { name: "네이비 카드지갑", reason: "늘 지니는 물건에 수의 색을", url: "" },
      { name: "탁상용 미니 분수", reason: "흐르는 물소리로 공간에 수 기운을", url: "" },
    ],
  },
};

/**
 * 보완이 필요한 오행 고르기: 없는 오행 우선, 없으면 가장 적은 오행. 최대 2개.
 * 개수가 같으면 목→화→토→금→수 순서.
 */
export function pickWeakElements(counts: Record<Element, number>, max = 2): Element[] {
  const order: Element[] = ["목", "화", "토", "금", "수"];
  const missing = order.filter((e) => counts[e] === 0);
  if (missing.length > 0) return missing.slice(0, max);
  const min = Math.min(...order.map((e) => counts[e]));
  return order.filter((e) => counts[e] === min).slice(0, max);
}
