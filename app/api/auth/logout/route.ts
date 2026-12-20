import { NextResponse } from "next/server";
import { isSameOrigin } from "@/lib/auth/request";
import { SESSION_COOKIE } from "@/lib/auth/session";

/** 로그아웃: 이 사이트의 세션 쿠키만 지운다 */
export async function POST(request: Request) {
  if (!isSameOrigin(request)) return Response.json({ error: "허용되지 않은 요청입니다." }, { status: 403 });
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(SESSION_COOKIE);
  return res;
}
