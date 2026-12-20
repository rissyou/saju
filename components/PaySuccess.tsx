"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { loadInput, loadPair, loadPayingProduct, saveUnlockToken, subjectKey } from "@/lib/clientStore";
import { subjectCanonical, type PaySubject } from "@/lib/paySubject";

const RESULT_PATH = { saju: "/result", gunghap: "/gunghap/result" } as const;

/** 결제를 시작한 상품과 그때의 입력으로 결제 대상을 되살린다 */
function loadSubject(): PaySubject | null {
  if (loadPayingProduct() === "gunghap") {
    const inputs = loadPair();
    return inputs ? { product: "gunghap", inputs } : null;
  }
  const input = loadInput();
  return input ? { product: "saju", input } : null;
}

/** 토스 결제 성공 리다이렉트: 서버에서 승인·검증한 뒤 열람권을 저장하고 결과 화면으로 돌아간다. */
export default function PaySuccess() {
  const router = useRouter();
  const params = useSearchParams();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const paymentKey = params.get("paymentKey");
    const orderId = params.get("orderId");
    const amount = Number(params.get("amount"));
    const subject = loadSubject();
    let cancelled = false;

    (async () => {
      if (!paymentKey || !orderId || !Number.isFinite(amount)) {
        setError("결제 정보가 올바르지 않습니다.");
        return;
      }
      if (!subject) {
        setError("사주 정보를 찾을 수 없습니다. 결제한 브라우저에서 다시 시도하거나 고객센터로 문의해 주세요.");
        return;
      }
      try {
        const res = await fetch("/api/pay/confirm", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ paymentKey, orderId, amount, subject }),
        });
        const data = (await res.json()) as { token?: string; expiresAt?: number; error?: string };
        if (cancelled) return;
        if (!res.ok || !data.token || !data.expiresAt) {
          setError(data.error ?? "결제를 확인하지 못했습니다.");
          return;
        }
        saveUnlockToken(await subjectKey(subjectCanonical(subject)), data.token, data.expiresAt);
        router.replace(RESULT_PATH[subject.product]);
      } catch {
        if (!cancelled) setError("네트워크 오류로 결제를 확인하지 못했습니다. 새로고침해 주세요.");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [params, router]);

  if (error) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 py-20 text-center">
        <p role="alert" className="text-seal">
          {error}
        </p>
        <Link href={RESULT_PATH[loadPayingProduct()]} className="inline-flex h-12 items-center rounded-xl bg-seal px-6 font-semibold text-white">
          결과 화면으로
        </Link>
      </div>
    );
  }
  return (
    <div className="flex flex-1 items-center justify-center py-20 text-ink-soft" aria-live="polite">
      결제를 확인하고 있어요…
    </div>
  );
}
