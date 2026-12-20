# CLAUDE.md — 사주 리포트 서비스 개발 규칙

이 파일은 Claude Code가 이 저장소에서 작업할 때 항상 따라야 하는 규칙이다.
서비스 기획은 [PRD.md](./PRD.md)를 기준으로 한다. 기획과 규칙이 충돌하면 작업을 멈추고 사용자에게 묻는다.

---

## 1. 프로젝트 개요

- 생년월일시·성별을 입력받아 **정확한 만세력(사주팔자)**을 계산하고, **AI가 맞춤형 사주 리포트**를 생성하는 **모바일 웹 서비스**.
- 핵심 원칙: **계산은 코드가, 해석은 AI가.** AI는 간지를 계산·추정하지 않는다.

## 2. 기술 스택

| 영역 | 사용 기술 |
|---|---|
| 프레임워크 | Next.js (App Router) + TypeScript (strict) |
| 스타일 | Tailwind CSS |
| 만세력 | `lunar-javascript` |
| 회원 DB | Upstash Redis (`@upstash/redis`) |
| AI | Anthropic Claude API (`@anthropic-ai/sdk`) — 기본 모델 `claude-haiku-5-5` (최신 경량 모델) |
| 테스트 | Vitest |
| 패키지 매니저 | npm |

- 새 라이브러리를 추가하기 전에 사용자에게 먼저 확인한다.
- AI 모델 ID는 코드에 흩어 쓰지 않고 `lib/ai/config.ts`의 상수 한 곳에서만 관리한다.

> 이 프로젝트의 Next.js는 16.x다. 학습 데이터와 API가 다를 수 있으니 `AGENTS.md`의 안내대로
> `node_modules/next/dist/docs/`의 문서를 먼저 확인한다. (`next.config.ts`에 `cacheComponents`가 켜져 있다)

## 3. 폴더 구조

```
app/
  page.tsx                 # 입력 화면
  result/page.tsx          # 결과(원국표 + 리포트) 화면
  pay/success, pay/fail    # 토스 결제 리다이렉트 화면
  terms, privacy, refund   # 약관·개인정보·환불 (실결제 심사용, 문구는 템플릿)
  api/
    saju/route.ts          # 만세력 계산 API
    report/route.ts        # AI 리포트 생성 API (스트리밍, tier=free|paid)
    gunghap/route.ts       # 궁합 계산 API, gunghap/report: AI 궁합 풀이 (스트리밍)
    pay/order/route.ts     # 서명된 주문번호 발급
    auth/kakao/login, auth/kakao/callback, auth/logout  # 카카오 로그인 (직접 구현한 OAuth + 서명 세션 쿠키)
    account/...            # 로그인 상태·내 사주 저장(암호화)·열람권 보관·회원 탈퇴
    pay/confirm/route.ts   # 금액·주문 검증 → 토스 승인 → 열람권 발급
components/                # UI 컴포넌트 (클라이언트/서버 구분 명확히)
lib/
  clientStore.ts           # 브라우저 저장소 (입력·리포트 캐시: sessionStorage, 열람권: localStorage)
  site.ts                  # 사업자 정보 (푸터 표시)
  today/                   # 오늘의 운세 (일진·띠별·내 맞춤, 현재 시각은 인자로 받음) — 순수 함수
  auth/                    # 카카오 OAuth·세션 쿠키·요청 헬퍼 — 서버 전용
  db/                      # Upstash Redis(KvStore)·AES-256-GCM 암호화 — 서버 전용
  account/                 # 회원 데이터 저장소 — 서버 전용
  accountClient.ts         # 계정 API 호출 (클라이언트)
  share.ts                 # 결과 공유 링크 (요약만 담음: 일주·강한 오행 / 궁합 점수)
  og/                      # 공유 미리보기 이미지(OG) 카드·한글 폰트 — 서버 전용
  prices.ts                # 상세 리포트 가격 (사주·궁합) — 가격은 여기서만 바꾼다
  paySubject.ts            # 결제 대상(사주 1인 / 궁합 2인) 검증·정규화
  gunghap/                 # 궁합 계산 (일간·일지·띠 합충, 오행 보완, 점수) — 순수 함수
  saju/                    # 만세력 계산 — 순수 함수만
    constants.ts           # 천간·지지·오행 표, 십신 계산, 출생지 경도
    correctTime.ts         # 표준시 변천·서머타임·경도(지방평균시) 보정
    calculate.ts           # 팔자·오행·십신·대운
    canonical.ts           # 같은 사주 판별용 입력 정규화 (이름 제외)
    validate.ts            # 입력 검증 (클라이언트·서버 공용)
    types.ts
  ai/                      # AI 호출 — 서버 전용
    config.ts              # 모델 ID, max_tokens 등 상수
    prompts.ts             # 등급별 시스템 프롬프트
    report.ts              # Claude API 호출
  pay/                     # 결제 — 서버 전용
    config.ts              # 가격, 환경변수
    token.ts               # 주문번호·열람권 HMAC 서명/검증
    toss.ts                # 토스 승인·조회 API
types/lunar-javascript.d.ts  # 라이브러리 타입 선언
tests/                     # Vitest 테스트 (saju 골든 테스트 포함)
```

