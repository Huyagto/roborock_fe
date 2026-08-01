import Link from "next/link";
import { LogOut, ReceiptText, UserRound } from "lucide-react";

export default function CustomerAccountActions({ authenticated, pathname, user, onCloseMenus, onLogout }) {
  if (!authenticated) {
    return <Link prefetch={false} href="/login" className="customer-login-link" onMouseEnter={onCloseMenus}><UserRound size={16} strokeWidth={1.8} /><span>Đăng nhập</span></Link>;
  }

  const accountLabel = user?.email ? `Tài khoản ${user.email}` : "Tài khoản";
  return (
    <div className="customer-account">
      <Link prefetch={false} href="/orders" className={`customer-action-btn${pathname.startsWith("/orders") ? " nav-link--active" : ""}`} title="Đơn hàng của tôi" aria-label="Đơn hàng của tôi" aria-current={pathname.startsWith("/orders") ? "page" : undefined} onMouseEnter={onCloseMenus}>
        <ReceiptText size={20} strokeWidth={1.7} />
      </Link>
      <Link prefetch={false} href="/profile" className={`customer-account-chip${pathname === "/profile" ? " nav-link--active" : ""}`} title={user?.email ?? "Tài khoản"} aria-label={accountLabel} aria-current={pathname === "/profile" ? "page" : undefined} onMouseEnter={onCloseMenus}>
        <UserRound size={16} strokeWidth={1.8} />
      </Link>
      <button className="customer-logout-btn" type="button" aria-label="Đăng xuất" onClick={onLogout}><LogOut size={15} strokeWidth={1.9} /></button>
    </div>
  );
}
