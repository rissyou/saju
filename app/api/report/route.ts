import type { ReportTier } from "@/lib/ai/prompts";
import { streamReport } from "@/lib/ai/report";
import { PaymentConfigError, getSigningSecret } from "@/lib/pay/config";
import { inputHash, verifyUnlockToken } from "@/lib/pay/token";
import { calculateSaju, SajuInputError } from "@/lib/saju/calculate";
import { parseBirthInput } from "@/lib/saju/validate";
import { yearLuck } from "@/lib/sinnyeon/yearLuck";
import { kstDate } from "@/lib/today";

/** 스트리밍 응답이 끊기지 않도록 함수 실행 시간 상한을 넉넉히 둔다 (Vercel) */
export const maxDuration = 60;

/**
 * AI 사주 풀이 API (스트리밍).
 * 요청: { input: BirthInput, tier: "free" | "paid", unlockToken?: string }
 * - 클라이언트가 보낸 계산 결과를 믿지 않고, 생년월일 입력으로 서버에서 다시 계산한 뒤 그 결과만 AI에 보낸다.
 * - 유료(paid)는 결제 승인 때 발급한 열람권이 이 사주 입력과 일치해야 생성한다.
 */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return Response.json({ error: "요청 형식이 올바르지 않습니다." }, { status: 400 });

  const parsed = parseBirthInput(body.input);
  if (!parsed.ok) return Response.json({ error: parsed.error }, { status: 400 });

  const tier: ReportTier = body.tier === "paid" ? "paid" : "free";
  if (tier === "paid") {
    if (typeof body.unlockToken !== "string") {
      return Response.json({ error: "결제 후 열람할 수 있습니다." }, { status: 402 });
    }
    try {
      const secret = getSigningSecret();
      if (!verifyUnlockToken(secret, body.unlockToken, inputHash(secret, parsed.input), Date.now())) {
        return Response.json({ error: "열람권이 유효하지 않습니다." }, { status: 403 });
      }
    } catch (error) {
      if (error instanceof PaymentConfigError) {
        console.error("[report] 결제 설정 오류:", error.message);
        return Response.json({ error: "결제 기능을 준비 중입니다." }, { status: 503 });
      }
      throw error;
    }
  }

  let saju;
  try {
    saju = calculateSaju(parsed.input);
  } catch (error) {
    if (error instanceof SajuInputError) return Response.json({ error: error.message }, { status: 400 });
    return Response.json({ error: "사주를 계산하지 못했습니다." }, { status: 500 });
  }

  try {
    // 유료 "올해와 내년 운세": 한국 시각 기준 올해·내년의 세운을 코드로 계산해 넘긴다
    const thisYear = kstDate(Date.now()).year;
    const years = tier === "paid" ? [thisYear, thisYear + 1].map((y) => yearLuck(saju, y)) : [];
    const stream = streamReport(saju, parsed.input.gender, tier, request.signal, years);
    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("[report] 초기화 오류:", error instanceof Error ? error.message : error);
    return Response.json({ error: "풀이 서비스를 준비하지 못했습니다." }, { status: 500 });
  }
}
