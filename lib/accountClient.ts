/**
 * 로그인 계정 API 호출 (클라이언트 컴포넌트 전용).
 * 로그인 기능이 꺼져 있거나 로그아웃 상태면 조용히 null/false를 돌려준다.
 */
import type { PaySubject } from "@/lib/paySubject";
import type { BirthInput } from "@/lib/saju/types";
import { allUnlockTokens, saveUnlockToken, subjectKey } from "@/lib/clientStore";
import { subjectCanonical } from "@/lib/paySubject";

export interface AccountState {
  loggedIn: boolean;
  available: boolean;
  nickname?: string | null;
  profileSavedAt?: number | null;
}

const json = { "Content-Type": "application/json" };

export function loginHref(returnTo: string): string {
  return `/api/auth/kakao/login?returnTo=${encodeURIComponent(returnTo)}`;
}

let accountPromise: Promise<AccountState> | null = null;

/** 한 화면에서 여러 컴포넌트가 불러도 요청은 한 번 */
export function fetchAccount(force = false): Promise<AccountState> {
  if (!accountPromise || force) {
    accountPromise = fetch("/api/account", { cache: "no-store" })
      .then((r) => r.json() as Promise<AccountState>)
      .catch(() => ({ loggedIn: false, available: false }));
  }
  return accountPromise;
}

export async function logout(): Promise<void> {
  await fetch("/api/auth/logout", { method: "POST" });
  accountPromise = null;
}

export async function withdraw(): Promise<boolean> {
  const res = await fetch("/api/account", { method: "DELETE" });
  accountPromise = null;
  return res.ok;
}

export async function saveProfileToAccount(input: BirthInput): Promise<boolean> {
  const res = await fetch("/api/account/profile", { method: "PUT", headers: json, body: JSON.stringify({ input, consent: true }) });
  accountPromise = null;
  return res.ok;
}

export async function loadProfileFromAccount(): Promise<BirthInput | null> {
  const res = await fetch("/api/account/profile", { cache: "no-store" }).catch(() => null);
  if (!res?.ok) return null;
  return ((await res.json()) as { input: BirthInput | null }).input;
}

export async function deleteProfileFromAccount(): Promise<boolean> {
  const res = await fetch("/api/account/profile", { method: "DELETE" });
  accountPromise = null;
  return res.ok;
}

/** 이 기기의 열람권을 계정에 올린다 (탭마다 한 번) */
export async function syncUnlocksOnce(): Promise<void> {
  if (sessionStorage.getItem("saju:unlocksSynced")) return;
  const tokens = allUnlockTokens();
  sessionStorage.setItem("saju:unlocksSynced", "1");
  if (tokens.length === 0) return;
  await fetch("/api/account/unlocks", { method: "POST", headers: json, body: JSON.stringify({ tokens: tokens.slice(-50) }) }).catch(
    () => undefined,
  );
}

/** 계정에 저장된 열람권을 찾아 이 기기에도 저장한다 */
export async function restoreUnlock(subject: PaySubject): Promise<string | null> {
  const res = await fetch("/api/account/unlock", { method: "POST", headers: json, body: JSON.stringify(subject) }).catch(() => null);
  if (!res?.ok) return null;
  const data = (await res.json()) as { token: string; expiresAt: number };
  saveUnlockToken(await subjectKey(subjectCanonical(subject)), data.token, data.expiresAt);
  return data.token;
}
