"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { BIRTH_PLACES } from "@/lib/saju/constants";
import type { BirthInput, SajuResult } from "@/lib/saju/types";
import { loadInput } from "@/lib/clientStore";
import { iljuOf } from "@/lib/ilju";
import AdSlot from "./AdSlot";
import DaeunStrip from "./DaeunStrip";
import ElementChart from "./ElementChart";
import LuckyItems from "./LuckyItems";
import PillarTable from "./PillarTable";
import ReportStream, { type ReportConfig } from "./ReportStream";
import SaveProfileCard from "./SaveProfileCard";
import ShareButtons from "./ShareButtons";
import { sajuShareOf, sajuSharePath, sajuShareText } from "@/lib/share";

const SAJU_PAID_SECTIONS = ["재물운", "연애운", "직업과 적성", "개운법"];

function SajuReport({ input }: { input: BirthInput }) {
  const config = useMemo<ReportConfig>(
    () => ({
      subject: { product: "saju", input },
      title: "AI 사주 풀이",
      freeLoadingLabel: "명리 전문가가 사주를 살펴보고 있어요…",
      paidSections: SAJU_PAID_SECTIONS,
    }),
    [input],
  );
  return <ReportStream config={config} />;
}

type State =
  | { kind: "loading" }
  | { kind: "error"; message: string }
  | { kind: "ready"; input: BirthInput; saju: SajuResult };

function BirthSummary({ input, saju }: { input: BirthInput; saju: SajuResult }) {
  const place = BIRTH_PLACES.find((p) => p.id === input.birthPlace)?.label ?? "";
  const dateLabel =
    input.calendar === "lunar"
      ? `음력 ${input.year}.${input.month}.${input.day}${input.isLeapMonth ? " (윤달)" : ""} → 양력 ${saju.meta.solarDate.replaceAll("-", ".")}`
      : `양력 ${input.year}.${input.month}.${input.day}`;
  const timeLabel =
    input.hour === null ? "시간 모름" : `${String(input.hour).padStart(2, "0")}:${String(input.minute).padStart(2, "0")}`;

  return (
    <div className="text-center">
      <p className="font-serif text-sm tracking-[0.3em] text-seal">四柱八字</p>
      <h1 className="mt-1 font-serif text-2xl font-bold">
        {input.name ? `${input.name}님의 사주` : "나의 사주"}
      </h1>
      <p className="mt-2 text-sm text-ink-soft">
        {input.gender === "M" ? "남성" : "여성"} · {dateLabel} · {timeLabel} · {place}
      </p>
      {saju.meta.localSolarTime && (
        <p className="mt-1 text-xs text-ink-soft">
          보정된 출생 시각 {saju.meta.localSolarTime.slice(11)} (출생지 경도 보정
          {saju.meta.summerTimeApplied ? ", 서머타임 1시간 보정" : ""})
        </p>
      )}
    </div>
  );
}

function SajuShare({ saju }: { saju: SajuResult }) {
  const share = sajuShareOf(saju);
  if (!share) return null;
  return (
    <ShareButtons
      path={sajuSharePath(share)}
      text={sajuShareText(share)}
      preview={`${share.ilju.hangul}일주 · ${share.element} 기운이 강한 사주`}
    />
  );
}

function IljuLink({ saju }: { saju: SajuResult }) {
  const ilju = iljuOf(saju.pillars.day.stem.hanja, saju.pillars.day.branch.hanja);
  if (!ilju) return null;
  return (
    <Link
      href={`/ilju/${ilju.slug}`}
      className="flex min-h-12 items-center justify-between rounded-xl border border-line bg-white px-4 text-[15px]"
    >
      <span>
        내 일주는 <b className="font-serif text-seal">{ilju.hangul}일주</b>
        <span className="ml-1 text-sm text-ink-soft">({ilju.text.image})</span>
      </span>
      <span className="text-seal">›</span>
    </Link>
  );
}

export default function ResultView() {
  const router = useRouter();
  const [state, setState] = useState<State>({ kind: "loading" });

  useEffect(() => {
    const input = loadInput();
    if (!input) {
      router.replace("/");
      return;
    }
    const controller = new AbortController();
    (async () => {
      try {
        const res = await fetch("/api/saju", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(input),
          signal: controller.signal,
        });
        const data: unknown = await res.json();
        if (!res.ok) {
          const message = (data as { error?: string }).error ?? "사주를 계산하지 못했습니다.";
          setState({ kind: "error", message });
          return;
        }
        setState({ kind: "ready", input, saju: data as SajuResult });
      } catch {
        if (!controller.signal.aborted) setState({ kind: "error", message: "네트워크 오류가 발생했습니다." });
      }
    })();
    return () => controller.abort();
  }, [router]);

  if (state.kind === "loading") {
    return (
      <div className="flex flex-1 items-center justify-center py-20 text-ink-soft" aria-live="polite">
        만세력을 계산하고 있어요…
      </div>
    );
  }

  if (state.kind === "error") {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 py-20 text-center">
        <p role="alert" className="text-seal">
          {state.message}
        </p>
        <Link href="/" className="inline-flex h-12 items-center rounded-xl bg-seal px-6 font-semibold text-white">
          다시 입력하기
        </Link>
      </div>
    );
  }

  const { input, saju } = state;
  return (
    <div className="space-y-4">
      <BirthSummary input={input} saju={saju} />
      <PillarTable saju={saju} />
      <IljuLink saju={saju} />
      <Link
        href="/today"
        className="flex min-h-12 items-center justify-between rounded-xl border border-line bg-white px-4 text-[15px]"
      >
        <span>
          <b className="font-serif">내 오늘의 운세</b> 보기
        </span>
        <span className="text-seal">›</span>
      </Link>
      <ElementChart saju={saju} />
      <DaeunStrip saju={saju} />
      <AdSlot placement="resultMiddle" />
      <div className="pt-4">
        <SajuReport input={input} />
      </div>
      <div className="pt-4">
        <LuckyItems saju={saju} />
      </div>
      <SaveProfileCard input={input} />
      <SajuShare saju={saju} />
      <AdSlot placement="resultBottom" />
      <Link
        href="/"
        className="mt-4 flex h-12 w-full items-center justify-center rounded-xl border border-line bg-white font-semibold text-ink"
      >
        다른 사주 보기
      </Link>
    </div>
  );
}
