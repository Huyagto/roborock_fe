import { Suspense } from "react";

import ForgotPasswordPage from "@/components/login/ForgotPasswordPage";

export const metadata = { title: "Quên mật khẩu | RoboPremium" };

export default function ForgotPasswordRoute() {
  return <Suspense fallback={null}><ForgotPasswordPage /></Suspense>;
}
