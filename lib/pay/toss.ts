import "server-only";
import { TOSS_API_BASE, getTossSecretKey } from "./config";

export type ConfirmResult = { ok: true } | { ok: false; code: string; message: string };

interface TossPayment {
  status?: string;
  orderId?: string;
  totalAmount?: number;
}

interface TossError {
  code?: string;
  message?: string;
}

function authHeader(): string {
  // 시크릿 키 뒤에 콜론(:)을 붙여 base64 인코딩한 Basic 인증
  return `Basic ${Buffer.from(`${getTossSecretKey()}:`).toString("base64")}`;
}

/**
 * 결제 승인. 새로고침 등으로 이미 승인된 결제(ALREADY_PROCESSED_PAYMENT)면
 * 결제 조회로 상태·주문번호·금액을 확인해 성공으로 처리한다.
 */
export async function confirmPayment(params: { paymentKey: string; orderId: string; amount: number }): Promise<ConfirmResult> {
  const res = await fetch(`${TOSS_API_BASE}/v1/payments/confirm`, {
    method: "POST",
    headers: { Authorization: authHeader(), "Content-Type": "application/json" },
    body: JSON.stringify(params),
    cache: "no-store",
  });

  if (res.ok) {
    const payment = (await res.json()) as TossPayment;
    return payment.status === "DONE" && payment.orderId === params.orderId && payment.totalAmount === params.amount
      ? { ok: true }
      : { ok: false, code: "UNEXPECTED_PAYMENT_STATE", message: "결제 상태를 확인할 수 없습니다." };
  }

  const error = (await res.json().catch(() => ({}))) as TossError;
  if (error.code === "ALREADY_PROCESSED_PAYMENT") {
    return lookupPayment(params);
  }
  return { ok: false, code: error.code ?? `HTTP_${res.status}`, message: error.message ?? "결제 승인에 실패했습니다." };
}

async function lookupPayment(params: { paymentKey: string; orderId: string; amount: number }): Promise<ConfirmResult> {
  const res = await fetch(`${TOSS_API_BASE}/v1/payments/${encodeURIComponent(params.paymentKey)}`, {
    headers: { Authorization: authHeader() },
    cache: "no-store",
  });
  if (!res.ok) return { ok: false, code: `LOOKUP_${res.status}`, message: "결제 내역을 확인하지 못했습니다." };
  const payment = (await res.json()) as TossPayment;
  if (payment.status === "DONE" && payment.orderId === params.orderId && payment.totalAmount === params.amount) {
    return { ok: true };
  }
  return { ok: false, code: "NOT_PAID", message: "완료되지 않았거나 취소된 결제입니다." };
}
