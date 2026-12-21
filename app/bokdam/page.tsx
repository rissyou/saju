import type { Metadata } from "next";
import Link from "next/link";
import StarField from "@/components/StarField";
import { AI_BADGE, AI_PERSONA_NOTICE, TELLER } from "@/lib/teller";

export const metadata: Metadata = {
  title: "복담할매 프로필 — 복을 담아 들려주는 사주 이야기 | AI 사주 리포트",
  description:
    "AI 캐릭터 복담할매를 소개해요. 입춘·절기·서머타임·출생지 경도까지 보정한 정확한 만세력 위에, 할머니의 따뜻한 말로 사주를 풀어 드려요.",
  alternates: { canonical: "/bokdam" },
};

const PROFILE: [string, string][] = [
  ["이름", "복담할매 (福談)"],
  ["뜻", "복을 담아 들려주는 이야기"],
  ["정체", "AI로 만든 사주 이야기꾼 캐릭터"],
  ["풀이 방식", "정확한 만세력 계산 + AI 해석"],
  ["성격", "다정하지만 할 말은 꼭 하는 성격"],
  ["좋아하는 것", "따뜻한 차 한 잔, 손때 묻은 책"],
  ["말버릇", "“사주는 정답이 아니라 지도예요.”"],
];

const PROMISES: { icon: string; title: string; body: string }[] = [
  { icon: "☯", title: "계산은 정확하게", body: "입춘·절기·서머타임·출생지 경도까지 보정한 만세력으로 여덟 글자를 세워요." },
  { icon: "🕯", title: "겁주지 않아요", body: "무서운 예언 대신, 오늘부터 해 볼 수 있는 조언을 드려요." },
  { icon: "📜", title: "쉬운 말로", body: "어려운 한자 용어는 풀어서, 이야기하듯 들려 드려요." },
  { icon: "🔒", title: "비밀은 지켜요", body: "입력한 생년월일은 저장하지 않아요. 회원이 원할 때만 암호화해 보관해요." },
];

/** 캐릭터 설정 이야기 (지어낸 옛날이야기 — 화면에 설정임을 함께 표시한다) */
const STORY: { mark: string; when: string; title: string; body: string }[] = [
  { mark: "月", when: "옛날 옛적", title: "달 밝은 밤에 태어난 아이", body: "보름달이 유난히 밝던 밤, 산골 서당집 막내로 태어났대요. 동네 어른들은 “복을 담고 온 아이”라며 복담이라 불렀어요." },
  { mark: "干", when: "일곱 살", title: "노래로 외운 스물두 글자", body: "훈장 할아버지 무릎에 앉아 천간 열 글자, 지지 열두 글자를 동요처럼 흥얼거리며 외웠어요." },
  { mark: "星", when: "열다섯 살", title: "장독대 위의 별 공부", body: "밤마다 장독대에 올라 별을 세며, 스물네 절기가 바뀌는 때를 하늘에서 읽는 법을 익혔어요." },
  { mark: "書", when: "스무 살", title: "닳고 닳은 만세력 책", body: "책장이 보풀이 일 때까지 만세력을 넘기며 육십갑자를 손가락 마디로 짚어 냈어요." },
  { mark: "茶", when: "마흔 즈음", title: "찻주전자가 끓는 사랑방", body: "사랑방에 찻주전자를 올려 두고, 마음이 무거운 이웃의 이야기를 들어 주는 것이 할매의 낙이었대요." },
  { mark: "福", when: "그리고 지금", title: "AI 이야기꾼이 된 복담할매", body: "어려운 계산은 정확한 컴퓨터에게 맡기고, 할매는 따뜻한 말만 골라 담기로 했어요. 그렇게 AI 사주 이야기꾼 복담할매가 되었답니다." },
];

const TOPICS =["총운", "성격", "재물운", "연애운", "직업과 적성", "개운법", "궁합", "오늘의 운세", "신년운세"];

