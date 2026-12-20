import { COUPANG_DISCLOSURE, LUCKY_GUIDES, pickWeakElements } from "@/lib/luckyItems";
import type { SajuResult } from "@/lib/saju/types";
import { ELEMENT_STYLE } from "./elementStyles";

const isDev = process.env.NODE_ENV !== "production";

/** 부족한 오행을 채워 주는 개운 아이템 추천 (쿠팡 파트너스) */
export default function LuckyItems({ saju }: { saju: SajuResult }) {
  const weak = pickWeakElements(saju.elements.counts);
  const groups = weak.map((element) => ({
    element,
    guide: LUCKY_GUIDES[element],
    items: LUCKY_GUIDES[element].items.filter((item) => item.url),
  }));
  const hasAnyLink = groups.some((g) => g.items.length > 0);

  // 운영 환경에서 링크가 하나도 없으면 영역 자체를 숨긴다
  if (!hasAnyLink && !isDev) return null;

  const missing = weak.filter((e) => saju.elements.counts[e] === 0);

  return (
    <section aria-labelledby="lucky-title" className="space-y-3">
      <div>
        <h2 id="lucky-title" className="font-serif text-xl font-bold">
          개운 아이템 추천
        </h2>
        <p className="mt-1 text-[15px] leading-relaxed text-ink-soft">
          내 사주에 {missing.length > 0 ? "없는" : "부족한"} <b className="text-ink">{weak.join("·")}</b> 기운을 생활 속에서
          채워 보세요.
        </p>
        {/* 쿠팡 파트너스 고지: 링크보다 먼저, 잘 보이는 위치에 표시 */}
        {hasAnyLink && (
          <p className="mt-2 rounded-lg bg-stone-100 px-3 py-2 text-xs leading-relaxed text-ink-soft">{COUPANG_DISCLOSURE}</p>
        )}
      </div>

      {groups.map(({ element, guide, items }) => {
        const s = ELEMENT_STYLE[element];
        return (
          <div key={element} className="rounded-2xl border border-line bg-white p-4">
            <div className="flex items-center gap-3">
              <span
                className={`flex size-11 shrink-0 items-center justify-center rounded-xl font-serif text-xl font-bold ${s.bg} ${s.text}`}
              >
                {s.hanja}
              </span>
              <div className="min-w-0">
                <p className="font-bold">{element}({s.hanja}) 기운 채우기</p>
                <p className="text-xs text-ink-soft">
                  행운의 색 {guide.color} · 방향 {guide.direction}
                </p>
              </div>
            </div>
            <p className="mt-3 text-[15px] leading-relaxed text-ink">{guide.tip}</p>

            {items.length > 0 ? (
              <ul className="mt-3 space-y-2">
                {items.map((item) => (
                  <li key={item.name}>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="sponsored noopener noreferrer"
                      className="flex min-h-16 items-center gap-3 rounded-xl border border-line bg-paper p-2 pr-3 transition hover:border-seal/40 active:scale-[0.99]"
                    >
                      {item.imageUrl ? (
                        // 쿠팡 상품 이미지는 외부 CDN이라 next/image 원격 설정 없이 일반 img로 표시한다
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.imageUrl}
                          alt=""
                          loading="lazy"
                          className="size-14 shrink-0 rounded-lg bg-white object-cover"
                        />
                      ) : (
                        <span className={`flex size-14 shrink-0 items-center justify-center rounded-lg ${s.bg} ${s.text} opacity-80`}>
                          <span className="font-serif text-lg">{s.hanja}</span>
                        </span>
                      )}
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[15px] font-semibold text-ink">{item.name}</span>
                        <span className="block truncate text-xs text-ink-soft">{item.reason}</span>
                      </span>
                      <span className="shrink-0 text-xs font-semibold text-seal">보러가기 ›</span>
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              isDev && (
                <p className="mt-3 rounded-lg border border-dashed border-seal/40 bg-seal/5 px-3 py-2 text-xs text-seal">
                  [개발 모드 안내] lib/luckyItems.ts의 &apos;{element}&apos; 아이템에 쿠팡 파트너스 링크(url)를 넣으면 여기에 상품이
                  표시됩니다. 운영 화면에서는 이 안내가 보이지 않습니다.
                </p>
              )
            )}
          </div>
        );
      })}

    </section>
  );
}
