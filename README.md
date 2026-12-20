# AI 사주 리포트

생년월일시를 입력하면 절기·서머타임·경도 보정을 반영한 만세력을 계산하고, Claude가 맞춤 사주 풀이를 스트리밍으로 보여 주는 모바일 웹 서비스입니다.

- 무료: 사주 원국표, 오행 분포, 대운, AI 풀이(총운·성격)
- 유료(9,900원, 토스페이먼츠): 재물운·연애운·직업과 적성·개운법
- 궁합(`/gunghap`): 두 사람의 합충·오행 보완 점수와 무료 AI 총평, 유료(9,900원) 상세 궁합 풀이
- 개운 아이템 추천(쿠팡 파트너스): 부족한 오행을 채우는 생활 팁과 상품 링크
- 구글 애드센스 배너: 결과 화면 2곳 (대운 아래, 맨 아래), 일주 페이지 1곳
- 오늘의 운세(`/today`): 오늘의 일진과 12띠별 운세, 사주를 입력한 사람은 내 맞춤 운세. 문장은 `lib/today/text.ts`에서 수정합니다 (AI 호출 없음).
- 카카오 로그인(선택): 내 사주 저장(암호화), 다른 기기에서 결제 리포트 열람, 오늘의 운세 자동 표시
- 결과 공유: 휴대폰 공유창(카카오톡 등)·링크 복사. 공유 링크(`/share/saju/gyeong-jin/metal`, `/share/gunghap/87`)에는 요약만 담기고 생년월일·이름은 담기지 않습니다. 카카오톡 미리보기 이미지는 자동 생성됩니다.
- SEO: 60일주 소개 페이지(`/ilju/gap-ja` …), 2027 띠별 신년운세(`/sinnyeon/2027/rat` …), `sitemap.xml`, `robots.txt`

## 자동 배포 (GitHub Actions)

