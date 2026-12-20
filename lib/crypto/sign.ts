import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * 용도(purpose)별로 분리된 HMAC 서명 토큰: "{base64url(JSON)}.{서명}".
 * 내용은 암호화되지 않으므로 비밀이 아닌 값(회원번호·만료 시각 등)만 담는다.
 */
function sig(secret: string, purpose: string, payload: string): string {
  return createHmac("sha256", secret).update(`${purpose}:${payload}`).digest("base64url");
}

export function signToken(secret: string, purpose: string, data: object): string {
  const payload = Buffer.from(JSON.stringify(data)).toString("base64url");
  return `${payload}.${sig(secret, purpose, payload)}`;
}

export function verifyToken<T>(secret: string, purpose: string, token: string | undefined | null): T | null {
  if (!token) return null;
  const [payload, s, extra] = token.split(".");
  if (!payload || !s || extra !== undefined) return null;
  const expected = Buffer.from(sig(secret, purpose, payload));
  const actual = Buffer.from(s);
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return null;
  try {
    return JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as T;
  } catch {
    return null;
  }
}
