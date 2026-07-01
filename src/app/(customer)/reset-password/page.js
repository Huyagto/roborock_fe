import { Suspense } from "react";

import ForgotPasswordPage from "@/components/login/ForgotPasswordPage";

export const metadata = { title: "Đặt lại mật khẩu | RoboPremium" };

export default function ResetPasswordRoute() {
  return <Suspense fallback={null}><ForgotPasswordPage initialStep="reset" /></Suspense>;
}
