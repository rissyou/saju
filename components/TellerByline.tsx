import { AI_BADGE, TELLER } from "@/lib/teller";

/** AI 풀이 머리글: 점술가 얼굴과 이름 (설정이 없으면 표시하지 않음) */
export default function TellerByline() {
  if (!TELLER.name) return null;
  return (
    <div className="flex items-center gap-3">
      {TELLER.avatar ? (
        // eslint-disable-next-line @next/next/no-img-element -- 작은 정사각형 아바타
        <img src={TELLER.avatar} alt="" className="size-12 rounded-full object-cover gold-frame" />
      ) : (
        <span aria-hidden className="flex size-12 items-center justify-center rounded-full gold-frame font-serif text-seal">
          命
        </span>
      )}
      <p className="text-sm leading-tight">
        <b className="font-serif text-[15px] text-seal">{TELLER.name}</b>
        <span className="ml-1 text-ink-soft">의 풀이</span>
        <br />
        <span className="text-[11px] text-ink-soft">{AI_BADGE} · 계산은 만세력, 해석은 AI</span>
      </p>
    </div>
  );
}
