import type { Metadata } from "next";
import ResultView from "@/components/ResultView";

export const metadata: Metadata = {
  title: "사주 결과 — AI 사주 리포트",
  robots: { index: false },
};

export default function ResultPage() {
  return (
    <main className="flex flex-1 flex-col py-6">
      <ResultView />
      <p className="mt-8 border-t border-line pt-4 pb-2 text-center text-xs leading-relaxed text-ink-soft">
        본 리포트는 재미와 참고용이며, 중요한 결정의 근거로 사용하지 마세요.
      </p>
    </main>
  );
}
