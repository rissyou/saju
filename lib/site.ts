/**
 * 사업자 정보 — 토스페이먼츠 실결제(라이브) 심사와 전자상거래법상 표시 의무를 위해 사이트 하단에 노출된다.
 * TODO(실결제 전 필수): 통신판매업 신고번호(mailOrderNumber)를 받으면 채운다. 주소·전화번호는 사업자등록증과 똑같이 (토스 심사 요건).
 */
export const BUSINESS: {
  serviceName: string;
  companyName: string;
  ceo: string;
  businessNumber: string;
  mailOrderNumber: string | null;
  address: string;
  email: string;
  phone: string | null;
} = {
  serviceName: "AI 사주 리포트",
  companyName: "슈슈살롱",
  ceo: "김은아",
  businessNumber: "229-77-00511",
  mailOrderNumber: null,
  address: "서울특별시 강남구 테헤란로13길31-6, 102호(역삼동,E-ZIP)",
  email: "risssyou@gmail.com",
  phone: "010-8012-5110",
};

/** 고객센터 연락처 문구 (전화번호가 있으면 함께) */
export function contactText(): string {
  return BUSINESS.phone ? `${BUSINESS.phone} · ${BUSINESS.email}` : BUSINESS.email;
}
