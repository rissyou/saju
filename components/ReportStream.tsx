"use client";

import { useEffect, useState } from "react";
import {
  getCachedReport,
  getUnlockToken,
  inputKey,
  removeUnlockToken,
  setCachedReport,
  type Tier,
} from "@/lib/clientStore";
import type { BirthInput } from "@/lib/saju/types";
import PaymentSheet from "./PaymentSheet";

type Status = "loading" | "streaming" | "done" | "error" | "locked";

interface Section {
  title: string | null;
  paragraphs: string[];
}

const PRICE_LABEL = "3,900원";
const PAID_SECTIONS = ["재물운", "연애운", "직업과 적성", "개운법"];

/** "## 제목" 줄을 기준으로 섹션을 나눈다. 마크다운 HTML 변환 없이 텍스트로만 렌더링한다. */
function toSections(text: string): Section[] {
  const sections: Section[] = [];
  let current: Section = { title: null, paragraphs: [] };
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (line.startsWith("## ")) {
      if (current.title || current.paragraphs.length) sections.push(current);
      current = { title: line.slice(3).trim(), paragraphs: [] };
    } else if (line) {
      current.paragraphs.push(line.replace(/^#+\s*/, ""));
    }
  }
  if (current.title || current.paragraphs.length) sections.push(current);
  return sections;
}

function useReportStream(input: BirthInput, cacheKey: string, tier: Tier, unlockToken: string | null) {
  const [text, setText] = useState("");
  const [status, setStatus] = useState<Status>("loading");

  useEffect(() => {
    const controller = new AbortController();

    (async () => {
      const cached = getCachedReport(cacheKey, tier);
      if (cached) {
        setText(cached);
        setStatus("done");
        return;
      }
      try {
        const res = await fetch("/api/report", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ input, tier, unlockToken }),
          signal: controller.signal,
        });
        if (res.status === 402 || res.status === 403) {
          setStatus("locked");
          return;
        }
        if (!res.ok || !res.body) throw new Error(`status ${res.status}`);

        setStatus("streaming");
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let full = "";
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          full += decoder.decode(value, { stream: true });
          setText(full);
        }
        setCachedReport(cacheKey, tier, full);
        setStatus("done");
      } catch {
        if (!controller.signal.aborted) setStatus("error");
      }
    })();

    return () => controller.abort();
  }, [input, cacheKey, tier, unlockToken]);

  return { text, status };
}

function SectionCards({ text, streaming }: { text: string; streaming: boolean }) {
  const sections = toSections(text);
  return (
    <>
      {sections.map((section, si) => {
        const isLastSection = si === sections.length - 1;
        return (
          <article key={si} className="rounded-2xl border border-line bg-white p-4">
            {section.title && <h3 className="mb-2 font-serif text-lg font-bold text-seal">{section.title}</h3>}
            {section.paragraphs.map((p, pi) => {
              const showCursor = streaming && isLastSection && pi === section.paragraphs.length - 1;
              return (
                <p key={pi} className={`text-[16px] leading-[1.8] text-ink [&+p]:mt-2 ${showCursor ? "typing-cursor" : ""}`}>
                  {p}
                </p>
              );
            })}
          </article>
        );
      })}
    </>
  );
}

function LoadingSkeleton({ label }: { label: string }) {
  return (
    <div aria-live="polite" className="space-y-3 rounded-2xl border border-line bg-white p-4">
      <p className="text-sm text-ink-soft">{label}</p>
      {[0, 1, 2].map((i) => (
        <div key={i} className="h-4 animate-pulse rounded bg-stone-200" style={{ width: `${90 - i * 15}%` }} />
      ))}
    </div>
  );
}

function RetryBox({ onRetry }: { onRetry: () => void }) {
  return (
    <div role="alert" className="rounded-2xl bg-seal/10 p-4 text-center">
      <p className="text-[15px] text-seal">풀이를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.</p>
      <button type="button" onClick={onRetry} className="mt-3 h-11 rounded-xl bg-seal px-5 text-base font-semibold text-white">
        풀이 다시 생성
      </button>
    </div>
  );
}

