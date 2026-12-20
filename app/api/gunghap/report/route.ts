import type { ReportTier } from "@/lib/ai/prompts";
import { streamGunghapReport } from "@/lib/ai/report";
import { calculateGunghap } from "@/lib/gunghap";
import { PaymentConfigError, getSigningSecret } from "@/lib/pay/config";
import { subjectHash, verifyUnlockToken } from "@/lib/pay/token";
import { parsePair } from "@/lib/paySubject";
import { calculatePair } from "@/lib/gunghap/calc";
import { SajuInputError } from "@/lib/saju/calculate";
import { canonicalPair } from "@/lib/saju/canonical";

export const maxDuration = 60;

/**
 * AI 궁합 풀이 API (스트리밍).
 * 요청: { inputs: [a, b], tier: "free" | "paid", unlockToken?: string }
 * - 두 사주와 궁합 관계를 서버에서 다시 계산해 그 결과만 AI에 보낸다.
 * - 유료(paid)는 이 두 사람 입력으로 발급된 궁합 열람권이어야 한다. (사주 열람권으로는 열리지 않음)
 */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return Response.json({ error: "요청 형식이 올바르지 않습니다." }, { status: 400 });
  const parsed = parsePair(body.inputs);
  if (!parsed.ok) return Response.json({ error: parsed.error }, { status: 400 });
  const [inputA, inputB] = parsed.inputs;

  const tier: ReportTier = body.tier === "paid" ? "paid" : "free";
  if (tier === "paid") {
    if (typeof body.unlockToken !== "string") {
      return Response.json({ error: "결제 후 열람할 수 있습니다." }, { status: 402 });
    }
    try {
      const secret = getSigningSecret();
      if (!verifyUnlockToken(secret, body.unlockToken, subjectHash(secret, canonicalPair(inputA, inputB)), Date.now())) {
        return Response.json({ error: "열람권이 유효하지 않습니다." }, { status: 403 });
      }
    } catch (error) {
      if (error instanceof PaymentConfigError) {
        console.error("[gunghap/report] 결제 설정 오류:", error.message);
        return Response.json({ error: "결제 기능을 준비 중입니다." }, { status: 503 });
      }
      throw error;
    }
  }

  let a, b;
  try {
    [a, b] = calculatePair(parsed.inputs);
  } catch (error) {
    if (error instanceof SajuInputError) return Response.json({ error: error.message }, { status: 400 });
    return Response.json({ error: "궁합을 계산하지 못했습니다." }, { status: 500 });
  }

  try {
    const stream = streamGunghapReport(
      [
        { saju: a, gender: inputA.gender },
        { saju: b, gender: inputB.gender },
      ],
      calculateGunghap(a, b),
      tier,
      request.signal,
    );
    return new Response(stream, {
      headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" },
    });
  } catch (error) {
    console.error("[gunghap/report] 초기화 오류:", error instanceof Error ? error.message : error);
    return Response.json({ error: "풀이 서비스를 준비하지 못했습니다." }, { status: 500 });
  }
}
