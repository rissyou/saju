"use client";

import { ANONYMOUS, loadTossPayments, type TossPaymentsWidgets } from "@tosspayments/tosspayments-sdk";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { savePayingProduct } from "@/lib/clientStore";
import type { PaySubject } from "@/lib/paySubject";

interface Order {
  orderId: string;
  orderName: string;
  amount: number;
  clientKey: string;
}

/** 토스페이먼츠 결제위젯. 결제 성공 시 /pay/success, 실패 시 /pay/fail 로 이동한다. */
export default function PaymentSheet({ subject, onClose }: { subject: PaySubject; onClose: () => void }) {
  const widgetsRef = useRef<TossPaymentsWidgets | null>(null);
  const [order, setOrder] = useState<Order | null>(null);
  const [ready, setReady] = useState(false);
  const [requesting, setRequesting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/pay/order", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(subject),
        });
        const data = (await res.json()) as Order & { error?: string };
        if (!res.ok) throw new Error(data.error ?? "결제를 준비하지 못했습니다.");
        if (cancelled) return;
        setOrder(data);

        const tossPayments = await loadTossPayments(data.clientKey);
        const widgets = tossPayments.widgets({ customerKey: ANONYMOUS });
        await widgets.setAmount({ currency: "KRW", value: data.amount });
        await Promise.all([
          widgets.renderPaymentMethods({ selector: "#payment-method", variantKey: "DEFAULT" }),
          widgets.renderAgreement({ selector: "#agreement", variantKey: "AGREEMENT" }),
        ]);
        if (cancelled) return;
        widgetsRef.current = widgets;
        setReady(true);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "결제를 준비하지 못했습니다.");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [subject]);

  async function handlePay() {
    if (!widgetsRef.current || !order) return;
    setRequesting(true);
    setError(null);
    try {
      // 결제 성공 화면에서 어떤 상품의 열람권인지 알 수 있도록 남겨 둔다
      savePayingProduct(subject.product);
      await widgetsRef.current.requestPayment({
        orderId: order.orderId,
        orderName: order.orderName,
        successUrl: `${window.location.origin}/pay/success`,
        failUrl: `${window.location.origin}/pay/fail`,
      });
    } catch (e) {
      // 결제창을 닫은 경우 등
      setError(e instanceof Error ? e.message : "결제를 진행하지 못했습니다.");
      setRequesting(false);
    }
  }

  return (
    <div className="rounded-2xl border border-line bg-card p-4">
      <div className="mb-2 flex items-center justify-between">
        <p className="font-serif text-lg font-bold">상세 리포트 결제</p>
        <button type="button" onClick={onClose} className="h-11 px-2 text-sm text-ink-soft">
          닫기
        </button>
      </div>
      {order && (
        <p className="mb-2 text-sm text-ink-soft">
          {order.orderName} · <b className="text-ink">{order.amount.toLocaleString("ko-KR")}원</b>
        </p>
      )}

      {/* 결제위젯이 그려질 자리 (위젯이 자체 여백을 가지고 있어 좌우를 약간 넓힌다) */}
      <div className="-mx-4">
        <div id="payment-method" />
        <div id="agreement" />
      </div>

      {!ready && !error && <p className="py-6 text-center text-sm text-ink-soft">결제 수단을 불러오고 있어요…</p>}
      {error && (
        <p role="alert" className="my-3 rounded-xl bg-seal/10 px-4 py-3 text-[15px] text-seal">
          {error}
        </p>
      )}

      <button
        type="button"
        onClick={handlePay}
        disabled={!ready || requesting}
        className="mt-2 h-14 w-full rounded-2xl bg-seal text-lg font-bold text-night shadow-md transition hover:bg-seal-dark disabled:bg-ink/15 disabled:text-ink-soft"
      >
        {order ? `${order.amount.toLocaleString("ko-KR")}원 결제하기` : "결제하기"}
      </button>
      <p className="mt-2 text-center text-xs leading-relaxed text-ink-soft">
        디지털 콘텐츠 특성상 리포트 열람 후에는 환불이 제한됩니다.{" "}
        <Link href="/refund" className="underline">
          환불 정책
        </Link>
      </p>
    </div>
  );
}
