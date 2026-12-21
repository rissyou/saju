import Link from "next/link";
import BirthForm from "@/components/BirthForm";
import ReportMenu from "@/components/ReportMenu";
import SavedSajuShortcut from "@/components/SavedSajuShortcut";
import StarField from "@/components/StarField";
import TellerHero from "@/components/TellerHero";
import TellerIntro from "@/components/TellerIntro";
import TrustBadges from "@/components/TrustBadges";

const MENU = [
  { href: "/today", title: "오늘의 운세", sub: "띠별 · 나만의 일진", mark: "日" },
  { href: "/gunghap", title: "사주 궁합", sub: "두 사람의 합과 충", mark: "合" },
  { href: "/sinnyeon/2027", title: "2027년 신년운세", sub: "정미년 붉은 양의 해", mark: "年" },
  { href: "/ilju", title: "60일주 총정리", sub: "갑자부터 계해까지", mark: "柱" },
] as const;

export default function Home() {
  return (
    <main className="flex flex-1 flex-col py-6">
      <header className="relative mb-6 text-center">
        <TellerHero />
        <div className="relative">
          <StarField />
          <p className="relative pt-4 font-serif text-xs tracking-[0.4em] text-seal">四柱八字 · AI REPORT</p>
          <h1 className="relative mt-2 font-serif text-[32px] font-bold leading-tight gold-shimmer">AI 사주 리포트</h1>
        </div>
        <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">
          절기·서머타임·출생지 경도까지 보정한
          <br />
          정확한 만세력 위에, 당신만의 이야기를 풀어 드려요.
        </p>
      </header>

      <TrustBadges />

      <section id="saju-form" aria-label="사주 정보 입력" className="mt-6 scroll-mt-4 rounded-3xl bg-card/80 p-4 gold-frame">
        <h2 className="mb-4 text-center font-serif text-lg font-bold">내 사주 보기</h2>
        <SavedSajuShortcut />
        <BirthForm />
      </section>

      <ReportMenu />

      <TellerIntro />

      <nav aria-label="다른 운세" className="mt-8 grid grid-cols-2 gap-2">
        {MENU.map((m) => (
          <Link
            key={m.href}
            href={m.href}
            className="flex min-h-[88px] flex-col justify-between rounded-2xl border border-line bg-card/70 p-3 transition hover:border-seal/60"
          >
            <span aria-hidden className="font-serif text-xl text-seal">
              {m.mark}
            </span>
            <span>
              <b className="block font-serif text-[15px]">{m.title}</b>
              <span className="text-xs text-ink-soft">{m.sub}</span>
            </span>
          </Link>
        ))}
      </nav>

      <p className="mt-8 text-center text-xs leading-relaxed text-ink-soft">
        입력하신 정보는 저장되지 않으며, 풀이는 재미와 참고용입니다.
      </p>
    </main>
  );
}
