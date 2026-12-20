import { addUnlocks } from "@/lib/account/store";
import { withAccount } from "@/lib/auth/handler";
import { getSigningSecret } from "@/lib/pay/config";

/** 이 기기에 있던 열람권을 계정에 모아 둔다. 요청: { tokens: string[] } (서명이 유효한 것만 저장) */
export async function POST(request: Request) {
  return withAccount(request, async ({ uid, kv }) => {
    const body = (await request.json().catch(() => null)) as { tokens?: unknown } | null;
    const tokens = Array.isArray(body?.tokens) ? body.tokens.filter((t): t is string => typeof t === "string" && t.length < 1000) : [];
    if (tokens.length > 50) return Response.json({ error: "요청이 너무 큽니다." }, { status: 400 });
    const count = await addUnlocks(kv, getSigningSecret(), uid, tokens, Date.now());
    return Response.json({ count });
  });
}
