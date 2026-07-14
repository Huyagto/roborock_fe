"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { GoogleLogin } from "@react-oauth/google";
import { getDashboardPathForUser, getLegacyDashboardPathForRole, getUserRoleValue } from "@/features/auth/domain/roleAccess";
import { apiRequest } from "@/shared/api/client";
import { API_ENDPOINTS } from "@/shared/api/endpoints";
import { useAuth } from "./AuthContext";
import styles from "./LoginPage.module.css";
import { publicEnv } from "@/shared/validation/env";
import { emailSchema } from "@/shared/validation/schemas";
import { loginSchema, registerRequestSchema, registerSchema } from "../domain/authSchemas";
import AppRouteLoading from "@/shared/ui/feedback/AppRouteLoading";

function getRedirectPath(user) {
  return getDashboardPathForUser(user, "/");
}

function getPostLoginPath(user, pathname, redirectPath) {
  const namespacePath = getLegacyDashboardPathForRole(getUserRoleValue(user));
  const redirectIsInternal = redirectPath.startsWith("/admin")
    || redirectPath.startsWith("/staff")
    || redirectPath.startsWith("/workbench");
  const redirectCrossesNamespace = namespacePath && (
    (redirectPath.startsWith("/admin") && namespacePath.startsWith("/staff/"))
    || (redirectPath.startsWith("/staff") && namespacePath.startsWith("/admin/"))
    || redirectPath.startsWith("/workbench")
  );

  if (redirectPath) {
    if (redirectIsInternal && redirectCrossesNamespace) {
      return namespacePath;
    }
    return redirectPath;
  }

  const isInternalLoginPath = pathname === "/admin"
    || pathname === "/staff"
    || pathname.startsWith("/admin/")
    || pathname.startsWith("/staff/");

  if (isInternalLoginPath) {
    if (namespacePath) return namespacePath;
  }

  return getRedirectPath(user);
}

function getSafeRedirectPath(value) {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return "";
  if (value.startsWith("/login") || value.startsWith("/register")) return "";
  return value;
}

async function loginWithSharedEndpoint(credentials) {
  return apiRequest(API_ENDPOINTS.auth.login, { method: "POST", body: credentials, requestSchema: loginSchema });
}

