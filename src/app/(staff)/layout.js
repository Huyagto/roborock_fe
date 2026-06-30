import { Geist_Mono, Noto_Sans } from "next/font/google";
import "./globals.css";
import AuthGuard from "@/components/login/AuthGuard";

const staffSans = Noto_Sans({
  variable: "--font-staff-sans",
  subsets: ["latin", "vietnamese"],
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "RoboPremium Staff",
  description: "Trang nhân viên RoboPremium",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="vi"
      className={`${staffSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <AuthGuard loginTitle="Đăng nhập nhân viên">{children}</AuthGuard>
      </body>
    </html>
  );
}
