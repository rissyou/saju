import { findUnlock } from "@/lib/account/store";
import { NO_STORE, withAccount } from "@/lib/auth/handler";
import { getSigningSecret } from "@/lib/pay/config";
import { subjectHash } from "@/lib/pay/token";
import { parsePaySubject, subjectCanonical } from "@/lib/paySubject";

/** 계정에 저장된 열람권 찾기 (다른 기기에서 결제한 리포트 열기). 요청: 결제 대상 { product, input | inputs } */
export async function POST(request: Request) {
  return withAccount(request, async ({ uid, kv }) => {
    const parsed = parsePaySubject(await request.json().catch(() => null));
    if (!parsed.ok) return Response.json({ error: parsed.error }, { status: 400 });
    const secret = getSigningSecret();
    const found = await findUnlock(kv, secret, uid, subjectHash(secret, subjectCanonical(parsed.subject)), Date.now());
    if (!found) return Response.json({ error: "열람권이 없습니다." }, { status: 404, headers: NO_STORE });
    return Response.json(found, { headers: NO_STORE });
  });
}
