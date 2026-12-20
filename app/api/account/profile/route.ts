import { deleteProfile, loadProfile, saveProfile } from "@/lib/account/store";
import { NO_STORE, withAccount } from "@/lib/auth/handler";
import { getEncryptionKey } from "@/lib/db/encrypt";
import { parseBirthInput } from "@/lib/saju/validate";

/** 저장된 내 사주 불러오기 (본인만) */
export async function GET(request: Request) {
  return withAccount(request, async ({ uid, kv }) => {
    const input = await loadProfile(kv, getEncryptionKey(), uid);
    return Response.json({ input }, { headers: NO_STORE });
  });
}

/** 내 사주 저장. 요청: { input, consent: true } — 저장 동의가 있어야 한다 */
export async function PUT(request: Request) {
  return withAccount(request, async ({ uid, kv }) => {
    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    if (body?.consent !== true) return Response.json({ error: "저장에 동의해 주세요." }, { status: 400 });
    const parsed = parseBirthInput(body.input);
    if (!parsed.ok) return Response.json({ error: parsed.error }, { status: 400 });
    await saveProfile(kv, getEncryptionKey(), uid, parsed.input, Date.now());
    return Response.json({ ok: true });
  });
}

export async function DELETE(request: Request) {
  return withAccount(request, async ({ uid, kv }) => {
    await deleteProfile(kv, uid, Date.now());
    return Response.json({ ok: true });
  });
}
