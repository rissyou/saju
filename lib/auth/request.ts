import "server-only";
import { cookies } from "next/headers";
import { getSessionSecret } from "./config";
import { readSession, SESSION_COOKIE } from "./session";

/** 현재 요청의 로그인 회원번호 (없거나 만료면 null) */
export async function currentUid(): Promise<string | null> {
  const store = await cookies();
  return readSession(getSessionSecret(), store.get(SESSION_COOKIE)?.value, Date.now());
}

/** 다른 사이트에서 보낸 변경 요청 차단: Origin 헤더가 있으면 이 사이트여야 한다 */
export function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  return !origin || origin === new URL(request.url).origin;
}
