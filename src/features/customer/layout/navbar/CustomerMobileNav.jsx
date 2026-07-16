import Link from "next/link";

export default function CustomerMobileNav({ open, items, authenticated, pathname, cartBadgeLabel, cartQuantity, onClose, onLogout }) {
  return (
    <nav className={`mobile-nav${open ? " mobile-nav--open" : ""}`} aria-label="Mobile navigation">
      {items.filter((item) => item.menu !== "support").map((item) => (
        <Link key={item.label} href={item.href} className="mobile-nav-link" onClick={onClose}>{item.label}</Link>
      ))}
      <span className="mobile-nav-heading">Hỗ trợ</span>
      <Link href="/support/complaint" className="mobile-nav-link mobile-nav-link--sub" onClick={onClose}>Khiếu nại</Link>
      <Link href="/support" className="mobile-nav-link mobile-nav-link--sub" onClick={onClose}>Yêu cầu của tôi</Link>
      <Link href="/support/warranty" className="mobile-nav-link mobile-nav-link--sub" onClick={onClose}>Bảo hành</Link>
      <Link href="/cart" className="mobile-nav-link" onClick={onClose}>Giỏ hàng{cartQuantity ? ` (${cartBadgeLabel})` : ""}</Link>
      <Link href="/notifications" className="mobile-nav-link" onClick={onClose}>Thông báo</Link>
      {authenticated ? <Link href="/orders" className="mobile-nav-link" onClick={onClose}>Đơn hàng của tôi</Link> : null}
      <Link href={authenticated ? "/profile" : "/login"} className="mobile-nav-link" aria-current={authenticated && pathname === "/profile" ? "page" : undefined} onClick={onClose}>
        {authenticated ? "Hồ sơ của tôi" : "Đăng nhập"}
      </Link>
      {authenticated ? <button type="button" className="mobile-nav-link mobile-nav-link--button" onClick={onLogout}>Đăng xuất</button> : null}
    </nav>
  );
}
