"use client";

import CustomerFooter from "../footer/CustomerFooter";
import CustomerNavbar from "../navbar/CustomerNavbar";

export default function CustomerPublicPageShellClient({ children, layoutData, navbarAlwaysVisible = false }) {
  return (
    <>
      <CustomerNavbar
        initialSection={layoutData?.navbarSection}
        initialMenuProducts={layoutData?.menuProducts}
        alwaysVisible={navbarAlwaysVisible}
      />
      {children}
      <CustomerFooter initialSection={layoutData?.footerSection} />
    </>
  );
}