## 4. 보안 규칙 (필수)

1. **모든 API 키·시크릿은 `.env.local`에만 보관한다.** 코드, 주석, 테스트, 문서, 커밋에 키 값을 절대 쓰지 않는다.
2. `.env.local`은 반드시 `.gitignore`에 포함한다. 필요한 변수 이름은 값 없이 `.env.example`에만 적는다.
3. **외부 API(Claude 등)는 서버의 Route Handler(`app/api/**/route.ts`)에서만 호출한다.**
   - 클라이언트 컴포넌트(`"use client"`)에서 `@anthropic-ai/sdk`를 import하지 않는다.
   - `lib/ai/*`, `lib/pay/*` 파일 맨 위에 `import "server-only";`를 넣어 클라이언트 번들 유입을 막는다.
   - 환경변수에 `NEXT_PUBLIC_` 접두사를 붙여 키를 노출하지 않는다. 토스 클라이언트 키처럼 공개용 키도 서버가 API 응답으로 내려준다.
4. Route Handler는 입력값을 반드시 검증한다(날짜 범위, 시간 형식, 성별 값 등). 잘못된 입력은 400으로 응답한다.
5. 에러 응답에 스택 트레이스, 키, 내부 프롬프트를 담지 않는다.
6. 사용자의 생년월일시는 개인정보로 취급한다. 서버 로그에 원문을 남기지 않는다.
7. 로그인·회원 데이터: `lib/auth/*`, `lib/db/*`, `lib/account/*`, `lib/crypto/*`도 `import "server-only";`로 시작한다. 생년월일은 회원이 저장에 동의했을 때만 `lib/db/encrypt.ts`로 암호화해 저장하고 평문으로 저장·로그하지 않는다. 카카오 액세스 토큰은 저장하지 않는다. 세션 쿠키에는 회원번호·만료 시각만 담는다. 계정 변경 API는 같은 출처(Origin) 요청만 받는다.
8. 공유 링크·URL에는 생년월일·이름·사주 8글자를 넣지 않는다 (8글자로 생년월일을 역산할 수 있음). 요약만 담는다 (`lib/share.ts`).

## 5. 만세력 계산 규칙

- `lib/saju/`는 **외부 I/O가 없는 순수 함수**로만 작성한다(네트워크·DB·`Date.now()` 직접 호출 금지; 현재 시각이 필요하면 인자로 받는다).
- 반드시 반영할 사항:
  - **년주는 입춘 기준**, **월주는 절입 시각 기준**
  - **한국 서머타임**(1948~1951, 1955~1960, 1987~1988)과 **표준시 변경**(1954~1961년 UTC+8:30)은
    `Intl`의 `Asia/Seoul` 시간대 데이터로 UTC 순간을 구해 반영한다 (`correctTime.ts`). 표를 직접 하드코딩하지 않는다.
  - **경도 보정(지방평균시)**: 일주·시주는 `UTC + 경도 × 4분`으로 판단한다 (서울 ≈ UTC+8:28)
  - **절기는 실제 순간 기준**: `lunar-javascript`는 절기를 UTC+8 기준으로 계산하므로, 년주·월주는
    같은 순간의 UTC+8 시각을 넘겨 구한다. 일주·시주와 년주·월주를 서로 다른 시각으로 계산하는 것이 의도된 설계다.
  - **음력 입력·윤달** 지원
  - **자시 처리**: 야자시/조자시 옵션
  - **출생 시간 모름**: 시주를 `null`로 두고 삼주로 처리
