import { Geist_Mono, Noto_Sans } from "next/font/google";
import AuthGuard from "@/components/login/AuthGuard";
import "../(staff)/globals.css";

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
  title: "RoboPremium Workbench",
  description: "Trang làm việc nội bộ RoboPremium",
};

export default function WorkbenchLayout({ children }) {
  return (
    <html
      lang="vi"
      className={`${staffSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <AuthGuard loginTitle="Đăng nhập nội bộ">{children}</AuthGuard>
      </body>
    </html>
  );
}
