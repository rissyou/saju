import { calculateGunghap } from "@/lib/gunghap";
import { parsePair } from "@/lib/paySubject";
import { calculatePair } from "@/lib/gunghap/calc";
import { SajuInputError } from "@/lib/saju/calculate";

/** 궁합 계산 API. 요청: { inputs: [BirthInput, BirthInput] } */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const parsed = parsePair(body?.inputs);
  if (!parsed.ok) return Response.json({ error: parsed.error }, { status: 400 });
  try {
    const [a, b] = calculatePair(parsed.inputs);
    return Response.json({ a, b, result: calculateGunghap(a, b) });
  } catch (error) {
    if (error instanceof SajuInputError) return Response.json({ error: error.message }, { status: 400 });
    return Response.json({ error: "궁합을 계산하지 못했습니다." }, { status: 500 });
  }
}