- 결과에는 한자와 한글 표기를 함께 담는다(예: `{ hanja: "甲子", hangul: "갑자" }`).
- `lib/saju/`를 수정하면 **반드시 `npm test`를 통과시킨 뒤 커밋**한다.
- 골든 테스트의 정답값은 **사용자가 외부 만세력으로 검증한 값**만 사용한다. Claude가 임의로 정답값을 만들어 넣지 않는다. 검증되지 않은 케이스는 `it.todo`로 남긴다.

## 6. AI 리포트 규칙

- AI에는 **계산 결과 JSON만** 전달한다. 원본 생년월일시를 AI에 보내지 않는다.
- 시스템 프롬프트는 `lib/ai/prompts.ts`에서만 관리하며 다음을 지시한다:
  - 제공된 JSON에 없는 간지·신살을 지어내지 않는다.
  - 의료·법률·투자에 대한 단정적 조언, 공포를 조장하는 예언을 하지 않는다.
  - 각 섹션은 "근거 → 해석 → 조언" 순서로 작성한다.
- 응답은 스트리밍으로 전달한다.
- 비용 제어: `max_tokens` 상한을 설정한다. 같은 사주에 대한 재요청은 캐싱으로 처리한다(캐싱 도입 시점은 PRD 따름).

## 6-1. 결제 규칙

- 가격은 `lib/prices.ts`의 `PRODUCTS` 한 곳에서만 관리한다(사주·궁합). 화면 문구도 이 값을 쓰고, 다른 파일에 금액을 직접 쓰지 않는다.
- 결제 승인 시 서버가 그 상품의 `PRODUCTS` 가격과 대조한다. 클라이언트·리다이렉트 URL의 금액은 대조용으로만 쓴다.
- 주문번호·열람권은 결제 대상(`lib/paySubject.ts`: 한 사람 사주 또는 두 사람 궁합)에 묶는다. 사주 열람권으로 궁합을, 궁합 열람권으로 사주를 열 수 없어야 한다.
- 결제 승인 전에 **금액 일치**와 **주문번호 서명이 해당 사주 입력과 일치하는지**를 반드시 확인한다.
- 유료 섹션은 `/api/report`·`/api/gunghap/report`가 **열람권 서명·만료·사주 일치**를 검증한 뒤에만 생성한다. 클라이언트 상태만으로 잠금을 풀지 않는다.
- 결제 로직을 바꾸면 `tests/pay.test.ts`를 함께 갱신하고 통과시킨다. 테스트에서 토스 API는 `fetch` 모킹으로만 다룬다.

## 7. UI 규칙 (모바일 우선)

- **모든 화면은 모바일 기준으로 설계한다. 콘텐츠 컨테이너는 최대 너비 480px, 가로 중앙 정렬.**
  - 루트 레이아웃에 공통 래퍼 적용: `mx-auto w-full max-w-[480px] min-h-dvh px-4`
  - 데스크톱에서도 480px 컬럼만 보이고 바깥은 배경색으로 채운다.
- 터치 영역은 최소 44×44px, 본문 폰트는 최소 16px(iOS 입력 확대 방지).
- 오행 색상은 Tailwind 테마에 토큰으로 정의해 일관되게 사용한다: 목(초록), 화(빨강), 토(노랑/황토), 금(흰색/회색), 수(검정/남색).
- 결과 화면에는 "재미와 참고용"이라는 면책 문구를 항상 표시한다.
- 접근성: 폼 요소에 `label` 연결, 색상만으로 정보를 전달하지 않는다(오행은 글자도 함께 표기).

## 8. 코드 스타일

- TypeScript `strict: true`, `any` 사용 금지(불가피하면 사유를 주석으로 남긴다).
- 기본은 서버 컴포넌트, 상호작용이 필요한 곳만 `"use client"`.
- 파일·컴포넌트 이름: 컴포넌트는 PascalCase, 그 외는 camelCase.
- 사용자에게 보이는 문구는 한국어로 쓴다.

## 9. 작업 방식

- 큰 기능은 먼저 계획을 제시하고 사용자 확인 후 구현한다.
- 작업 단위를 작게 나누고, 단위마다 `npm run lint`, `npm run typecheck`(tsc --noEmit), `npm test`를 통과시킨다.
- 커밋은 사용자가 요청할 때만 한다. 커밋 메시지는 한국어로 간결하게 쓴다.
- PRD에 없는 기능을 임의로 추가하지 않는다.

## 10. 주요 명령어

```bash
npm run dev        # 개발 서버
npm run build      # 프로덕션 빌드
npm run lint       # ESLint
npm run typecheck  # 라우트 타입 생성(next typegen) + 타입 검사
npm test           # Vitest
```
