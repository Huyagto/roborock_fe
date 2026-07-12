import { Suspense } from "react";

import LoginPage from "@/features/auth/components/LoginPage";

export const metadata = {
  title: "Đăng ký khách hàng | RoboPremium",
};

export default function CustomerRegisterPage() {
  return (
    <Suspense fallback={null}>
      <LoginPage
        title="Tạo tài khoản"
        mode="register"
        showCustomerOptions
      />
    </Suspense>
  );
}
