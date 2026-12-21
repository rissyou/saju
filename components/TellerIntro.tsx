import Link from "next/link";
import { AI_BADGE, TELLER } from "@/lib/teller";

/** 홈 소개 카드: 가로 사진 왼쪽 빈 벽에 소개 글을 얹는다 */
export default function TellerIntro() {
  if (!TELLER.wide || !TELLER.name) return null;
  return (
    <Link href="/bokdam" aria-label={`${TELLER.name} 프로필 보기`} className="relative mt-8 block overflow-hidden rounded-3xl gold-frame">
      {/* eslint-disable-next-line @next/next/no-img-element -- 정적 사진 한 장 */}
      <img src={TELLER.wide} alt="" className="aspect-[16/10] w-full object-cover object-right" loading="lazy" />
      <div className="absolute inset-y-0 left-0 flex w-[58%] flex-col justify-center bg-gradient-to-r from-[#f4ece0]/95 via-[#f4ece0]/80 to-transparent p-4 text-night">
        <p className="font-serif text-[11px] tracking-[0.3em] text-[#9a7a2e]">福</p>
        <p className="mt-1 font-serif text-lg font-bold leading-snug">
          따뜻한 말 한마디로
          <br />
          당신의 사주를 풀어요
        </p>
        <p className="mt-2 text-[12px] leading-relaxed text-night/75">
          정확한 만세력 위에
          <br />
          복을 담아 들려 드려요.
        </p>
        <p className="mt-2 text-[11px] text-night/60">
          {TELLER.name} · {AI_BADGE}
        </p>
        <p className="mt-2 inline-flex w-fit rounded-full bg-night px-3 py-1 text-[12px] font-bold text-seal">프로필 보기 →</p>
      </div>
    </Link>
  );
}
