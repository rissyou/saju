import "server-only";

/** 상품별 가격·주문명은 lib/prices.ts 한 곳에서 관리한다. 결제 승인 시 그 값과 대조하므로 클라이언트 값은 믿지 않는다. */
export { PRODUCTS } from "@/lib/prices";
import { UNLOCK_DAYS } from "@/lib/prices";

/** 열람권 유효 기간 */
export const UNLOCK_TTL_MS = UNLOCK_DAYS * 24 * 60 * 60 * 1000;

export const TOSS_API_BASE = "https://api.tosspayments.com";

export class PaymentConfigError extends Error {}

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new PaymentConfigError(`${name}가 설정되지 않았습니다.`);
  return value;
}

/** 결제위젯 연동 클라이언트 키 (test_gck_ / live_gck_). 공개돼도 되는 키라 클라이언트에 내려준다. */
export const getTossClientKey = () => required("TOSS_CLIENT_KEY");
/** 결제위젯 연동 시크릿 키 (test_gsk_ / live_gsk_). 서버 전용 */
export const getTossSecretKey = () => required("TOSS_SECRET_KEY");
/** 주문번호·열람권 서명용 비밀값 (32자 이상 무작위 문자열). 서버 전용 */
export function getSigningSecret(): string {
  const secret = required("PAYMENT_SIGNING_SECRET");
  if (secret.length < 32) throw new PaymentConfigError("PAYMENT_SIGNING_SECRET은 32자 이상이어야 합니다.");
  return secret;
}
