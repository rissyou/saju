const ITEMS = [
  { icon: "☯", title: "정확한 만세력", desc: "입춘·절기·서머타임·경도 보정" },
  { icon: "🔒", title: "개인정보 보호", desc: "입력 정보 서버 미저장" },
  { icon: "🏛", title: "사업자 정보 공개", desc: "약관·환불 규정 안내" },
] as const;

/** 홈 신뢰 배지 3개 */
export default function TrustBadges() {
  return (
    <ul className="grid grid-cols-3 gap-2" aria-label="서비스 특징">
      {ITEMS.map((it) => (
        <li key={it.title} className="rounded-xl border border-line bg-card/70 px-2 py-3 text-center">
          <span aria-hidden className="text-lg">
            {it.icon}
          </span>
          <p className="mt-1 font-serif text-[13px] font-bold text-seal">{it.title}</p>
          <p className="mt-0.5 text-[11px] leading-snug text-ink-soft">{it.desc}</p>
        </li>
      ))}
    </ul>
  );
}
