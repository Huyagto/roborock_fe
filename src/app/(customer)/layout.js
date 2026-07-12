import { Geist, Geist_Mono } from "next/font/google";
import { AuthProvider } from "@/features/auth/components/AuthContext";
import GoogleAuthProvider from "@/features/auth/components/GoogleAuthProvider";
import CustomerClientWidgets from "@/features/customer/layout/CustomerClientWidgets";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "RoboPremium | Smart cleaning showroom",
  description:
    "RoboPremium helps customers choose, install, and support premium smart cleaning robots.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="vi"
      data-scroll-behavior="smooth"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <GoogleAuthProvider>
          <AuthProvider>
            <CustomerClientWidgets>{children}</CustomerClientWidgets>
          </AuthProvider>
        </GoogleAuthProvider>
      </body>
    </html>
  );
}
