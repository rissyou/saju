import type { Metadata } from "next";
import PolicyPage from "@/components/PolicyPage";
import { BUSINESS } from "@/lib/site";

export const metadata: Metadata = { title: "개인정보처리방침 — AI 사주 리포트" };

// TODO(출시 전 필수): 실제 처리 현황에 맞게 검토·수정
export default function PrivacyPage() {
  return (
    <PolicyPage title="개인정보처리방침">
      <section>
        <h2>1. 처리하는 정보와 목적</h2>
        <ul>
          <li>생년월일, 출생 시각, 성별, 출생 지역, 이름(선택): 사주 계산과 풀이 제공</li>
          <li>결제 정보(주문번호, 결제 금액, 결제 일시): 결제 처리와 환불 응대. 카드번호 등 결제 수단 정보는 토스페이먼츠가 처리하며 저희는 보관하지 않습니다.</li>
        </ul>
      </section>
      <section>
        <h2>2. 보관 기간</h2>
        <p>
          입력하신 생년월일 등 사주 정보는 서버에 저장하지 않으며, 풀이 생성 즉시 처리가 끝납니다. 입력값과 결과는 이용자 브라우저에만
          임시로 보관됩니다. 결제 기록은 「전자상거래법」에 따라 5년간 보관합니다.
        </p>
      </section>
      <section>
        <h2>3. 처리 위탁 및 국외 이전</h2>
        <ul>
          <li>토스페이먼츠(주): 결제 처리</li>
          <li>Anthropic PBC (미국): AI 풀이 생성. 생년월일 원문과 이름은 전송하지 않고, 계산된 사주팔자·오행 정보만 전송합니다.</li>
          <li>Vercel Inc. (미국): 웹사이트 호스팅</li>
        </ul>
      </section>
      <section>
        <h2>4. 문의</h2>
        <p>개인정보 관련 문의: {BUSINESS.email}</p>
      </section>
    </PolicyPage>
  );
}
