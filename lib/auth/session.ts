import "server-only";
import { randomBytes } from "node:crypto";
import { signToken, verifyToken } from "@/lib/crypto/sign";

export const SESSION_COOKIE = "saju_session";
export const STATE_COOKIE = "saju_oauth_state";
export const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;
export const STATE_TTL_MS = 10 * 60 * 1000;

interface SessionPayload {
  uid: string;
  exp: number;
}

/** 세션 쿠키: 카카오 회원번호와 만료 시각만 담는다 (닉네임·생년월일은 담지 않음) */
export function createSession(secret: string, uid: string, now: number): string {
  return signToken(secret, "session", { uid, exp: now + SESSION_TTL_MS } satisfies SessionPayload);
}

export function readSession(secret: string, token: string | undefined | null, now: number): string | null {
  const data = verifyToken<SessionPayload>(secret, "session", token);
  return data && typeof data.uid === "string" && /^\d{1,20}$/.test(data.uid) && data.exp > now ? data.uid : null;
}

interface StatePayload {
  s: string;
  r: string;
  exp: number;
}

/** 로그인 위조(CSRF) 방지용 state. 같은 값을 쿠키에도 서명해 두고 콜백에서 대조한다. */
export function createState(secret: string, returnTo: string, now: number): { state: string; cookie: string } {
  const state = randomBytes(16).toString("hex");
  return { state, cookie: signToken(secret, "oauth-state", { s: state, r: safeReturnTo(returnTo), exp: now + STATE_TTL_MS }) };
}

export function checkState(secret: string, cookie: string | undefined, state: string | null, now: number): string | null {
  const data = verifyToken<StatePayload>(secret, "oauth-state", cookie);
  if (!data || !state || data.s !== state || data.exp <= now) return null;
  return safeReturnTo(data.r);
}

/** 로그인 후 돌아갈 주소는 이 사이트 안의 경로만 허용한다 (외부 주소로의 리다이렉트 방지) */
export function safeReturnTo(path: string | null | undefined): string {
  if (!path || !path.startsWith("/") || path.startsWith("//") || path.startsWith("/\\") || path.startsWith("/api/")) return "/";
  return path.slice(0, 200);
}

export const cookieOptions = (maxAgeMs: number) => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: Math.floor(maxAgeMs / 1000),
});
