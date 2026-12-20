"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import {
  deleteProfileFromAccount,
  fetchAccount,
  loadProfileFromAccount,
  loginHref,
  logout,
  withdraw,
  type AccountState,
} from "@/lib/accountClient";
import { saveInput } from "@/lib/clientStore";
import type { BirthInput } from "@/lib/saju/types";

const ERRORS: Record<string, string> = {
  denied: "카카오 로그인 동의를 취소했어요.",
  state: "로그인 요청이 만료되었어요. 다시 시도해 주세요.",
  kakao: "카카오 로그인에 실패했어요. 잠시 후 다시 시도해 주세요.",
  config: "로그인 기능을 준비 중이에요.",
};

function describe(input: BirthInput): string {
  const date = `${input.calendar === "lunar" ? "음력" : "양력"} ${input.year}.${input.month}.${input.day}${input.isLeapMonth ? "(윤달)" : ""}`;
  const time = input.hour === null ? "시간 모름" : `${String(input.hour).padStart(2, "0")}:${String(input.minute).padStart(2, "0")}`;
  return `${input.name ? `${input.name} · ` : ""}${input.gender === "M" ? "남성" : "여성"} · ${date} · ${time}`;
}

export default function AccountView() {
  const router = useRouter();
  const params = useSearchParams();
  const error = params.get("error");
  const [account, setAccount] = useState<AccountState | null>(null);
  const [profile, setProfile] = useState<BirthInput | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      const a = await fetchAccount(true);
      const p = a.loggedIn && a.profileSavedAt ? await loadProfileFromAccount() : null;
      if (!active) return;
      setAccount(a);
      setProfile(p);
    })();
    return () => {
      active = false;
    };
  }, []);

  const errorBox = error && (
    <p role="alert" className="rounded-xl bg-seal/10 px-4 py-3 text-[15px] text-seal">
      {ERRORS[error] ?? ERRORS.kakao}
    </p>
  );

  if (!account) return <div className="h-40 animate-pulse rounded-2xl border border-line bg-white" aria-label="불러오는 중" />;

  if (!account.loggedIn) {
    return (
      <div className="space-y-4">
        {errorBox}
        {account.available ? (
          <div className="rounded-2xl border border-line bg-white p-5 text-center">
            <p className="text-[15px] leading-relaxed text-ink">
              로그인하면 내 사주를 저장하고, 결제한 상세 리포트를 다른 기기에서도 볼 수 있어요.
            </p>
            <a
              href={loginHref("/account")}
              className="mt-4 flex h-12 items-center justify-center rounded-xl bg-[#FEE500] font-semibold text-black/85"
            >
              카카오 로그인
            </a>
            <p className="mt-2 text-xs text-ink-soft">로그인하지 않아도 모든 기능을 지금처럼 이용할 수 있어요.</p>
          </div>
        ) : (
          !error && <p className="text-center text-ink-soft">{ERRORS.config}</p>
        )}
      </div>
    );
  }

  async function run(action: () => Promise<unknown>, after: () => void) {
    setBusy(true);
    await action();
    setBusy(false);
    after();
  }

  return (
    <div className="space-y-4">
      {errorBox}
      <p className="text-center text-lg">
        <b>{account.nickname ?? "회원"}</b>님, 반가워요.
      </p>

      <section aria-labelledby="saved" className="rounded-2xl border border-line bg-white p-4">
        <h2 id="saved" className="font-serif text-lg font-bold">
          저장된 내 사주
        </h2>
        {profile ? (
          <>
            <p className="mt-1 text-[15px] text-ink-soft">{describe(profile)}</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  saveInput(profile);
                  router.push("/result");
                }}
                className="h-12 rounded-xl bg-seal font-semibold text-white"
              >
                사주 보기
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => run(deleteProfileFromAccount, () => setProfile(null))}
                className="h-12 rounded-xl border border-line font-semibold text-ink"
              >
                저장 삭제
              </button>
            </div>
          </>
        ) : (
          <p className="mt-1 text-[15px] text-ink-soft">
            아직 저장된 사주가 없어요. 사주 결과 화면에서 &lsquo;내 사주 저장하기&rsquo;를 눌러 주세요.{" "}
            <Link href="/" className="underline">
              사주 보러 가기
            </Link>
          </p>
        )}
      </section>

      <p className="text-sm leading-relaxed text-ink-soft">
        결제한 상세 리포트는 로그인한 계정에 함께 보관돼, 다른 기기에서도 같은 사주를 입력하면 열람할 수 있어요 (결제 후 30일).
      </p>

      <div className="grid grid-cols-2 gap-2 pt-2">
        <button
          type="button"
          disabled={busy}
          onClick={() => run(logout, () => router.replace("/"))}
          className="h-12 rounded-xl border border-line bg-white font-semibold text-ink"
        >
          로그아웃
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => {
            if (window.confirm("회원 탈퇴하면 저장된 사주와 계정에 보관된 열람권이 모두 삭제됩니다. 탈퇴할까요?")) {
              void run(withdraw, () => router.replace("/"));
            }
          }}
          className="h-12 rounded-xl border border-line bg-white font-semibold text-seal"
        >
          회원 탈퇴
        </button>
      </div>
    </div>
  );
}
