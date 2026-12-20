"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { loadProfileFromAccount } from "@/lib/accountClient";
import { loadInput, saveInput } from "@/lib/clientStore";
import type { Fortune } from "@/lib/today";
import FortuneCard from "./FortuneCard";

type State = { kind: "loading" } | { kind: "none" } | { kind: "error" } | { kind: "ready"; name?: string; fortune: Fortune };

/** 이 탭에서 입력한 사주가 있으면 내 맞춤 운세, 없으면 입력 안내 */
export default function MyTodayFortune() {
  const [state, setState] = useState<State>({ kind: "loading" });

  useEffect(() => {
    const controller = new AbortController();
    (async () => {
      // 이 탭에서 입력한 사주가 없으면 로그인 계정에 저장된 내 사주를 쓴다
      let input = loadInput();
      if (!input) {
        input = await loadProfileFromAccount();
        if (input) saveInput(input);
      }
      if (controller.signal.aborted) return;
      if (!input) {
        setState({ kind: "none" });
        return;
      }
      try {
        const res = await fetch("/api/today", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(input),
          signal: controller.signal,
        });
        if (!res.ok) throw new Error(String(res.status));
        const data = (await res.json()) as { fortune: Fortune };
        setState({ kind: "ready", name: input.name, fortune: data.fortune });
      } catch {
        if (!controller.signal.aborted) setState({ kind: "error" });
      }
    })();
    return () => controller.abort();
  }, []);

  if (state.kind === "loading") {
    return <div className="h-16 animate-pulse rounded-2xl border border-line bg-white" aria-label="내 운세를 불러오는 중" />;
  }
  if (state.kind === "ready") {
    return <FortuneCard heading={`${state.name ? `${state.name}님` : "나"}의 오늘`} fortune={state.fortune} open />;
  }
  return (
    <div className="rounded-2xl bg-seal/5 p-4 text-center">
      <p className="font-serif text-lg font-bold">나만의 오늘의 운세</p>
      <p className="mt-1 text-[15px] leading-relaxed text-ink-soft">
        {state.kind === "error"
          ? "내 운세를 불러오지 못했어요. 잠시 후 다시 시도해 주세요."
          : "생년월일을 입력하면 내 일간·일지와 오늘 일진의 관계로 풀이해 드려요."}
      </p>
      <Link href="/" className="mt-3 flex h-12 items-center justify-center rounded-xl bg-seal font-semibold text-white">
        생년월일 입력하기
      </Link>
    </div>
  );
}
