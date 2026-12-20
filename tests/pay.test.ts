import { afterEach, describe, expect, it, vi } from "vitest";
import { confirmPayment } from "@/lib/pay/toss";
import { createOrderId, inputHash, issueUnlockToken, verifyOrderId, verifyUnlockToken } from "@/lib/pay/token";
import type { BirthInput } from "@/lib/saju/types";

const SECRET = "test-secret-0123456789-abcdefghijklmnop";
const input: BirthInput = {
  gender: "F",
  calendar: "solar",
  isLeapMonth: false,
  year: 1992,
  month: 3,
  day: 8,
  hour: 7,
  minute: 20,
  birthPlace: "busan",
  ziHourRule: "jo",
};
const other: BirthInput = { ...input, day: 9 };

describe("주문번호", () => {
  const hash = inputHash(SECRET, input);

  it("토스 규칙(10~64자, 영문·숫자·-·_)을 지킨다", () => {
    const id = createOrderId(SECRET, hash);
    expect(id).toMatch(/^[A-Za-z0-9_-]{10,64}$/);
  });
  it("발급한 사주 입력으로만 검증된다", () => {
    const id = createOrderId(SECRET, hash);
    expect(verifyOrderId(SECRET, id, hash)).toBe(true);
    expect(verifyOrderId(SECRET, id, inputHash(SECRET, other))).toBe(false);
  });
  it("이름이 달라도 같은 사주면 같은 해시", () => {
    expect(inputHash(SECRET, { ...input, name: "홍길동" })).toBe(hash);
  });
  it("위조·다른 비밀값은 거부", () => {
    const id = createOrderId(SECRET, hash);
    expect(verifyOrderId(SECRET, id.slice(0, -1) + (id.endsWith("0") ? "1" : "0"), hash)).toBe(false);
    expect(verifyOrderId("another-secret-0123456789-abcdefghijk", id, hash)).toBe(false);
    expect(verifyOrderId(SECRET, "random-order-id", hash)).toBe(false);
  });
});

describe("열람권", () => {
  const hash = inputHash(SECRET, input);
  const now = 1_800_000_000_000;

  it("같은 사주·만료 전이면 유효", () => {
    const token = issueUnlockToken(SECRET, hash, "saju-order", now + 1000);
    expect(verifyUnlockToken(SECRET, token, hash, now)).toBe(true);
  });
  it("다른 사주에는 쓸 수 없다", () => {
    const token = issueUnlockToken(SECRET, hash, "saju-order", now + 1000);
    expect(verifyUnlockToken(SECRET, token, inputHash(SECRET, other), now)).toBe(false);
  });
  it("만료되면 무효", () => {
    const token = issueUnlockToken(SECRET, hash, "saju-order", now - 1);
    expect(verifyUnlockToken(SECRET, token, hash, now)).toBe(false);
  });
  it("payload를 바꾸면 무효", () => {
    const token = issueUnlockToken(SECRET, hash, "saju-order", now + 1000);
    const [, sig] = token.split(".");
    const forged = Buffer.from(JSON.stringify({ h: hash, o: "x", e: now + 10 ** 12 })).toString("base64url");
    expect(verifyUnlockToken(SECRET, `${forged}.${sig}`, hash, now)).toBe(false);
    expect(verifyUnlockToken(SECRET, "garbage", hash, now)).toBe(false);
  });
});

