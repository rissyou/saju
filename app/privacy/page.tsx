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
          <li>궁합 이용 시 상대방의 같은 항목: 궁합 계산과 풀이 제공 (본인 정보와 동일하게 저장하지 않음)</li>
          <li>카카오 로그인 이용 시: 카카오 회원번호, 닉네임 — 회원 식별과 로그인 유지</li>
          <li>
            회원이 &lsquo;내 사주 저장&rsquo;에 동의한 경우: 생년월일, 출생 시각, 성별, 출생 지역, 이름 — 다른 기기에서 내 사주·오늘의 운세
            불러오기. 암호화(AES-256-GCM)해 저장합니다.
          </li>
          <li>회원의 상세 리포트 열람권: 다른 기기에서 결제한 리포트 열람</li>
          <li>결제 정보(주문번호, 결제 금액, 결제 일시): 결제 처리와 환불 응대. 카드번호 등 결제 수단 정보는 토스페이먼츠가 처리하며 저희는 보관하지 않습니다.</li>
        </ul>
      </section>
      <section>
        <h2>2. 보관 기간</h2>
        <p>
          로그인하지 않고 입력한 사주 정보는 서버에 저장하지 않으며, 풀이 생성 즉시 처리가 끝납니다. 입력값과 결과는 이용자 브라우저에만
          임시로 보관됩니다. 회원이 저장에 동의한 사주 정보와 회원 정보는 저장 삭제 또는 회원 탈퇴 시 즉시 삭제합니다. 결제 기록은
          「전자상거래법」에 따라 5년간 보관합니다.
        </p>
      </section>
      <section>
        <h2>3. 처리 위탁 및 국외 이전</h2>
        <ul>
          <li>토스페이먼츠(주): 결제 처리</li>
          <li>Anthropic PBC (미국): AI 풀이 생성. 생년월일 원문과 이름은 전송하지 않고, 계산된 사주팔자·오행 정보만 전송합니다.</li>
          <li>Vercel Inc. (미국): 웹사이트 호스팅</li>
          <li>(주)카카오: 카카오 로그인 (회원번호·닉네임 제공)</li>
          <li>Upstash, Inc.: 회원 데이터 저장 (저장되는 생년월일은 암호문)</li>
        </ul>
      </section>
      <section>
        <h2>4. 광고와 쿠키</h2>
        <ul>
          <li>
            이 사이트는 Google 애드센스 광고를 게재합니다. Google 등 제3자 광고 사업자는 쿠키를 사용해 이용자의 이 사이트 및 다른 사이트
            방문 기록을 바탕으로 광고를 표시할 수 있습니다.
          </li>
          <li>
            맞춤 광고는{" "}
            <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer" className="underline">
              Google 광고 설정
            </a>
            에서 끌 수 있습니다.
          </li>
          <li>로그인 유지를 위해 서명된 세션 쿠키(saju_session, 30일)를 사용합니다. 로그아웃하면 삭제됩니다.</li>
          <li>개운 아이템의 쿠팡 링크는 쿠팡 파트너스 제휴 링크로, 구매 시 일정액의 수수료를 받을 수 있습니다.</li>
        </ul>
      </section>
      <section>
        <h2>5. 문의</h2>
        <p>개인정보 관련 문의: {BUSINESS.email}</p>
      </section>
    </PolicyPage>
  );
}
