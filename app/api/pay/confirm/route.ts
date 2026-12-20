import { PRODUCTS, PaymentConfigError, UNLOCK_TTL_MS, getSigningSecret } from "@/lib/pay/config";
import { confirmPayment } from "@/lib/pay/toss";
import { issueUnlockToken, subjectHash, verifyOrderId } from "@/lib/pay/token";
import { parsePaySubject, subjectCanonical } from "@/lib/paySubject";
import { addUnlocks } from "@/lib/account/store";
import { currentUid } from "@/lib/auth/request";
import { getKv } from "@/lib/db/kv";

/** 로그인 상태면 열람권을 계정에도 저장한다 (실패해도 결제 결과에는 영향 없음) */
async function saveToAccount(secret: string, token: string): Promise<void> {
  try {
    const uid = await currentUid();
    if (uid) await addUnlocks(getKv(), secret, uid, [token], Date.now());
  } catch (error) {
    console.error("[pay/confirm] 계정 저장 생략:", error instanceof Error ? error.message : "unknown");
  }
}

/**
 * 결제 승인 후 열람권 발급.
 * 요청: { paymentKey, orderId, amount, subject: { product, input | inputs } }
 * 1) 금액이 그 상품의 서버 가격과 같은지 2) 주문번호가 이 결제 대상으로 발급된 것인지 확인한 뒤
 * 3) 토스 승인 API를 호출하고 4) 서명된 열람권을 돌려준다.
 */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return Response.json({ error: "요청 형식이 올바르지 않습니다." }, { status: 400 });

  const { paymentKey, orderId, amount } = body;
  if (typeof paymentKey !== "string" || paymentKey.length > 200 || typeof orderId !== "string" || typeof amount !== "number") {
    return Response.json({ error: "결제 정보가 올바르지 않습니다." }, { status: 400 });
  }
  const parsed = parsePaySubject(body.subject);
  if (!parsed.ok) return Response.json({ error: parsed.error }, { status: 400 });
  if (amount !== PRODUCTS[parsed.subject.product].price) {
    return Response.json({ error: "결제 금액이 올바르지 않습니다." }, { status: 400 });
  }

  try {
    const secret = getSigningSecret();
    const hash = subjectHash(secret, subjectCanonical(parsed.subject));
    if (!verifyOrderId(secret, orderId, hash)) {
      return Response.json({ error: "주문 정보가 일치하지 않습니다." }, { status: 400 });
    }

    const result = await confirmPayment({ paymentKey, orderId, amount });
    if (!result.ok) {
      console.error("[pay/confirm] 승인 실패:", result.code);
      return Response.json({ error: result.message, code: result.code }, { status: 402 });
    }

    const expiresAt = Date.now() + UNLOCK_TTL_MS;
    const token = issueUnlockToken(secret, hash, orderId, expiresAt);
    await saveToAccount(secret, token);
    return Response.json({ token, expiresAt });
  } catch (error) {
    if (error instanceof PaymentConfigError) {
      console.error("[pay/confirm] 설정 오류:", error.message);
      return Response.json({ error: "결제 기능을 준비 중입니다." }, { status: 503 });
    }
    console.error("[pay/confirm] 오류:", error instanceof Error ? error.message : error);
    return Response.json({ error: "결제 확인 중 오류가 발생했습니다." }, { status: 500 });
  }
}
