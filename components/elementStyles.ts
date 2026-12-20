import type { Element } from "@/lib/saju/types";

/** 오행별 배경·글자색. 색만으로 구분하지 않도록 화면에는 오행 글자도 함께 표시한다. */
export const ELEMENT_STYLE: Record<Element, { bg: string; text: string; bar: string; hanja: string }> = {
  목: { bg: "bg-wood", text: "text-white", bar: "bg-wood", hanja: "木" },
  화: { bg: "bg-fire", text: "text-white", bar: "bg-fire", hanja: "火" },
  토: { bg: "bg-earth", text: "text-night", bar: "bg-earth", hanja: "土" },
  금: { bg: "bg-metal", text: "text-night", bar: "bg-metal", hanja: "金" },
  수: { bg: "bg-water", text: "text-white", bar: "bg-water", hanja: "水" },
};
