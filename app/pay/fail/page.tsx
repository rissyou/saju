import type { Metadata } from "next";
import { Suspense } from "react";
import PayFail from "@/components/PayFail";

export const metadata: Metadata = { title: "결제 실패 — AI 사주 리포트", robots: { index: false } };

export default function PayFailPage() {
  return (
    <main className="flex flex-1 flex-col">
      <Suspense fallback={null}>
        <PayFail />
      </Suspense>
    </main>
  );
}
