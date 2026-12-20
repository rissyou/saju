import { streamReport } from "@/lib/ai/report";
import { calculateSaju, SajuInputError } from "@/lib/saju/calculate";
import { parseBirthInput } from "@/lib/saju/validate";

/**
 * AI 사주 풀이 API (스트리밍).
 * 클라이언트가 보낸 계산 결과를 믿지 않고, 생년월일 입력으로 서버에서 다시 계산한 뒤
 * 그 결과만 AI에 보낸다. (임의의 텍스트를 AI에 흘려보내는 악용 방지)
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "요청 형식이 올바르지 않습니다." }, { status: 400 });
  }

  const parsed = parseBirthInput(body);
  if (!parsed.ok) return Response.json({ error: parsed.error }, { status: 400 });

  let saju;
  try {
    saju = calculateSaju(parsed.input);
  } catch (error) {
    if (error instanceof SajuInputError) return Response.json({ error: error.message }, { status: 400 });
    return Response.json({ error: "사주를 계산하지 못했습니다." }, { status: 500 });
  }

  try {
    const stream = streamReport(saju, parsed.input.gender, request.signal);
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
