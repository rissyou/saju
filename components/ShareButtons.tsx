"use client";

import { useState } from "react";

/**
 * 결과 공유: 휴대폰 기본 공유창(카카오톡·문자 등) + 링크 복사.
 * path에는 요약만 담긴 공유 주소를 넘긴다 (lib/share.ts).
 */
export default function ShareButtons({ path, text, preview }: { path: string; text: string; preview: string }) {
  const [message, setMessage] = useState<string | null>(null);
  const url = () => `${window.location.origin}${path}`;
  const canShare = typeof navigator !== "undefined" && typeof navigator.share === "function";

  async function copy() {
    try {
      await navigator.clipboard.writeText(url());
      setMessage("링크를 복사했어요. 카카오톡이나 메시지에 붙여 넣어 보세요.");
    } catch {
      setMessage(`복사하지 못했어요. 이 주소를 직접 복사해 주세요: ${url()}`);
    }
  }

  async function share() {
    try {
      await navigator.share({ title: "AI 사주 리포트", text, url: url() });
    } catch (e) {
      // 공유창을 닫은 경우는 조용히 넘어가고, 그 밖의 실패는 복사로 대신한다
      if (!(e instanceof DOMException && e.name === "AbortError")) await copy();
    }
  }

  return (
    <section aria-labelledby="share-title" className="rounded-2xl border border-line bg-white p-4">
      <h2 id="share-title" className="font-serif text-lg font-bold">
        결과 공유하기
      </h2>
      <p className="mt-1 text-sm text-ink-soft">
        공유되는 내용: <b className="text-ink">{preview}</b>
        <br />
        생년월일·이름·풀이 내용은 공유되지 않아요.
      </p>
      <div className={`mt-3 grid gap-2 ${canShare ? "grid-cols-2" : "grid-cols-1"}`}>
        {canShare && (
          <button type="button" onClick={share} className="h-12 rounded-xl bg-seal font-semibold text-white">
            공유하기
          </button>
        )}
        <button type="button" onClick={copy} className="h-12 rounded-xl border border-line bg-white font-semibold text-ink">
          링크 복사
        </button>
      </div>
      {message && (
        <p role="status" className="mt-2 text-sm break-all text-ink-soft">
          {message}
        </p>
      )}
    </section>
  );
}
