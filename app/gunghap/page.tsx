import type { Metadata } from "next";
import Link from "next/link";
import GunghapForm from "@/components/GunghapForm";

export const metadata: Metadata = {
  title: "사주 궁합 보기 — 생년월일로 보는 AI 궁합 | AI 사주 리포트",
  description:
    "두 사람의 생년월일시로 만세력을 계산해 일간·일지(배우자 자리)·띠의 합충과 오행 보완을 분석하고, AI가 궁합을 풀이해 드려요.",
  alternates: { canonical: "/gunghap" },
};

export default function GunghapPage() {
  return (
    <main className="flex flex-1 flex-col py-8">
      <nav aria-label="경로" className="mb-4 text-xs text-ink-soft">
        <Link href="/" className="py-2">
          홈
        </Link>{" "}
        › 궁합
      </nav>
      <header className="mb-6 text-center">
        <p className="font-serif text-sm tracking-[0.3em] text-seal">宮合</p>
        <h1 className="mt-2 font-serif text-3xl font-bold">사주 궁합</h1>
        <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">
          두 사람의 만세력을 정확히 계산해
          <br />
          합과 충, 서로 채워 주는 오행을 살펴봐요.
        </p>
      </header>
      <GunghapForm />

      <section className="mt-10 space-y-3 text-[15px] leading-relaxed text-ink">
        <h2 className="font-serif text-xl font-bold">사주 궁합은 무엇을 보나요?</h2>
        <p>
          <b>일간(日干)</b>은 태어난 날의 천간으로 &lsquo;나 자신&rsquo;을 뜻해요. 두 사람의 일간이 천간합을 이루거나 서로 생해 주면
          자연스럽게 끌리고 편안한 관계로 봐요.
        </p>
        <p>
          <b>일지(日支)</b>는 배우자 자리라고 불러요. 일지끼리 육합·삼합이면 생활 속 호흡이 잘 맞고, 충·형·원진이면 부딪히기 쉬운
          지점이 있어 대화와 배려가 더 필요하다고 봐요.
        </p>
        <p>
          <b>오행 보완</b>은 내게 부족한 기운을 상대가 채워 주는지를 봐요. 서로 다른 점이 오히려 균형을 맞춰 주는 경우가 많아요.
        </p>
        <p className="text-sm text-ink-soft">궁합 풀이는 재미와 참고용이며, 관계의 결과를 정하지 않아요.</p>
      </section>
    </main>
  );
}
