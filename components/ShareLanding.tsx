import Link from "next/link";
import type { ReactNode } from "react";

/** 공유 링크로 들어온 사람이 보는 화면의 공통 틀: 요약 카드 + 직접 해 보기 버튼 */
export default function ShareLanding({
  children,
  cta,
  ctaHref,
}: {
  children: ReactNode;
  cta: string;
  ctaHref: string;
}) {
  return (
    <main className="flex flex-1 flex-col py-8">
      <p className="text-center font-serif text-sm tracking-[0.3em] text-seal">친구가 보낸 결과</p>
      <div className="mt-4 rounded-2xl bg-white p-6 text-center shadow-[inset_0_0_0_1px_var(--color-line)]">{children}</div>
      <Link
        href={ctaHref}
        className="mt-6 flex h-14 items-center justify-center rounded-2xl bg-seal text-lg font-bold text-white shadow-md transition hover:bg-seal-dark"
      >
        {cta}
      </Link>
      <p className="mt-3 text-center text-xs leading-relaxed text-ink-soft">
        공유된 결과에는 생년월일과 이름이 담겨 있지 않아요. 풀이는 재미와 참고용입니다.
      </p>
    </main>
  );
}
