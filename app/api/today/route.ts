import { calculateSaju, SajuInputError } from "@/lib/saju/calculate";
import { parseBirthInput } from "@/lib/saju/validate";
import { personalFortune, todayInfo } from "@/lib/today";

/** 내 맞춤 오늘의 운세. 요청: BirthInput → 응답: { today, fortune } (생년월일은 응답·로그에 남기지 않음) */
export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const parsed = parseBirthInput(body);
  if (!parsed.ok) return Response.json({ error: parsed.error }, { status: 400 });
  try {
    const today = todayInfo(Date.now());
    const saju = calculateSaju(parsed.input);
    return Response.json(
      { today: { label: today.label }, fortune: personalFortune(saju, today) },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    if (error instanceof SajuInputError) return Response.json({ error: error.message }, { status: 400 });
    return Response.json({ error: "운세를 계산하지 못했습니다." }, { status: 500 });
  }
}
