import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import type { GunghapResult } from "@/lib/gunghap";
import type { SajuResult } from "@/lib/saju/types";
import type { YearLuck } from "@/lib/sinnyeon/yearLuck";
import { REPORT_EFFORT, REPORT_MAX_TOKENS, REPORT_MODEL } from "./config";
import {
  buildGunghapSystemPrompt,
  buildGunghapUserMessage,
  buildSystemPrompt,
  buildUserMessage,
  type GunghapPerson,
  type ReportTier,
} from "./prompts";

let client: Anthropic | null = null;

/** ANTHROPIC_API_KEY는 .env.local(로컬) 또는 배포 환경변수에서만 읽는다. */
function getClient(): Anthropic {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error("ANTHROPIC_API_KEY가 설정되지 않았습니다.");
  }
  client ??= new Anthropic();
  return client;
}

/**
 * 사주 풀이를 텍스트 조각 스트림으로 돌려준다.
 * 응답 본문은 UTF-8 텍스트이며, 클라이언트는 받는 대로 화면에 이어 붙인다.
 */
export function streamReport(
  saju: SajuResult,
  gender: "M" | "F",
  tier: ReportTier,
  signal: AbortSignal,
  years: YearLuck[] = [],
): ReadableStream<Uint8Array> {
  return streamText(buildSystemPrompt(tier), buildUserMessage(saju, gender, years), signal);
}

/** 궁합 풀이 스트림. 계산된 두 사주와 궁합 관계만 AI에 보낸다. */
export function streamGunghapReport(
  people: [GunghapPerson, GunghapPerson],
  result: GunghapResult,
  tier: ReportTier,
  signal: AbortSignal,
): ReadableStream<Uint8Array> {
  return streamText(buildGunghapSystemPrompt(tier), buildGunghapUserMessage(people, result), signal);
}

function streamText(system: string, userMessage: string, signal: AbortSignal): ReadableStream<Uint8Array> {
  const anthropic = getClient();
  const encoder = new TextEncoder();

  return new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        const stream = anthropic.messages.stream(
          {
            model: REPORT_MODEL,
            max_tokens: REPORT_MAX_TOKENS,
            output_config: { effort: REPORT_EFFORT },
            system,
            messages: [{ role: "user", content: userMessage }],
          },
          { signal },
        );

        for await (const event of stream) {
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
            controller.enqueue(encoder.encode(event.delta.text));
          }
        }

        const final = await stream.finalMessage();
        if (final.stop_reason === "refusal") {
          controller.enqueue(encoder.encode("\n\n풀이를 생성하지 못했습니다. 잠시 후 다시 시도해 주세요."));
        } else if (final.stop_reason === "max_tokens") {
          controller.enqueue(encoder.encode("\n\n(분량 제한으로 풀이가 여기서 끝났습니다.)"));
        }
        controller.close();
      } catch (error) {
        if (signal.aborted) {
          controller.close();
          return;
        }
        // 키·프롬프트·스택이 클라이언트로 가지 않도록 서버 로그에만 남긴다
        console.error("[report] Claude API 오류:", error instanceof Anthropic.APIError ? `${error.status} ${error.name}` : error);
        controller.error(new Error("report stream failed"));
      }
    },
  });
}
