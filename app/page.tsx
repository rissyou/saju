import BirthForm from "@/components/BirthForm";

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
      <BirthForm />
      <p className="mt-8 text-center text-xs leading-relaxed text-ink-soft">
        입력하신 정보는 저장되지 않으며, 풀이는 재미와 참고용입니다.
      </p>
    </main>
  );
}
