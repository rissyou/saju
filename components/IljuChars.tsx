import type { Ilju } from "@/lib/ilju";
import { ELEMENT_STYLE } from "./elementStyles";

/** 일주 두 글자(천간 위, 지지 아래)를 오행 색으로 표시 */
export default function IljuChars({ ilju, size = "lg" }: { ilju: Ilju; size?: "sm" | "lg" }) {
  const box = size === "lg" ? "size-20 text-4xl" : "size-11 text-xl";
  const cells = [
    { hanja: ilju.stem.hanja, element: ilju.stem.element },
    { hanja: ilju.branch.hanja, element: ilju.branch.element },
  ];
  return (
    <span className="inline-flex flex-col gap-1" aria-hidden>
      {cells.map((c, i) => {
        const s = ELEMENT_STYLE[c.element];
        return (
          <span key={i} className={`flex items-center justify-center rounded-xl font-serif font-bold ${box} ${s.bg} ${s.text}`}>
            {c.hanja}
          </span>
        );
      })}
    </span>
  );
}
