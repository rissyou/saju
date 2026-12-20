"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { loadPair } from "@/lib/clientStore";
import type { GunghapResult } from "@/lib/gunghap";
import type { BirthInput, SajuResult } from "@/lib/saju/types";
import { RELATION_TEXT, RELATION_TONE, type PairRelation } from "@/lib/sinnyeon/relations";
import AdSlot from "./AdSlot";
import PillarTable from "./PillarTable";
import ReportStream, { type ReportConfig } from "./ReportStream";
import ShareButtons from "./ShareButtons";
import { gunghapSharePath, gunghapShareText } from "@/lib/share";

type State =
  | { kind: "loading" }
  | { kind: "error"; message: string }
  | { kind: "ready"; inputs: [BirthInput, BirthInput]; a: SajuResult; b: SajuResult; result: GunghapResult };

const PAID_SECTIONS = ["연애 스타일", "갈등 포인트와 대화법", "결혼과 장래", "관계를 위한 조언"];

const TONE_STYLE = { good: "bg-wood/10 text-wood", caution: "bg-seal/10 text-seal", neutral: "bg-ink/5 text-ink" } as const;

function ScoreCard({ result, names }: { result: GunghapResult; names: [string, string] }) {
  return (
    <section aria-labelledby="score" className="rounded-2xl bg-white p-5 text-center shadow-[inset_0_0_0_1px_var(--color-line)]">
      <p className="text-sm text-ink-soft">
        {names[0]} ♥ {names[1]}
      </p>
      <h2 id="score" className="sr-only">
        궁합 점수
      </h2>
      <p className="mt-1 font-serif text-5xl font-bold text-seal">
        {result.score}
        <span className="text-xl">점</span>
      </p>
      <p className="mt-1 text-lg font-semibold">{result.grade}</p>
      <div
        className="mx-auto mt-3 h-2.5 w-full max-w-64 overflow-hidden rounded-full bg-stone-200"
        role="img"
        aria-label={`100점 만점에 ${result.score}점`}
      >
        <div className="h-full rounded-full bg-seal" style={{ width: `${result.score}%` }} />
      </div>
      <ul className="mt-4 space-y-1 text-left text-sm">
        {result.items.map((i) => (
          <li key={i.label} className="flex justify-between gap-3 border-b border-line py-1.5 last:border-0">
            <span>{i.label.replace(/^A에게/, `${names[0]}에게`).replace(/^B에게/, `${names[1]}에게`)}</span>
            <span className={`shrink-0 font-semibold ${i.points >= 0 ? "text-wood" : "text-seal"}`}>
              {i.points > 0 ? `+${i.points}` : i.points}
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs leading-relaxed text-ink-soft">
        일간·일지·띠의 합충과 오행 보완을 전통 이론에 따라 점수로 나타낸 참고 지표예요.
      </p>
    </section>
  );
}

function RelationList({ title, relations }: { title: string; relations: PairRelation[] }) {
  return (
    <div>
      <p className="mb-1 text-sm font-semibold">{title}</p>
      {relations.length === 0 ? (
        <p className="text-[15px] text-ink-soft">특별한 합이나 충이 없는 무난한 관계예요.</p>
      ) : (
        <ul className="space-y-2">
          {relations.map((r) => (
            <li key={r} className="text-[15px] leading-relaxed">
              <span className={`mr-1.5 inline-block rounded-md px-2 py-0.5 text-xs font-semibold ${TONE_STYLE[RELATION_TONE[r]]}`}>
                {r}
              </span>
              {RELATION_TEXT[r]}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Relations({ result, names }: { result: GunghapResult; names: [string, string] }) {
  const named = (s: string) => s.replace(/\bA의/g, `${names[0]}의`).replace(/\bB의/g, `${names[1]}의`);
  return (
    <section aria-labelledby="rel" className="space-y-4 rounded-2xl border border-line bg-white p-4">
      <h2 id="rel" className="font-serif text-lg font-bold">
        두 사람의 관계
      </h2>
      <div>
        <p className="mb-1 text-sm font-semibold">일간(나 자신)끼리</p>
        <p className="text-[15px] leading-relaxed">
          <span className="mr-1.5 inline-block rounded-md bg-ink/5 px-2 py-0.5 text-xs font-semibold">{result.stem.relation}</span>
          {named(result.stem.detail)}
        </p>
      </div>
      <RelationList title="일지(배우자 자리)끼리" relations={result.dayBranch} />
      <RelationList title="띠끼리" relations={result.yearBranch} />
      <div className="text-[15px] leading-relaxed">
        <p className="mb-1 text-sm font-semibold">서로의 의미 (십신)</p>
        <p>
          {names[0]}에게 {names[1]}은(는) <b>{result.a.partnerTenGod}</b>, {names[1]}에게 {names[0]}은(는){" "}
          <b>{result.b.partnerTenGod}</b>의 기운이에요.
        </p>
      </div>
    </section>
  );
}

export default function GunghapResultView() {
  const router = useRouter();
  const [state, setState] = useState<State>({ kind: "loading" });

  useEffect(() => {
    const inputs = loadPair();
    if (!inputs) {
      router.replace("/gunghap");
      return;
    }
    const controller = new AbortController();
    (async () => {
      try {
        const res = await fetch("/api/gunghap", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ inputs }),
          signal: controller.signal,
        });
        const data = (await res.json()) as { a: SajuResult; b: SajuResult; result: GunghapResult; error?: string };
        if (!res.ok) {
          setState({ kind: "error", message: data.error ?? "궁합을 계산하지 못했습니다." });
          return;
        }
        setState({ kind: "ready", inputs, a: data.a, b: data.b, result: data.result });
      } catch {
        if (!controller.signal.aborted) setState({ kind: "error", message: "네트워크 오류가 발생했습니다." });
      }
    })();
    return () => controller.abort();
  }, [router]);

  const inputs = state.kind === "ready" ? state.inputs : null;
  const names: [string, string] = [inputs?.[0].name || "A님", inputs?.[1].name || "B님"];
  const config = useMemo<ReportConfig | null>(() => {
    if (!inputs) return null;
    const [na, nb] = [inputs[0].name, inputs[1].name];
    return {
      subject: { product: "gunghap", inputs },
      title: "AI 궁합 풀이",
      freeLoadingLabel: "두 사람의 사주를 함께 살펴보고 있어요…",
      paidSections: PAID_SECTIONS,
      // AI에는 이름을 보내지 않고 "A님/B님"으로 받은 뒤 화면에서만 이름으로 바꾼다
      display: (text) => text.replaceAll("A님", na ? `${na}님` : "A님").replaceAll("B님", nb ? `${nb}님` : "B님"),
    };
  }, [inputs]);

  if (state.kind === "loading") {
    return (
      <div className="flex flex-1 items-center justify-center py-20 text-ink-soft" aria-live="polite">
        두 사람의 만세력을 계산하고 있어요…
      </div>
    );
  }
  if (state.kind === "error") {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 py-20 text-center">
        <p role="alert" className="text-seal">
          {state.message}
        </p>
        <Link href="/gunghap" className="inline-flex h-12 items-center rounded-xl bg-seal px-6 font-semibold text-white">
          다시 입력하기
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="text-center">
        <p className="font-serif text-sm tracking-[0.3em] text-seal">宮合</p>
        <h1 className="mt-1 font-serif text-2xl font-bold">
          {names[0]}과(와) {names[1]}의 궁합
        </h1>
      </div>
      <ScoreCard result={state.result} names={names} />
      <ShareButtons
        path={gunghapSharePath(state.result.score)}
        text={gunghapShareText(state.result.score)}
        preview={`궁합 ${state.result.score}점 · ${state.result.grade}`}
      />
      <Relations result={state.result} names={names} />
      <details className="rounded-2xl border border-line bg-white px-4">
        <summary className="flex min-h-12 cursor-pointer items-center font-semibold">두 사람의 사주팔자 보기</summary>
        <div className="space-y-4 pb-4">
          <p className="text-sm font-semibold">{names[0]}</p>
          <PillarTable saju={state.a} />
          <p className="text-sm font-semibold">{names[1]}</p>
          <PillarTable saju={state.b} />
        </div>
      </details>
      <AdSlot placement="gunghapMiddle" />
      {config && (
        <div className="pt-4">
          <ReportStream config={config} />
        </div>
      )}
      <Link
        href="/gunghap"
        className="mt-4 flex h-12 w-full items-center justify-center rounded-xl border border-line bg-white font-semibold text-ink"
      >
        다른 궁합 보기
      </Link>
    </div>
  );
}
