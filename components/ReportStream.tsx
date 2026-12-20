"use client";

import { useEffect, useState } from "react";
import {
  getCachedReport,
  getUnlockToken,
  removeUnlockToken,
  setCachedReport,
  subjectKey,
  type Tier,
} from "@/lib/clientStore";
import { restoreUnlock } from "@/lib/accountClient";
import { subjectCanonical, type PaySubject } from "@/lib/paySubject";
import { priceLabel } from "@/lib/prices";
import TellerByline from "./TellerByline";
import PaymentSheet from "./PaymentSheet";

type Status = "loading" | "streaming" | "done" | "error" | "locked";

interface Section {
  title: string | null;
  paragraphs: string[];
}

/** 화면마다 다른 부분 (사주 / 궁합) */
export interface ReportConfig {
  subject: PaySubject;
  title: string;
  freeLoadingLabel: string;
  paidSections: readonly string[];
  /** 화면 표시 전 텍스트 변환 (예: "A님" → 입력한 이름) */
  display?: (text: string) => string;
}

const ENDPOINTS = { saju: "/api/report", gunghap: "/api/gunghap/report" } as const;

function requestBody(subject: PaySubject, tier: Tier, unlockToken: string | null) {
  return subject.product === "gunghap"
    ? { inputs: subject.inputs, tier, unlockToken }
    : { input: subject.input, tier, unlockToken };
}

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

function useReportStream(subject: PaySubject, cacheKey: string, tier: Tier, unlockToken: string | null) {
  const [text, setText] = useState("");
  const [status, setStatus] = useState<Status>("loading");

  useEffect(() => {
    const controller = new AbortController();

    (async () => {
      const cached = getCachedReport(subject.product, cacheKey, tier);
      if (cached) {
        setText(cached);
        setStatus("done");
        return;
      }
      try {
        const res = await fetch(ENDPOINTS[subject.product], {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(requestBody(subject, tier, unlockToken)),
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
        setCachedReport(subject.product, cacheKey, tier, full);
        setStatus("done");
      } catch {
        if (!controller.signal.aborted) setStatus("error");
      }
    })();

    return () => controller.abort();
  }, [subject, cacheKey, tier, unlockToken]);

  return { text, status };
}

function SectionCards({ text, streaming }: { text: string; streaming: boolean }) {
  const sections = toSections(text);
  return (
    <>
      {sections.map((section, si) => {
        const isLastSection = si === sections.length - 1;
        return (
          <article key={si} className="rounded-2xl border border-line bg-card p-4">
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
    <div aria-live="polite" className="space-y-3 rounded-2xl border border-line bg-card p-4">
      <p className="text-sm text-ink-soft">{label}</p>
      {[0, 1, 2].map((i) => (
        <div key={i} className="h-4 animate-pulse rounded bg-ink/10" style={{ width: `${90 - i * 15}%` }} />
      ))}
    </div>
  );
}

function RetryBox({ onRetry }: { onRetry: () => void }) {
  return (
    <div role="alert" className="rounded-2xl bg-seal/10 p-4 text-center">
      <p className="text-[15px] text-seal">풀이를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.</p>
      <button type="button" onClick={onRetry} className="mt-3 h-11 rounded-xl bg-seal px-5 text-base font-semibold text-night">
        풀이 다시 생성
      </button>
    </div>
  );
}

function ReportPart({
  config,
  cacheKey,
  tier,
  unlockToken,
  onRetry,
  onLocked,
}: {
  config: ReportConfig;
  cacheKey: string;
  tier: Tier;
  unlockToken: string | null;
  onRetry: () => void;
  onLocked?: () => void;
}) {
  const { text: raw, status } = useReportStream(config.subject, cacheKey, tier, unlockToken);
  const text = config.display ? config.display(raw) : raw;

  useEffect(() => {
    if (status === "locked") onLocked?.();
  }, [status, onLocked]);

  if (status === "loading") {
    return <LoadingSkeleton label={tier === "paid" ? "상세 리포트를 작성하고 있어요…" : config.freeLoadingLabel} />;
  }
  return (
    <div aria-live="polite" aria-busy={status === "streaming"} className="space-y-4">
      <SectionCards text={text} streaming={status === "streaming"} />
      {status === "error" && <RetryBox onRetry={onRetry} />}
    </div>
  );
}

function LockedPreview({ config, onUnlock }: { config: ReportConfig; onUnlock: () => void }) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-line bg-card">
      {/* 흐림 처리된 미리보기 (실제 내용 아님) */}
      <div aria-hidden className="pointer-events-none space-y-5 p-4 blur-[6px] select-none">
        {config.paidSections.map((title) => (
          <div key={title}>
            <p className="mb-2 font-serif text-lg font-bold text-seal">{title}</p>
            <p className="text-[16px] leading-[1.8] text-ink">
              오행의 균형과 합충 관계를 바탕으로 이 부분을 자세히 풀어 드립니다. 구체적인 상황과 실천 방법까지 함께 안내해
              드려요.
            </p>
          </div>
        ))}
      </div>
      <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-card/30 via-card/80 to-card px-6 text-center">
        <p className="font-serif text-xl font-bold">상세 리포트</p>
        <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">
          {config.paidSections.join(" · ")}
          <br />
          {config.paidSections.length}가지 풀이를 더 받아 보세요.
        </p>
        <button
          type="button"
          onClick={onUnlock}
          className="mt-5 h-14 w-full rounded-2xl bg-seal text-lg font-bold text-night shadow-md transition hover:bg-seal-dark active:scale-[0.99]"
        >
          {priceLabel(config.subject.product)} 결제하고 전체 보기
        </button>
        <p className="mt-2 text-xs text-ink-soft">결제 후 30일 동안 이 기기에서 다시 볼 수 있어요.</p>
      </div>
    </div>
  );
}

export default function ReportStream({ config }: { config: ReportConfig }) {
  const { subject } = config;
  const [cacheKey, setCacheKey] = useState<string | null>(null);
  const [unlockToken, setUnlockToken] = useState<string | null>(null);
  const [freeAttempt, setFreeAttempt] = useState(0);
  const [paidAttempt, setPaidAttempt] = useState(0);
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    let active = true;
    subjectKey(subjectCanonical(subject)).then(async (key) => {
      // 이 기기에 열람권이 없으면 로그인 계정에 저장된 열람권을 찾아본다 (다른 기기에서 결제한 경우)
      const token = getUnlockToken(key) ?? (await restoreUnlock(subject));
      if (!active) return;
      setCacheKey(key);
      setUnlockToken(token);
    });
    return () => {
      active = false;
    };
  }, [subject]);

  if (!cacheKey) return <LoadingSkeleton label="풀이를 준비하고 있어요…" />;

  return (
    <section aria-labelledby="report-title" className="space-y-3">
      <h2 id="report-title" className="font-serif text-xl font-bold">
        {config.title}
      </h2>
      <TellerByline />

      <ReportPart
        key={`free-${freeAttempt}`}
        config={config}
        cacheKey={cacheKey}
        tier="free"
        unlockToken={null}
        onRetry={() => setFreeAttempt((a) => a + 1)}
      />

      {unlockToken ? (
        <ReportPart
          key={`paid-${paidAttempt}`}
          config={config}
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
        <PaymentSheet subject={subject} onClose={() => setPaying(false)} />
      ) : (
        <LockedPreview config={config} onUnlock={() => setPaying(true)} />
      )}
    </section>
  );
}
