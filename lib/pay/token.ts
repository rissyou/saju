import "server-only";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { canonicalInput } from "@/lib/saju/canonical";
import type { BirthInput } from "@/lib/saju/types";

/**
 * DB 없이 결제를 사주 입력에 묶기 위한 서명 유틸.
 * - 주문번호: "saju-{난수}-{서명}" — 서명은 (난수, 입력 해시)에 대한 HMAC
 * - 열람권: "{payload}.{서명}" — payload는 입력 해시·주문번호·만료 시각
 */

function hmac(secret: string, data: string): Buffer {
  return createHmac("sha256", secret).update(data).digest();
}

function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}

/** 결제 대상(정규화 문자열)을 비밀값으로 해시한다. 비밀값 없이는 생년월일을 역추적할 수 없다. */
export function subjectHash(secret: string, canonical: string): string {
  return hmac(secret, `input:${canonical}`).toString("base64url");
}

/** 한 사람 사주의 해시 (기존 열람권과 같은 값) */
export function inputHash(secret: string, input: BirthInput): string {
  return subjectHash(secret, canonicalInput(input));
}

const ORDER_ID_PATTERN = /^saju-([0-9a-f]{12})-([0-9a-f]{24})$/;

export function createOrderId(secret: string, hash: string): string {
  const nonce = randomBytes(6).toString("hex");
  const sig = hmac(secret, `order:${nonce}:${hash}`).toString("hex").slice(0, 24);
  return `saju-${nonce}-${sig}`;
}

export function verifyOrderId(secret: string, orderId: string, hash: string): boolean {
  const m = ORDER_ID_PATTERN.exec(orderId);
  if (!m) return false;
  const expected = hmac(secret, `order:${m[1]}:${hash}`).toString("hex").slice(0, 24);
  return safeEqual(m[2], expected);
}

interface UnlockPayload {
  h: string;
  o: string;
  e: number;
}

export function issueUnlockToken(secret: string, hash: string, orderId: string, expiresAt: number): string {
  const payload = Buffer.from(JSON.stringify({ h: hash, o: orderId, e: expiresAt } satisfies UnlockPayload)).toString(
    "base64url",
  );
  const sig = hmac(secret, `unlock:${payload}`).toString("base64url");
  return `${payload}.${sig}`;
}

export function verifyUnlockToken(secret: string, token: string, hash: string, now: number): boolean {
  const [payload, sig, extra] = token.split(".");
  if (!payload || !sig || extra !== undefined) return false;
  if (!safeEqual(sig, hmac(secret, `unlock:${payload}`).toString("base64url"))) return false;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as Partial<UnlockPayload>;
    return data.h === hash && typeof data.e === "number" && data.e > now;
  } catch {
    return false;
  }
}

/** 서명과 만료만 확인하고 내용을 읽는다 (로그인 계정에 열람권을 모아 둘 때 사용). 대상 일치는 따로 확인한다. */
export function readUnlockToken(secret: string, token: string, now: number): { hash: string; expiresAt: number } | null {
  const [payload, sig, extra] = token.split(".");
  if (!payload || !sig || extra !== undefined) return null;
  if (!safeEqual(sig, hmac(secret, `unlock:${payload}`).toString("base64url"))) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as Partial<UnlockPayload>;
    if (typeof data.h !== "string" || typeof data.e !== "number" || data.e <= now) return null;
    return { hash: data.h, expiresAt: data.e };
  } catch {
    return null;
  }
}
