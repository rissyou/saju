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
        onClick={muted ? toggleSound : undefined}
      />
      {muted && (
        <p
          aria-hidden
          className="sound-hint pointer-events-none absolute z-10 bottom-[4.25rem] right-3 rounded-2xl bg-ink px-3 py-2 text-[13px] font-bold leading-snug text-night shadow-lg after:absolute after:-bottom-1.5 after:right-8 after:size-3 after:rotate-45 after:bg-ink"
        >
          할매가 말하고 있어요!
          <br />
          소리를 켜 보세요 👇
        </p>
      )}
      <button
        type="button"
        onClick={toggleSound}
        aria-pressed={!muted}
        className={
          muted
            ? "sound-pulse absolute z-10 bottom-3 right-3 flex h-12 items-center gap-1.5 rounded-full bg-seal px-5 text-base font-bold text-night shadow-lg"
            : "absolute z-10 bottom-3 right-3 flex h-11 items-center gap-1 rounded-full border border-seal/60 bg-night/85 px-4 text-sm font-semibold text-seal backdrop-blur"
        }
      >
        <span aria-hidden>{muted ? "🔊" : "🔇"}</span>
        {muted ? "소리 켜기" : "소리 끄기"}
      </button>
    </>
  );
}
