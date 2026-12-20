import type { Metadata } from "next";
import { Suspense } from "react";
import PaySuccess from "@/components/PaySuccess";

export const metadata: Metadata = { title: "결제 확인 — AI 사주 리포트", robots: { index: false } };

export default function PaySuccessPage() {
  return (
    <main className="flex flex-1 flex-col">
      <Suspense fallback={<div className="py-20 text-center text-ink-soft">결제를 확인하고 있어요…</div>}>
        <PaySuccess />
      </Suspense>
    </main>
  );
}
