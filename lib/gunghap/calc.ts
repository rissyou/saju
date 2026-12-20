import { calculateSaju, SajuInputError } from "@/lib/saju/calculate";
import type { BirthInput, SajuResult } from "@/lib/saju/types";

/** 두 사람의 사주를 계산한다. 입력 오류에는 몇 번째 사람인지 붙인다. */
export function calculatePair(inputs: [BirthInput, BirthInput]): [SajuResult, SajuResult] {
  const label = ["첫 번째 사람", "두 번째 사람"];
  return inputs.map((input, i) => {
    try {
      return calculateSaju(input);
    } catch (error) {
      if (error instanceof SajuInputError) throw new SajuInputError(`${label[i]}: ${error.message}`);
      throw error;
    }
  }) as [SajuResult, SajuResult];
}
