/** 장식용 반짝이는 별 무리. 부모에 relative가 있어야 한다. */
const STARS: { left: string; top: string; size: string; delay: string }[] = [
  { left: "6%", top: "6%", size: "10px", delay: "0s" },
  { left: "18%", top: "26%", size: "7px", delay: "1.2s" },
  { left: "30%", top: "4%", size: "8px", delay: "2.1s" },
  { left: "47%", top: "14%", size: "6px", delay: "0.6s" },
  { left: "64%", top: "3%", size: "9px", delay: "1.7s" },
  { left: "80%", top: "20%", size: "7px", delay: "2.6s" },
  { left: "92%", top: "8%", size: "11px", delay: "0.9s" },
  { left: "10%", top: "48%", size: "6px", delay: "2.3s" },
  { left: "88%", top: "44%", size: "8px", delay: "1.4s" },
  { left: "4%", top: "72%", size: "7px", delay: "0.3s" },
  { left: "94%", top: "70%", size: "6px", delay: "1.9s" },
];

export default function StarField() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {STARS.map((s) => (
        <span key={`${s.left}-${s.top}`} className="twinkle" style={{ left: s.left, top: s.top, fontSize: s.size, animationDelay: s.delay }}>
          ✦
        </span>
      ))}
    </div>
  );
}
