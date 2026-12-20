import { PRODUCTS, PaymentConfigError, getSigningSecret, getTossClientKey } from "@/lib/pay/config";
import { createOrderId, subjectHash } from "@/lib/pay/token";
import { parsePaySubject, subjectCanonical } from "@/lib/paySubject";

/**
 * 결제 준비: 결제 대상(사주 또는 궁합)에 묶인 주문번호와 결제위젯 클라이언트 키를 발급한다.
 * 요청: { product: "saju", input } | { product: "gunghap", inputs: [a, b] }
 */
export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const parsed = parsePaySubject(body);
  if (!parsed.ok) return Response.json({ error: parsed.error }, { status: 400 });
  const { product } = parsed.subject;

  try {
    const secret = getSigningSecret();
    return Response.json({
      orderId: createOrderId(secret, subjectHash(secret, subjectCanonical(parsed.subject))),
      orderName: PRODUCTS[product].orderName,
      amount: PRODUCTS[product].price,
      clientKey: getTossClientKey(),
    });
  } catch (error) {
    if (error instanceof PaymentConfigError) {
      console.error("[pay/order] 설정 오류:", error.message);
      return Response.json({ error: "결제 기능을 준비 중입니다." }, { status: 503 });
    }
    throw error;
  }
}
