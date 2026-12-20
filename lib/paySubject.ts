/**
 * 결제 대상: 한 사람의 사주 또는 두 사람의 궁합. 서버·클라이언트 공용 (순수 함수).
 */
import type { Product } from "@/lib/prices";
import { canonicalInput, canonicalPair } from "@/lib/saju/canonical";
import type { BirthInput } from "@/lib/saju/types";
import { parseBirthInput } from "@/lib/saju/validate";

export type PaySubject =
  | { product: "saju"; input: BirthInput }
  | { product: "gunghap"; inputs: [BirthInput, BirthInput] };

export type PairParseResult = { ok: true; inputs: [BirthInput, BirthInput] } | { ok: false; error: string };

export function parsePair(raw: unknown): PairParseResult {
  if (!Array.isArray(raw) || raw.length !== 2) return { ok: false, error: "두 사람의 정보를 모두 입력해 주세요." };
  const a = parseBirthInput(raw[0]);
  if (!a.ok) return { ok: false, error: `첫 번째 사람: ${a.error}` };
  const b = parseBirthInput(raw[1]);
  if (!b.ok) return { ok: false, error: `두 번째 사람: ${b.error}` };
  return { ok: true, inputs: [a.input, b.input] };
}

export function parsePaySubject(raw: unknown): { ok: true; subject: PaySubject } | { ok: false; error: string } {
  const body = (typeof raw === "object" && raw !== null ? raw : {}) as Record<string, unknown>;
  const product: Product | null = body.product === "saju" || body.product === "gunghap" ? body.product : null;
  if (product === "gunghap") {
    const pair = parsePair(body.inputs);
    return pair.ok ? { ok: true, subject: { product, inputs: pair.inputs } } : pair;
  }
  if (product === "saju") {
    const one = parseBirthInput(body.input);
    return one.ok ? { ok: true, subject: { product, input: one.input } } : one;
  }
  return { ok: false, error: "결제 상품이 올바르지 않습니다." };
}

export function subjectCanonical(subject: PaySubject): string {
  return subject.product === "gunghap" ? canonicalPair(...subject.inputs) : canonicalInput(subject.input);
}
