import Link from "next/link";
import { GoogleLogin } from "@react-oauth/google";
import { publicEnv } from "@/shared/validation/env";
import styles from "../styles/LoginPage.module.css";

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
            {publicEnv.NEXT_PUBLIC_GOOGLE_CLIENT_ID ? <div className={styles.googleLoginButton}><GoogleLogin onSuccess={controller.handleGoogleSuccess} onError={() => controller.setFormError("Không thể đăng nhập bằng Google. Vui lòng thử lại.")} text="continue_with" shape="rectangular" size="large" width="320" locale="vi" /></div> : <button type="button" className={styles.oauthBtn} onClick={() => controller.setFormError("Chưa cấu hình Google Client ID.")}><span className={styles.oauthLabel}>Tiếp tục với Google</span></button>}
            {controller.googleSubmitting ? <p className={styles.formError}>Đang đăng nhập bằng Google...</p> : null}
          </div></>
        ) : null}
      </div>
      {showCustomerOptions ? <p className={styles.signUpPrompt}>{controller.isRegisterMode ? "Đã có tài khoản?" : "Chưa có tài khoản?"} <Link href={controller.authModeHref} className={styles.signUpLink}>{controller.isRegisterMode ? "Đăng nhập" : "Đăng ký"}</Link></p> : null}
    </div>
  );
}
