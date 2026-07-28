"use client";

import Image from "next/image";
import Link from "next/link";
import AppRouteLoading from "@/shared/ui/feedback/AppRouteLoading";
import useLoginController from "../logic/hooks/useLoginController";
import LoginForm from "../ui/LoginForm";
import styles from "../styles/LoginPage.module.css";

function BrandLogo({ linked }) {
  const logo = <Image src="https://api.builder.io/api/v1/image/assets/TEMP/25b2304515d78037fbd1bc21cbd219d628d451bc?width=400" alt="Roborock Vietnam" className={styles.logoImg} width={150} height={48} priority />;
  return linked ? <Link href="/" className={styles.headerLogo} aria-label="Về trang chủ">{logo}</Link> : <div className={styles.headerLogo}>{logo}</div>;
}

export default function LoginPage({ title = "Đăng nhập", showCustomerOptions = false, mode = "login" }) {
  const controller = useLoginController({ mode, showCustomerOptions });
  if (controller.navigationPending) return <AppRouteLoading variant={controller.loadingVariant} fullscreen immediate />;

  return (
    <div className={styles.page}>
      <header className={styles.header}><BrandLogo linked={showCustomerOptions} /></header>
      <main className={styles.main}><LoginForm controller={controller} showCustomerOptions={showCustomerOptions} title={title} /></main>
      <footer className={styles.footer}><div className={styles.footerLinks}><a href="#" className={styles.footerLink}>Điều khoản</a><a href="#" className={styles.footerLink}>Chính sách bảo mật</a></div></footer>
    </div>
  );
}
