import Link from "next/link";
import { GoogleLogin } from "@react-oauth/google";
import { publicEnv } from "@/shared/validation/env";
import styles from "../styles/LoginPage.module.css";

function GoogleIcon() {
  return (
    <svg className={styles.googleIcon} viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4285F4" d="M21.6 12.23c0-.71-.06-1.4-.18-2.07H12v3.91h5.38a4.6 4.6 0 0 1-2 3.02v2.54h3.24c1.9-1.75 2.98-4.33 2.98-7.4Z" />
      <path fill="#34A853" d="M12 22c2.7 0 4.97-.9 6.62-2.43l-3.24-2.54c-.9.6-2.05.97-3.38.97-2.61 0-4.82-1.76-5.61-4.13H3.04v2.62A10 10 0 0 0 12 22Z" />
      <path fill="#FBBC05" d="M6.39 13.87A6.02 6.02 0 0 1 6.07 12c0-.65.11-1.28.32-1.87V7.51H3.04A10 10 0 0 0 2 12c0 1.61.39 3.14 1.04 4.49l3.35-2.62Z" />
      <path fill="#EA4335" d="M12 6c1.47 0 2.79.51 3.83 1.5l2.87-2.87A9.64 9.64 0 0 0 12 2a10 10 0 0 0-8.96 5.51l3.35 2.62C7.18 7.76 9.39 6 12 6Z" />
    </svg>
  );
}

export default function LoginForm({ controller, showCustomerOptions, title }) {
  const submitLabel = controller.isRegisterMode
    ? controller.submitting ? "Đang xử lý..." : controller.registrationOtpRequested ? "Xác minh và tạo tài khoản" : "Gửi mã OTP"
    : controller.isPasswordStep ? controller.submitting ? "Đang đăng nhập..." : "Đăng nhập" : "Tiếp tục với Email";

  return (
    <div className={styles.formWrapper}>
      <h1 className={styles.heading}>{title}</h1>
      <div className={styles.formCard}>
        <form className={styles.emailForm} onSubmit={controller.handleSubmit}>
          {controller.isRegisterMode ? <div className={styles.inputWrapper}><input type="text" className={styles.emailInput} placeholder="Họ và tên" value={controller.fullName} onChange={(event) => controller.setFullName(event.target.value)} autoComplete="name" required /></div> : null}
          <div className={styles.inputWrapper}><input type="email" className={styles.emailInput} placeholder="Địa chỉ email" value={controller.email} onChange={(event) => controller.updateEmail(event.target.value)} autoComplete="email" disabled={controller.registrationOtpRequested} required /></div>
          {controller.isRegisterMode ? <div className={styles.inputWrapper}><input type="tel" className={styles.emailInput} placeholder="Số điện thoại" value={controller.phone} onChange={(event) => controller.updatePhone(event.target.value)} inputMode="numeric" pattern="[0-9]{10}" maxLength={10} autoComplete="tel" required /></div> : null}
          {controller.isPasswordStep || controller.isRegisterMode ? <div className={styles.inputWrapper}><input autoFocus={!controller.isRegisterMode} type="password" className={styles.emailInput} placeholder="Mật khẩu" value={controller.password} onChange={(event) => controller.setPassword(event.target.value)} autoComplete={controller.isRegisterMode ? "new-password" : "current-password"} required /></div> : null}
          {!controller.isRegisterMode && controller.isPasswordStep && showCustomerOptions ? <Link href="/forgot-password" className={styles.signUpLink}>Quên mật khẩu?</Link> : null}
          {controller.isRegisterMode ? <div className={styles.inputWrapper}><input type="password" className={styles.emailInput} placeholder="Xác nhận mật khẩu" value={controller.confirmPassword} onChange={(event) => controller.setConfirmPassword(event.target.value)} autoComplete="new-password" required /></div> : null}
          {controller.isRegisterMode && controller.registrationOtpRequested ? <div className={styles.inputWrapper}><input type="text" className={styles.emailInput} placeholder="Mã OTP gồm 6 chữ số" value={controller.otpCode} onChange={(event) => controller.setOtpCode(event.target.value.replace(/\D/g, "").slice(0, 6))} inputMode="numeric" pattern="[0-9]{6}" maxLength={6} autoComplete="one-time-code" autoFocus required /></div> : null}
          {controller.formError ? <p className={styles.formError}>{controller.formError}</p> : null}
          <button type="submit" className={styles.primaryBtn} disabled={controller.submitting}>{submitLabel}</button>
        </form>
        {showCustomerOptions && !controller.isRegisterMode ? (
          <><div className={styles.divider} /><div className={styles.oauthGroup}>
            {publicEnv.NEXT_PUBLIC_GOOGLE_CLIENT_ID ? <div className={styles.googleLoginButton}><GoogleLogin onSuccess={controller.handleGoogleSuccess} onError={() => controller.setFormError("Không thể đăng nhập bằng Google. Vui lòng thử lại.")} text="continue_with" shape="rectangular" size="large" width="320" locale="vi" /></div> : <button type="button" className={styles.oauthBtn} onClick={() => controller.setFormError("Chưa cấu hình Google Client ID.")}><GoogleIcon /><span className={styles.oauthLabel}>Tiếp tục với Google</span></button>}
            {controller.googleSubmitting ? <p className={styles.formError}>Đang đăng nhập bằng Google...</p> : null}
          </div></>
        ) : null}
      </div>
      {showCustomerOptions ? <p className={styles.signUpPrompt}>{controller.isRegisterMode ? "Đã có tài khoản?" : "Chưa có tài khoản?"} <Link href={controller.authModeHref} className={styles.signUpLink}>{controller.isRegisterMode ? "Đăng nhập" : "Đăng ký"}</Link></p> : null}
    </div>
  );
}
