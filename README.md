# AI 사주 리포트

생년월일시를 입력하면 절기·서머타임·경도 보정을 반영한 만세력을 계산하고, Claude가 맞춤 사주 풀이를 스트리밍으로 보여 주는 모바일 웹 서비스입니다.

- 무료: 사주 원국표, 오행 분포, 대운, AI 풀이(총운·성격)
- 유료(3,900원, 토스페이먼츠): 재물운·연애운·직업과 적성·개운법

개발 규칙은 [CLAUDE.md](./CLAUDE.md), 기획은 [PRD.md](./PRD.md)를 참고하세요.

## 로컬 실행

```bash
npm install
cp .env.example .env.local   # 값 채우기 (아래 환경변수 표)
npm run dev                  # http://localhost:3000
```

| 명령 | 설명 |
|---|---|
| `npm test` | Vitest (만세력·결제 서명·프롬프트) |
| `npm run typecheck` | 라우트 타입 생성 + 타입 검사 |
| `npm run lint` | ESLint |
| `npm run build` | 프로덕션 빌드 |

## 환경변수

| 이름 | 설명 | 어디서 |
|---|---|---|
| `ANTHROPIC_API_KEY` | Claude API 키 (서버 전용) | [Anthropic Console](https://platform.claude.com) |
| `TOSS_CLIENT_KEY` | 결제위젯 연동 **클라이언트 키** (`test_gck_` / `live_gck_`) | [토스페이먼츠 개발자센터 > API 키](https://developers.tosspayments.com/my/api-keys) |
| `TOSS_SECRET_KEY` | 결제위젯 연동 **시크릿 키** (`test_gsk_` / `live_gsk_`, 서버 전용) | 위와 같음 |
| `PAYMENT_SIGNING_SECRET` | 주문번호·열람권 서명용 32자 이상 무작위 문자열 (서버 전용) | `node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"` |

> 토스 키는 "API 개별 연동 키"(`test_ck_`)가 아니라 **"결제위젯 연동 키"**(`test_gck_`)를 써야 합니다.
> `PAYMENT_SIGNING_SECRET`을 바꾸면 이미 발급된 열람권이 모두 무효가 되니 한 번 정하면 유지하세요.

## 결제 구조 (DB 없음)

```
[결과 화면] 3,900원 결제 버튼
  → POST /api/pay/order    : 사주 입력에 묶인 서명된 주문번호 발급
  → 토스 결제위젯 결제
  → /pay/success           : POST /api/pay/confirm
       ① 금액 = 서버 가격(3,900원) 확인  ② 주문번호 서명이 이 사주 입력과 일치하는지 확인
       ③ 토스 승인 API 호출 (이미 승인된 건은 결제 조회로 재확인)  ④ 30일 열람권(서명 토큰) 발급
  → /result                : POST /api/report (tier=paid, 열람권 검증 후 유료 섹션 생성)
```

- 결제 내역·환불은 토스페이먼츠 상점관리자에서 확인·처리합니다.
- 현재는 결제를 환불해도 이미 발급된 열람권은 만료(30일) 전까지 유효합니다. 주문 DB를 도입하면 막을 수 있습니다.

## Vercel 배포

1. **GitHub 저장소 연결**: [vercel.com/new](https://vercel.com/new) → 이 저장소 Import (Framework: Next.js 자동 인식, 설정 변경 불필요)
2. **환경변수 입력**: Project Settings → Environment Variables 에 위 표의 4개를 입력
   - 처음에는 토스 **테스트 키**로 배포해 결제 흐름을 확인합니다.
3. **Deploy** → 이후 `main`에 푸시할 때마다 자동 배포, PR마다 미리보기 URL 생성
4. **도메인 연결**(선택): Project Settings → Domains

설정 파일:
- `vercel.json`: 서버 함수 리전을 서울(`icn1`)로 지정
- `app/api/report/route.ts`의 `maxDuration = 60`: AI 스트리밍이 중간에 끊기지 않도록 함수 실행 시간 상한 설정

## 실결제 전환 체크리스트

- [ ] 사업자등록, 통신판매업 신고
- [ ] `lib/site.ts`의 사업자 정보 `[입력 필요]` 값 채우기 (사이트 하단에 표시됨)
- [ ] `/terms`, `/privacy`, `/refund` 템플릿 문구 검토·수정, 시행일 입력
- [ ] 토스페이먼츠 전자결제 계약·심사 통과 후 Vercel 환경변수를 **라이브 키**(`live_gck_`, `live_gsk_`)로 교체 후 재배포
- [ ] 실제 카드로 소액 결제 → 열람 → 상점관리자에서 취소까지 한 번 확인
