/**
 * 상세 리포트 가격 — 가격을 바꿀 때는 이 파일의 숫자만 고친다.
 * 서버(결제 승인)와 화면 문구가 모두 이 값을 쓴다. 승인 시에는 서버가 이 값과 결제 금액을 대조하므로
 * 클라이언트에서 금액을 조작해도 통과하지 못한다.
 */
export type Product = "saju" | "gunghap";

export const PRODUCTS: Record<Product, { price: number; orderName: string }> = {
  saju: { price: 9900, orderName: "AI 사주 상세 리포트" },
  gunghap: { price: 9900, orderName: "AI 궁합 상세 리포트" },
};

/** 결제 후 상세 리포트를 다시 열람할 수 있는 기간(일) — 토스 심사의 "서비스 제공 주기" */
export const UNLOCK_DAYS = 30;

export function priceLabel(product: Product): string {
  return `${PRODUCTS[product].price.toLocaleString("ko-KR")}원`;
}
