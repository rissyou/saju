import type { Metadata } from "next";
import GunghapResultView from "@/components/GunghapResultView";

export const metadata: Metadata = {
  title: "궁합 결과 — AI 사주 리포트",
  robots: { index: false },
};

export default function GunghapResultPage() {
  return (
    <main className="flex flex-1 flex-col py-6">
      <GunghapResultView />
      <p className="mt-8 border-t border-line pt-4 pb-2 text-center text-xs leading-relaxed text-ink-soft">
        본 궁합 풀이는 재미와 참고용이며, 중요한 결정의 근거로 사용하지 마세요.
      </p>
    </main>
  );
}
