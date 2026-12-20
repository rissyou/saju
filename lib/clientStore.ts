/**
 * 브라우저 저장소 헬퍼 (클라이언트 컴포넌트 전용).
 * - 입력값: sessionStorage (URL·서버 로그에 생년월일을 남기지 않기 위함)
 * - 리포트 텍스트: sessionStorage (결제 후 돌아왔을 때 무료 풀이를 다시 생성하지 않기 위함)
 * - 열람권: localStorage (30일 동안 다시 열람 가능). 키는 입력의 SHA-256 해시로, 생년월일 원문은 저장하지 않는다.
 */
import { canonicalInput } from "@/lib/saju/canonical";
import type { BirthInput } from "@/lib/saju/types";
import { parseBirthInput } from "@/lib/saju/validate";

const INPUT_KEY = "saju:input";
const REPORT_KEY = "saju:report";
const UNLOCKS_KEY = "saju:unlocks";

export type Tier = "free" | "paid";

export function saveInput(input: BirthInput): void {
  sessionStorage.setItem(INPUT_KEY, JSON.stringify(input));
}

export function loadInput(): BirthInput | null {
  try {
    const raw = sessionStorage.getItem(INPUT_KEY);
    if (!raw) return null;
    const parsed = parseBirthInput(JSON.parse(raw));
    return parsed.ok ? parsed.input : null;
  } catch {
    return null;
  }
}

/** 같은 사주인지 판별하는 로컬 키 */
export async function inputKey(input: BirthInput): Promise<string> {
  const bytes = new TextEncoder().encode(canonicalInput(input));
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

type ReportCache = Record<string, Partial<Record<Tier, string>>>;

export function getCachedReport(key: string, tier: Tier): string | null {
  try {
    const cache = JSON.parse(sessionStorage.getItem(REPORT_KEY) ?? "{}") as ReportCache;
    return cache[key]?.[tier] ?? null;
  } catch {
    return null;
  }
}

export function setCachedReport(key: string, tier: Tier, text: string): void {
  try {
    const cache = JSON.parse(sessionStorage.getItem(REPORT_KEY) ?? "{}") as ReportCache;
    // 최근 사주 하나만 보관
    sessionStorage.setItem(REPORT_KEY, JSON.stringify({ [key]: { ...cache[key], [tier]: text } }));
  } catch {
    /* 저장 실패는 무시 (다음에 다시 생성) */
  }
}

type Unlocks = Record<string, { token: string; expiresAt: number }>;

function readUnlocks(): Unlocks {
  try {
    const all = JSON.parse(localStorage.getItem(UNLOCKS_KEY) ?? "{}") as Unlocks;
    const now = Date.now();
    return Object.fromEntries(Object.entries(all).filter(([, v]) => v.expiresAt > now));
  } catch {
    return {};
  }
}

export function getUnlockToken(key: string): string | null {
  return readUnlocks()[key]?.token ?? null;
}

export function saveUnlockToken(key: string, token: string, expiresAt: number): void {
  localStorage.setItem(UNLOCKS_KEY, JSON.stringify({ ...readUnlocks(), [key]: { token, expiresAt } }));
}

export function removeUnlockToken(key: string): void {
  const unlocks = readUnlocks();
  delete unlocks[key];
  localStorage.setItem(UNLOCKS_KEY, JSON.stringify(unlocks));
}