`main`에 푸시하면 `.github/workflows/deploy.yml`이 테스트·린트·타입 검사를 통과한 경우에만 Vercel 프로덕션에 배포합니다.
처음 한 번만 GitHub 저장소 > Settings > Secrets and variables > Actions 에 `VERCEL_TOKEN`을 등록하세요
([Vercel 토큰 발급](https://vercel.com/account/tokens)). 수동 실행은 Actions 탭 > Deploy > Run workflow.

## 카카오 로그인 켜기 (선택)

환경변수가 모두 설정되어야 로그인 버튼이 나타납니다. 하나라도 비어 있으면 로그인 없이 지금처럼 동작합니다.

1. [카카오 개발자](https://developers.kakao.com)에서 애플리케이션 만들기
2. 앱 키의 **REST API 키** → `KAKAO_REST_API_KEY`
3. 카카오 로그인 > **활성화 ON**, **Redirect URI** 등록
   - 로컬: `http://localhost:3000/api/auth/kakao/callback`
   - 배포: `https://내도메인/api/auth/kakao/callback` (Vercel 기본 주소도 쓰면 함께 등록)
4. 카카오 로그인 > 보안 > **Client Secret** 코드 → `KAKAO_CLIENT_SECRET`
5. 동의항목에서 **닉네임** 설정 (선택 동의로도 충분)
6. (선택) 회원 탈퇴 시 연결 끊기용 **Admin 키** → `KAKAO_ADMIN_KEY`
7. Vercel > Storage > **Upstash for Redis** 생성 후 프로젝트에 연결 (리전은 한국과 가까운 곳 권장) — Redis 주소·토큰 환경변수가 자동으로 들어갑니다. 로컬에서는 같은 값을 `.env.local`에 넣으세요.
8. `SESSION_SECRET`, `DATA_ENCRYPTION_KEY` 생성 (`.env.example`의 명령 참고). **DATA_ENCRYPTION_KEY를 잃어버리면 저장된 사주를 복호화할 수 없습니다.**

## 가격 바꾸기

`lib/prices.ts`의 숫자만 고치고 커밋·푸시하면 됩니다 (Vercel이 자동 재배포). 결제 버튼·환불 정책 문구와 서버의 금액 검증이 모두 이 값을 따릅니다. 이미 결제한 사람의 열람권은 가격을 바꿔도 그대로 유효합니다.

## SEO 설정

- 신년운세 본문은 `lib/sinnyeon/y2027.ts`에서 수정합니다. 띠와 그해의 합·충·형·파·해·원진·삼재는 `lib/sinnyeon/relations.ts`가 계산합니다. 2028년판은 같은 형식의 본문 파일을 추가하면 됩니다.
- 일주 본문은 `lib/ilju/text.ts`에서 수정합니다. 지장간·십신·12운성 등은 만세력 표에서 자동 계산됩니다.
- 도메인을 연결하면 Vercel 환경변수에 `SITE_URL=https://내도메인.com`을 넣어 주세요. 사이트맵·canonical 주소에 쓰입니다. (없으면 Vercel 기본 주소 사용)
- 배포 후 [Google Search Console](https://search.google.com/search-console)과 [네이버 서치어드바이저](https://searchadvisor.naver.com)에 사이트를 등록하고 `/sitemap.xml`을 제출하세요.

## 쿠팡 파트너스 링크 넣기

`lib/luckyItems.ts` 한 파일만 수정하면 됩니다.

1. [쿠팡 파트너스](https://partners.coupang.com)에서 상품 또는 검색 결과 링크를 생성합니다.
2. 오행(목·화·토·금·수)별 아이템의 `url`에 생성된 링크(`https://link.coupang.com/a/...`)를 붙여 넣습니다. 상품 이름·설명도 자유롭게 바꿀 수 있습니다.
3. (선택) `imageUrl`에 상품 이미지 주소를 넣으면 썸네일이 표시됩니다.

- `url`이 비어 있는 아이템은 배포 화면에 나오지 않습니다. 링크가 하나도 없으면 영역 전체가 숨겨집니다. 개발 서버에서는 빈 칸 안내가 보입니다.
- 쿠팡 파트너스 필수 고지 문구는 링크보다 위에 자동으로 표시됩니다.
- 쿠팡 도메인이 아닌 링크를 넣으면 `npm test`가 실패하도록 해 두었습니다.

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
[결과 화면] 9,900원 결제 버튼 (사주·궁합 공통 흐름)
  → POST /api/pay/order    : 사주 입력에 묶인 서명된 주문번호 발급
  → 토스 결제위젯 결제
  → /pay/success           : POST /api/pay/confirm
       ① 금액 = 그 상품의 서버 가격(lib/prices.ts) 확인  ② 주문번호 서명이 이 사주(궁합은 두 사람) 입력과 일치하는지 확인
       ③ 토스 승인 API 호출 (이미 승인된 건은 결제 조회로 재확인)  ④ 30일 열람권(서명 토큰) 발급
  → /result                : POST /api/report (tier=paid, 열람권 검증 후 유료 섹션 생성)
```

- 결제 내역·환불은 토스페이먼츠 상점관리자에서 확인·처리합니다.
- 현재는 결제를 환불해도 이미 발급된 열람권은 만료(30일) 전까지 유효합니다. 주문 DB를 도입하면 막을 수 있습니다.

## 구글 애드센스 켜기

`lib/ads.ts` 한 파일만 수정하면 됩니다.

1. 사이트를 **실제 도메인으로 배포**한 뒤 애드센스에 사이트를 등록하고 승인을 받습니다. (Vercel 기본 주소 `*.vercel.app`은 승인이 어렵습니다)
2. 게시자 ID(`ca-pub-...`)를 `ADSENSE_CLIENT`에 넣습니다. 그러면 광고 스크립트와 `/ads.txt`가 자동으로 켜집니다.
3. 애드센스에서 디스플레이 광고 단위 2개를 만들고, 각 `data-ad-slot` 숫자를 `AD_SLOTS.resultMiddle`, `AD_SLOTS.resultBottom`에 넣습니다.

- 값이 비어 있으면 배포 화면에는 광고 자리도 스크립트도 나오지 않습니다. 개발 서버에서는 회색 자리 표시가 보입니다.
- 광고에는 "광고" 라벨을 붙였고, 결제 버튼과 떨어진 위치에 두었습니다. (애드센스 정책: 콘텐츠와 혼동·실수 클릭 유도 금지)
- 개인정보처리방침에 광고 쿠키 안내를 추가했습니다.
- 형식이 틀린 ID를 넣으면 `npm test`가 실패합니다.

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
