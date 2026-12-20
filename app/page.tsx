import Link from "next/link";
import BirthForm from "@/components/BirthForm";
import SavedSajuShortcut from "@/components/SavedSajuShortcut";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col py-8">
      <header className="mb-8 text-center">
        <p className="font-serif text-sm tracking-[0.3em] text-seal">四柱八字</p>
        <h1 className="mt-2 font-serif text-3xl font-bold">AI 사주 리포트</h1>
        <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">
          절기·서머타임·출생지 경도까지 보정한
          <br />
          정확한 만세력으로 풀이해 드려요.
        </p>
      </header>
      <SavedSajuShortcut />
      <BirthForm />
      <Link
        href="/today"
        className="mt-6 flex min-h-12 items-center justify-between rounded-xl border border-line bg-white px-4 text-[15px]"
      >
        <span>
          <b className="font-serif">오늘의 운세</b>
          <span className="ml-2 text-sm text-ink-soft">띠별 · 나만의 일진</span>
        </span>
        <span className="text-seal">›</span>
      </Link>
      <Link
        href="/gunghap"
        className="mt-2 flex min-h-12 items-center justify-between rounded-xl border border-line bg-white px-4 text-[15px]"
      >
        <span>
          <b className="font-serif">사주 궁합 보기</b>
          <span className="ml-2 text-sm text-ink-soft">두 사람의 합과 충</span>
        </span>
        <span className="text-seal">›</span>
      </Link>
      <Link
        href="/sinnyeon/2027"
        className="mt-2 flex min-h-12 items-center justify-between rounded-xl border border-line bg-white px-4 text-[15px]"
      >
        <span>
          <b className="font-serif">2027년 띠별 운세</b>
          <span className="ml-2 text-sm text-ink-soft">정미년 붉은 양의 해</span>
        </span>
        <span className="text-seal">›</span>
      </Link>
      <Link
        href="/ilju"
        className="mt-2 flex min-h-12 items-center justify-between rounded-xl border border-line bg-white px-4 text-[15px]"
      >
        <span>
          <b className="font-serif">60일주 총정리</b>
          <span className="ml-2 text-sm text-ink-soft">갑자부터 계해까지</span>
        </span>
        <span className="text-seal">›</span>
      </Link>
      <p className="mt-8 text-center text-xs leading-relaxed text-ink-soft">
        입력하신 정보는 저장되지 않으며, 풀이는 재미와 참고용입니다.
      </p>
    </main>
  );
}