describe("토스 결제 승인", () => {
  const params = { paymentKey: "pk_test", orderId: "saju-abc", amount: 3900 };
  const json = (status: number, body: unknown) =>
    new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("시크릿 키 뒤에 콜론을 붙인 Basic 인증으로 승인 API를 호출한다", async () => {
    vi.stubEnv("TOSS_SECRET_KEY", "test_gsk_example");
    const fetchMock = vi.fn().mockResolvedValue(json(200, { status: "DONE", orderId: "saju-abc", totalAmount: 3900 }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(confirmPayment(params)).resolves.toEqual({ ok: true });
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("https://api.tosspayments.com/v1/payments/confirm");
    expect((init.headers as Record<string, string>).Authorization).toBe(
      `Basic ${Buffer.from("test_gsk_example:").toString("base64")}`,
    );
    expect(JSON.parse(init.body as string)).toEqual(params);
  });

  it("이미 승인된 결제면 조회 API로 확인한다", async () => {
    vi.stubEnv("TOSS_SECRET_KEY", "test_gsk_example");
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(json(400, { code: "ALREADY_PROCESSED_PAYMENT", message: "이미 처리된 결제 입니다." }))
      .mockResolvedValueOnce(json(200, { status: "DONE", orderId: "saju-abc", totalAmount: 3900 }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(confirmPayment(params)).resolves.toEqual({ ok: true });
    expect(fetchMock.mock.calls[1][0]).toBe("https://api.tosspayments.com/v1/payments/pk_test");
  });

  it("조회 결과가 취소된 결제면 실패", async () => {
    vi.stubEnv("TOSS_SECRET_KEY", "test_gsk_example");
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce(json(400, { code: "ALREADY_PROCESSED_PAYMENT" }))
        .mockResolvedValueOnce(json(200, { status: "CANCELED", orderId: "saju-abc", totalAmount: 3900 })),
    );
    const result = await confirmPayment(params);
    expect(result.ok).toBe(false);
  });

  it("승인 응답의 금액이 다르면 실패", async () => {
    vi.stubEnv("TOSS_SECRET_KEY", "test_gsk_example");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(json(200, { status: "DONE", orderId: "saju-abc", totalAmount: 100 })));
    expect((await confirmPayment(params)).ok).toBe(false);
  });

  it("토스 오류 코드는 그대로 전달", async () => {
    vi.stubEnv("TOSS_SECRET_KEY", "test_gsk_example");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(json(400, { code: "REJECT_CARD_COMPANY", message: "카드사 거절" })));
    expect(await confirmPayment(params)).toEqual({ ok: false, code: "REJECT_CARD_COMPANY", message: "카드사 거절" });
  });
});

describe("결제 대상 (사주·궁합)", async () => {
  const { subjectHash } = await import("@/lib/pay/token");
  const { parsePaySubject, subjectCanonical } = await import("@/lib/paySubject");
  const { canonicalInput, canonicalPair } = await import("@/lib/saju/canonical");
  const { PRODUCTS, priceLabel } = await import("@/lib/prices");
  const now = 1_800_000_000_000;

  it("가격은 한 곳(lib/prices.ts)에서 관리: 사주·궁합 9,900원", () => {
    expect(PRODUCTS.saju.price).toBe(9900);
    expect(PRODUCTS.gunghap.price).toBe(9900);
    expect(priceLabel("gunghap")).toBe("9,900원");
  });
  it("사주 해시는 기존 열람권과 같은 값 (이미 결제한 열람권 유지)", () => {
    expect(subjectHash(SECRET, canonicalInput(input))).toBe(inputHash(SECRET, input));
    expect(subjectCanonical({ product: "saju", input })).toBe(canonicalInput(input));
  });
  it("궁합은 두 사람 순서를 바꿔도 같은 대상", () => {
    expect(canonicalPair(input, other)).toBe(canonicalPair(other, input));
    expect(canonicalPair({ ...input, name: "가" }, other)).toBe(canonicalPair(input, other));
  });
  it("사주 열람권으로 궁합을, 궁합 열람권으로 사주를 열 수 없다", () => {
    const sajuHash = inputHash(SECRET, input);
    const pairHash = subjectHash(SECRET, canonicalPair(input, other));
    expect(pairHash).not.toBe(sajuHash);
    const sajuToken = issueUnlockToken(SECRET, sajuHash, "o", now + 1000);
    const pairToken = issueUnlockToken(SECRET, pairHash, "o", now + 1000);
    expect(verifyUnlockToken(SECRET, sajuToken, pairHash, now)).toBe(false);
    expect(verifyUnlockToken(SECRET, pairToken, sajuHash, now)).toBe(false);
    expect(verifyUnlockToken(SECRET, pairToken, subjectHash(SECRET, canonicalPair(other, input)), now)).toBe(true);
  });
  it("같은 사람 짝(A,A)도 한 사람 사주와 구분된다", () => {
    expect(subjectHash(SECRET, canonicalPair(input, input))).not.toBe(inputHash(SECRET, input));
  });
  it("결제 대상 검증", () => {
    expect(parsePaySubject({ product: "saju", input }).ok).toBe(true);
    expect(parsePaySubject({ product: "gunghap", inputs: [input, other] }).ok).toBe(true);
    expect(parsePaySubject({ product: "gunghap", inputs: [input] }).ok).toBe(false);
    expect(parsePaySubject({ product: "vip", input }).ok).toBe(false);
    expect(parsePaySubject(input).ok).toBe(false);
  });
});
