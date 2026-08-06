"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import {
  getCheckoutPaymentAttempt,
  verifyVnpayReturn,
} from "@/features/payment/logic/api/paymentGateway";
import {
  clearCheckoutPaymentAttempt,
  readCheckoutPaymentAttempt,
} from "@/features/payment/logic/domain/checkoutPaymentSession";
import { clearApiCache } from "@/shared/api/client";
import { formatVnd } from "@/shared/lib/formatters";

import PaymentInfoGrid from "../../../ui/pending/PaymentInfoGrid";
import PaymentStatusCard from "../../../ui/pending/PaymentStatusCard";
import styles from "../../../styles/pending/payment-pending-page/PaymentPendingPage.module.css";

const FAILED_ATTEMPT_STATUSES = new Set([
  "FAILED",
  "EXPIRED",
  "CANCELLED",
]);

export default function PaymentPendingPage({ initialAttemptId = "" }) {
  const router = useRouter();
  const [attempt, setAttempt] = useState(null);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");

  useEffect(() => {
    let stopped = false;
    let refreshTimer;
    const stored = readCheckoutPaymentAttempt(window.sessionStorage);
    const storedAttemptId = String(stored?.attemptId || "");
    const provider = String(stored?.provider || "");

    function finishPayment(orderId) {
      if (stopped) return;
      stopped = true;
      clearCheckoutPaymentAttempt(window.sessionStorage);
      clearApiCache();
      router.replace(
        "/payment-success?orderId=" + encodeURIComponent(String(orderId)),
      );
    }

    function returnToCheckout(outcome) {
      if (stopped) return;
      stopped = true;
      router.replace("/checkout?payment=" + outcome);
    }

    async function loadAttempt(attemptId) {
      if (stopped) return;
      const data = await getCheckoutPaymentAttempt(attemptId);
      if (stopped) return;

      if (data.status === "SUCCEEDED" && data.orderId) {
        finishPayment(data.orderId);
        return;
      }
      if (FAILED_ATTEMPT_STATUSES.has(data.status)) {
        returnToCheckout(
          data.status === "CANCELLED" ? "cancelled" : "failed",
        );
        return;
      }

      setAttempt(data);
      setStatus("ready");
      refreshTimer = window.setTimeout(
        () => loadAttempt(attemptId).catch(handleLoadError),
        3_000,
      );
    }

    function handleLoadError(nextError) {
      if (stopped) return;
      setError(
        nextError?.message
          || "Không tải được trạng thái thanh toán. Vui lòng thử lại.",
      );
      setStatus("error");
    }

    async function resolveProviderReturn() {
      const params = new URLSearchParams(window.location.search);
      let attemptId = String(initialAttemptId || storedAttemptId);

      if (params.has("vnp_SecureHash")) {
        const result = await verifyVnpayReturn(
          Object.fromEntries(params.entries()),
        );
        if (!result.valid) {
          throw new Error("Chữ ký phản hồi VNPAY không hợp lệ.");
        }

        attemptId = String(result.attemptId || attemptId || "");
        if (result.attemptStatus === "SUCCEEDED" && result.orderId) {
          finishPayment(result.orderId);
          return;
        }
        if (
          FAILED_ATTEMPT_STATUSES.has(result.attemptStatus)
          || result.responseCode !== "00"
          || result.transactionStatus !== "00"
        ) {
          returnToCheckout(
            result.responseCode === "24" ? "cancelled" : "failed",
          );
          return;
        }
      } else if (
        (provider === "ZALOPAY"
          || params.has("apptransid")
          || params.has("app_trans_id"))
        && params.has("status")
        && params.get("status") !== "1"
      ) {
        returnToCheckout("cancelled");
        return;
      }

      if (!attemptId) {
        setStatus("missing");
        setError(
          "Không tìm thấy mã giao dịch. Giỏ hàng của bạn vẫn được giữ nguyên.",
        );
        return;
      }

      await loadAttempt(attemptId);
    }

    resolveProviderReturn().catch(handleLoadError);
    return () => {
      stopped = true;
      window.clearTimeout(refreshTimer);
    };
  }, [initialAttemptId, router]);

  function handleBackToCheckout() {
    router.push("/checkout");
  }

  function handleRefresh() {
    window.location.reload();
  }

  const attemptId = attempt?.id || initialAttemptId;
  const paymentRef = attemptId ? "GD #" + attemptId : "-";
  const totalAmount = attempt?.amount != null
    ? formatVnd(attempt.amount, { suffix: "VND", separator: " " })
    : "-";

  return (
    <main className={styles.pendingPage}>
      <div className={styles.pendingLayout}>
        <PaymentStatusCard
          orderRef={paymentRef}
          totalAmount={totalAmount}
          status={attempt?.status || "PENDING"}
          isLoading={status === "loading"}
          error={error}
          onViewOrder={handleBackToCheckout}
          onRefresh={handleRefresh}
        />
        <PaymentInfoGrid />
      </div>
    </main>
  );
}