import "server-only";

/** 카카오 로그인 REST API (developers.kakao.com 카카오 로그인 > REST API) */
const AUTH_BASE = "https://kauth.kakao.com";
const API_BASE = "https://kapi.kakao.com";
const FORM = "application/x-www-form-urlencoded;charset=utf-8";

export class KakaoError extends Error {}

export interface KakaoKeys {
  restApiKey: string;
  clientSecret: string | null;
}

export function authorizeUrl(keys: KakaoKeys, redirectUri: string, state: string): string {
  const params = new URLSearchParams({ client_id: keys.restApiKey, redirect_uri: redirectUri, response_type: "code", state });
  return `${AUTH_BASE}/oauth/authorize?${params}`;
}

/** 인가 코드 → 액세스 토큰. 토큰은 사용자 정보 조회에만 쓰고 저장하지 않는다. */
export async function exchangeCode(keys: KakaoKeys, code: string, redirectUri: string): Promise<string> {
  const body = new URLSearchParams({ grant_type: "authorization_code", client_id: keys.restApiKey, redirect_uri: redirectUri, code });
  if (keys.clientSecret) body.set("client_secret", keys.clientSecret);
  const res = await fetch(`${AUTH_BASE}/oauth/token`, { method: "POST", headers: { "Content-Type": FORM }, body });
  const data = (await res.json().catch(() => ({}))) as { access_token?: unknown; error?: unknown; error_code?: unknown };
  if (!res.ok || typeof data.access_token !== "string") {
    throw new KakaoError(`token ${res.status} ${String(data.error_code ?? data.error ?? "")}`.trim());
  }
  return data.access_token;
}

export interface KakaoUser {
  id: string;
  nickname: string | null;
}

export async function fetchKakaoUser(accessToken: string): Promise<KakaoUser> {
  const res = await fetch(`${API_BASE}/v2/user/me`, {
    headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": FORM },
  });
  const data = (await res.json().catch(() => ({}))) as {
    id?: unknown;
    kakao_account?: { profile?: { nickname?: unknown } };
  };
  if (!res.ok || (typeof data.id !== "number" && typeof data.id !== "string")) throw new KakaoError(`user ${res.status}`);
  const nickname = data.kakao_account?.profile?.nickname;
  return { id: String(data.id), nickname: typeof nickname === "string" ? nickname.slice(0, 20) : null };
}

/** 회원 탈퇴 시 앱 연결 끊기 (어드민 키 사용, 서버 전용) */
export async function unlinkKakaoUser(adminKey: string, userId: string): Promise<void> {
  const res = await fetch(`${API_BASE}/v1/user/unlink`, {
    method: "POST",
    headers: { Authorization: `KakaoAK ${adminKey}`, "Content-Type": FORM },
    body: new URLSearchParams({ target_id_type: "user_id", target_id: userId }),
  });
  if (!res.ok) throw new KakaoError(`unlink ${res.status}`);
}
