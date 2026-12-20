import "server-only";
import { DbConfigError, getKv, type KvStore } from "@/lib/db/kv";
import { EncryptionConfigError } from "@/lib/db/encrypt";
import { PaymentConfigError } from "@/lib/pay/config";
import { AuthConfigError } from "./config";
import { currentUid, isSameOrigin } from "./request";

const CONFIG_ERRORS = [AuthConfigError, DbConfigError, EncryptionConfigError, PaymentConfigError];

/** 로그인이 필요한 계정 API 공통 처리: 출처 확인 → 로그인 확인 → 설정 오류는 503 */
export async function withAccount(
  request: Request,
  handler: (ctx: { uid: string; kv: KvStore }) => Promise<Response>,
): Promise<Response> {
  if (request.method !== "GET" && !isSameOrigin(request)) {
    return Response.json({ error: "허용되지 않은 요청입니다." }, { status: 403 });
  }
  try {
    const uid = await currentUid();
    if (!uid) return Response.json({ error: "로그인이 필요합니다." }, { status: 401 });
    return await handler({ uid, kv: getKv() });
  } catch (error) {
    if (CONFIG_ERRORS.some((E) => error instanceof E)) {
      console.error("[account] 설정 오류:", (error as Error).message);
      return Response.json({ error: "로그인 기능을 준비 중입니다." }, { status: 503 });
    }
    // 생년월일 등 요청 내용은 남기지 않는다
    console.error("[account] 오류:", error instanceof Error ? error.message : "unknown");
    return Response.json({ error: "요청을 처리하지 못했습니다." }, { status: 500 });
  }
}

export const NO_STORE = { "Cache-Control": "no-store" };
