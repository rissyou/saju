import "server-only";
import { decrypt, encrypt } from "@/lib/db/encrypt";
import type { KvStore } from "@/lib/db/kv";
import { readUnlockToken } from "@/lib/pay/token";
import type { BirthInput } from "@/lib/saju/types";
import { parseBirthInput } from "@/lib/saju/validate";

/**
 * 회원 데이터 (Upstash Redis, 키: saju:user:{카카오 회원번호}).
 * - 생년월일(내 사주)은 사용자가 저장에 동의했을 때만, AES-256-GCM 암호문으로 저장한다.
 * - 열람권은 서명된 토큰 그대로 저장한다 (생년월일 원문이 들어 있지 않음).
 * - 카카오 액세스 토큰은 저장하지 않는다.
 */
export interface UserRecord {
  nickname: string | null;
  createdAt: number;
  profile: string | null;
  profileSavedAt: number | null;
  unlocks: string[];
}

const MAX_UNLOCKS = 50;
const key = (uid: string) => `saju:user:${uid}`;

export async function getUser(kv: KvStore, uid: string): Promise<UserRecord | null> {
  return kv.get<UserRecord>(key(uid));
}

async function update(kv: KvStore, uid: string, fn: (u: UserRecord) => UserRecord, now: number): Promise<UserRecord> {
  const current = (await getUser(kv, uid)) ?? { nickname: null, createdAt: now, profile: null, profileSavedAt: null, unlocks: [] };
  const next = fn(current);
  await kv.set(key(uid), next);
  return next;
}

export function recordLogin(kv: KvStore, uid: string, nickname: string | null, now: number): Promise<UserRecord> {
  return update(kv, uid, (u) => ({ ...u, nickname }), now);
}

export async function saveProfile(kv: KvStore, encKey: Buffer, uid: string, input: BirthInput, now: number): Promise<void> {
  await update(kv, uid, (u) => ({ ...u, profile: encrypt(encKey, JSON.stringify(input)), profileSavedAt: now }), now);
}

export async function loadProfile(kv: KvStore, encKey: Buffer, uid: string): Promise<BirthInput | null> {
  const user = await getUser(kv, uid);
  if (!user?.profile) return null;
  const plain = decrypt(encKey, user.profile);
  if (!plain) return null;
  try {
    const parsed = parseBirthInput(JSON.parse(plain));
    return parsed.ok ? parsed.input : null;
  } catch {
    return null;
  }
}

export async function deleteProfile(kv: KvStore, uid: string, now: number): Promise<void> {
  await update(kv, uid, (u) => ({ ...u, profile: null, profileSavedAt: null }), now);
}

/** 서명·만료가 유효한 열람권만 모아 둔다 (위조 토큰은 버림). 저장된 개수를 돌려준다. */
export async function addUnlocks(kv: KvStore, secret: string, uid: string, tokens: string[], now: number): Promise<number> {
  const user = await update(
    kv,
    uid,
    (u) => {
      const valid = [...u.unlocks, ...tokens].filter((t, i, all) => all.indexOf(t) === i && readUnlockToken(secret, t, now));
      return { ...u, unlocks: valid.slice(-MAX_UNLOCKS) };
    },
    now,
  );
  return user.unlocks.length;
}

/** 이 결제 대상(해시)의 열람권을 찾는다 */
export async function findUnlock(
  kv: KvStore,
  secret: string,
  uid: string,
  hash: string,
  now: number,
): Promise<{ token: string; expiresAt: number } | null> {
  const user = await getUser(kv, uid);
  for (const token of user?.unlocks ?? []) {
    const data = readUnlockToken(secret, token, now);
    if (data?.hash === hash) return { token, expiresAt: data.expiresAt };
  }
  return null;
}

export async function deleteUser(kv: KvStore, uid: string): Promise<void> {
  await kv.del(key(uid));
}
