"use client";

import { AuthProvider } from "@/features/auth/components/AuthContext";
import CustomerFooter from "../footer/CustomerFooter";
import CustomerNavbar from "../navbar/CustomerNavbar";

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
