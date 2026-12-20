import type { Metadata } from "next";
import PolicyPage from "@/components/PolicyPage";
import { BUSINESS } from "@/lib/site";

export const metadata: Metadata = { title: "이용약관 — AI 사주 리포트" };

// TODO(출시 전 필수): 실제 운영 방침에 맞게 검토·수정
export default function TermsPage() {
  return (
    <PolicyPage title="이용약관">
      <section>
        <h2>제1조 (목적)</h2>
        <p>
          이 약관은 {BUSINESS.companyName}(이하 &quot;회사&quot;)가 제공하는 {BUSINESS.serviceName} 서비스의 이용 조건과 절차를 정합니다.
        </p>
      </section>
      <section>
        <h2>제2조 (서비스 내용)</h2>
        <p>회사는 이용자가 입력한 출생 정보로 사주팔자를 계산하고, AI가 작성한 풀이를 무료 또는 유료로 제공합니다.</p>
      </section>
      <section>
        <h2>제3조 (서비스의 성격)</h2>
        <p>
          사주 풀이는 재미와 참고를 위한 콘텐츠이며, 의료·법률·투자 등 중요한 결정의 근거가 될 수 없습니다. AI가 생성한 내용에는 부정확한
          부분이 있을 수 있습니다.
        </p>
      </section>
      <section>
        <h2>제4조 (유료 서비스와 환불)</h2>
        <p>유료 상세 리포트의 가격, 결제, 환불에 관한 사항은 환불정책을 따릅니다.</p>
      </section>
    </PolicyPage>
  );
}
