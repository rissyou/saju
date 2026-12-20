import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { recordLogin } from "@/lib/account/store";
import { AuthConfigError, getKakaoConfig, getSessionSecret } from "@/lib/auth/config";
import { exchangeCode, fetchKakaoUser, KakaoError } from "@/lib/auth/kakao";
import { checkState, cookieOptions, createSession, SESSION_COOKIE, SESSION_TTL_MS, STATE_COOKIE } from "@/lib/auth/session";
import { DbConfigError, getKv } from "@/lib/db/kv";

/** 카카오 로그인 콜백: state 대조 → 토큰 교환 → 회원번호·닉네임 조회 → 세션 쿠키 발급 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const fail = (code: string) => {
    const res = NextResponse.redirect(new URL(`/account?error=${code}`, url.origin));
    res.cookies.delete(STATE_COOKIE);
    return res;
  };

  try {
    const secret = getSessionSecret();
    const store = await cookies();
    const returnTo = checkState(secret, store.get(STATE_COOKIE)?.value, url.searchParams.get("state"), Date.now());
    if (!returnTo) return fail("state");
    if (url.searchParams.get("error")) return fail(url.searchParams.get("error") === "access_denied" ? "denied" : "kakao");
    const code = url.searchParams.get("code");
    if (!code || code.length > 512) return fail("kakao");

    const keys = getKakaoConfig();
    const accessToken = await exchangeCode(keys, code, `${url.origin}/api/auth/kakao/callback`);
    const user = await fetchKakaoUser(accessToken);
    await recordLogin(getKv(), user.id, user.nickname, Date.now());

    const res = NextResponse.redirect(new URL(returnTo, url.origin));
    res.cookies.delete(STATE_COOKIE);
    res.cookies.set(SESSION_COOKIE, createSession(secret, user.id, Date.now()), cookieOptions(SESSION_TTL_MS));
    return res;
  } catch (error) {
    if (error instanceof AuthConfigError || error instanceof DbConfigError) {
      console.error("[auth] 설정 오류:", error.message);
      return fail("config");
    }
    console.error("[auth] 로그인 실패:", error instanceof KakaoError ? error.message : "unknown");
    return fail("kakao");
  }
}
