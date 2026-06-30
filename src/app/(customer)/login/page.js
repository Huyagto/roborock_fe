import { Suspense } from "react";

import LoginPage from "@/components/login/LoginPage";

export const metadata = {
  title: "Đăng nhập | RoboPremium",
};

export default function CustomerLoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginPage showCustomerOptions />
    </Suspense>
  );
}
