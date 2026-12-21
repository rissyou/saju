/**
 * 가상 점술가(AI로 만든 캐릭터) 설정. 파일은 public/teller/ 에 두고 경로만 여기 적는다.
 * 값이 null이면 그 자리는 기본 문양(달·별)으로 대신한다.
 * 실제 사람으로 오해하지 않도록 화면에는 항상 "AI로 만든 가상 인물" 표시를 함께 보여 준다.
 */
export const TELLER: {
  name: string | null;
  /** 홈 상단 반복 재생 영상 (mp4, 소리 없이) */
  video: string | null;
  /** 영상이 뜨기 전·영상이 없을 때 보여 줄 이미지 */
  poster: string | null;
  /** AI 풀이 옆 얼굴 (정사각형) */
  avatar: string | null;
  /** 홈 소개 카드용 가로 사진 (왼쪽에 글자를 얹음) */
  wide: string | null;
  /** 프로필 페이지 세로 사진 */
  portrait: string | null;
} = {
  name: "복담할매",
  video: "/teller/bokdam.mp4",
  poster: "/teller/bokdam-poster.webp",
  avatar: "/teller/bokdam-avatar.webp",
  wide: "/teller/bokdam-wide.webp",
  portrait: "/teller/bokdam-portrait.webp",
};

export const AI_PERSONA_NOTICE = "AI로 만든 가상 인물";
/** 이름 옆에 붙이는 짧은 표시 */
export const AI_BADGE = "AI 캐릭터";
