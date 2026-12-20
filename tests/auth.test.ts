import { afterEach, describe, expect, it, vi } from "vitest";
import { addUnlocks, deleteProfile, deleteUser, findUnlock, getUser, loadProfile, recordLogin, saveProfile } from "@/lib/account/store";
import { authorizeUrl, exchangeCode, fetchKakaoUser, KakaoError, unlinkKakaoUser } from "@/lib/auth/kakao";
import { checkState, createSession, createState, readSession, safeReturnTo, SESSION_TTL_MS } from "@/lib/auth/session";
import { signToken, verifyToken } from "@/lib/crypto/sign";
import { decrypt, encrypt } from "@/lib/db/encrypt";
import type { KvStore } from "@/lib/db/kv";
import { inputHash, issueUnlockToken, readUnlockToken } from "@/lib/pay/token";
import type { BirthInput } from "@/lib/saju/types";

const SECRET = "session-secret-0123456789-abcdefghijklmn";
const PAY_SECRET = "pay-secret-0123456789-abcdefghijklmnopq";
const KEY = Buffer.alloc(32, 7);
const NOW = 1_800_000_000_000;
const input: BirthInput = {
  name: "홍길동", gender: "M", calendar: "solar", isLeapMonth: false, year: 1990, month: 5, day: 15,
  hour: 14, minute: 30, birthPlace: "seoul", ziHourRule: "jo",
};

function memoryKv(): KvStore & { data: Map<string, unknown> } {
  const data = new Map<string, unknown>();
  return {
    data,
    get: async <T,>(k: string) => (data.has(k) ? (structuredClone(data.get(k)) as T) : null),
    set: async (k: string, v: unknown) => data.set(k, structuredClone(v)),
    del: async (k: string) => data.delete(k),
  };
}

describe("서명 토큰", () => {
  it("용도가 다르면 검증되지 않는다", () => {
    const t = signToken(SECRET, "a", { x: 1 });
    expect(verifyToken(SECRET, "a", t)).toEqual({ x: 1 });
    expect(verifyToken(SECRET, "b", t)).toBeNull();
    expect(verifyToken("other-secret-0123456789-abcdefghijklmn", "a", t)).toBeNull();
    expect(verifyToken(SECRET, "a", t + "x")).toBeNull();
    expect(verifyToken(SECRET, "a", undefined)).toBeNull();
  });
});

describe("로그인 세션", () => {
  it("회원번호만 담고, 만료·위조는 거부", () => {
    const s = createSession(SECRET, "1234567890", NOW);
    expect(readSession(SECRET, s, NOW)).toBe("1234567890");
    expect(readSession(SECRET, s, NOW + SESSION_TTL_MS + 1)).toBeNull();
    const [payload] = s.split(".");
    const forged = Buffer.from(JSON.stringify({ uid: "999", exp: NOW * 2 })).toString("base64url");
    expect(readSession(SECRET, s.replace(payload, forged), NOW)).toBeNull();
    expect(Buffer.from(payload, "base64url").toString()).not.toMatch(/홍길동|1990/);
  });
  it("결제 열람권 등 다른 용도의 서명으로 세션을 만들 수 없다", () => {
    expect(readSession(SECRET, signToken(SECRET, "oauth-state", { uid: "1", exp: NOW * 2 }), NOW)).toBeNull();
  });
});

describe("로그인 state (CSRF)", () => {
  it("쿠키와 콜백 state가 같아야 하고 10분 안이어야 한다", () => {
    const { state, cookie } = createState(SECRET, "/result", NOW);
    expect(checkState(SECRET, cookie, state, NOW + 1000)).toBe("/result");
    expect(checkState(SECRET, cookie, "different", NOW)).toBeNull();
    expect(checkState(SECRET, cookie, null, NOW)).toBeNull();
    expect(checkState(SECRET, undefined, state, NOW)).toBeNull();
    expect(checkState(SECRET, cookie, state, NOW + 11 * 60 * 1000)).toBeNull();
  });
  it("돌아갈 주소는 사이트 내부 경로만", () => {
    expect(safeReturnTo("/gunghap/result")).toBe("/gunghap/result");
    for (const bad of ["https://evil.com", "//evil.com", "/\\evil.com", "evil", "", null, "/api/account"]) {
      expect(safeReturnTo(bad)).toBe("/");
    }
  });
});

describe("생년월일 암호화", () => {
  it("암호문에 원문이 없고, 위조·다른 키는 복호화 실패", () => {
    const sealed = encrypt(KEY, JSON.stringify(input));
    expect(sealed).not.toMatch(/홍길동|1990/);
    expect(decrypt(KEY, sealed)).toBe(JSON.stringify(input));
    expect(encrypt(KEY, "same")).not.toBe(encrypt(KEY, "same")); // 매번 다른 IV
    expect(decrypt(Buffer.alloc(32, 8), sealed)).toBeNull();
    const parts = sealed.split(".");
    parts[3] = (parts[3][0] === "A" ? "B" : "A") + parts[3].slice(1);
    expect(decrypt(KEY, parts.join("."))).toBeNull();
    expect(decrypt(KEY, "garbage")).toBeNull();
  });
});

