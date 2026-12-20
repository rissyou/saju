import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import AdSlot from "@/components/AdSlot";
import FortuneCard from "@/components/FortuneCard";
import MyTodayFortune from "@/components/MyTodayFortune";
import { todayInfo, ttiFortunes } from "@/lib/today";

export const metadata: Metadata = {
  title: "오늘의 운세 — 띠별 운세와 나만의 일진 풀이 | AI 사주 리포트",
  description:
    "오늘의 일진(日辰)으로 보는 12띠별 오늘의 운세와 행운의 색·숫자·방향. 생년월일을 입력하면 내 사주와 오늘의 관계로 맞춤 운세를 알려 드려요.",
  alternates: { canonical: "/today" },
};

/** 날짜가 바뀌는 부분은 요청 시점에 계산한다 (Cache Components: connection 이후 현재 시각 사용) */
async function loadToday() {
  await connection();
  return todayInfo(Date.now());
}

async function TodayContent() {
  const today = await loadToday();
  const fortunes = ttiFortunes(today);
  const { stem, branch } = today.dayPillar;

  return (
    <>
      <p className="mt-3 text-center text-[15px] text-ink-soft">
        {today.label} · {today.lunarLabel}
      </p>
      <p className="mt-1 text-center">
        오늘의 일진{" "}
        <b className="font-serif text-lg text-seal">
          {stem.hangul}
          {branch.hangul}({stem.hanja}
          {branch.hanja})
        </b>
        일 · {stem.element === branch.element ? stem.element : `${stem.element}·${branch.element}`}의 기운
      </p>

      <section aria-labelledby="mine" className="mt-6">
        <h2 id="mine" className="sr-only">
          나의 오늘의 운세
        </h2>
        <MyTodayFortune />
      </section>

      <AdSlot placement="todayMiddle" />

      <section aria-labelledby="tti" className="mt-6">
        <h2 id="tti" className="mb-2 font-serif text-xl font-bold">
          띠별 오늘의 운세
        </h2>
        <div className="space-y-2">
          {fortunes.map((f) => (
            <FortuneCard key={f.tti} heading={`${f.name}띠`} fortune={f} />
          ))}
        </div>
      </section>
    </>
  );
}

function TodaySkeleton() {
  return (
    <div className="mt-6 space-y-2" aria-label="오늘의 운세를 불러오는 중">
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="h-16 animate-pulse rounded-2xl border border-line bg-white" />
      ))}
    </div>
  );
}

export default function TodayPage() {
  return (
    <main className="flex flex-1 flex-col py-8">
      <nav aria-label="경로" className="mb-4 text-xs text-ink-soft">
        <Link href="/" className="py-2">
          홈
        </Link>{" "}
        › 오늘의 운세
      </nav>
      <header className="text-center">
        <p className="font-serif text-sm tracking-[0.3em] text-seal">日辰</p>
        <h1 className="mt-1 font-serif text-3xl font-bold">오늘의 운세</h1>
      </header>
      <Suspense fallback={<TodaySkeleton />}>
        <TodayContent />
      </Suspense>
      <p className="mt-6 text-sm leading-relaxed text-ink-soft">
        띠별 운세는 띠(태어난 해의 지지)와 오늘 일진의 관계만 본 일반적인 흐름이에요. 같은 띠라도 사주 전체에 따라 하루의 흐름이
        달라요. 띠는 입춘(2월 4일 무렵) 기준이에요.
      </p>
      <p className="mt-4 text-center text-xs text-ink-soft">오늘의 운세는 재미와 참고용입니다.</p>
    </main>
  );
}
