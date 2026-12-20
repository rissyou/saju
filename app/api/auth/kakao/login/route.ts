import { NextResponse } from "next/server";
import { AuthConfigError, getKakaoConfig, getSessionSecret } from "@/lib/auth/config";
import { authorizeUrl } from "@/lib/auth/kakao";
import { cookieOptions, createState, STATE_COOKIE, STATE_TTL_MS } from "@/lib/auth/session";

/** 카카오 로그인 시작: state를 쿠키에 서명해 두고 카카오 동의 화면으로 보낸다. ?returnTo=/result */
export async function GET(request: Request) {
  const url = new URL(request.url);
  try {
    const keys = getKakaoConfig();
    const { state, cookie } = createState(getSessionSecret(), url.searchParams.get("returnTo") ?? "/", Date.now());
    const res = NextResponse.redirect(authorizeUrl(keys, `${url.origin}/api/auth/kakao/callback`, state));
    res.cookies.set(STATE_COOKIE, cookie, cookieOptions(STATE_TTL_MS));
    return res;
  } catch (error) {
    if (error instanceof AuthConfigError) {
      console.error("[auth] 설정 오류:", error.message);
      return NextResponse.redirect(new URL("/account?error=config", url.origin));
    }
    throw error;
  }
}