describe("카카오 API", () => {
  afterEach(() => vi.unstubAllGlobals());
  const keys = { restApiKey: "rest-key", clientSecret: "client-secret" };
  const ok = (body: unknown) => new Response(JSON.stringify(body), { status: 200 });

  it("인가 URL", () => {
    const u = new URL(authorizeUrl(keys, "https://x.com/api/auth/kakao/callback", "st"));
    expect(u.origin + u.pathname).toBe("https://kauth.kakao.com/oauth/authorize");
    expect(Object.fromEntries(u.searchParams)).toEqual({
      client_id: "rest-key", redirect_uri: "https://x.com/api/auth/kakao/callback", response_type: "code", state: "st",
    });
  });
  it("토큰 교환: form 인코딩, client_secret 포함", async () => {
    const fetchMock = vi.fn().mockResolvedValue(ok({ access_token: "at", token_type: "bearer" }));
    vi.stubGlobal("fetch", fetchMock);
    expect(await exchangeCode(keys, "code1", "https://x.com/cb")).toBe("at");
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("https://kauth.kakao.com/oauth/token");
    expect((init.headers as Record<string, string>)["Content-Type"]).toBe("application/x-www-form-urlencoded;charset=utf-8");
    expect(Object.fromEntries(init.body as URLSearchParams)).toEqual({
      grant_type: "authorization_code", client_id: "rest-key", redirect_uri: "https://x.com/cb", code: "code1", client_secret: "client-secret",
    });
  });
  it("토큰 교환 실패는 KakaoError", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ error: "invalid_grant", error_code: "KOE320" }), { status: 400 })));
    await expect(exchangeCode(keys, "c", "u")).rejects.toThrow(KakaoError);
  });
  it("사용자 정보: id와 kakao_account.profile.nickname", async () => {
    const fetchMock = vi.fn().mockResolvedValue(ok({ id: 1234567890, kakao_account: { profile: { nickname: "사주러버" } } }));
    vi.stubGlobal("fetch", fetchMock);
    expect(await fetchKakaoUser("at")).toEqual({ id: "1234567890", nickname: "사주러버" });
    expect((fetchMock.mock.calls[0][1] as RequestInit).headers).toMatchObject({ Authorization: "Bearer at" });
  });
  it("닉네임 동의가 없으면 null", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(ok({ id: 1 })));
    expect(await fetchKakaoUser("at")).toEqual({ id: "1", nickname: null });
  });
  it("연결 끊기: 어드민 키", async () => {
    const fetchMock = vi.fn().mockResolvedValue(ok({ id: 1 }));
    vi.stubGlobal("fetch", fetchMock);
    await unlinkKakaoUser("admin", "42");
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("https://kapi.kakao.com/v1/user/unlink");
    expect((init.headers as Record<string, string>).Authorization).toBe("KakaoAK admin");
    expect(Object.fromEntries(init.body as URLSearchParams)).toEqual({ target_id_type: "user_id", target_id: "42" });
  });
});

describe("회원 데이터", () => {
  it("로그인 기록 → 사주 저장(암호문) → 불러오기 → 삭제", async () => {
    const kv = memoryKv();
    await recordLogin(kv, "1", "닉", NOW);
    await saveProfile(kv, KEY, "1", input, NOW);
    expect(JSON.stringify([...kv.data.values()])).not.toMatch(/홍길동|1990|14,|seoul/);
    expect(await loadProfile(kv, KEY, "1")).toEqual(input);
    expect(await loadProfile(kv, Buffer.alloc(32, 1), "1")).toBeNull();
    await deleteProfile(kv, "1", NOW);
    expect(await loadProfile(kv, KEY, "1")).toBeNull();
    expect((await getUser(kv, "1"))?.nickname).toBe("닉");
  });
  it("열람권: 유효한 것만 저장, 대상 해시로 찾기", async () => {
    const kv = memoryKv();
    const hash = inputHash(PAY_SECRET, input);
    const good = issueUnlockToken(PAY_SECRET, hash, "o1", NOW + 1000);
    const expired = issueUnlockToken(PAY_SECRET, hash, "o2", NOW - 1);
    const forged = issueUnlockToken("wrong-secret-0123456789-abcdefghijklmn", hash, "o3", NOW + 1000);
    expect(await addUnlocks(kv, PAY_SECRET, "1", [good, expired, forged, good], NOW)).toBe(1);
    expect(await findUnlock(kv, PAY_SECRET, "1", hash, NOW)).toEqual({ token: good, expiresAt: NOW + 1000 });
    expect(await findUnlock(kv, PAY_SECRET, "1", inputHash(PAY_SECRET, { ...input, day: 16 }), NOW)).toBeNull();
    expect(await findUnlock(kv, PAY_SECRET, "2", hash, NOW)).toBeNull();
    expect(readUnlockToken(PAY_SECRET, good, NOW)).toEqual({ hash, expiresAt: NOW + 1000 });
  });
  it("회원 탈퇴는 모든 데이터 삭제", async () => {
    const kv = memoryKv();
    await saveProfile(kv, KEY, "1", input, NOW);
    await deleteUser(kv, "1");
    expect(kv.data.size).toBe(0);
  });
});
