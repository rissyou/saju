"use client";

import { useEffect, useRef } from "react";
import { ADSENSE_CLIENT, AD_SLOTS, isAdsenseConfigured, isValidSlot, type AdPlacement } from "@/lib/ads";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

const isDev = process.env.NODE_ENV !== "production";

/**
 * 애드센스 반응형 디스플레이 광고 자리.
 * - 광고가 늦게 떠도 화면이 밀리지 않도록 높이를 미리 확보한다.
 * - 버튼·결제 영역과 붙지 않도록 위아래 여백을 두고 "광고" 라벨을 표시한다 (애드센스 정책: 콘텐츠와 혼동 금지).
 */
export default function AdSlot({ placement }: { placement: AdPlacement }) {
  const slot = AD_SLOTS[placement];
  const enabled = isAdsenseConfigured() && isValidSlot(slot);
  const pushed = useRef(false);

  useEffect(() => {
    if (!enabled || pushed.current) return;
    pushed.current = true;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      /* 광고 차단기 등 — 무시 */
    }
  }, [enabled]);

  if (!enabled) {
    if (!isDev) return null;
    return (
      <div className="my-6 flex min-h-[100px] items-center justify-center rounded-xl border border-dashed border-stone-300 bg-stone-50 px-4 text-center text-xs text-stone-500">
        [개발 모드] 광고 자리 &apos;{placement}&apos; — lib/ads.ts에 애드센스 ID를 넣으면 표시됩니다
      </div>
    );
  }

  return (
    <aside aria-label="광고" className="my-6">
      <p className="mb-1 text-[10px] tracking-wider text-stone-400">광고</p>
      <div className="min-h-[100px] overflow-hidden">
        <ins
          className="adsbygoogle"
          style={{ display: "block" }}
          data-ad-client={ADSENSE_CLIENT}
          data-ad-slot={slot}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      </div>
    </aside>
  );
}
