import { ORDER_NAME, PaymentConfigError, REPORT_PRICE, getSigningSecret, getTossClientKey } from "@/lib/pay/config";
import { createOrderId, inputHash } from "@/lib/pay/token";
import { parseBirthInput } from "@/lib/saju/validate";

/** 결제 준비: 사주 입력에 묶인 주문번호와 결제위젯 클라이언트 키를 발급한다. */
export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const parsed = parseBirthInput(body);
  if (!parsed.ok) return Response.json({ error: parsed.error }, { status: 400 });

  try {
    const secret = getSigningSecret();
    return Response.json({
      orderId: createOrderId(secret, inputHash(secret, parsed.input)),
      orderName: ORDER_NAME,
      amount: REPORT_PRICE,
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
