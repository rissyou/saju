"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { fetchAccount, loginHref, syncUnlocksOnce, type AccountState } from "@/lib/accountClient";

/** 상단 바 오른쪽: 로그인 버튼 또는 내 계정. 로그인 기능이 설정되지 않았으면 아무것도 표시하지 않는다. */
export default function AuthStatus() {
  const pathname = usePathname();
  const [account, setAccount] = useState<AccountState | null>(null);

  useEffect(() => {
    let active = true;
    fetchAccount().then((a) => {
      if (!active) return;
      setAccount(a);
      if (a.loggedIn) void syncUnlocksOnce();
    });
    return () => {
      active = false;
    };
  }, []);

  if (!account || !account.available) return <span className="h-11" />;
  if (account.loggedIn) {
    return (
      <Link href="/account" className="flex h-11 items-center px-1 text-sm font-semibold text-ink">
        {account.nickname ? `${account.nickname}님` : "내 계정"}
      </Link>
    );
  }
  return (
    <a
      href={loginHref(pathname)}
      className="flex h-9 items-center gap-1 rounded-lg bg-[#FEE500] px-3 text-sm font-semibold text-black/85"
    >
      <span aria-hidden>💬</span> 카카오 로그인
    </a>
  );
}
