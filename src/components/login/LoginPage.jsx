"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { getDashboardPathForUser } from "@/components/dashboard/roleAccess";
import { apiRequest } from "@/shared/api/client";
import { API_ENDPOINTS } from "@/shared/api/endpoints";
import { useAuth } from "./AuthContext";
import styles from "./LoginPage.module.css";

function getRedirectPath(user) {
  return getDashboardPathForUser(user, user?.role?.includes("MANAGER") ? "/admin" : "/");
}

function getSafeRedirectPath(value) {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return "";
  if (value.startsWith("/login") || value.startsWith("/register")) return "";
  return value;
}

async function loginWithSharedEndpoint(credentials) {
  return apiRequest(API_ENDPOINTS.auth.login, { method: "POST", body: credentials });
}

const GoogleIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
    <g clipPath="url(#google-clip)">
      <path d="M10.2002 8.18164V12.0544H15.5821C15.3457 13.2999 14.6366 14.3545 13.5729 15.0635L16.8183 17.5817C18.7092 15.8364 19.8002 13.2726 19.8002 10.2272C19.8002 9.51812 19.7366 8.83624 19.6183 8.18175L10.2002 8.18164Z" fill="#4285F4"/>
      <path d="M4.59537 11.9033L3.86341 12.4636L1.27246 14.4818C2.91791 17.7453 6.29039 20 10.1994 20C12.8994 20 15.163 19.1091 16.8176 17.5818L13.5721 15.0636C12.6812 15.6636 11.5448 16.0273 10.1994 16.0273C7.59946 16.0273 5.39044 14.2727 4.59946 11.9091L4.59537 11.9033Z" fill="#34A853"/>
      <path d="M1.27284 5.51807C0.591064 6.86347 0.200195 8.38167 0.200195 9.99982C0.200195 11.618 0.591064 13.1361 1.27284 14.4816C1.27284 14.4906 4.60018 11.8998 4.60018 11.8998C4.40018 11.2998 4.28196 10.6634 4.28196 9.99972C4.28196 9.33599 4.40018 8.69967 4.60018 8.09967L1.27284 5.51807Z" fill="#FBBC05"/>
      <path d="M10.1996 3.98181C11.6724 3.98181 12.9815 4.49089 14.0269 5.47273L16.8905 2.60913C15.1541 0.990971 12.8997 0 10.1996 0C6.29059 0 2.91791 2.24545 1.27246 5.51819L4.59969 8.10001C5.39055 5.73635 7.59966 3.98181 10.1996 3.98181Z" fill="#EA4335"/>
    </g>
    <defs><clipPath id="google-clip"><rect width="20" height="20" fill="white"/></clipPath></defs>
  </svg>
);

const GitHubIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
    <g clipPath="url(#github-clip)">
      <mask id="github-mask" style={{maskType:"luminance"}} maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20">
        <path d="M20 0H0V20H20V0Z" fill="white"/>
      </mask>
      <g mask="url(#github-mask)">
        <path fillRule="evenodd" clipRule="evenodd" d="M10 0C4.475 0 0 4.47349 0 9.99661C0 14.4201 2.8625 18.1564 6.8375 19.4809C7.3375 19.5684 7.525 19.2685 7.525 19.0061C7.525 18.7686 7.5125 17.9814 7.5125 17.1443C5 17.6065 4.35 16.5319 4.15 15.9696C4.0375 15.6823 3.55 14.795 3.125 14.5576C2.775 14.3701 2.275 13.9078 3.1125 13.8953C3.9 13.8828 4.4625 14.62 4.65 14.92C5.55 16.4319 6.9875 16.0071 7.5625 15.7446C7.65 15.0949 7.9125 14.6575 8.2 14.4076C5.975 14.1578 3.65 13.2955 3.65 9.47179C3.65 8.38466 4.0375 7.48496 4.675 6.7852C4.575 6.53529 4.225 5.51064 4.775 4.1361C4.775 4.1361 5.6125 3.87369 7.525 5.16075C8.325 4.93583 9.175 4.82336 10.025 4.82336C10.875 4.82336 11.725 4.93583 12.525 5.16075C14.4375 3.86119 15.275 4.1361 15.275 4.1361C15.825 5.51064 15.475 6.53529 15.375 6.7852C16.0125 7.48496 16.4 8.37216 16.4 9.47179C16.4 13.308 14.0625 14.1578 11.8375 14.4076C12.2 14.72 12.5125 15.3198 12.5125 16.257C12.5125 17.594 12.5 18.6686 12.5 19.0061C12.5 19.2685 12.6875 19.5809 13.1875 19.4809C15.1726 18.811 16.8978 17.5355 18.1198 15.8341C19.3419 14.1328 19.9995 12.0912 20 9.99661C20 4.47349 15.525 0 10 0Z" fill="#171717"/>
      </g>
    </g>
    <defs><clipPath id="github-clip"><rect width="20" height="20" fill="white"/></clipPath></defs>
  </svg>
);

const AppleIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M15.5921 15.0276C14.9003 16.061 14.1671 17.0694 13.0503 17.086C11.9337 17.111 11.5754 16.4276 10.3087 16.4276C9.03373 16.4276 8.64205 17.0694 7.5837 17.111C6.49203 17.1526 5.66703 16.011 4.96703 15.0026C3.54203 12.9444 2.45036 9.15266 3.91703 6.60266C4.64203 5.336 5.94203 4.536 7.35036 4.511C8.41705 4.49434 9.43373 5.236 10.0921 5.236C10.7421 5.236 11.9754 4.34434 13.2671 4.47767C13.8087 4.50267 15.3253 4.69434 16.3003 6.12766C16.2253 6.17766 14.4921 7.19434 14.5087 9.30266C14.5337 11.8194 16.7171 12.661 16.7421 12.6694C16.7171 12.7276 16.3921 13.8694 15.5921 15.0276ZM10.8337 1.69434C11.4421 1.00267 12.4504 0.477673 13.2837 0.444336C13.3921 1.41934 13.0003 2.40267 12.4171 3.10267C11.8421 3.811 10.8921 4.361 9.95873 4.286C9.83373 3.32767 10.3004 2.32767 10.8337 1.69434Z" fill="#171717"/>
  </svg>
);

const SamlIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path fillRule="evenodd" clipRule="evenodd" d="M10 4.5V6H6V4.5C6 3.39543 6.89543 2.5 8 2.5C9.10457 2.5 10 3.39543 10 4.5ZM4.5 6V4.5C4.5 2.567 6.067 1 8 1C9.933 1 11.5 2.567 11.5 4.5V6H12.5H14V7.5V12.5C14 13.8807 12.8807 15 11.5 15H4.5C3.11929 15 2 13.8807 2 12.5V7.5V6H3.5H4.5ZM11.5 7.5H10H6H4.5H3.5V12.5C3.5 13.0523 3.94772 13.5 4.5 13.5H11.5C12.0523 13.5 12.5 13.0523 12.5 12.5V7.5H11.5Z" fill="#171717"/>
  </svg>
);

const PasskeyIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <g clipPath="url(#passkey-clip)">
      <path fillRule="evenodd" clipRule="evenodd" d="M2 2.75C2 1.23122 3.23122 0 4.75 0H5.25C6.76878 0 8 1.23122 8 2.75V3.25C8 4.76878 6.76878 6 5.25 6H4.75C3.23122 6 2 4.76878 2 3.25V2.75ZM4.75 1.5C4.05964 1.5 3.5 2.05964 3.5 2.75V3.25C3.5 3.94036 4.05964 4.5 4.75 4.5H5.25C5.94036 4.5 6.5 3.94036 6.5 3.25V2.75C6.5 2.05964 5.94036 1.5 5.25 1.5H4.75ZM5 9C3.57922 9 2.27192 9.77606 1.59158 11.0234L1.5 11.1912V12.5H6H8.5H9V14H0.75H0V13.25V11V10.8088L0.0915783 10.6409L0.274735 10.3051C1.21793 8.57589 3.03031 7.5 5 7.5C6.50888 7.5 7.92544 8.13136 8.92967 9.20412L7.92725 10.3318C7.19883 9.49584 6.13566 9 5 9ZM16 6C16 7.35173 15.1748 8.51071 14.0006 9.00065L15.5 10.5L14 12L15.5 13.5L14 15L13 16L11.5 14.5V9.00092C10.3255 8.51114 9.5 7.35197 9.5 6C9.5 4.20507 10.9551 2.75 12.75 2.75C14.5449 2.75 16 4.20507 16 6ZM12.75 6.25C13.3023 6.25 13.75 5.80228 13.75 5.25C13.75 4.69772 13.3023 4.25 12.75 4.25C12.1977 4.25 11.75 4.69772 11.75 5.25C11.75 5.80228 12.1977 6.25 12.75 6.25Z" fill="#171717"/>
    </g>
    <defs><clipPath id="passkey-clip"><rect width="16" height="16" fill="white"/></clipPath></defs>
  </svg>
);

export default function LoginPage({
  title = "Đăng nhập",
  showCustomerOptions = false,
  mode = "login",
}) {
  const { login } = useAuth();
  const router = useRouter();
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
  const passwordInputRef = useRef(null);

  useEffect(() => {
    if (!isRegisterMode && isPasswordStep) passwordInputRef.current?.focus();
  }, [isPasswordStep, isRegisterMode]);

  async function handleSubmit(e) {
    e.preventDefault();
    const trimmedEmail = email.trim();
    setFormError("");

    if (!trimmedEmail) return;

    if (isRegisterMode) {
      if (!fullName.trim() || !password || !confirmPassword) {
        setFormError("Vui lòng nhập đầy đủ thông tin bắt buộc.");
        return;
      }
      if (password !== confirmPassword) {
        setFormError("Mật khẩu xác nhận chưa khớp.");
        return;
      }
      setSubmitting(true);
      try {
        await apiRequest(API_ENDPOINTS.auth.register, {
          method: "POST",
          body: {
          email: trimmedEmail,
          password,
          fullName: fullName.trim(),
          },
        });
        const data = await apiRequest(API_ENDPOINTS.auth.login, {
          method: "POST",
          body: { email: trimmedEmail, password },
        });
        login(data);
        router.replace(redirectPath || getRedirectPath(data.user));
      } catch (error) {
        setFormError(error.message);
      } finally {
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
      login(data);
      router.replace(redirectPath || getRedirectPath(data.user));
    } catch (error) {
      setFormError(error.message);
    } finally {
      setSubmitting(false);
    }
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
                    onChange={(e) => setPhone(e.target.value)}
                    autoComplete="tel"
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
                  <button className={styles.oauthBtn}>
                    <span className={styles.oauthIconWrapper}><GoogleIcon /></span>
                    <span className={styles.oauthLabel}>Tiếp tục với Google</span>
                  </button>
                  <button className={styles.oauthBtn}>
                    <span className={styles.oauthIconWrapper}><GitHubIcon /></span>
                    <span className={styles.oauthLabel}>Tiếp tục với GitHub</span>
                  </button>
                  <button className={styles.oauthBtn}>
                    <span className={styles.oauthIconWrapper}><AppleIcon /></span>
                    <span className={styles.oauthLabel}>Tiếp tục với Apple</span>
                  </button>
                  <button className={styles.oauthBtn}>
                    <span className={styles.oauthIconWrapper}><SamlIcon /></span>
                    <span className={styles.oauthLabel}>Tiếp tục với SAML SSO</span>
                  </button>
                  <button className={styles.oauthBtn}>
                    <span className={styles.oauthIconWrapper}><PasskeyIcon /></span>
                    <span className={styles.oauthLabel}>Tiếp tục với Passkey</span>
                  </button>
                </div>

                <button className={styles.otherOptionsBtn}>Hiển thị tùy chọn khác</button>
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
