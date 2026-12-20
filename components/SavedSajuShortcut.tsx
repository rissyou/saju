"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { fetchAccount, loadProfileFromAccount } from "@/lib/accountClient";
import { saveInput } from "@/lib/clientStore";

/** 홈: 로그인했고 저장된 사주가 있으면 바로 보기 버튼 */
export default function SavedSajuShortcut() {
  const router = useRouter();
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchAccount().then((a) => setShow(Boolean(a.loggedIn && a.profileSavedAt)));
  }, []);

  if (!show) return null;

  async function open() {
    setLoading(true);
    const input = await loadProfileFromAccount();
    if (!input) {
      setLoading(false);
      setShow(false);
      return;
    }
    saveInput(input);
    router.push("/result");
  }

  return (
    <button
      type="button"
      onClick={open}
      disabled={loading}
      className="mb-6 h-14 w-full rounded-2xl border-2 border-seal bg-white text-lg font-bold text-seal"
    >
      {loading ? "불러오는 중…" : "저장된 내 사주 보기"}
    </button>
  );
}