export default function LoginPage({
  title = "Đăng nhập",
  showCustomerOptions = false,
  mode = "login",
}) {
  const { login } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const isRegisterMode = mode === "register";
  const redirectPath = getSafeRedirectPath(searchParams.get("redirect"));
  const authModeHref = redirectPath
    ? `${isRegisterMode ? "/login" : "/register"}?redirect=${encodeURIComponent(redirectPath)}`
    : isRegisterMode
      ? "/login"
      : "/register";
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [formError, setFormError] = useState("");
  const [isPasswordStep, setIsPasswordStep] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);
  const [navigationPending, setNavigationPending] = useState(false);
  const passwordInputRef = useRef(null);
  const loadingVariant = showCustomerOptions
    ? "customer"
    : searchParams.get("portal") === "staff"
      ? "staff"
      : "admin";

  useEffect(() => {
    if (!isRegisterMode && isPasswordStep) passwordInputRef.current?.focus();
  }, [isPasswordStep, isRegisterMode]);

  async function completeLogin(data) {
    setNavigationPending(true);
    await new Promise((resolve) => window.requestAnimationFrame(resolve));
    login(data);
    router.replace(getPostLoginPath(data.user, pathname, redirectPath));
  }

  async function handleGoogleSuccess(credentialResponse) {
    const token = credentialResponse?.credential;
    if (!token) {
      setFormError("Google không trả về thông tin đăng nhập. Vui lòng thử lại.");
      return;
    }

    setGoogleSubmitting(true);
    setFormError("");
    try {
      const data = await apiRequest(API_ENDPOINTS.auth.google, {
        method: "POST",
        body: { token },
      });
      await completeLogin(data);
    } catch (error) {
      setFormError(error?.message || "Không thể đăng nhập bằng Google. Vui lòng thử lại.");
      setGoogleSubmitting(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError("");
    const emailResult = emailSchema.safeParse(email);
    if (!emailResult.success) return setFormError(emailResult.error.issues[0]?.message || "Email không hợp lệ.");
    const trimmedEmail = emailResult.data;

    if (isRegisterMode) {
      const result = registerSchema.safeParse({ fullName, email: trimmedEmail, phone: phone.replace(/\D/g, ""), password, confirmPassword });
      if (!result.success) return setFormError(result.error.issues[0]?.message || "Dữ liệu đăng ký không hợp lệ.");
      const { confirmPassword: _confirmPassword, ...registration } = result.data;
      setSubmitting(true);
      try {
        await apiRequest(API_ENDPOINTS.auth.register, {
          method: "POST",
          body: registration,
          requestSchema: registerRequestSchema,
        });
        const data = await apiRequest(API_ENDPOINTS.auth.login, {
          method: "POST",
          body: { email: trimmedEmail, password },
        });
        await completeLogin(data);
      } catch (error) {
        setFormError(error.message);
        setSubmitting(false);
      }
      return;
    }

    if (!isPasswordStep) {
      setIsPasswordStep(true);
      return;
    }
    if (!password) return;

    setSubmitting(true);
    try {
      const data = await loginWithSharedEndpoint({ email: trimmedEmail, password });
      await completeLogin(data);
    } catch (error) {
      setFormError(error.message);
      setSubmitting(false);
    }
  }

  if (navigationPending) {
    return <AppRouteLoading variant={loadingVariant} fullscreen immediate />;
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        {showCustomerOptions ? (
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
        ) : (
          <div className={styles.headerLogo}>
            <Image
              src="https://api.builder.io/api/v1/image/assets/TEMP/25b2304515d78037fbd1bc21cbd219d628d451bc?width=400"
              alt="Roborock Vietnam"
              className={styles.logoImg}
              width={150}
              height={48}
              priority
            />
          </div>
        )}
      </header>

      <main className={styles.main}>
        <div className={styles.formWrapper}>
          <h1 className={styles.heading}>{title}</h1>

          <div className={styles.formCard}>
            <form className={styles.emailForm} onSubmit={handleSubmit}>
              {isRegisterMode && (
                <div className={styles.inputWrapper}>
                  <input
                    type="text"
                    className={styles.emailInput}
                    placeholder="Họ và tên"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    autoComplete="name"
                    required
                  />
                </div>
              )}
              <div className={styles.inputWrapper}>
                <input
                  type="email"
                  className={styles.emailInput}
                  placeholder="Địa chỉ email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </div>
              {isRegisterMode && (
                <div className={styles.inputWrapper}>
                  <input
                    type="tel"
                    className={styles.emailInput}
                    placeholder="Số điện thoại"
                    value={phone}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, "").slice(0, 10);
                      setPhone(value);
                    }}
                    inputMode="numeric"
                    pattern="[0-9]{10}"
                    maxLength={10}
                    autoComplete="tel"
                    required
                  />
                </div>
              )}
              {(isPasswordStep || isRegisterMode) && (
                <div className={styles.inputWrapper}>
                  <input
                    ref={passwordInputRef}
                    type="password"
                    className={styles.emailInput}
                    placeholder="Mật khẩu"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    required
                  />
                </div>
              )}
              {!isRegisterMode && isPasswordStep && showCustomerOptions && (
                <Link href="/forgot-password" className={styles.signUpLink}>Quên mật khẩu?</Link>
              )}
              {isRegisterMode && (
                <div className={styles.inputWrapper}>
                  <input
                    type="password"
                    className={styles.emailInput}
                    placeholder="Xác nhận mật khẩu"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    autoComplete="new-password"
                    required
                  />
                </div>
              )}
              {formError && <p className={styles.formError}>{formError}</p>}
              <button type="submit" className={styles.primaryBtn} disabled={submitting}>
                {isRegisterMode
                  ? submitting
                    ? "Đang tạo..."
                    : "Tạo tài khoản"
                  : isPasswordStep
                    ? submitting
                      ? "Đang đăng nhập..."
                      : "Đăng nhập"
                    : "Tiếp tục với Email"}
              </button>
            </form>

            {showCustomerOptions && !isRegisterMode && (
              <>
                <div className={styles.divider} />

                <div className={styles.oauthGroup}>
                  {publicEnv.NEXT_PUBLIC_GOOGLE_CLIENT_ID ? (
                    <div className={styles.googleLoginButton}>
                      <GoogleLogin
                        onSuccess={handleGoogleSuccess}
                        onError={() => setFormError("Không thể đăng nhập bằng Google. Vui lòng thử lại.")}
                        text="continue_with"
                        shape="rectangular"
                        size="large"
                        width="320"
                        locale="vi"
                      />
                    </div>
                  ) : (
                    <button type="button" className={styles.oauthBtn} onClick={() => setFormError("Chưa cấu hình Google Client ID.")}>
                      <span className={styles.oauthLabel}>Tiếp tục với Google</span>
                    </button>
                  )}
                  {googleSubmitting && <p className={styles.formError}>Đang đăng nhập bằng Google...</p>}
                </div>

                {/* <button className={styles.otherOptionsBtn}>Hiển thị tùy chọn khác</button> */}
              </>
            )}
          </div>

          {showCustomerOptions && (
            <p className={styles.signUpPrompt}>
              {isRegisterMode ? "Đã có tài khoản?" : "Chưa có tài khoản?"}{" "}
              <Link href={authModeHref} className={styles.signUpLink}>
                {isRegisterMode ? "Đăng nhập" : "Đăng ký"}
              </Link>
            </p>
          )}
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
