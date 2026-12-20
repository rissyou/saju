"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { fetchAccount, loginHref, saveProfileToAccount, type AccountState } from "@/lib/accountClient";
import type { BirthInput } from "@/lib/saju/types";

/** 결과 화면: 내 사주를 계정에 저장 (동의 후). 로그인 기능이 꺼져 있으면 표시하지 않는다. */
export default function SaveProfileCard({ input }: { input: BirthInput }) {
  const pathname = usePathname();
  const [account, setAccount] = useState<AccountState | null>(null);
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");

  useEffect(() => {
    fetchAccount().then(setAccount);
  }, []);

  if (!account?.available) return null;

  if (!account.loggedIn) {
    return (
      <div className="rounded-2xl border border-line bg-card p-4 text-center">
        <p className="text-[15px] text-ink">로그인하면 내 사주를 저장해 다른 기기에서도 볼 수 있어요.</p>
        <a
          href={loginHref(pathname)}
          className="mt-3 flex h-12 items-center justify-center rounded-xl bg-[#FEE500] font-semibold text-black/85"
        >
          카카오로 로그인하고 저장하기
        </a>
      </div>
    );
  }

  if (status === "saved") {
    return (
      <p role="status" className="rounded-2xl bg-wood/10 p-4 text-center text-[15px] text-wood">
        내 사주를 저장했어요. 다음부터는 로그인만 하면 바로 볼 수 있어요.
      </p>
    );
  }

  async function save() {
    setStatus("saving");
    setStatus((await saveProfileToAccount(input)) ? "saved" : "error");
  }

  return (
    <div className="rounded-2xl border border-line bg-card p-4">
      <p className="font-serif text-lg font-bold">{account.profileSavedAt ? "저장된 내 사주를 이 사주로 바꾸기" : "내 사주 저장하기"}</p>
      <label className="mt-2 flex min-h-11 cursor-pointer items-start gap-2 text-sm leading-relaxed text-ink-soft">
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 size-5 shrink-0 accent-seal" />
        <span>
          생년월일·출생 시각·성별·출생지·이름을 암호화해 저장하는 데 동의합니다. 내 계정 화면에서 언제든 삭제할 수 있어요.
        </span>
      </label>
      {status === "error" && (
        <p role="alert" className="mt-2 text-sm text-seal">
          저장하지 못했어요. 잠시 후 다시 시도해 주세요.
        </p>
      )}
      <button
        type="button"
        onClick={save}
        disabled={!consent || status === "saving"}
        className="mt-3 h-12 w-full rounded-xl bg-seal font-semibold text-night disabled:bg-ink/15 disabled:text-ink-soft"
      >
        {status === "saving" ? "저장 중…" : "저장하기"}
      </button>
    </div>
  );
}