function ReportPart({
  input,
  cacheKey,
  tier,
  unlockToken,
  onRetry,
  onLocked,
}: {
  input: BirthInput;
  cacheKey: string;
  tier: Tier;
  unlockToken: string | null;
  onRetry: () => void;
  onLocked?: () => void;
}) {
  const { text, status } = useReportStream(input, cacheKey, tier, unlockToken);

  useEffect(() => {
    if (status === "locked") onLocked?.();
  }, [status, onLocked]);

  if (status === "loading") {
    return <LoadingSkeleton label={tier === "paid" ? "상세 리포트를 작성하고 있어요…" : "명리 전문가가 사주를 살펴보고 있어요…"} />;
  }
  return (
    <div aria-live="polite" aria-busy={status === "streaming"} className="space-y-4">
      <SectionCards text={text} streaming={status === "streaming"} />
      {status === "error" && <RetryBox onRetry={onRetry} />}
    </div>
  );
}

function LockedPreview({ onUnlock }: { onUnlock: () => void }) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-line bg-white">
      {/* 흐림 처리된 미리보기 (실제 내용 아님) */}
      <div aria-hidden className="pointer-events-none space-y-5 p-4 blur-[6px] select-none">
        {PAID_SECTIONS.map((title) => (
          <div key={title}>
            <p className="mb-2 font-serif text-lg font-bold text-seal">{title}</p>
            <p className="text-[16px] leading-[1.8] text-ink">
              당신의 사주에서 이 부분은 오행의 균형과 일간의 힘을 바탕으로 자세히 풀어 드립니다. 구체적인 시기와 실천 방법까지 함께
              안내해 드려요.
            </p>
          </div>
        ))}
      </div>
      <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-white/30 via-white/80 to-white px-6 text-center">
        <p className="font-serif text-xl font-bold">상세 리포트</p>
        <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">
          {PAID_SECTIONS.join(" · ")}
          <br />
          4가지 풀이를 더 받아 보세요.
        </p>
        <button
          type="button"
          onClick={onUnlock}
          className="mt-5 h-14 w-full rounded-2xl bg-seal text-lg font-bold text-white shadow-md transition hover:bg-seal-dark active:scale-[0.99]"
        >
          {PRICE_LABEL} 결제하고 전체 보기
        </button>
        <p className="mt-2 text-xs text-ink-soft">결제 후 30일 동안 이 기기에서 다시 볼 수 있어요.</p>
      </div>
    </div>
  );
}

export default function ReportStream({ input }: { input: BirthInput }) {
  const [cacheKey, setCacheKey] = useState<string | null>(null);
  const [unlockToken, setUnlockToken] = useState<string | null>(null);
  const [freeAttempt, setFreeAttempt] = useState(0);
  const [paidAttempt, setPaidAttempt] = useState(0);
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    let active = true;
    inputKey(input).then((key) => {
      if (!active) return;
      setCacheKey(key);
      setUnlockToken(getUnlockToken(key));
    });
    return () => {
      active = false;
    };
  }, [input]);

  if (!cacheKey) return <LoadingSkeleton label="풀이를 준비하고 있어요…" />;

  return (
    <section aria-labelledby="report-title" className="space-y-3">
      <h2 id="report-title" className="font-serif text-xl font-bold">
        AI 사주 풀이
      </h2>

      <ReportPart
        key={`free-${freeAttempt}`}
        input={input}
        cacheKey={cacheKey}
        tier="free"
        unlockToken={null}
        onRetry={() => setFreeAttempt((a) => a + 1)}
      />

      {unlockToken ? (
        <ReportPart
          key={`paid-${paidAttempt}`}
          input={input}
          cacheKey={cacheKey}
          tier="paid"
          unlockToken={unlockToken}
          onRetry={() => setPaidAttempt((a) => a + 1)}
          onLocked={() => {
            // 만료되었거나 다른 사주의 열람권이면 지우고 결제 안내로 돌아간다
            removeUnlockToken(cacheKey);
            setUnlockToken(null);
          }}
        />
      ) : paying ? (
        <PaymentSheet input={input} onClose={() => setPaying(false)} />
      ) : (
        <LockedPreview onUnlock={() => setPaying(true)} />
      )}
    </section>
  );
}
