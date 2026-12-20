"use client";

import { useEffect, useState } from "react";
import type { BirthInput } from "@/lib/saju/types";

type Status = "loading" | "streaming" | "done" | "error";

interface Section {
  title: string | null;
  paragraphs: string[];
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

function useReportStream(input: BirthInput, attempt: number) {
  const [text, setText] = useState("");
  const [status, setStatus] = useState<Status>("loading");

  useEffect(() => {
    const controller = new AbortController();

    (async () => {
      try {
        const res = await fetch("/api/report", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(input),
          signal: controller.signal,
        });
        if (!res.ok || !res.body) throw new Error(`status ${res.status}`);

        setText("");
        setStatus("streaming");
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value, { stream: true });
          setText((prev) => prev + chunk);
        }
        setStatus("done");
      } catch {
        if (!controller.signal.aborted) setStatus("error");
      }
    })();

    return () => controller.abort();
  }, [input, attempt]);

  return { text, status };
}

function ReportBody({ input, attempt, onRetry }: { input: BirthInput; attempt: number; onRetry: () => void }) {
  const { text, status } = useReportStream(input, attempt);
  const sections = toSections(text);

  if (status === "loading") {
    return (
      <div aria-live="polite" className="space-y-3">
        <p className="text-sm text-ink-soft">명리 전문가가 사주를 살펴보고 있어요…</p>
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-4 animate-pulse rounded bg-stone-200" style={{ width: `${90 - i * 15}%` }} />
        ))}
      </div>
    );
  }

  return (
    <div aria-live="polite" aria-busy={status === "streaming"} className="space-y-4">
      {sections.map((section, si) => {
        const isLastSection = si === sections.length - 1;
        return (
          <article key={si} className="rounded-2xl border border-line bg-white p-4">
            {section.title && <h3 className="mb-2 font-serif text-lg font-bold text-seal">{section.title}</h3>}
            {section.paragraphs.map((p, pi) => {
              const showCursor = status === "streaming" && isLastSection && pi === section.paragraphs.length - 1;
              return (
                <p
                  key={pi}
                  className={`text-[16px] leading-[1.8] text-ink [&+p]:mt-2 ${showCursor ? "typing-cursor" : ""}`}
                >
                  {p}
                </p>
              );
            })}
          </article>
        );
      })}

      {status === "error" && (
        <div role="alert" className="rounded-2xl bg-seal/10 p-4 text-center">
          <p className="text-[15px] text-seal">풀이를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.</p>
          <button
            type="button"
            onClick={onRetry}
            className="mt-3 h-11 rounded-xl bg-seal px-5 text-base font-semibold text-white"
          >
            풀이 다시 생성
          </button>
        </div>
      )}
    </div>
  );
}

export default function ReportStream({ input }: { input: BirthInput }) {
  const [attempt, setAttempt] = useState(0);
  return (
    <section aria-labelledby="report-title" className="space-y-3">
      <h2 id="report-title" className="font-serif text-xl font-bold">
        AI 사주 풀이
      </h2>
      <ReportBody key={attempt} input={input} attempt={attempt} onRetry={() => setAttempt((a) => a + 1)} />
    </section>
  );
}
