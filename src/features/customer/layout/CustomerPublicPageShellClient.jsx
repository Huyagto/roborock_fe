"use client";

import { AuthProvider } from "@/features/auth/components/AuthContext";
import CustomerFooter from "@/features/customer/layout/CustomerFooter";
import CustomerNavbar from "@/features/customer/layout/CustomerNavbar";

export default function CustomerPublicPageShellClient({ children, layoutData, navbarAlwaysVisible = false }) {
  return (
    <AuthProvider>
      <CustomerNavbar
        initialSection={layoutData?.navbarSection}
        initialMenuProducts={layoutData?.menuProducts}
        alwaysVisible={navbarAlwaysVisible}
      />
      {children}
      <CustomerFooter initialSection={layoutData?.footerSection} />
    </AuthProvider>
  );
}