const SAYINGS = [
  "어서 와요. 차 한 잔 따라 놓고, 당신 이야기 천천히 들어 볼게요.",
  "부족한 기운은 채우면 되고, 넘치는 기운은 나누면 돼요. 그게 개운이에요.",
  "좋은 때는 준비한 사람한테 와요. 지금부터 준비하면 돼요.",
];

function Divider({ label }: { label: string }) {
  return (
    <div className="mt-10 flex items-center gap-3" aria-hidden>
      <span className="h-px flex-1 bg-gradient-to-r from-transparent to-seal/60" />
      <span className="font-serif text-sm tracking-[0.4em] text-seal">{label}</span>
      <span className="h-px flex-1 bg-gradient-to-l from-transparent to-seal/60" />
    </div>
  );
}

export default function BokdamPage() {
  return (
    <div className="pb-10 pt-6">
      {/* 초상 */}
      <section aria-labelledby="bokdam-name" className="relative text-center">
        <div aria-hidden className="pointer-events-none absolute inset-x-0 -top-6 mx-auto h-80 w-80 rounded-full bg-seal/20 blur-3xl" />
        <StarField />
        <p className="relative font-serif text-xs tracking-[0.5em] text-seal">AI 사주 이야기꾼</p>
        <div className="ornate-frame relative mx-auto mt-4 w-[78%]">
          {TELLER.portrait && (
            // eslint-disable-next-line @next/next/no-img-element -- 정적 사진 한 장
            <img
              src={TELLER.portrait}
              alt={`${TELLER.name} (${AI_PERSONA_NOTICE})`}
              className="aspect-[4/5] w-full rounded-[18px] object-cover object-[center_25%]"
            />
          )}
          <span aria-hidden className="sparkle left-[-14px] top-[18%]">✦</span>
          <span aria-hidden className="sparkle right-[-16px] top-[8%] text-lg">✦</span>
          <span aria-hidden className="sparkle bottom-[12%] right-[-12px] text-sm">✦</span>
          <span
            aria-hidden
            className="absolute -bottom-5 -right-4 grid size-16 rotate-[-8deg] place-items-center rounded-xl border-2 border-[#f3d6cf]/70 bg-[#a8322a] font-serif text-[22px] font-bold leading-none text-[#fbe9e4] shadow-lg"
          >
            福談
          </span>
        </div>
        <h1 id="bokdam-name" className="mt-8 relative font-serif text-4xl font-black gold-shimmer">
          {TELLER.name}
        </h1>
        <p className="mt-1 text-xs text-ink-soft">{AI_BADGE}</p>
        <blockquote className="relative mx-auto mt-5 max-w-[22rem] rounded-2xl border border-seal/40 bg-card/70 px-5 py-4 font-serif text-[17px] leading-relaxed">
          “어서 와요. 차 한 잔 하면서
          <br />
          당신 사주 이야기 들려줄게요.”
        </blockquote>
      </section>

      {/* 프로필 */}
      <Divider label="PROFILE" />
      <section aria-label="프로필" className="mt-4 rounded-3xl bg-card/80 p-5 gold-frame">
        <dl className="divide-y divide-line">
          {PROFILE.map(([k, v]) => (
            <div key={k} className="flex gap-4 py-3">
              <dt className="w-20 shrink-0 font-serif text-[15px] font-bold text-seal">{k}</dt>
              <dd className="text-[15px] leading-relaxed">{v}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* 옛날이야기 연표 */}
      <Divider label="傳說" />
      <section aria-labelledby="bokdam-story" className="relative mt-3">
        <StarField />
        <h2 id="bokdam-story" className="relative text-center font-serif text-2xl font-bold">
          옛날 옛적, <span className="gold-shimmer">복담할매</span> 이야기
        </h2>
        <div className="relative mt-6">
        <span aria-hidden className="story-line absolute bottom-0 left-[22px] top-0 w-px" />
        <ol className="relative pl-14">
          {STORY.map((s, i) => (
            <li key={s.when} className="relative pb-6 last:pb-0">
              <span
                aria-hidden
                className={`absolute -left-14 top-0 grid size-11 place-items-center rounded-full font-serif text-lg font-bold ${
                  i === STORY.length - 1 ? "bg-seal text-night shadow-[0_0_24px_rgba(212,175,90,0.6)]" : "border border-seal/60 bg-night text-seal"
                }`}
              >
                {s.mark}
              </span>
              <p className="text-xs tracking-widest text-seal">{s.when}</p>
              <p className="mt-0.5 font-serif text-[17px] font-bold">{s.title}</p>
              <p className="mt-1 text-[15px] leading-relaxed text-ink-soft">{s.body}</p>
            </li>
          ))}
        </ol>
        </div>
        <p className="relative mt-5 rounded-xl border border-line bg-card/60 px-4 py-2 text-center text-[13px] text-ink-soft">
          ※ 캐릭터를 위해 지어낸 옛날이야기예요. 복담할매는 {AI_PERSONA_NOTICE}이에요.
        </p>
      </section>

      {/* 약속 */}
      <Divider label="約束" />
      <h2 className="mt-3 text-center font-serif text-2xl font-bold">복담할매의 네 가지 약속</h2>
      <ul className="mt-4 grid grid-cols-2 gap-2">
        {PROMISES.map((p) => (
          <li key={p.title} className="rounded-2xl border border-seal/30 bg-card/70 p-4">
            <span aria-hidden className="text-2xl">{p.icon}</span>
            <p className="mt-2 font-bold text-seal">{p.title}</p>
            <p className="mt-1 text-[13px] leading-relaxed text-ink-soft">{p.body}</p>
          </li>
        ))}
      </ul>

      {/* 풀어 주는 이야기 */}
      <Divider label="話" />
      <h2 className="mt-3 text-center font-serif text-2xl font-bold">이런 이야기를 풀어 드려요</h2>
      <ul className="mt-4 flex flex-wrap justify-center gap-2">
        {TOPICS.map((t) => (
          <li key={t} className="rounded-full border border-seal/50 bg-seal/10 px-4 py-2 text-[15px] font-semibold text-seal">
            {t}
          </li>
        ))}
      </ul>

      {/* 할매 한마디 */}
      <Divider label="一言" />
      <h2 className="mt-3 text-center font-serif text-2xl font-bold">할매 한마디</h2>
      <ul className="mt-4 space-y-3">
        {SAYINGS.map((s, i) => (
          <li key={s} className={`flex items-end gap-2 ${i % 2 ? "flex-row-reverse" : ""}`}>
            {TELLER.avatar && (
              // eslint-disable-next-line @next/next/no-img-element -- 작은 얼굴 사진
              <img src={TELLER.avatar} alt="" className="size-10 shrink-0 rounded-full gold-frame" loading="lazy" />
            )}
            <p
              className={`max-w-[80%] rounded-2xl bg-ink px-4 py-3 text-[15px] leading-relaxed text-night ${i % 2 ? "rounded-br-sm" : "rounded-bl-sm"}`}
            >
              {s}
            </p>
          </li>
        ))}
      </ul>

      {/* 상담 */}
      <section aria-label="사주 보러 가기" className="mt-10 rounded-3xl bg-card/80 p-6 text-center gold-frame">
        <p className="font-serif text-xl font-bold leading-snug">
          이제 당신 차례예요.
          <br />
          <span className="gold-text">복담할매</span>에게 사주를 물어보세요.
        </p>
        <Link
          href="/#saju-form"
          className="mt-5 flex h-14 items-center justify-center rounded-2xl bg-seal text-lg font-bold text-night shadow-lg"
        >
          무료로 내 사주 보기
        </Link>
        <Link href="/gunghap" className="mt-3 inline-flex h-11 items-center text-[15px] text-seal underline underline-offset-4">
          둘이 함께라면, 궁합 보기 →
        </Link>
      </section>

      <p className="mt-6 text-center text-[13px] leading-relaxed text-ink-soft">
        복담할매는 {AI_PERSONA_NOTICE}이에요. 실제 사람이 아니며,
        <br />
        풀이는 재미와 참고용입니다.
      </p>
    </div>
  );
}
