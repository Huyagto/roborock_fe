"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

import { apiRequest } from "@/shared/api/client";
import { API_ENDPOINTS } from "@/shared/api/endpoints";
import { forgotPasswordSchema, forgotPasswordRequestSchema, resetPasswordRequestSchema, resetPasswordSchema } from "../logic/domain/authSchemas";
import styles from "../styles/LoginPage.module.css";

const SENT_MESSAGE = "Nếu email tồn tại, mã xác nhận đã được gửi.";

export default function ForgotPasswordPage({ initialStep = "request" }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [step, setStep] = useState(initialStep);
  const [email, setEmail] = useState(searchParams.get("email") || "");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function requestCode(event) {
    event.preventDefault();
    const result = forgotPasswordSchema.safeParse({ email });
    if (!result.success) return setError(result.error.issues[0]?.message || "Email không hợp lệ.");
    const normalizedEmail = result.data.email;

    setSubmitting(true);
    setError("");
    setMessage("");
    try {
      await apiRequest(API_ENDPOINTS.auth.forgotPassword, {
        method: "POST",
        body: { email: normalizedEmail },
        requestSchema: forgotPasswordRequestSchema,
      });
      setEmail(normalizedEmail);
      setMessage(SENT_MESSAGE);
      setStep("reset");
    } catch (requestError) {
      setError(requestError?.message || "Không thể gửi mã xác nhận. Vui lòng thử lại.");
    } finally {
      setSubmitting(false);
    }
  }

  async function resetPassword(event) {
    event.preventDefault();
    const result = resetPasswordSchema.safeParse({ email, code, newPassword, confirmPassword });
    if (!result.success) return setError(result.error.issues[0]?.message || "Dữ liệu không hợp lệ.");
    const { email: normalizedEmail } = result.data;

    setSubmitting(true);
    setError("");
    try {
      await apiRequest(API_ENDPOINTS.auth.resetPassword, {
        method: "POST",
        body: { email: normalizedEmail, code, newPassword },
        requestSchema: resetPasswordRequestSchema,
      });
      router.replace("/login");
    } catch (requestError) {
      setError(requestError?.message || "Không thể đặt lại mật khẩu. Vui lòng thử lại.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Link href="/" className={styles.headerLogo} aria-label="Về trang chủ">
          <Image
            src="https://api.builder.io/api/v1/image/assets/TEMP/25b2304515d78037fbd1bc21cbd219d628d451bc?width=400"
            alt="Roborock Vietnam"
            className={styles.logoImg}
            width={150}
            height={48}
            priority
          />
        </Link>
      </header>

      <main className={styles.main}>
        <div className={styles.formWrapper}>
          <h1 className={styles.heading}>{step === "request" ? "Quên mật khẩu" : "Đặt lại mật khẩu"}</h1>
          <div className={styles.formCard}>
            <form className={styles.emailForm} onSubmit={step === "request" ? requestCode : resetPassword}>
              <div className={styles.inputWrapper}>
                <input
                  type="email"
                  className={styles.emailInput}
                  placeholder="Địa chỉ email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  autoComplete="email"
                  required
                />
              </div>

              {step === "reset" && <>
                <div className={styles.inputWrapper}>
                  <input
                    className={styles.emailInput}
                    placeholder="Mã xác nhận 6 chữ số"
                    value={code}
                    onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
                    inputMode="numeric"
                    maxLength={6}
                    autoComplete="one-time-code"
                    required
                  />
                </div>
                <div className={styles.inputWrapper}>
                  <input
                    type="password"
                    className={styles.emailInput}
                    placeholder="Mật khẩu mới"
                    value={newPassword}
                    onChange={(event) => setNewPassword(event.target.value)}
                    autoComplete="new-password"
                    minLength={6}
                    required
                  />
                </div>
                <div className={styles.inputWrapper}>
                  <input
                    type="password"
                    className={styles.emailInput}
                    placeholder="Xác nhận mật khẩu mới"
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    autoComplete="new-password"
                    minLength={6}
                    required
                  />
                </div>
              </>}

              {message && <p className={styles.formSuccess}>{message}</p>}
              {error && <p className={styles.formError}>{error}</p>}
              <button type="submit" className={styles.primaryBtn} disabled={submitting}>
                {submitting ? "Đang xử lý..." : step === "request" ? "Gửi mã xác nhận" : "Đặt lại mật khẩu"}
              </button>
            </form>

            {step === "reset" && (
              <button type="button" className={styles.otherOptionsBtn} onClick={() => setStep("request")}>
                Gửi lại mã xác nhận
              </button>
            )}
          </div>
          <p className={styles.signUpPrompt}><Link href="/login" className={styles.signUpLink}>Quay lại đăng nhập</Link></p>
        </div>
      </main>

      <footer className={styles.footer}>
        <div className={styles.footerLinks}>
          <a href="#" className={styles.footerLink}>Điều khoản</a>
          <a href="#" className={styles.footerLink}>Chính sách bảo mật</a>
        </div>
      </footer>
    </div>
  );
}
