"use client";

import { useRef, useState } from "react";

/** 홈 상단 점술가 영상: 소리 없이 반복 재생, 버튼으로 소리 켜기 */
export default function TellerVideo({ src, poster, label }: { src: string; poster: string | null; label: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);

  function toggleSound() {
    const v = ref.current;
    if (!v) return;
    const next = !muted;
    v.muted = next;
    if (!next) {
      v.currentTime = 0;
      void v.play();
    }
    setMuted(next);
  }

  return (
    <>
      <video
        ref={ref}
        className="aspect-[3/4] w-full object-cover object-[center_30%]"
        src={src}
        poster={poster ?? undefined}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        aria-label={label}
      />
      <button
        type="button"
        onClick={toggleSound}
        aria-pressed={!muted}
        className="absolute bottom-3 right-3 flex h-11 items-center gap-1 rounded-full border border-seal/60 bg-night/85 px-4 text-sm font-semibold text-seal backdrop-blur"
      >
        <span aria-hidden>{muted ? "🔇" : "🔊"}</span>
        {muted ? "소리 켜기" : "소리 끄기"}
      </button>
    </>
  );
}
