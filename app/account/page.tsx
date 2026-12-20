import type { Metadata } from "next";
import { Suspense } from "react";
import AccountView from "@/components/AccountView";

export const metadata: Metadata = {
  title: "내 계정 — AI 사주 리포트",
  robots: { index: false },
};

export default function AccountPage() {
  return (
    <main className="flex flex-1 flex-col py-8">
      <h1 className="mb-6 text-center font-serif text-2xl font-bold">내 계정</h1>
      <Suspense>
        <AccountView />
      </Suspense>
    </main>
  );
}
