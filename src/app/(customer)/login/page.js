import { Suspense } from "react";

import LoginPage from "@/features/auth/components/LoginPage";
import { customerSearchParamsSchema, parseSearchParams } from "@/shared/validation/searchParams";

export const metadata = {
  title: "Đăng nhập | RoboPremium",
};

function resolvePortal(value) {
  const portal = String(value || "").trim().toLowerCase();
  return portal === "admin" || portal === "staff" ? portal : "customer";
}

export default async function CustomerLoginPage({ searchParams }) {
  const resolvedSearchParams = typeof searchParams?.then === "function"
    ? await searchParams
    : (searchParams || {});
  const portal = resolvePortal(parseSearchParams(customerSearchParamsSchema, resolvedSearchParams).portal);
  const isInternalPortal = portal === "admin" || portal === "staff";

  return (
    <Suspense fallback={null}>
      <LoginPage
        title={isInternalPortal ? "Đăng nhập nội bộ" : "Đăng nhập"}
        showCustomerOptions={!isInternalPortal}
      />
    </Suspense>
  );
}
