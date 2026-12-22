import { SAJU_SECTIONS as REPORT_SECTIONS } from "@/lib/reportSections";
import { UNLOCK_DAYS, priceLabel } from "@/lib/prices";
import { TELLER } from "@/lib/teller";

const SECTION_DESC: Record<string, string> = {
  총운: "타고난 그릇과 인생의 큰 흐름",
  성격: "겉모습과 속마음, 나의 강점",
  "올해와 내년 운세": "두 해의 흐름, 기회와 조심할 때",
  재물운: "돈이 들어오는 길과 새는 길",
  연애운: "잘 맞는 사람과 관계의 패턴",
  "직업과 적성": "나에게 맞는 일과 환경",
  개운법: "부족한 기운을 채우는 생활 습관",
};

/** 홈: 리포트 목차 + 가격 안내 (섹션 이름은 AI 프롬프트, 가격은 prices.ts 한 곳에서 가져온다) */
export default function ReportMenu() {
  const name = TELLER.name ?? "AI";
  return (
    <section aria-labelledby="report-menu" className="relative mt-8 overflow-hidden rounded-3xl bg-card/80 p-5 gold-frame">
      <p className="text-center font-serif text-xs tracking-[0.4em] text-seal">目次</p>
      <h2 id="report-menu" className="mt-1 text-center font-serif text-xl font-bold">
        {name}가 풀어 드리는 이야기
      </h2>

      <div className="mt-5">
        <p className="flex items-center justify-between">
          <span className="font-serif font-bold">기본 풀이</span>
          <span className="rounded-full bg-seal/15 px-3 py-1 text-[13px] font-bold text-seal">무료</span>
        </p>
        <ol className="mt-2 space-y-2">
          {REPORT_SECTIONS.free.map((s, i) => (
            <MenuRow key={s} no={i + 1} title={s} />
          ))}
        </ol>
      </div>

      <div className="mt-5 rounded-2xl border border-seal/50 bg-night/60 p-4">
        <p className="flex items-center justify-between">
          <span className="font-serif font-bold gold-text">상세 리포트</span>
          <span className="rounded-full bg-seal px-3 py-1 text-[13px] font-bold text-night">{priceLabel("saju")}</span>
        </p>
        <ol className="mt-2 space-y-2">
          {REPORT_SECTIONS.paid.map((s, i) => (
            <MenuRow key={s} no={REPORT_SECTIONS.free.length + i + 1} title={s} />
          ))}
        </ol>
        <p className="mt-3 text-[13px] leading-relaxed text-ink-soft">
          무료 풀이를 본 뒤, 결과 화면에서 원할 때만 결제해요. 두 사람 궁합 상세 리포트는 {priceLabel("gunghap")}이에요. 결제 후 {UNLOCK_DAYS}일 동안 다시 볼 수 있어요.
        </p>
      </div>
    </section>
  );
}

function MenuRow({ no, title }: { no: number; title: string }) {
  return (
    <li className="flex items-center gap-3">
      <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-full border border-seal/50 font-serif text-[13px] text-seal">
        {no}
      </span>
      <span>
        <b className="text-[15px]">{title}</b>
        {SECTION_DESC[title] && <span className="ml-2 text-[13px] text-ink-soft">{SECTION_DESC[title]}</span>}
      </span>
    </li>
  );
}
