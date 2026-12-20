import Link from "next/link";
import { BUSINESS, contactText } from "@/lib/site";

export default function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-line py-6 text-[11px] leading-relaxed text-ink-soft">
      <nav className="mb-3 flex gap-4 text-xs font-semibold text-ink">
        <Link href="/terms" className="py-2">
          이용약관
        </Link>
        <Link href="/privacy" className="py-2">
          개인정보처리방침
        </Link>
        <Link href="/refund" className="py-2">
          환불정책
        </Link>
      </nav>
      <p>
        상호 {BUSINESS.companyName} · 대표 {BUSINESS.ceo}
        <br />
        사업자등록번호 {BUSINESS.businessNumber} · 통신판매업 {BUSINESS.mailOrderNumber ?? "신고 준비 중"}
        <br />
        {BUSINESS.address}
        <br />
        고객센터 {contactText()}
      </p>
    </footer>
  );
}
