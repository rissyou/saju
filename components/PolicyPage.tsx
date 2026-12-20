import type { ReactNode } from "react";

/** 약관류 페이지 공통 레이아웃 */
export default function PolicyPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="py-8">
      <h1 className="mb-2 font-serif text-2xl font-bold">{title}</h1>
      <p className="mb-6 text-xs text-ink-soft">시행일: 2026년 12월 20일</p>
      <div className="space-y-5 text-[15px] leading-relaxed text-ink [&_h2]:mb-1 [&_h2]:font-bold [&_li]:ml-5 [&_li]:list-disc">
        {children}
      </div>
    </main>
  );
}
