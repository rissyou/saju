import type { Metadata } from "next";
import { UNLOCK_DAYS, priceLabel } from "@/lib/prices";
import PolicyPage from "@/components/PolicyPage";
import { BUSINESS } from "@/lib/site";

export const metadata: Metadata = { title: "환불정책 — AI 사주 리포트" };

// TODO(출시 전 필수): 실제 운영 방침에 맞게 검토·수정 (전자상거래법 제17조 청약철회 관련)
export default function RefundPage() {
  return (
    <PolicyPage title="환불정책">
      <section>
        <h2>1. 상품 안내</h2>
        <p>상세 리포트(사주 {priceLabel("saju")}, 궁합 {priceLabel("gunghap")})는 결제 즉시 AI가 생성해 화면으로 제공하는 디지털 콘텐츠입니다.</p>
        <p>이용 기간(서비스 제공 기간): 결제일로부터 {UNLOCK_DAYS}일 동안 같은 리포트를 다시 열람할 수 있으며, 기간이 지나면 열람이 종료됩니다.</p>
      </section>
      <section>
        <h2>2. 환불이 가능한 경우</h2>
        <ul>
          <li>결제 후 시스템 오류로 리포트가 생성·제공되지 않은 경우: 전액 환불</li>
          <li>같은 사주에 대해 중복 결제된 경우: 중복 결제분 전액 환불</li>
        </ul>
      </section>
      <section>
        <h2>3. 환불이 제한되는 경우</h2>
        <p>
          디지털 콘텐츠의 특성상, 리포트가 정상적으로 제공된 이후에는 「전자상거래 등에서의 소비자보호에 관한 법률」 제17조
          제2항에 따라 단순 변심에 의한 청약철회가 제한됩니다. 이 내용은 결제 화면에 미리 안내됩니다.
        </p>
      </section>
      <section>
        <h2>4. 환불 요청 방법</h2>
        <p>
          {BUSINESS.phone ? `${BUSINESS.email} 또는 ${BUSINESS.phone}` : BUSINESS.email}로 결제일시와 결제 금액을 알려 주시면 영업일 기준 3일 이내에 처리해 드립니다.
        </p>
      </section>
    </PolicyPage>
  );
}
