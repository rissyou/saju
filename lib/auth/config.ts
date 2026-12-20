import "server-only";

export class AuthConfigError extends Error {}

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new AuthConfigError(`${name}가 설정되지 않았습니다.`);
  return value;
}

/** 카카오 앱 키 (서버 전용). 클라이언트 시크릿은 카카오에서 기본으로 켜져 있어 함께 보낸다. */
export function getKakaoConfig(): { restApiKey: string; clientSecret: string | null; adminKey: string | null } {
  return {
    restApiKey: required("KAKAO_REST_API_KEY"),
    clientSecret: process.env.KAKAO_CLIENT_SECRET || null,
    adminKey: process.env.KAKAO_ADMIN_KEY || null,
  };
}

/** 로그인 세션 쿠키 서명용 비밀값 (32자 이상) */
export function getSessionSecret(): string {
  const secret = required("SESSION_SECRET");
  if (secret.length < 32) throw new AuthConfigError("SESSION_SECRET은 32자 이상이어야 합니다.");
  return secret;
}
