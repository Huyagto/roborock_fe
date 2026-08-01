import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { apiRequest } from "@/shared/api/client";
import { API_ENDPOINTS } from "@/shared/api/endpoints";
import { emailSchema } from "@/shared/validation/schemas";
import { loginSchema, registrationOtpRequestSchema, registerRequestSchema, registerSchema } from "../domain/authSchemas";
import {
  getPostLoginPath,
  getSafeRedirectPath,
} from "../domain/authRedirects";
import { consumePostLoginRedirect } from "../domain/postLoginRedirect";
import { useAuth } from "../../ui/AuthContext";

export default function useLoginController({ mode, showCustomerOptions }) {
  const { login } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const isRegisterMode = mode === "register";
  const redirectPath = getSafeRedirectPath(searchParams.get("redirect"));
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [registrationOtpRequested, setRegistrationOtpRequested] = useState(false);
  const [formError, setFormError] = useState("");
  const [isPasswordStep, setIsPasswordStep] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);
  const [navigationPending, setNavigationPending] = useState(false);
  const authModeHref = redirectPath
    ? `${isRegisterMode ? "/login" : "/register"}?redirect=${encodeURIComponent(redirectPath)}`
    : isRegisterMode ? "/login" : "/register";
  const loadingVariant = showCustomerOptions ? "customer" : searchParams.get("portal") === "staff" ? "staff" : "admin";

  async function completeLogin(data) {
    setNavigationPending(true);
    await new Promise((resolve) => window.requestAnimationFrame(resolve));
    login(data);
    const rememberedRedirect = showCustomerOptions
      ? consumePostLoginRedirect(window.sessionStorage)
      : "";
    const destination = getPostLoginPath(
      data.user,
      pathname,
      redirectPath || rememberedRedirect,
    );

    if (showCustomerOptions && destination === "/checkout") {
      window.location.replace(destination);
      return;
    }

    router.replace(destination);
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
      const data = await apiRequest(API_ENDPOINTS.auth.google, { method: "POST", body: { token } });
      await completeLogin(data);
    } catch (error) {
      setFormError(error?.message || "Không thể đăng nhập bằng Google. Vui lòng thử lại.");
      setGoogleSubmitting(false);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError("");
    const emailResult = emailSchema.safeParse(email);
    if (!emailResult.success) {
      setFormError(emailResult.error.issues[0]?.message || "Email không hợp lệ.");
      return;
    }
    const trimmedEmail = emailResult.data;
    if (isRegisterMode) {
      const result = registerSchema.safeParse({ fullName, email: trimmedEmail, phone: phone.replace(/\D/g, ""), password, confirmPassword });
      if (!result.success) {
        setFormError(result.error.issues[0]?.message || "Dữ liệu đăng ký không hợp lệ.");
        return;
      }
      const { confirmPassword: _confirmPassword, ...registration } = result.data;
      setSubmitting(true);
      try {
        if (!registrationOtpRequested) {
          const otpResult = await apiRequest(API_ENDPOINTS.auth.requestRegistrationOtp, { method: "POST", body: { email: trimmedEmail, phone: registration.phone }, requestSchema: registrationOtpRequestSchema });
          setRegistrationOtpRequested(true);
          if (otpResult?.developmentCode) setOtpCode(otpResult.developmentCode);
          setSubmitting(false);
          return;
        }
        const requestResult = registerRequestSchema.safeParse({ ...registration, otpCode });
        if (!requestResult.success) {
          setFormError(requestResult.error.issues[0]?.message || "Mã OTP không hợp lệ.");
          setSubmitting(false);
          return;
        }
        await apiRequest(API_ENDPOINTS.auth.register, { method: "POST", body: requestResult.data, requestSchema: registerRequestSchema });
        const data = await apiRequest(API_ENDPOINTS.auth.login, { method: "POST", body: { email: trimmedEmail, password } });
        await completeLogin(data);
      } catch (error) {
        setFormError(error?.message || "Không thể tạo tài khoản.");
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
      const data = await apiRequest(API_ENDPOINTS.auth.login, { method: "POST", body: { email: trimmedEmail, password }, requestSchema: loginSchema });
      await completeLogin(data);
    } catch (error) {
      setFormError(error?.message || "Không thể đăng nhập.");
      setSubmitting(false);
    }
  }

  function updatePhone(value) {
    setPhone(value.replace(/\D/g, "").slice(0, 10));
    setRegistrationOtpRequested(false);
    setOtpCode("");
  }

  function updateEmail(value) {
    setEmail(value);
    setRegistrationOtpRequested(false);
    setOtpCode("");
  }

  return {
    authModeHref, confirmPassword, email, formError, fullName, googleSubmitting, handleGoogleSuccess,
    handleSubmit, isPasswordStep, isRegisterMode, loadingVariant, navigationPending, password,
    otpCode, phone, registrationOtpRequested, setConfirmPassword, setFormError, setFullName,
    setOtpCode, setPassword, submitting, updateEmail, updatePhone,
  };
}
