import { NextResponse } from "next/server";
import { deleteUser, getUser } from "@/lib/account/store";
import { getKakaoConfig } from "@/lib/auth/config";
import { NO_STORE, withAccount } from "@/lib/auth/handler";
import { unlinkKakaoUser } from "@/lib/auth/kakao";
import { currentUid } from "@/lib/auth/request";
import { SESSION_COOKIE } from "@/lib/auth/session";
import { getEncryptionKey } from "@/lib/db/encrypt";
import { getKv } from "@/lib/db/kv";
import { getSessionSecret } from "@/lib/auth/config";

/** 로그인 상태. 로그인 기능이 설정되지 않았거나 로그아웃 상태면 { loggedIn: false } */
export async function GET() {
  try {
    // 로그인에 필요한 설정(카카오 키·세션 비밀값·DB·암호화 키)이 모두 있어야 로그인 버튼을 보여 준다
    getKakaoConfig();
    getSessionSecret();
    getEncryptionKey();
    const kv = getKv();
    const uid = await currentUid();
    if (!uid) return Response.json({ loggedIn: false, available: true }, { headers: NO_STORE });
    const user = await getUser(kv, uid);
    return Response.json(
      { loggedIn: true, available: true, nickname: user?.nickname ?? null, profileSavedAt: user?.profileSavedAt ?? null },
      { headers: NO_STORE },
    );
  } catch {
    return Response.json({ loggedIn: false, available: false }, { headers: NO_STORE });
  }
}

/** 회원 탈퇴: 저장된 모든 데이터 삭제 + (어드민 키가 있으면) 카카오 앱 연결 끊기 */
export async function DELETE(request: Request) {
  return withAccount(request, async ({ uid, kv }) => {
    await deleteUser(kv, uid);
    const { adminKey } = getKakaoConfig();
    if (adminKey) {
      await unlinkKakaoUser(adminKey, uid).catch((e: unknown) =>
        console.error("[account] 카카오 연결 끊기 실패:", e instanceof Error ? e.message : "unknown"),
      );
    }
    const res = NextResponse.json({ ok: true });
    res.cookies.delete(SESSION_COOKIE);
    return res;
  });
}
