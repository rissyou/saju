"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

export default function PayFail() {
  const params = useSearchParams();
  const code = params.get("code");
  // 사용자가 결제창을 닫은 경우
  const canceled = code === "PAY_PROCESS_CANCELED" || code === "USER_CANCEL";
  const message = canceled ? "결제를 취소했어요." : (params.get("message") ?? "결제가 완료되지 않았어요.");

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 py-20 text-center">
      <p className="font-serif text-xl font-bold">{canceled ? "결제 취소" : "결제 실패"}</p>
      <p role="alert" className="text-[15px] text-ink-soft">
        {message}
      </p>
      <Link href="/result" className="inline-flex h-12 items-center rounded-xl bg-seal px-6 font-semibold text-white">
        결과 화면으로 돌아가기
      </Link>
    </div>
  );
}
