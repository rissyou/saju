import { calculateSaju, SajuInputError } from "@/lib/saju/calculate";
import { parseBirthInput } from "@/lib/saju/validate";

/** 만세력 계산 API. 입력값은 저장하거나 로그에 남기지 않는다. */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "요청 형식이 올바르지 않습니다." }, { status: 400 });
  }

  const parsed = parseBirthInput(body);
  if (!parsed.ok) return Response.json({ error: parsed.error }, { status: 400 });

  try {
    return Response.json(calculateSaju(parsed.input));
  } catch (error) {
    if (error instanceof SajuInputError) {
      return Response.json({ error: error.message }, { status: 400 });
    }
    console.error("[saju] 계산 오류:", error instanceof Error ? error.message : error);
    return Response.json({ error: "사주를 계산하지 못했습니다." }, { status: 500 });
  }
}
